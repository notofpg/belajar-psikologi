// Otak Saka di website Belajar Psikologi.
//
// Tiga keadaan, selalu dilabeli jujur di layar, urutan ini persis:
// 1. Ada API key milik pengguna (ditempel saja, provider terdeteksi
//    otomatis: Gemini AIza/AQ., OpenAI sk-, Claude sk-ant-, OpenRouter
//    sk-or-, Groq gsk_). Key pengguna SELALU didahulukan. Tanpa batas
//    jumlah key. Key hanya disimpan di localStorage Chrome pengguna,
//    dikirim lewat header langsung ke endpoint resmi providernya, tidak
//    pernah ke server aplikasi, repo, log, atau URL. Error dijelaskan
//    dalam bahasa Indonesia (lihat provider.ts).
// 2. Tanpa key (atau key mereka sedang gagal): AI BAWAAN aplikasi —
//    permintaan pemilik 2026-12-21, "yang ga bisa masang api key tetep
//    bisa pake ai". Browser hanya mengirim pertanyaan ke /api/saka di
//    server Vercel aplikasi ini; key pemilik tinggal di environment
//    server dan tidak pernah sampai ke browser (api/_saka-core.js:
//    prompt Saka dikunci server, batas per IP/hari, model cepat).
// 3. AI bawaan belum dipasang / tidak ada server / offline: MODE LOKAL —
//    tanggapan aturan lokal di perangkat ini, berlabel jelas "bukan AI".
//    Ia menolong dengan ilmu kurikulumnya, tapi tidak berpura-pura paham
//    segalanya. Batas harian atau gangguan Google TIDAK disamarkan jadi
//    mode lokal: pesannya ditampilkan apa adanya.
import { maskKey } from "./gemini";
import {
  PROVIDER_LABEL, detectProvider, extractProviderKey, generateWithProvider,
  testProviderKey, type Provider,
} from "./provider";

const KEYS_KEY = "belajar-psikologi-ai-keys-v1";

export interface StoredKey {
  id: number;
  key: string;
  provider: Provider;
  model: string | null;
  models: string[];
  ok: boolean;
  aktif: boolean;
  title: string;
  fix?: string;
  testedAt: string;
}
export type KeyInfo = Omit<StoredKey, "key"> & { masked: string; providerLabel: string };

function baca(): StoredKey[] {
  try {
    const raw = localStorage.getItem(KEYS_KEY);
    const v = raw ? (JSON.parse(raw) as StoredKey[]) : [];
    return Array.isArray(v) ? v.filter((k) => k && typeof k.key === "string") : [];
  } catch { return []; }
}
function tulis(keys: StoredKey[]) {
  try { localStorage.setItem(KEYS_KEY, JSON.stringify(keys)); } catch { /* penyimpanan penuh */ }
}
export const daftarKey = (): KeyInfo[] =>
  baca().map(({ key, ...sisa }) => ({ ...sisa, masked: maskKey(key), providerLabel: PROVIDER_LABEL[sisa.provider] }));

/**
 * Key yang akan dicoba: yang aktif dulu, lalu yang terhubung, lalu sisanya.
 * Key yang tes lamanya gagal TIDAK dibuang — keluhan user 2026-12-21:
 * key sudah dipasang tapi AI terasa mati, karena model tersimpannya kosong/
 * kena kuota dan tidak pernah dicari ulang. Sekarang askSaka menemukan
 * ulang modelnya sendiri sebelum menyerah.
 */
