// Tes inti Belajar Psikologi standalone (satu sumber dengan Space Muse).
// Jalankan: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Stub browser secukupnya supaya modul UI bisa diimpor di Node.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const { CHAPTERS, TOTAL_LESSONS } = await import("../src/curriculum.ts");
const { GLOSARIUM, KASUS, TUJUAN, TOKOH } = await import("../src/kuliah-data.ts");
const { DIAGRAM, ISIAN, ISTILAH_BAB, PILAH } = await import("../src/video-latihan-data.ts");
const { naskahVideo, detikAdegan, menitVideo } = await import("../src/VideoKuliah.tsx");
const { isianBenar } = await import("../src/LatihanVariasi.tsx");
const { detectProvider, extractProviderKey, providerDiagnostic } = await import("../src/provider.ts");
const { tanggapanLokal, modeSaka } = await import("../src/saka-ai.ts");
const { api } = await import("../src/api.ts");
const { VIDEO_YT } = await import("../src/VideoYoutube.tsx");
const { RANGKUMAN_SAKA } = await import("../src/rangkuman-video.ts");

test("kurikulum kuliah utuh: 36 bab, 144 pelajaran, semua berisi nyata", () => {
  assert.equal(CHAPTERS.length, 36);
  assert.equal(TOTAL_LESSONS, 144);
  for (const c of CHAPTERS) {
    assert.equal(c.lessons.length, 4, c.id);
    assert.ok((TUJUAN[c.id] ?? []).length >= 3, `tujuan ${c.id}`);
    for (const l of c.lessons) {
      assert.ok(l.materi[0].length > 60 && l.materi[1].length > 60, l.t);
      assert.ok(l.cerita.length > 10 && l.jawab.length > 10, l.t);
      assert.ok(l.praktik.length > 10 && l.jurnal.length > 10, l.t);
      assert.ok(["Fakta ilmiah", "Teori", "Filsafat stoik", "Keterampilan"].includes(l.kind), l.t);
      for (const q of l.kuis) assert.ok(q.o[q.a], `${l.t}: jawaban kuis valid`);
    }
  }
  assert.equal(KASUS.length, 8);
  assert.ok(GLOSARIUM.length >= 30 && TOKOH.length >= 10);
});

test("rangkuman papan Saka pendek, bukan kuliah ulang raksasa (2026-12-21)", () => {
  CHAPTERS.forEach((c) => {
    const a = naskahVideo(c);
    assert.ok(a.length <= 7, `${c.id}: ${a.length} adegan, harus ringkas`);
    assert.ok(a.every((x) => x.teks.length > 15 && x.judul), `${c.id}: subtitle tidak kosong`);
    assert.ok(a.some((x) => x.diagram), `${c.id}: ada diagram papan`);
    assert.ok(c.lessons.every((l) => a.some((x) => x.teks === l.materi[0])), `${c.id}: empat inti materi asli`);
    assert.ok(DIAGRAM[c.id]?.simpul.length >= 4, `${c.id}: diagram papan`);
  });
});

test("latihan variasi tiap bab, bukan cuma pilihan ganda", () => {
  for (const c of CHAPTERS) {
    assert.equal((ISIAN[c.id] ?? []).length, 2, `isian ${c.id}`);
    for (const q of ISIAN[c.id]) {
      assert.ok(isianBenar(q.jawab, q.terima) || q.terima.some((k) => isianBenar(k, q.terima)), `${c.id}: ${q.soal}`);
      assert.equal(isianBenar("entahlah zzz", q.terima), false, `${c.id}: jawaban asal harus salah`);
    }
    const istilah = ISTILAH_BAB[c.id] ?? [];
    assert.ok(istilah.length >= 4, `istilah ${c.id}`);
    for (const n of istilah) assert.ok(GLOSARIUM.some((g) => g[0] === n), `glosarium tidak punya ${n}`);
    assert.ok(DIAGRAM[c.id].simpul.length >= 4, `urutan ${c.id}`);
  }
  assert.equal(PILAH.length, 18);
  for (const k of ["Emosi", "Pikiran", "Tindakan"])
    assert.equal(PILAH.filter((x) => x.kategori === k).length, 6, k);
});

test("API key paste-only: lima provider terdeteksi, format asing tidak ditebak", () => {
  assert.equal(detectProvider("AIza" + "x".repeat(30)), "gemini");
  assert.equal(detectProvider("AQ." + "x".repeat(30)), "gemini");
  assert.equal(detectProvider("sk-ant-" + "x".repeat(30)), "anthropic");
  assert.equal(detectProvider("sk-or-" + "x".repeat(30)), "openrouter");
  assert.equal(detectProvider("gsk_" + "x".repeat(30)), "groq");
  assert.equal(detectProvider("sk-proj-" + "x".repeat(30)), "openai");
  assert.equal(detectProvider("halo ini bukan key"), null);
  assert.equal(extractProviderKey("API key: gsk_" + "A1".repeat(15) + " ya"), "gsk_" + "A1".repeat(15));
  // Error selalu bahasa Indonesia dengan penyebab + perbaikan.
  for (const status of [null, 400, 401, 403, 404, 429, 500]) {
    const d = providerDiagnostic("groq", status);
    assert.ok(d.title.length > 5 && d.cause.length > 10 && d.fix.length > 10, String(status));
  }
});

test("tanpa key: mode lokal jujur bukan AI, jalur bantuan selalu ada", () => {
  assert.equal(modeSaka().ai, false);
  assert.match(modeSaka().label, /bukan AI/);
  const tanya = (message, context = "") => tanggapanLokal({ message, context, history: [] });
  assert.match(tanya("kenapa aku doomscrolling hp malam terus"), /hadiah acak/);
  assert.match(tanya("aku marah banget"), /Jeda/);
  assert.match(tanya("jelaskan dikotomi kendali stoik"), /dua kolom/);
  assert.match(tanya("aku cemas orang tuaku menua"), /hari ini/);
  assert.match(tanya("siapa presiden prancis tahun 1870"), /mode lokal, bukan AI/);
  const krisis = tanya("aku ingin mati saja");
  assert.match(krisis, /119/); assert.match(krisis, /112/); assert.match(krisis, /SEJIWA/);
});

test("progres hanya lokal: pelajaran, koin, jurnal, video, latihan, ujian, reset", async () => {
  await api.resetAll({});
  let s = await api.getState({});
  assert.equal(s.profile.onboarded, false);
  await api.saveProfile({ name: "Tes", character: "cewek" });
  const r1 = await api.completeLesson({ lessonId: "pengantar-1", score: 2, total: 2, localDate: "2026-12-21" });
  assert.equal(r1.firstTime, true); assert.equal(r1.coinsEarned, 14);
  const r2 = await api.completeLesson({ lessonId: "pengantar-1", score: 2, total: 2, localDate: "2026-12-21" });
  assert.equal(r2.coinsEarned, 0, "koin tidak bisa di-farming");
  await api.addJournal({ lessonId: null, emotion: "Cemas", intensity: 6, text: "Catatan tes", localDate: "2026-12-21" });
  await api.addRecord({ kind: "video", refId: "pengantar", title: "Video", detail: "", score: 24, total: 24, localDate: "2026-12-21" });
  await api.addRecord({ kind: "latihan", refId: "isian-pengantar", title: "Isian", detail: "", score: 2, total: 2, localDate: "2026-12-21" });
  const ujian = await api.recordExam({ chapterId: "pengantar", score: 8, total: 8, localDate: "2026-12-21" });
  assert.equal(ujian.passed, true); assert.equal(ujian.coinsEarned, 25);
  s = await api.getState({});
  assert.equal(s.profile.character, "cewek");
  assert.equal(s.completions.length, 1);
  assert.equal(s.journal.length, 1);
  assert.equal(s.records.length, 2);
  assert.ok(s.profile.coins >= 14 + 25);
  assert.ok(store.has("belajar-psikologi-state-v1"), "tersimpan di localStorage Chrome ini");
  await api.resetAll({});
  assert.equal((await api.getState({})).completions.length, 0);
});