function kandidat(): StoredKey[] {
  const keys = baca();
  const aktif = keys.find((k) => k.aktif);
  const sisa = keys.filter((k) => k.id !== aktif?.id);
  return [...(aktif ? [aktif] : []), ...sisa.filter((k) => k.ok), ...sisa.filter((k) => !k.ok)];
}
export function modeSaka(): { ai: boolean; sumber: "key" | "bawaan" | "lokal"; label: string } {
  const k = kandidat().find((x) => x.model) ?? kandidat()[0];
  if (k) return { ai: true, sumber: "key", label: `AI milikmu: ${PROVIDER_LABEL[k.provider]}${k.model ? ` · ${k.model}` : ""}` };
  if (bawaanAda === true) return { ai: true, sumber: "bawaan", label: "AI bawaan aplikasi" };
  return { ai: false, sumber: "lokal", label: "Mode lokal — bukan AI" };
}

/* ---------------- AI bawaan aplikasi (/api/saka di Vercel) ----------------
   Key pemilik tinggal di environment server; browser tidak pernah melihat
   key apa pun. null = belum diketahui (layar menanyakannya sekali). */
let bawaanAda: boolean | null = null;

export async function cekAiBawaan(): Promise<boolean> {
  if (bawaanAda !== null) return bawaanAda;
  try {
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 5000);
    const res = await fetch("/api/saka", { signal: c.signal, headers: { Accept: "application/json" } });
    clearTimeout(t);
    const data = (await res.json().catch(() => null)) as { bawaan?: boolean } | null;
    bawaanAda = res.ok && data?.bawaan === true;
  } catch {
    bawaanAda = false; // offline / tidak ada server: mode lokal berlabel
  }
  return bawaanAda;
}

/**
 * Tanya AI bawaan. null hanya bila jalurnya memang tidak ada (belum
 * dipasang, tidak ada server, offline) — saat itu mode lokal jujur.
 * Rem pengaman, kuota habis, dan gangguan Google dilempar sebagai pesan
 * bahasa Indonesia dari server, tidak disamarkan jadi jawaban lokal.
 */
async function tanyaBawaan(args: AskArgs): Promise<{ reply: string } | null> {
  let res: Response;
  let data: { reply?: string; kode?: string; pesan?: string } | null;
  const c = new AbortController();
  // Batas waktu menutup pembacaan isi jawaban juga, bukan hanya header:
  // dulu timer berhenti saat header datang dan jawaban bisa menggantung
  // semenit lebih (keluhan 2026-12-22). Server tenggat 20 detik.
  const t = setTimeout(() => c.abort(), 24_000);
  try {
    res = await fetch("/api/saka", {
      method: "POST",
      signal: c.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        message: args.message, context: args.context,
        history: args.history.slice(-4).map((h) => ({ role: h.role, text: h.text.slice(0, 400) })),
      }),
    });
    data = (await res.json().catch(() => null)) as typeof data;
  } catch (e) {
    // Lama sekali itu BUKAN mode lokal: katakan apa adanya, jangan
    // diam-diam mengganti AI dengan aturan lokal.
    if ((e as { name?: string })?.name === "AbortError")
      throw new Error("AI bawaan lama sekali menjawab, jadi berhenti menunggu. Coba tanya lagi sebentar lagi — biasanya jauh lebih cepat.");
    return null; // offline / tidak ada server
  } finally { clearTimeout(t); }
  if (!data) return null; // bukan server aplikasi (mis. halaman statis)
  if (res.ok && data.reply) { bawaanAda = true; return { reply: data.reply }; }
  if (data.kode === "belum_dipasang") { bawaanAda = false; return null; }
  if (res.status === 404 || res.status === 405) return null;
  throw new Error(data.pesan ?? "AI bawaan sedang tidak bisa menjawab. Coba lagi sebentar lagi.");
}