test("tidak ada liga, tidak ada secret, aset teks lengkap", () => {
  const akar = new URL("..", import.meta.url).pathname;
  const berkas = [];
  const jalan = (d) => readdirSync(d).forEach((n) => {
    if (["node_modules", "dist", ".git"].includes(n)) return;
    const p = join(d, n);
    statSync(p).isDirectory() ? jalan(p) : berkas.push(p);
  });
  jalan(akar);
  const teks = berkas.filter((p) => /\.(ts|tsx|mjs|html|json|md|webmanifest|yml|css|js)$/.test(p) && !p.includes("characters-data") && !p.includes("/tests/") && !p.endsWith("package-lock.json"))
    .map((p) => readFileSync(p, "utf8")).join("\n");
  assert.doesNotMatch(teks, /AIza[0-9A-Za-z_-]{20,}|sk-ant-[0-9A-Za-z_-]{20,}|gsk_[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/);
  assert.doesNotMatch(teks.toLowerCase(), /leaderboard|papan peringkat/);
  for (const f of ["public/music-opus.txt", "public/music-aac.txt", "public/sw.js", "public/manifest.webmanifest", "vercel.json", ".env.example"])
    assert.ok(readFileSync(join(akar, f), "utf8").length > 50, f);
  const lagu = Buffer.from(readFileSync(join(akar, "public/music-opus.txt"), "utf8"), "base64");
  assert.equal(lagu.subarray(0, 4).toString(), "OggS", "lagu opus asli");
  assert.match(readFileSync(join(akar, "src/characters-data.ts"), "utf8"), /data:image\/webp;base64,/);
  // Jalur bantuan ada di aplikasi.
  assert.match(teks, /SEJIWA/); assert.match(teks, /119/); assert.match(teks, /112/);
});

test("perpustakaan YouTube pilihan: terverifikasi, lengkap, terhubung bab", () => {
  assert.equal(VIDEO_YT.length, 56); // 2026-12-22: +24 relevan per mata kuliah, kompilasi 2 jam dibuang
  const ids = new Set(VIDEO_YT.map((v) => v.id));
  assert.equal(ids.size, 56, "tidak ada video duplikat");
  for (const v of VIDEO_YT) {
    assert.match(v.id, /^[A-Za-z0-9_-]{11}$/, v.judul);
    assert.ok(v.judul.length > 10 && v.kanal && (v.detik === 0 || v.detik > 60) /* 0 = durasi tidak diberikan YouTube saat dicek, tidak ditampilkan */, v.id);
    assert.equal(v.poin.length, 3, v.id);
    assert.ok(v.kenapa.length > 15 && v.refleksi.length > 10, v.id);
    assert.ok(v.bab.length >= 1 && v.bab.every((b) => CHAPTERS.some((c) => c.id === b)), `${v.id}: bab terkait nyata`);
  }
  assert.ok(VIDEO_YT.some((v) => v.bahasa === "Indonesia") && VIDEO_YT.some((v) => v.bahasa === "Inggris"));
  const punya = CHAPTERS.filter((c) => VIDEO_YT.some((v) => v.bab.includes(c.id)));
  assert.equal(punya.length, 36, `semua mata kuliah punya video sungguhan: ${punya.length}/36`);
  // Tugas Saka (2026-12-21): TIAP video Inggris punya video rangkuman
  // Bahasa Indonesia buatan Saka; video Indonesia tidak perlu.
  for (const v of VIDEO_YT.filter((x) => x.bahasa === "Inggris")) {
    const r = RANGKUMAN_SAKA[v.id];
    assert.ok(r && r.judul.length > 8 && r.adegan.length >= 7 /* diperdalam 2026-12-22 setara isi aslinya */, `${v.id}: rangkuman Saka ada`);
    assert.ok(r.adegan.every((a) => a.j && a.t.split(/\s+/).length >= 12), `${v.id}: adegan berisi`);
  }
  assert.equal(Object.keys(RANGKUMAN_SAKA).length, VIDEO_YT.filter((x) => x.bahasa === "Inggris").length);
  const lama = ["pengantar","otak","kognitif","emosi","kepribadian","perkembangan","sosial","abnormal","konseling","positif","kebiasaan","stoik","riset","sistem"];
  for (const id of lama) assert.ok(CHAPTERS.some((c) => c.id === id), `id bab lama ${id} tetap ada, progres aman`);
});

test("target harian 30 menit menyalakan streak: bonus sekali, target bisa diubah, hari lama utuh", async () => {
  await api.resetAll({});
  let s = await api.getState({});
  assert.equal(s.profile.dailyGoalMinutes, 30, "bawaan 30 menit");
  let r = await api.addStudyTime({ localDate: "2026-12-21", seconds: 1200 });
  assert.deepEqual([r.seconds, r.met, r.coinsEarned], [1200, false, 0], "20 menit belum nyala, tanpa hukuman");
  r = await api.addStudyTime({ localDate: "2026-12-21", seconds: 600 });
  assert.deepEqual([r.seconds, r.met, r.coinsEarned], [1800, true, 15], "30 menit: nyala + bonus");
  r = await api.addStudyTime({ localDate: "2026-12-21", seconds: 600 });
  assert.equal(r.coinsEarned, 0, "bonus tidak bisa di-farming");
  await api.setDailyGoal({ minutes: 10, localDate: "2026-12-22" });
  s = await api.getState({});
  assert.equal(s.profile.dailyGoalMinutes, 10);
  assert.equal(s.dailyTime.find((d) => d.localDate === "2026-12-21").goalMinutes, 30, "hari lama tidak ditulis ulang");
  r = await api.addStudyTime({ localDate: "2026-12-22", seconds: 600 });
  assert.deepEqual([r.met, r.coinsEarned], [true, 15], "target baru 10 menit berlaku");
  assert.equal((await api.getState({})).profile.coins, 30);
  await api.resetAll({});
});

test("pemutar YouTube tidak diblokir CSP sendiri (bug 2026-12-21: video tidak bisa dibuka semua)", () => {
  const v = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const kepala = Object.fromEntries(v.headers[0].headers.map((h) => [h.key, h.value]));
  const csp = kepala["Content-Security-Policy"];
  // Tanpa frame-src, default-src 'self' memblokir iframe pemutar sebelum dimuat.
  assert.match(csp, /frame-src https:\/\/www\.youtube\.com/, "CSP harus mengizinkan pemutar YouTube");
  assert.equal(kepala["Referrer-Policy"], "strict-origin-when-cross-origin", "no-referrer membuat pemutar error 153");
  assert.match(kepala["Permissions-Policy"], /autoplay=\(self "https:\/\/www\.youtube\.com"\)/);
  assert.match(kepala["Permissions-Policy"], /fullscreen=\(self "https:\/\/www\.youtube\.com"\)/);
  const layar = readFileSync(new URL("../src/VideoYoutube.tsx", import.meta.url), "utf8");
  assert.match(layar, /youtube\.com\/embed\/\$\{v\.id\}\?autoplay=1&playsinline=1/, "diputar di tempat, tidak dilempar ke aplikasi lain");
  assert.match(layar, /enablejsapi=1/, "hidupnya pemutar dibuktikan, bukan diklaim");
  assert.doesNotMatch(layar, /loading="lazy"/, "pemutar yang diketuk harus langsung dimuat");
});

/* --- AI Saka dengan key uji (palsu) + respons Google simulasi, 2026-12-21 ---
   Keluhan user: "AI belum berfungsi padahal udah di pasang api key" dan
   jawaban lama. Bentuk error mengikuti dokumentasi Google (google.rpc:
   error.status/message/details[].reason); key asli user tidak pernah diminta. */
const { testGeminiKey, generateWithFallback, rankModels } = await import("../src/gemini.ts");
const { askSaka } = await import("../src/saka-ai.ts");
const jsonRes = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const gErr = (status, rpc, message, reason) => jsonRes(status, { error: { code: status, status: rpc, message, ...(reason ? { details: [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason }] } : {}) } });
const gOk = (text) => jsonRes(200, { candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }] });
const DAFTAR = { models: [
  { name: "models/gemini-4-carbon", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.5-flash-lite", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-4-hydrogen", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.8-flash", supportedGenerationMethods: ["generateContent"] },
  { name: "models/gemini-3.1-flash-lite-image", supportedGenerationMethods: ["generateContent"] },
  { name: "models/veo-4", supportedGenerationMethods: ["generateContent"] },
  { name: "models/text-embedding-005", supportedGenerationMethods: ["embedContent"] },
] };
const pasangFetch = (tangani) => {
  const panggilan = [];
  globalThis.fetch = async (url, init = {}) => {
    panggilan.push({ url: String(url), init });
    return tangani(String(url), init, panggilan);
  };
  return panggilan;
};

test("key AQ. AI Studio: model kena kuota dilewati, bukan AI mati; header benar, berpikir ringan", async () => {
  assert.deepEqual(rankModels(DAFTAR.models).slice(0, 3),
    ["gemini-3.5-flash-lite", "gemini-4-hydrogen", "gemini-3.8-flash"], "ringan/gratis dulu, berbayar dan bukan-chat disingkirkan");
  const panggilan = pasangFetch((url) => {
    if (url.includes("/models?")) return jsonRes(200, DAFTAR);
    if (url.includes("flash-lite")) return gErr(429, "RESOURCE_EXHAUSTED", "Generate content requests per day limit exceeded on Free Tier. quotaId GenerateRequestsPerDayPerProjectPerModel-FreeTier");
    if (url.includes("hydrogen")) return gOk("OK");
    return gErr(404, "NOT_FOUND", "model not found");
  });
  const r = await testGeminiKey("AQ." + "UjiPalsu".repeat(6));
  assert.equal(r.ok, true, r.title);
  assert.equal(r.model, "gemini-4-hydrogen", "429 per model turun ke model berikutnya");
  assert.match(r.title, /dilewati/, "jujur soal model yang dilewati");
  for (const c of panggilan) {
    assert.ok(c.init.headers["x-goog-api-key"]?.startsWith("AQ."), "key lewat x-goog-api-key");
    assert.equal(c.init.headers.Authorization, undefined, "Bearer membuat key AQ. ditolak 401");
    assert.ok(!c.url.includes("AQ."), "key tidak pernah masuk URL");
  }
  const gen = panggilan.find((c) => c.url.includes("generateContent"));
  assert.match(gen.init.body, /"thinkingLevel":"low"/, "berpikir diringankan supaya cepat");
  assert.match(panggilan[0].url, /pageSize=1000/, "daftar model tidak terpotong 100");
});

test("error Google dibaca isinya: key tidak valid, AQ. 401, kuota 0 — bahasa Indonesia + cara betulkan", async () => {
  pasangFetch(() => gErr(400, "INVALID_ARGUMENT", "API key not valid. Please pass a valid API key.", "API_KEY_INVALID"));
  let r = await testGeminiKey("AIza" + "UjiPalsu".repeat(4));
  assert.equal(r.ok, false);
  assert.match(r.title, /tidak valid/);
  assert.match(r.fix, /Google AI Studio/);
  assert.match(r.fix, /Kata Google/, "pesan asli Google ikut, bukan tebakan");

  pasangFetch(() => gErr(401, "UNAUTHENTICATED", "API key not valid. Please pass a valid API key.", "ACCESS_TOKEN_TYPE_UNSUPPORTED"));
  r = await testGeminiKey("AQ." + "UjiPalsu".repeat(6));
  assert.match(r.title, /belum menerima key AQ/);
  assert.match(r.fix, /proyek baru/);

  pasangFetch((url) => url.includes("/models?") ? jsonRes(200, DAFTAR)
    : gErr(429, "RESOURCE_EXHAUSTED", "Quota exceeded, limit: 0, model: gemini"));
  r = await testGeminiKey("AQ." + "UjiPalsu".repeat(6));
  assert.equal(r.ok, false);
  assert.match(r.title, /tidak termasuk gratis|kuota 0/);
});

test("chat: model tersimpan kena kuota turun sendiri; setelan ditolak 400 diulang polos", async () => {
  let percobaanFlash = 0;
  pasangFetch((url, init) => {
    if (url.includes("flash-lite")) return gErr(429, "RESOURCE_EXHAUSTED", "per day limit exceeded");
    if (url.includes("3.8-flash")) {
      percobaanFlash++;
      if (String(init.body).includes("thinkingConfig")) return gErr(400, "INVALID_ARGUMENT", "thinking_level not supported");
      return gOk("Duduk sini. Satu langkah kecil hari ini.");
    }
    return gErr(404, "NOT_FOUND", "no");
  });
  const r = await generateWithFallback("AQ." + "UjiPalsu".repeat(6), "gemini-3.5-flash-lite",
    ["gemini-3.5-flash-lite", "gemini-3.8-flash"], "halo");
  assert.equal(r.model, "gemini-3.8-flash");
  assert.match(r.text, /langkah kecil/);
  assert.equal(percobaanFlash, 2, "400 setelan diulang polos sekali, bukan gagal");
});

test("key yang sudah terpasang tapi tes lamanya gagal sembuh sendiri saat ditanya", async () => {
  store.set("belajar-psikologi-ai-keys-v1", JSON.stringify([{
    id: 1, key: "AQ." + "UjiPalsu".repeat(6), provider: "gemini", model: null, models: [],
    ok: false, aktif: true, title: "Batas penggunaan tercapai (429)", testedAt: "",
  }]));
  pasangFetch((url) => {
    if (url.includes("/models?")) return jsonRes(200, DAFTAR);
    if (url.includes("flash-lite")) return gErr(429, "RESOURCE_EXHAUSTED", "per day limit exceeded");
    return gOk("Aku di sini. Emosi itu gelombang, bukan perintah.");
  });
  const r = await askSaka({ message: "kenapa aku marah terus?", context: "", history: [] });
  assert.match(r.reply, /gelombang/, "tanpa user menekan Tes lagi atau memasang ulang key");
  const tersimpan = JSON.parse(store.get("belajar-psikologi-ai-keys-v1"))[0];
  assert.equal(tersimpan.ok, true);
  assert.ok(tersimpan.model, "model yang terbukti disimpan");
  store.delete("belajar-psikologi-ai-keys-v1");
});

test("materi dibacakan suara AI alami dengan key pengguna; soal dan pilihan TIDAK bersuara", async () => {
  const { suaraAI, rankTtsModels, pcmKeWav } = await import("../src/suara-ai.ts");
  assert.equal(rankTtsModels(["gemini-2.5-pro-preview-tts", "gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-3.8-flash"])[0],
    "gemini-3.8-flash-lite-tts", "TTS ringan/gratis dulu, pro belakangan");
  assert.equal((await pcmKeWav(new Uint8Array(480), 24000).arrayBuffer()).byteLength, 524, "PCM dibungkus WAV");
  assert.equal(await suaraAI("materi apa pun"), null, "tanpa key: null, UI pakai suara perangkat berlabel");

  store.set("belajar-psikologi-ai-keys-v1", JSON.stringify([{
    id: 1, key: "AQ." + "UjiPalsu".repeat(6), provider: "gemini", model: "gemini-4-hydrogen", models: ["gemini-4-hydrogen"],
    ok: true, aktif: true, title: "Terhubung", testedAt: "",
  }]));
  const pcm = Buffer.from(new Uint8Array(2400)).toString("base64");
  const panggilan = pasangFetch((url) => {
    if (url.includes("/models?")) return jsonRes(200, { models: [
      { name: "models/gemini-3.8-flash-lite-tts", supportedGenerationMethods: ["generateContent"] },
      { name: "models/gemini-4-hydrogen", supportedGenerationMethods: ["generateContent"] },
    ] });
    return jsonRes(200, { candidates: [{ content: { parts: [{ inlineData: { data: pcm, mimeType: "audio/L16;codec=pcm;rate=24000" } }] } }] });
  });
  const r = await suaraAI("Emosi itu gelombang badan.");
  assert.match(r.sumber, /Suara AI Saka \(Gemini/);
  assert.equal(r.audio.type, "audio/wav");
  const gen = panggilan.find((c) => c.url.includes("generateContent"));
  assert.match(gen.url, /flash-lite-tts/);
  assert.match(gen.init.body, /"responseModalities":\["AUDIO"\]/);
  assert.equal(gen.init.headers.Authorization, undefined, "key AQ. tidak dikirim Bearer");
  store.delete("belajar-psikologi-ai-keys-v1");

  // Aturan user: suara hanya di materi, tidak pernah di soal/pilihan jawaban.
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
  assert.equal((app.match(/<Dengarkan /g) ?? []).length, 3, "penjelasan, diktat, studi kasus");
  const quiz = app.slice(app.indexOf("function QuizStep"), app.indexOf("export function Runner"));
  assert.doesNotMatch(quiz, /Dengarkan|speechSynthesis|suaraAI/, "soal dan pilihan jawaban tanpa suara");
  const ujian = app.slice(app.indexOf("function ExamRunner"), app.indexOf("function TargetCard"));
  assert.doesNotMatch(ujian, /Dengarkan/, "ujian tanpa suara");
  // Selesai tidak keluar: lanjut langsung beralur.
  assert.match(app, /LANJUT LANGSUNG/);
  assert.match(app, /onLanjut=\{\(\) => buka\(langkahSesudahPertemuan/, "lanjut persis sesudah pelajaran ini, bukan ke yang paling awal");
  assert.doesNotMatch(app, /langkahDari/, "jalan lama yang mengembalikan user ke awal sudah dibuang");
  assert.match(app, /belajar-psikologi-posisi-v1/, "posisi terakhir diingat");
  assert.match(app, /TETAP terpasang di belakang/, "daftar pelajaran tidak ditutup saat pelajaran dibuka");
  assert.doesNotMatch(app, /onClick=\{onClose\}>LANJUT KE LANGKAH BERIKUTNYA/, "tombol lanjut tidak boleh menutup");
});

/* --- AI bawaan Saka di server Vercel (2026-12-21 malam) ---
   Pemilik: "kalo pengguna ga punya api key pake api key aku aja taro di
   envo vercel ... respon yang bener dan jangan terlalu lama", lalu tiga
   key gratis dipakai bergantian, tidak dibatasi ketat. Key uji palsu +
   respons Google simulasi; key asli tidak pernah diminta. */
const { handlerSaka, resetUntukTes, aturBatasUntukTes } = await import("../api/_saka-core.js");
const KEY_UJI = ["AQ.UjiPalsuSatu123456", "AQ.UjiPalsuDua1234567", "AQ.UjiPalsuTiga123456"];
const pasangEnv = (keys) => {
  ["GEMINI_API_KEY", "GEMINI_API_KEY_1", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GEMINI_MODEL"].forEach((n) => delete process.env[n]);
  keys.forEach((k, i) => { process.env[`GEMINI_API_KEY_${i + 1}`] = k; });
  resetUntukTes();
};
const panggilServer = async ({ method = "POST", body = { message: "kenapa aku marah terus?", context: "", history: [] }, headers = {} } = {}) => {
  const req = { method, body, headers: { host: "belajar-psikologi.vercel.app", "x-forwarded-for": "1.2.3.4", ...headers } };
  const res = { statusCode: 0, setHeader() {}, end(t) { this.teks = t; } };
  await handlerSaka(req, res);
  return { status: res.statusCode, data: JSON.parse(res.teks || "{}"), teks: res.teks };
};

test("AI bawaan belum dipasang: jujur, dan krisis tetap dijawab manusiawi", async () => {
  pasangEnv([]);
  assert.deepEqual((await panggilServer({ method: "GET" })).data, { bawaan: false });
  const r = await panggilServer();
  assert.equal(r.status, 503); assert.equal(r.data.kode, "belum_dipasang");
  const krisis = await panggilServer({ body: { message: "aku ingin mati saja", context: "", history: [] } });
  assert.equal(krisis.status, 200);
  assert.match(krisis.data.reply, /SEJIWA/); assert.match(krisis.data.reply, /119/); assert.match(krisis.data.reply, /112/);
});

test("tiga key bergantian tiap pertanyaan, model di-cache, key tidak pernah bocor", async () => {
  pasangEnv(KEY_UJI);
  assert.deepEqual((await panggilServer({ method: "GET" })).data, { bawaan: true });
  const panggilan = pasangFetch((url) => url.includes("/models?") ? jsonRes(200, DAFTAR) : gOk("Emosi itu gelombang, bukan perintah. Satu jeda hari ini."));
  const hasil = [];
  for (let n = 0; n < 4; n++) hasil.push(await panggilServer());
  assert.ok(hasil.every((r) => r.status === 200 && /gelombang/.test(r.data.reply)));
  const gen = panggilan.filter((c) => c.url.includes("generateContent"));
  assert.deepEqual(gen.map((c) => c.init.headers["x-goog-api-key"]), [KEY_UJI[0], KEY_UJI[1], KEY_UJI[2], KEY_UJI[0]],
    "bergantian 1-2-3-1 supaya hemat");
  assert.equal(panggilan.filter((c) => c.url.includes("/models?")).length, 3,
    "daftar model tiap key sekali lalu di-cache: pertanyaan biasa satu panggilan, tidak lama");
  assert.match(gen[0].url, /flash-lite/, "model ringan cepat dulu");
  assert.match(gen[0].init.body, /"thinkingLevel":"low"/, "berpikir diringankan");
  assert.match(gen[0].init.body, /systemInstruction.*Saka, serigala guru psikologi/s, "prompt dikunci server");
  assert.match(gen[0].init.body, /jangan mendiagnosis/, "guru, bukan klinis");
  for (const r of hasil) for (const k of KEY_UJI) assert.ok(!r.teks.includes(k), "key tidak sampai browser");
  for (const c of panggilan) { assert.ok(!c.url.includes("AQ."), "key tidak masuk URL"); assert.equal(c.init.headers.Authorization, undefined); }
});

test("kena kuota 429 langsung pindah key; key ditolak semua dijawab jujur tanpa bocor", async () => {
  pasangEnv(KEY_UJI);
  const panggilan = pasangFetch((url, init) => {
    if (url.includes("/models?")) return jsonRes(200, DAFTAR);
    if (init.headers["x-goog-api-key"] === KEY_UJI[0]) return gErr(429, "RESOURCE_EXHAUSTED", "per day limit exceeded");
    return gOk("Duduk sini. Kita pelan-pelan.");
  });
  const r = await panggilServer();
  assert.equal(r.status, 200); assert.match(r.data.reply, /pelan-pelan/);
  const gen = panggilan.filter((c) => c.url.includes("generateContent"));
  assert.deepEqual(gen.map((c) => c.init.headers["x-goog-api-key"]), [KEY_UJI[0], KEY_UJI[1]], "429 pindah key, bukan mati");

  pasangEnv(KEY_UJI);
  pasangFetch(() => gErr(400, "INVALID_ARGUMENT", "API key not valid.", "API_KEY_INVALID"));
  const ditolak = await panggilServer();
  assert.equal(ditolak.status, 502); assert.equal(ditolak.data.kode, "key_ditolak");
  assert.match(ditolak.data.pesan, /bukan salahmu/);
  for (const k of KEY_UJI) assert.ok(!ditolak.teks.includes(k));
});

test("perlindungan dasar saja: pesan kepanjangan, asal asing, rem bot longgar", async () => {
  pasangEnv(KEY_UJI);
  pasangFetch((url) => url.includes("/models?") ? jsonRes(200, DAFTAR) : gOk("Baik."));
  assert.equal((await panggilServer({ body: { message: "a".repeat(2001), context: "", history: [] } })).status, 400);
  assert.equal((await panggilServer({ headers: { origin: "https://situs-orang-lain.example" } })).status, 403);
  assert.equal((await panggilServer({ headers: { origin: "https://belajar-psikologi.vercel.app" } })).status, 200);
  // Manusia tidak menyentuhnya: 10/menit lolos, yang ke-11 direm.
  pasangEnv(KEY_UJI);
  pasangFetch((url) => url.includes("/models?") ? jsonRes(200, DAFTAR) : gOk("Baik."));
  let terakhir;
  for (let n = 0; n < 11; n++) terakhir = await panggilServer();
  assert.equal(terakhir.status, 429); assert.equal(terakhir.data.kode, "terlalu_cepat");
  assert.equal((await panggilServer({ headers: { "x-forwarded-for": "5.6.7.8" } })).status, 200, "IP lain tidak ikut kena");
  pasangEnv([]);
});

test("aplikasi: tanpa key ke AI bawaan, belum aktif ke mode lokal, key pengguna nomor satu", async () => {
  store.delete("belajar-psikologi-ai-keys-v1");
  let panggilan = pasangFetch((url) => {
    assert.equal(url, "/api/saka", "browser hanya bicara ke server aplikasi");
    return jsonRes(200, { reply: "Jawaban AI bawaan: jeda dulu, baru pilih kata." });
  });
  assert.match((await askSaka({ message: "aku marah", context: "", history: [] })).reply, /AI bawaan/);
  assert.equal(modeSaka().sumber, "bawaan");

  pasangFetch(() => jsonRes(503, { kode: "belum_dipasang", pesan: "belum" }));
  assert.match((await askSaka({ message: "siapa presiden prancis tahun 1870", context: "", history: [] })).reply,
    /mode lokal, bukan AI/, "belum dipasang jatuh ke lokal berlabel, bukan error");

  pasangFetch(() => jsonRes(429, { kode: "terlalu_cepat", pesan: "Pelan-pelan ya." }));
  await assert.rejects(() => askSaka({ message: "halo", context: "", history: [] }), /Pelan-pelan/,
    "rem pengaman ditampilkan apa adanya, tidak disamarkan jadi lokal");

  store.set("belajar-psikologi-ai-keys-v1", JSON.stringify([{
    id: 1, key: "AQ." + "UjiPalsu".repeat(6), provider: "gemini", model: "gemini-4-hydrogen",
    models: ["gemini-4-hydrogen"], ok: true, aktif: true, title: "Terhubung", testedAt: "",
  }]));
  panggilan = pasangFetch(() => gOk("Jawaban dari key-mu sendiri."));
  assert.match((await askSaka({ message: "aku cemas", context: "", history: [] })).reply, /key-mu sendiri/);
  assert.ok(panggilan.every((c) => c.url.includes("generativelanguage.googleapis.com")),
    "key pengguna didahulukan dan langsung ke providernya, server aplikasi tidak disentuh");
  store.delete("belajar-psikologi-ai-keys-v1");
});

test("404 berderet tidak mematikan Saka: model ke-11 yang jalan tetap ditemukan (keluhan 2026-12-21)", async () => {
  const models = Array.from({ length: 10 }, (_, i) => ({ name: `models/gemini-3.${9 - i}-flash-lite`, supportedGenerationMethods: ["generateContent"] }));
  models.push({ name: "models/gemini-2.5-flash", supportedGenerationMethods: ["generateContent"] });
  pasangFetch((url) => {
    if (url.includes("/models?")) return jsonRes(200, { models });
    if (url.includes("2.5-flash")) return gOk("OK");
    return gErr(404, "NOT_FOUND", "model not found for API version");
  });
  const r = await testGeminiKey("AQ." + "UjiPalsu".repeat(6));
  assert.equal(r.ok, true, `batas lama 8 model menampilkan 404 ini ke user: ${r.title}`);
  assert.equal(r.model, "gemini-2.5-flash");
  // Nama stabil didahulukan dari preview/snapshot yang sering 404.
  const urut = rankModels([
    { name: "models/gemini-3.5-flash-lite-preview", supportedGenerationMethods: ["generateContent"] },
    { name: "models/gemini-3.5-flash-lite", supportedGenerationMethods: ["generateContent"] },
    { name: "tunedModels/gemini-3.5-flash-lite", supportedGenerationMethods: ["generateContent"] },
  ]);
  assert.equal(urut[0], "gemini-3.5-flash-lite");
  assert.ok(!urut.some((m) => m.includes("/")), "id bergaris miring selalu 404, disingkirkan");
});

test("AI bawaan cepat tapi bukan asal: model lambat dilewati, tenggat menutup isi jawaban (keluhan 2026-12-22: 88-128 detik)", async () => {
  // Model pertama menggantung: sesudah tunda singkat model ringan
  // berikutnya ditanya dan jawabannya dipakai, bukan menunggu 2 menit.
  pasangEnv([KEY_UJI[0]]);
  aturBatasUntukTes({ tundaCadangan: 50, percobaan: 5000, tenggat: 8000 });
  const panggilan = pasangFetch((url, init) => {
    if (url.includes("/models?")) return jsonRes(200, DAFTAR);
    if (url.includes("flash-lite"))
      return new Promise((_, tolak) => init.signal.addEventListener("abort",
        () => tolak(Object.assign(new Error("aborted"), { name: "AbortError" }))));
    return gOk("Jeda dulu, baru pilih. Satu langkah kecil malam ini.");
  });
  const mulai = Date.now();
  const r = await panggilServer();
  assert.equal(r.status, 200);
  assert.match(r.data.reply, /langkah kecil/);
  assert.ok(Date.now() - mulai < 3000, "model menggantung tidak menahan jawaban");
  const gen = panggilan.filter((c) => c.url.includes("generateContent"));
  assert.equal(gen.length, 2, "model cadangan ikut ditanya");
  // Ringkas bukan ngawur: batas kata + aturan kebenaran + token kecil.
  assert.match(gen[0].init.body, /maksimal 110 kata/);
  assert.match(gen[0].init.body, /Ringkas bukan asal/);
  assert.match(gen[0].init.body, /"maxOutputTokens":340/);

  // Header datang tapi isi jawaban menggantung: tenggat tetap menahan
  // (bug lama: timer berhenti di header, jawaban 128 detik).
  pasangEnv([KEY_UJI[0]]);
  aturBatasUntukTes({ tundaCadangan: 60000, percobaan: 150, tenggat: 3000 });
  pasangFetch((url) => url.includes("/models?")
    ? jsonRes(200, DAFTAR)
    : { ok: true, status: 200, json: () => new Promise(() => {}) });
  const mulai2 = Date.now();
  const lama = await panggilServer();
  assert.equal(lama.status, 504);
  assert.equal(lama.data.kode, "lama");
  assert.ok(Date.now() - mulai2 < 3500, "isi menggantung tetap diputus tenggat");

  // Di aplikasi: AI bawaan lama sekali dikatakan apa adanya, tidak
  // diam-diam diganti mode lokal.
  store.delete("belajar-psikologi-ai-keys-v1");
  pasangFetch(() => { throw Object.assign(new Error("aborted"), { name: "AbortError" }); });
  await assert.rejects(() => askSaka({ message: "halo", context: "", history: [] }), /lama sekali/);
  pasangEnv([]);
});

test("ikon PWA Saka asli + status bar menyatu latar (keluhan 2026-12-22: ikon bukan Saka, strip warna di atas jelek)", async () => {
  const akar = new URL("..", import.meta.url).pathname;
  const baca = (f) => readFileSync(join(akar, f), "utf8");
  // Ikon dibuat dari piksel Saka asli (saka.webp aplikasi), bukan huruf S.
  const { SAKA_ICON } = await import("../scripts/saka-icon-data.mjs");
  assert.equal(SAKA_ICON.size, 512);
  assert.equal(Buffer.from(SAKA_ICON.palette, "base64").length, 256 * 4, "palet RGBA 256 warna");
  const { inflateSync } = await import("node:zlib");
  assert.equal(inflateSync(Buffer.from(SAKA_ICON.indices, "base64")).length, 512 * 512, "indeks piksel Saka utuh");
  const pembuat = baca("scripts/generate-icons.mjs");
  assert.match(pembuat, /saka-icon-data/, "pembuat ikon memakai data Saka");
  assert.doesNotMatch(pembuat, /Huruf "S"/, "ikon huruf lama tidak kembali");
  for (const nama of ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"])
    assert.match(pembuat, new RegExp(nama.replace(".", "\\.")), nama);
  // Status bar = latar aplikasi, terang dan gelap, di semua tempat.
  const manifest = JSON.parse(baca("public/manifest.webmanifest"));
  assert.equal(manifest.theme_color, "#f3f0fc", "theme manifest menyatu --bg terang");
  assert.equal(manifest.background_color, "#f3f0fc", "splash menyatu --bg terang");
  assert.ok(manifest.icons.some((i) => i.purpose === "maskable"), "maskable ada");
  const html = baca("index.html");
  assert.match(html, /theme-color" media="\(prefers-color-scheme: light\)" content="#f3f0fc"/);
  assert.match(html, /theme-color" media="\(prefers-color-scheme: dark\)" content="#191427"/);
  assert.doesNotMatch(html, /theme-color" content="#6d4bc4"/, "strip ungu tua lama tidak kembali");
  const tema = baca("src/theme.css");
  assert.match(tema, /--bg: #f3f0fc/, "--bg terang sama dengan status bar");
  assert.match(tema, /--bg: #191427/, "--bg gelap sama dengan status bar");
  assert.match(baca("src/main.tsx"), /samakanStatusBar/, "status bar mengikuti mode HP");
});

test("peta jalur berkelok + gerbang ujian + pas HP (permintaan 2026-12-23: dibuat seru seperti Bahasa Inggris)", () => {
  const akar = new URL("..", import.meta.url).pathname;
  const baca = (f) => readFileSync(join(akar, f), "utf8");
  const app = baca("src/App.tsx");
  assert.match(app, /function PetaJalur/, "tab Peta adalah peta jalur node berkelok");
  assert.match(app, /Kamu di sini/, "Saka + Kamu di samping node saat ini");
  assert.match(app, /Titik mulai/, "jalur dibaca dari bawah ke atas");
  assert.match(app, /ujianLulus\(s, ci\) && ci >= terjauh|!ujianLulus\(s, ci\) && ci >= terjauh/,
    "gerbang ujian 70% membuka mata kuliah berikutnya, progres lama tidak ditagih mundur");
  assert.match(app, /Ulasan dulu, baru coba lagi/, "belum lulus dapat ulasan, bukan hukuman");
  assert.match(app, /COBA LAGI UJIAN INI/, "boleh coba lagi");
  assert.match(app, /Baru saja diajarkan, sekarang coba/, "materi diajarkan dulu, label ingatan hanya pengulangan");
  assert.doesNotMatch(app, /truncate text-xs font-extrabold/, "judul layar soal tidak dipotong");
  const html = baca("index.html");
  assert.match(html, /maximum-scale=1/, "viewport dikunci pas HP, tidak auto-zoom");
  assert.match(baca("src/theme.css"), /overflow-x: clip/, "tidak ada geser kanan-kiri / sisi kepotong");
});