export async function tambahKey(raw: string): Promise<KeyInfo> {
  const key = extractProviderKey(raw);
  if (!key) {
    throw new Error("Format key tidak dikenali, jadi providernya tidak ditebak. Yang didukung: Gemini (AIza…/AQ.…), OpenAI (sk-…), Anthropic Claude (sk-ant-…), OpenRouter (sk-or-…), Groq (gsk_…). Salin key utuh dari providernya lalu tempel lagi.");
  }
  const provider = detectProvider(key) as Provider;
  let keys = baca();
  let row = keys.find((k) => k.key === key);
  if (!row) {
    row = { id: Math.max(0, ...keys.map((k) => k.id)) + 1, key, provider, model: null, models: [],
      ok: false, aktif: keys.length === 0, title: "Belum diuji", testedAt: "" };
    keys = [...keys, row];
    tulis(keys);
  }
  const diuji = await ujiKey(row.id);
  if (diuji.ok) jadikanAktif(diuji.id);
  return daftarKey().find((k) => k.id === diuji.id) as KeyInfo;
}

export async function ujiKey(id: number): Promise<KeyInfo> {
  const keys = baca();
  const row = keys.find((k) => k.id === id);
  if (!row) throw new Error("Key tidak ditemukan di Chrome ini.");
  const r = await testProviderKey(row.key);
  const baru: StoredKey = { ...row, provider: r.provider, model: r.model ?? row.model,
    models: r.models ?? row.models, ok: r.ok, title: r.title, fix: r.fix, testedAt: r.testedAt };
  tulis(keys.map((k) => (k.id === id ? baru : k)));
  return daftarKey().find((k) => k.id === id) as KeyInfo;
}
export function jadikanAktif(id: number) {
  tulis(baca().map((k) => ({ ...k, aktif: k.id === id })));
}
export function hapusKey(id: number) {
  const keys = baca().filter((k) => k.id !== id);
  if (keys.length && !keys.some((k) => k.aktif)) keys[0] = { ...(keys[0] as StoredKey), aktif: true };
  tulis(keys);
}

const SISTEM = [
  "Kamu Saka, serigala guru psikologi yang ramah, tenang, dan jujur di aplikasi Belajar Psikologi.",
  "Muridmu orang Indonesia yang belajar dari dasar untuk mengontrol emosi dan mengendalikan nafsu/keinginan (termasuk doomscrolling).",
  "Jawab maksimal 110 kata dalam bahasa Indonesia sederhana, hangat, tidak menggurui: langsung ke inti jawaban, lalu satu contoh hidup nyata atau satu langkah kecil. Tanpa judul dan tanpa daftar poin panjang.",
  "Ringkas bukan asal: isinya harus benar. Kalau tidak yakin, katakan tidak yakin. Bedakan dengan jujur bila relevan: fakta ilmiah, teori, filsafat stoik, keterampilan — cukup sebut labelnya sekali. Jangan mengarang statistik, nama riset, atau kutipan.",
  "Kamu guru, BUKAN psikolog klinis: jangan mendiagnosis, jangan memberi label gangguan, jangan menyarankan obat. Kalau murid menunjukkan kesedihan berat, keputusasaan, atau pikiran menyakiti diri, tanggapi dengan empati, dorong cerita ke orang yang dipercaya hari ini, dan sebut layanan SEJIWA Kemenkes 119 tekan 8 atau darurat 112.",
  "Akhiri sering dengan satu langkah kecil yang bisa dilakukan hari ini atau satu pertanyaan balik yang membuat murid berpikir.",
  "Jangan memakai bahasa Inggris kecuali istilah yang lalu dijelaskan. Jangan menyebut dirimu AI atau model.",
].join(" ");

export interface AskArgs {
  message: string;
  context: string;
  history: { role: "kamu" | "saka"; text: string }[];
}

export async function askSaka(args: AskArgs): Promise<{ reply: string }> {
  const keys = kandidat();
  // Tanpa key sendiri: AI bawaan aplikasi dulu; mode lokal hanya bila
  // jalur itu memang belum ada. Key pengguna, bila ada, selalu nomor satu.
  if (!keys.length) return (await tanyaBawaan(args)) ?? { reply: tanggapanLokal(args) };
  const riwayat = args.history.slice(-4).map((h) => `${h.role === "kamu" ? "Murid" : "Saka"}: ${h.text.slice(0, 400)}`).join("\n");
  const prompt = [
    SISTEM, "",
    args.context ? `Konteks: ${args.context}` : "",
    riwayat ? `Percakapan sebelumnya:\n${riwayat}` : "",
    `Murid: ${args.message}`, "Balas sebagai Saka.",
  ].filter(Boolean).join("\n\n");
  let terakhir: unknown = null;
  for (const awal of keys) {
    let k = awal;
    // Sembuh sendiri: key terpasang tapi modelnya kosong/belum pernah
    // ditemukan (tes lama gagal) -> cari model nyata sekarang juga.
    if (!k.model || !k.models.length) {
      const r = await ujiKey(k.id).catch(() => null);
      k = baca().find((x) => x.id === k.id) ?? k;
      if (!k.model) { terakhir = new Error(r ? `${r.title}${r.fix ? ` ${r.fix}` : ""}` : "Model untuk key ini tidak ditemukan."); continue; }
    }
    for (let percobaan = 0; percobaan < 2; percobaan++) {
      try {
        const r = await generateWithProvider(k.provider, k.key, k.model, k.models, prompt);
        tulis(baca().map((x) => (x.id === k.id ? { ...x, model: r.model, ok: true, title: `Terhubung — model ${r.model}` } : x)));
        return { reply: r.text.trim() };
      } catch (e) {
        terakhir = e;
        const status = (e as { status?: number | null })?.status;
        const keyError = (e as { keyError?: boolean })?.keyError || status === 401 || status === 403;
        // Semua model tersimpan gagal (kuota/pensiun): ambil daftar model
        // terbaru untuk key ini sekali, lalu coba lagi dengan yang terbukti.
        if (percobaan === 0 && !keyError && status !== null && status !== undefined) {
          const r = await ujiKey(k.id).catch(() => null);
          k = baca().find((x) => x.id === k.id) ?? k;
          if (r?.ok && k.model) continue;
          if (r && !r.ok) terakhir = new Error(`${r.title}${r.fix ? ` ${r.fix}` : ""}`);
        }
        tulis(baca().map((x) => (x.id === k.id ? { ...x, ok: false, title: terakhir instanceof Error ? terakhir.message : "Gagal menghubungi provider" } : x)));
        break;
      }
    }
  }
  // Semua key pengguna gagal: AI bawaan jadi cadangan, tapi dikatakan
  // terang-terangan — jangan diam-diam mengganti sumber jawaban. Bila AI
  // bawaan juga tidak ada/gagal, error key mereka sendiri yang ditampilkan
  // (sudah bahasa Indonesia, provider.ts/gemini.ts), bukan mode lokal.
  const cadangan = await tanyaBawaan(args).catch(() => null);
  if (cadangan) {
    return { reply: `Catatan kecil: key-mu sedang gagal dihubungi, jadi ini jawaban AI bawaan aplikasi. Penyebab key-mu bisa dilihat di Profil > Otak Saka.\n\n${cadangan.reply}` };
  }
  throw terakhir instanceof Error ? terakhir : new Error("Semua key-mu gagal dihubungi. Periksa internet, lalu tes key di Profil > Otak Saka.");
}

/* ---------------- Mode lokal (bukan AI) ---------------- */

const ada = (t: string, ...kata: string[]) => kata.some((k) => t.includes(k));

export function tanggapanLokal(args: AskArgs): string {
  const t = ` ${args.message.toLowerCase()} `;
  const konteks = args.context.toLowerCase();

  // Keselamatan selalu nomor satu, di mode apa pun.
  if (ada(t, "bunuh diri", "menyakiti diri", "ingin mati", "pengen mati", "mau mati", "tidak ingin hidup", "mengakhiri hidup", "sakiti diri")) {
    return "Berhenti sebentar, dan dengarkan aku baik-baik. Rasa seberat itu bukan tanda kamu lemah, dan kamu tidak harus menanggungnya sendiri malam ini. Cerita ke satu orang yang kamu percaya hari ini juga. Telepon layanan SEJIWA Kemenkes 119 lalu tekan 8, atau darurat 112 kalau kamu merasa tidak aman. Aku cuma guru di aplikasi belajar, bukan psikolog — yang kamu butuhkan sekarang manusia sungguhan, dan itu bukan aib.";
  }
  if (konteks.includes("refleksi") || konteks.includes("presentasi")) {
    return "Refleksimu tersimpan, dan itu bagian terpentingnya: kamu menjelaskan ilmunya dengan katamu sendiri. Jujur ya, ini tanggapan mode lokal, bukan AI, jadi aku tidak bisa membaca tulisanmu sedalam guru sungguhan. Periksa sendiri tiga hal ini: apa ilmunya, di mana ia terlihat di hidupmu, dan apa satu hal yang mulai kamu ubah. Kalau tiga-tiganya ada, presentasimu sudah jernih. Tempel API key di Profil > Otak Saka bila ingin umpan balik AI yang membaca tulisanmu.";
  }
  if (konteks.includes("roleplay")) {
    return "Bagus, kamu menulis kalimat aslinya, bukan teorinya. Ini mode lokal (bukan AI), jadi periksa kalimatmu dengan rumus ini: kejadian tanpa tuduhan, lalu perasaanku, lalu permintaanku yang jelas. \"Saat…, aku merasa…. Bisakah…?\" Kalau kalimatmu sudah begitu dan tidak menyerang, itu sudah asertif. Ucapkan keras-keras sekali lagi — mulut yang pernah mengucapkannya lebih berani saat kejadian aslinya datang.";
  }
  if (ada(t, "orang tua", "ayah", "ibu", "bapak", "menua", "waktunya habis", "terlambat sukses")) {
    return "Ini bab Stoik dan Perkembangan Hidup, dan ini yang paling penting: umur orang tuamu bukan di tanganmu. Yang di tanganmu adalah apa yang kamu lakukan hari ini — hadir, membantu, belajar, bekerja. Memento mori yang sehat bukan takut sampai lumpuh, tapi ingat waktu terbatas supaya hari ini tidak dibuang. Cinta yang ditunjukkan hari ini lebih nyata dari sukses besar yang masih di angan. Langkah hari ini: temani mereka ngobrol sebentar, tanpa HP. Lalu belajar 5 menit. Keduanya, satu hari sekali.";
  }
  if (ada(t, "doomscroll", "scroll", "tiktok", "hp malam", "main hp", "begadang", "notifikasi", "feed", "youtube")) {
    return "Kamu tidak lemah. Video pendek memakai hadiah acak — video berikutnya mungkin seru — dan itu penguat paling kuat yang dikenal psikologi. Dopamin mendorong rasa mau, bukan rasa puas, makanya kamu bisa terus scroll padahal sudah tidak menikmati. Melawannya dengan niat saja itu berat; desain lingkungannya: cas HP jauh dari kasur, matikan notifikasi tidak penting, tentukan jam berhenti. Ada di bab Kebiasaan dan Nafsu, dan checklist-nya di Praktek Emosi & Nafsu. Satu penghalang malam ini saja. Yang mana?";
  }
  if (ada(t, "marah", "kesal", "emosi banget", "meledak", "panas")) {
    return "Marah itu gelombang badan: naik, memuncak, lalu turun kalau tidak dipanasi pikiran. Di puncaknya, jangan putuskan apa pun dan jangan kirim chat apa pun. Jeda: napas pelan, sebut namanya — \"aku sedang marah\" — itu terbukti membantu otak menenangkannya. Tulis balasan kasarmu di catatan, bukan di chat. Kirim versi tenangnya nanti. Jeda bukan kalah; jeda membuatmu memilih kata. Tombol Napas 1 menit ada di Beranda.";
  }
  if (ada(t, "cemas", "takut", "khawatir", "gelisah", "deg-degan", "debar")) {
    return "Cemas adalah alarm, dan alarm kadang berbunyi terlalu keras untuk bahaya yang kecil. Menghindar terus membuat takutnya makin kuat, karena otak belajar bahayanya nyata. Jalan yang benar paparan bertahap: tangga kecil, dari yang paling ringan. Pisahkan juga yang bisa kamu kontrol hari ini dari yang tidak — kerjakan kolom pertama. Kalau cemasmu berat, lama, dan mengganggu hidup, itu perlu bantuan manusia: SEJIWA 119 tekan 8. Takut apa yang paling mengganggumu sekarang?";
  }
  if (ada(t, "nafsu", "keinginan", "belanja", "diskon", "jajan", "uang", "boros", "menahan diri", "kendali diri", "mengendalikan")) {
    return "Nafsu berteriak \"sekarang\". Jawaban terkuat bukan \"tidak\", tapi \"nanti\". Keinginan yang ditunda 10 menit biasanya mengecil, karena otak pelanmu sempat ikut menimbang. Untuk belanja, tunda 24 jam: yang benar-benar perlu tetap perlu besok. Dan jangan uji tekadmu di depan godaan — jauhkan pemicunya. Timer tunda keinginan ada di Praktek Emosi & Nafsu. Coba sekali hari ini, lalu catat rasanya.";
  }
  if (ada(t, "malas", "disiplin", "konsisten", "menunda", "prokrastinasi", "semangat", "motivasi", "berhenti di tengah")) {
    return "Disiplin itu bukan semangat besar, itu sistem kecil yang membosankan. Otak berubah lewat pengulangan: 5 menit tiap hari mengalahkan 5 jam sekali lalu berhenti. Turunkan targetnya sampai terasa terlalu kecil untuk ditolak, kaitkan dengan kebiasaan yang sudah ada, dan catat buktinya. Kamu bisa merasa malas dan tetap bertindak — perasaan dan tindakan itu dua hal. Apa versi 5 menit dari hal yang kamu tunda itu?";
  }
  if (ada(t, "stoik", "dikotomi", "memento", "amor fati", "marcus", "epictetus", "seneca", "kontrol")) {
    return "Inti stoik itu dikotomi kendali, dari Epictetus yang lahir sebagai budak: sebagian hal di tangan kita, sebagian tidak. Di tanganmu: tindakan, usaha, caramu menafsir. Bukan di tanganmu: hasil akhir, orang lain, masa lalu, umur. Gambar dua kolom di kertas, masukkan masalahmu, lalu kerjakan kolom pertama saja. Ini filsafat, bukan sains — tapi filsafat yang sangat praktis. Videonya ada di Video Kuliah bab Stoik.";
  }
  if (ada(t, "iri", "banding", "membandingkan", "teman sukses", "kalah dari")) {
    return "Kamu membandingkan belakang layar hidupmu dengan panggung orang lain. Iri itu manusiawi, dan ia data: ia memberi tahu apa yang sebenarnya kamu inginkan. Tulis persisnya — \"aku ingin apa?\" — lalu satu langkah kecil minggu ini. Iri yang diterjemahkan jadi tujuan berhenti menyiksa. Bandingkan dengan dirimu kemarin.";
  }
  if (ada(t, "sedih", "putus asa", "menyerah", "hampa", "capek hidup", "lelah")) {
    return "Sedih itu sinyal, bukan cacat. Periksa badanmu dulu: tidur, lapar, dan lelah membuat emosi jauh lebih berat daripada aslinya. Lalu satu hal kecil yang berarti hari ini, dan tulis di jurnal 1 menit. Tapi dengar ini: kalau sedihmu berat, lama, mengganggu hidup, apalagi muncul pikiran menyakiti diri, itu tanda perlu bantuan manusia. SEJIWA Kemenkes 119 tekan 8, darurat 112, atau cerita ke orang yang kamu percaya hari ini.";
  }
  if (ada(t, "fakta", "teori", "filsafat", "keterampilan", "label")) {
    return "Empat label di aplikasi ini supaya kamu tidak tertipu. Fakta ilmiah: didukung riset kuat. Teori: kerangka para ahli, sebagian masih diperdebatkan. Filsafat stoik: pendapat para filsuf, bukan sains, tapi praktis. Keterampilan: latihan yang bisa kamu buktikan sendiri. Guru yang jujur memberi tahu bedanya.";
  }
  if (ada(t, "tidur", "ngantuk", "insomnia")) {
    return "Kurang tidur membuat amigdala lebih reaktif dan rem otak lebih lemah: lebih gampang marah, cemas, dan menuruti nafsu. Memperbaiki tidur sering memperbaiki emosi lebih cepat daripada nasihat apa pun. HP berhenti 30 menit sebelum tidur, dicas jauh dari kasur, jamnya sama tiap malam. Keputusan besar jangan diambil tengah malam.";
  }
  if (ada(t, "dopamin", "kebiasaan", "kecanduan", "pemicu")) {
    return "Lingkaran kebiasaan: pemicu, keinginan, tindakan, hadiah — diulang sampai otomatis. Dopamin terlibat dalam rasa mau dan mengejar, bukan sekadar senang. Jadi yang diubah bukan zat otakmu, tapi pemicu dan lingkungannya. Petakan satu kebiasaanmu: jam berapa, di mana, perasaan apa sebelumnya. Itu tugas observasi di Latihan Variasi.";
  }
  if (ada(t, "pikiran", "tafsir", "negatif", "overthinking", "mikir terus", "ruminasi")) {
    return "Pikiran otomatis itu kalimat cepat di kepala yang terasa seperti fakta. Periksa seperti hakim: bukti untuknya apa, bukti melawannya apa, tafsir yang adil bagaimana? Adil bukan berarti manis — adil berarti sesuai bukti dan bisa ditindaklanjuti. Tulis pikiran terburukmu hari ini di jurnal, lalu periksa tiga pertanyaan itu.";
  }
  if (ada(t, "introvert", "pemalu", "bicara di depan", "public speaking")) {
    return "Introvert bukan berarti tidak bisa bicara; ia soal dari mana tenagamu datang. Berani dibangun tangga demi tangga: sendiri, satu teman, kelompok kecil, baru ruangan. Menghindar terus memberi makan takutnya. Ada tangga paparan di Praktek, dan aplikasimu Belajar Public Speaking untuk latihannya.";
  }
  if (ada(t, "halo", "hai", "pagi", "malam", "saka")) {
    return "Halo. Duduk sini. Jujur dulu: aku sedang dalam mode lokal, bukan AI — tanggapanku aturan dari kurikulum kita, jadi aku kuat di topik kuliah ini dan lemah di luar itu. Tanya soal emosi, nafsu, kebiasaan, HP malam hari, stoik, cemas, marah, atau disiplin. Apa yang paling mengganggumu minggu ini?";
  }
  return "Aku jawab jujur: aku sedang mode lokal, bukan AI, jadi pertanyaan itu di luar aturan yang kupunya dan aku tidak mau mengarang. Yang bisa kujawab dengan benar: emosi, marah, cemas, nafsu dan menunda keinginan, doomscrolling, kebiasaan dan dopamin, stoik dan dikotomi kendali, disiplin, tidur, iri, pikiran negatif, dan orang tua yang menua. Atau tempel API key milikmu di Profil > Otak Saka, lalu aku bisa menanggapi pertanyaan bebasmu dengan AI-mu sendiri. Sementara itu: apa satu hal kecil yang bisa kamu lakukan hari ini?";
}

/** Key terpasang untuk suara AI materi (suara-ai.ts); urutan sama dengan chat. */
export const kandidatKey = () => kandidat();
