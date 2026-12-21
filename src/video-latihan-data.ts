// Data Video Kuliah & Latihan Variasi: diagram papan tiap bab, isian singkat,
// istilah untuk cocokkan konsep, dan kartu pilah emosi-pikiran-tindakan.
// Isi video sendiri diambil dari kurikulum asli (curriculum.ts) supaya satu
// sumber: materi, contoh nyata, dan latihan yang sama dengan pelajarannya.

import { DIAGRAM2, ISIAN2, ISTILAH2 } from "./kurikulum-lanjutan-data";

export interface Diagram { judul: string; simpul: string[]; keterangan: string }

const DIAGRAM_DASAR: Record<string, Diagram> = {
  pengantar: { judul: "Tiga hal di dalam dirimu", simpul: ["Kejadian", "Pikiran", "Perasaan", "Jeda", "Tindakan"], keterangan: "Pikiran dan perasaan tidak sama dengan tindakan. Di jeda itulah kendali diri tinggal." },
  otak: { judul: "Otak cepat lawan otak pelan", simpul: ["Pemicu", "Otak cepat: mau sekarang", "Jeda 10 menit", "Otak pelan ikut menimbang", "Pilihan sadar"], keterangan: "Jeda memberi waktu supaya rem otak sempat ikut bicara." },
  kognitif: { judul: "Dari kejadian ke reaksi", simpul: ["Kejadian", "Pikiran otomatis", "Periksa buktinya", "Tafsir yang adil", "Reaksi baru"], keterangan: "Bukan kejadiannya saja, tafsirmu ikut menentukan rasanya." },
  emosi: { judul: "Gelombang emosi", simpul: ["Pemicu", "Emosi naik", "Puncak", "Sebut namanya + napas", "Turun, lalu pilih"], keterangan: "Emosi itu cuaca: datang, memuncak, lalu lewat kalau tidak dipanasi." },
  kepribadian: { judul: "Sifat bukan vonis", simpul: ["Sifat bawaan", "Kebiasaan harian", "Bukti kecil", "Jati diri baru"], keterangan: "Kamu membangun 'aku orang yang…' dari bukti kecil yang diulang." },
  perkembangan: { judul: "Hidup bertahap", simpul: ["Masa kecil", "Masa muda", "Dewasa", "Orang tua menua", "Tetap bisa berubah"], keterangan: "Tiap tahap punya tugasnya. Terlambat menurut orang bukan berarti gagal." },
  sosial: { judul: "Pengaruh orang lain", simpul: ["Lihat orang lain", "Membandingkan", "Iri / ikut-ikutan", "Sadar permainannya", "Langkahmu sendiri"], keterangan: "Bandingkan dengan dirimu kemarin, bukan panggung orang lain." },
  abnormal: { judul: "Wajar atau perlu bantuan?", simpul: ["Sedih / cemas", "Berapa lama?", "Mengganggu hidup?", "Ada pikiran menyakiti diri?", "Cari bantuan manusia"], keterangan: "Minta bantuan itu tanda perlu ditolong, bukan tanda lemah. SEJIWA 119 tekan 8, darurat 112." },
  konseling: { judul: "Mendengar yang menolong", simpul: ["Dengarkan", "Jangan langsung menasihati", "Pantulkan rasanya", "Tanya pelan-pelan", "Tahu batasmu"], keterangan: "Teman yang baik mendengar. Terapis menangani gangguan." },
  positif: { judul: "Bahagia yang dilatih", simpul: ["Perhatikan yang ada", "Syukur yang nyata", "Pakai kekuatanmu", "Makna hari ini"], keterangan: "Bahagia bukan cuma menunggu sukses besar." },
  kebiasaan: { judul: "Lingkaran kebiasaan", simpul: ["Pemicu", "Keinginan", "Tindakan", "Hadiah", "Diulang jadi otomatis"], keterangan: "Putus lingkarannya di pemicu dan lingkungannya, bukan cuma niat." },
  stoik: { judul: "Dikotomi kendali", simpul: ["Kejadian", "Di tanganku?", "Ya: kerjakan", "Tidak: lepaskan", "Tenang"], keterangan: "Sebagian hal di tangan kita, sebagian tidak. Energi untuk kolom pertama." },
  riset: { judul: "Membaca klaim seperti ilmuwan", simpul: ["Klaim", "Buktinya apa?", "Korelasi atau sebab?", "Siapa yang jualan?", "Baru percaya"], keterangan: "Berbaju ilmiah belum tentu ilmiah." },
  sistem: { judul: "Empat hal yang kamu pegang", simpul: ["Jeda sebelum bertindak", "Uang: tunda 24 jam", "Malam yang dimenangkan", "Sistem harian 3 baris", "Diulang besok"], keterangan: "Sistem kecil yang diulang mengalahkan semangat besar satu hari." },
};

export interface Isian { soal: string; terima: string[]; jawab: string; kenapa: string }

// Isian singkat: ketik sendiri, bukan memilih. Diterima bila mengandung
// kata kunci yang benar (bahasa bebas, tidak harus persis).
const ISIAN_DASAR: Record<string, Isian[]> = {
  pengantar: [
    { soal: "\"Aku ini memang orang gagal\" — itu bukan fakta, itu sebuah ______ yang belum tentu benar.", terima: ["pikiran", "tafsir", "kalimat"], jawab: "pikiran", kenapa: "Pikiran adalah kalimat di kepala. Ia bisa diperiksa buktinya." },
    { soal: "Saat emosi memuncak, langkah pertama sebelum bertindak adalah ______.", terima: ["jeda", "napas", "berhenti", "diam sebentar", "sebut"], jawab: "jeda (napas, sebut nama emosinya)", kenapa: "Keputusan di puncak emosi biasanya disesali." },
  ],
  otak: [
    { soal: "Dopamin lebih tepat mendorong rasa ______ dan mengejar hadiah, bukan sekadar rasa senang.", terima: ["mau", "keinginan", "ingin", "penasaran"], jawab: "mau / keinginan", kenapa: "Mau belum tentu suka. Kamu bisa terus scroll padahal sudah tidak menikmati." },
    { soal: "Kurang ______ membuat rem otak lemah dan emosi lebih gampang meledak.", terima: ["tidur"], jawab: "tidur", kenapa: "Memperbaiki tidur sering memperbaiki emosi lebih cepat dari nasihat." },
  ],
  kognitif: [
    { soal: "Kalimat cepat di kepala yang muncul sebelum sempat diperiksa disebut pikiran ______.", terima: ["otomatis"], jawab: "otomatis", kenapa: "Ia cepat dan terasa seperti fakta, padahal baru dugaan." },
    { soal: "\"Dua kali gagal, berarti aku tidak akan pernah bisa\" — pikiran itu harus ______ buktinya.", terima: ["diperiksa", "periksa", "diuji", "dicek", "cek"], jawab: "diperiksa", kenapa: "Dua kegagalan adalah data tentang dua tes, bukan vonis seumur hidup." },
  ],
  emosi: [
    { soal: "Menyebut \"aku sedang cemas\" membantu otak ______ emosi itu.", terima: ["menenangkan", "tenang", "mengenali", "menurunkan", "redam"], jawab: "mengenali dan menenangkan", kenapa: "Ini disebut affect labeling, dan ada risetnya." },
    { soal: "Emosi kuat itu seperti gelombang: datang, ______, lalu lewat.", terima: ["memuncak", "puncak", "naik", "kuat"], jawab: "memuncak", kenapa: "Tunggu puncaknya turun, baru pilih tindakan." },
  ],
  kepribadian: [
    { soal: "Introvert bukan berarti tidak bisa bicara; ia mengisi tenaga dengan ______.", terima: ["sendiri", "tenang", "istirahat", "sepi", "me time"], jawab: "waktu sendiri / tenang", kenapa: "Introvert soal dari mana tenaga datang, bukan soal kemampuan." },
    { soal: "\"Aku belum bisa\" lebih menolong daripada \"aku tidak bisa\" karena kemampuan bisa ______.", terima: ["dilatih", "latih", "dipelajari", "belajar", "berubah"], jawab: "dilatih", kenapa: "Growth mindset: nyata, tapi tetap butuh latihan dan strategi." },
  ],
  perkembangan: [
    { soal: "Orang tua menua tidak bisa kamu kontrol; yang di tanganmu adalah apa yang kamu lakukan ______ ini.", terima: ["hari", "sekarang", "saat"], jawab: "hari", kenapa: "Hadir hari ini lebih nyata dari sukses besar yang masih di angan." },
    { soal: "Otak dewasa tetap bisa berubah lewat ______ kecil yang membosankan.", terima: ["pengulangan", "diulang", "latihan", "kebiasaan", "ulang"], jawab: "pengulangan", kenapa: "5 menit tiap hari mengalahkan 5 jam sekali lalu berhenti." },
  ],
  sosial: [
    { soal: "Kamu membandingkan belakang layar hidupmu dengan ______ orang lain.", terima: ["panggung", "depan", "tampilan", "posting", "highlight"], jawab: "panggung", kenapa: "Yang dipamerkan orang bukan seluruh hidupnya." },
    { soal: "Iri yang dibaca dengan benar memberi tahu apa yang sebenarnya kamu ______.", terima: ["inginkan", "mau", "ingin", "tuju", "harapkan"], jawab: "inginkan", kenapa: "Iri itu data, bukan vonis. Terjemahkan jadi satu langkah kecil." },
  ],
  abnormal: [
    { soal: "Layanan SEJIWA Kemenkes: telepon ______ lalu tekan 8.", terima: ["119"], jawab: "119", kenapa: "Darurat 112. Simpan dua nomor ini." },
    { soal: "Aplikasi ini tempat belajar, bukan pengganti ______ atau terapi.", terima: ["psikolog", "profesional", "terapis", "dokter"], jawab: "psikolog", kenapa: "Diagnosis hanya oleh profesional yang memeriksa langsung." },
  ],
  konseling: [
    { soal: "Mendengar aktif artinya jangan langsung ______; dengarkan dan pantulkan dulu rasanya.", terima: ["menasihati", "nasihat", "menghakimi", "memotong", "menyela", "ceramah"], jawab: "menasihati / menghakimi", kenapa: "Orang yang merasa didengar lebih bisa berpikir jernih." },
    { soal: "Teman yang baik menemani; ______ yang menangani gangguan.", terima: ["terapis", "psikolog", "profesional"], jawab: "terapis / psikolog", kenapa: "Tahu batas itu juga bentuk menolong." },
  ],
  positif: [
    { soal: "Syukur yang nyata itu spesifik: bukan \"aku bersyukur segalanya\", tapi menyebut satu hal ______ hari ini.", terima: ["kecil", "nyata", "spesifik", "konkret", "baik"], jawab: "kecil dan nyata", kenapa: "Yang spesifik terasa. Yang umum cuma lewat." },
    { soal: "Flow adalah lupa waktu yang sehat saat tantangan seimbang dengan ______mu.", terima: ["kemampuan", "bisa", "keahlian", "skill"], jawab: "kemampuan", kenapa: "Terlalu mudah bosan, terlalu sulit cemas. Di tengahnya flow." },
  ],
  kebiasaan: [
    { soal: "Lingkaran kebiasaan: pemicu → keinginan → tindakan → ______.", terima: ["hadiah", "imbalan", "reward", "enak"], jawab: "hadiah", kenapa: "Hadiah yang membuat otak mengulanginya lagi." },
    { soal: "Nafsu berteriak \"sekarang\". Jawaban terkuat bukan \"tidak\", tapi \"______\".", terima: ["nanti", "tunda", "sebentar", "10 menit", "besok"], jawab: "nanti", kenapa: "Keinginan yang ditunda biasanya mengecil." },
  ],
  stoik: [
    { soal: "Dikotomi kendali: memisahkan yang bisa kamu ______ dari yang tidak.", terima: ["kontrol", "kendalikan", "atur", "kuasai"], jawab: "kontrol", kenapa: "Energimu untuk kolom pertama saja." },
    { soal: "Memento mori yang sehat: ingat waktu ______ , jadi hari ini tidak dibuang.", terima: ["terbatas", "singkat", "sebentar", "habis", "tidak lama"], jawab: "terbatas", kenapa: "Bahan bakar, bukan rantai." },
  ],
  riset: [
    { soal: "Dua hal bergerak bersama belum tentu satu ______ yang lain.", terima: ["menyebabkan", "sebab", "penyebab", "akibat"], jawab: "menyebabkan", kenapa: "Korelasi bukan sebab-akibat." },
    { soal: "Klaim berbaju ilmiah tanpa bukti yang bisa diuji disebut ______.", terima: ["pseudosains", "pseudo", "abal", "jualan"], jawab: "pseudosains", kenapa: "Tanya selalu: buktinya apa, bisa diuji tidak?" },
  ],
  sistem: [
    { soal: "Satu hari kambuh setelah 12 hari berhasil adalah ______, bukan vonis.", terima: ["data", "pelajaran", "kemajuan", "informasi", "pemicu"], jawab: "data", kenapa: "Yang membedakan orang berubah: cepat bangkit tanpa drama." },
    { soal: "Malam yang kamu menangkan dimulai dari HP yang berhenti ______ tidur, bukan sampai ketiduran.", terima: ["sebelum", "30 menit", "jauh"], jawab: "sebelum", kenapa: "Desain lingkungannya, tekadmu jarang dibutuhkan." },
  ],
};

// Istilah glosarium per bab untuk Cocokkan Konsep (nama harus sama persis
// dengan GLOSARIUM di kuliah-data.ts).
const ISTILAH_DASAR: Record<string, string[]> = {
  pengantar: ["Emosi", "Kognitif", "Mindfulness", "Hipotesis"],
  otak: ["Dopamin", "Memori kerja", "Perhatian (atensi)", "Pavlov / pengondisian klasik"],
  kognitif: ["Pikiran otomatis", "Bias konfirmasi", "Reframing", "Tafsir (appraisal)"],
  emosi: ["Affect labeling", "Emosi", "Ruminasi", "Self-compassion"],
  kepribadian: ["Growth mindset", "Zona nyaman", "Self-compassion", "Kebiasaan"],
  perkembangan: ["Zona nyaman", "Growth mindset", "Mindfulness", "Kebiasaan"],
  sosial: ["Asertif", "Empati", "Bias konfirmasi", "Doomscrolling"],
  abnormal: ["Ruminasi", "Emosi", "Self-compassion", "Paparan bertahap"],
  konseling: ["Empati", "Asertif", "Mindfulness", "Reframing"],
  positif: ["Mindfulness", "Self-compassion", "Growth mindset", "Zona nyaman"],
  kebiasaan: ["Kebiasaan", "Dopamin", "Tunda keinginan", "Pengondisian operan"],
  stoik: ["Dikotomi kendali", "Memento mori", "Amor fati", "Mindfulness"],
  riset: ["Korelasi", "Pseudosains", "Plasebo", "Eksperimen"],
  sistem: ["Kebiasaan", "Tunda keinginan", "Doomscrolling", "Dikotomi kendali"],
};

export type PilahKategori = "Emosi" | "Pikiran" | "Tindakan";
export const PILAH: { teks: string; kategori: PilahKategori }[] = [
  { teks: "Dada panas, tangan gemetar", kategori: "Emosi" },
  { teks: "\"Dia memang sengaja menghinaku\"", kategori: "Pikiran" },
  { teks: "Tarik napas, tulis dulu di catatan", kategori: "Tindakan" },
  { teks: "Cemas sebelum bicara", kategori: "Emosi" },
  { teks: "\"Aku tidak akan pernah bisa\"", kategori: "Pikiran" },
  { teks: "Cas HP di luar kamar", kategori: "Tindakan" },
  { teks: "Iri melihat teman sukses", kategori: "Emosi" },
  { teks: "\"Umur segini belum jadi apa-apa\"", kategori: "Pikiran" },
  { teks: "Belajar 10 menit malam ini", kategori: "Tindakan" },
  { teks: "Malas dan lelah", kategori: "Emosi" },
  { teks: "\"Percuma, besok saja\"", kategori: "Pikiran" },
  { teks: "Bangun, cuci muka, mulai 5 menit", kategori: "Tindakan" },
  { teks: "Sedih mengingat orang tua", kategori: "Emosi" },
  { teks: "\"Waktuku pasti habis duluan\"", kategori: "Pikiran" },
  { teks: "Temani ayah ngobrol hari ini", kategori: "Tindakan" },
  { teks: "Keinginan beli sekarang juga", kategori: "Emosi" },
  { teks: "\"Diskon ini tidak akan datang lagi\"", kategori: "Pikiran" },
  { teks: "Tunda 24 jam, putuskan besok", kategori: "Tindakan" },
];

export const DIAGRAM: Record<string, Diagram> = { ...DIAGRAM_DASAR, ...DIAGRAM2 };
export const ISIAN: Record<string, Isian[]> = { ...ISIAN_DASAR, ...ISIAN2 };
export const ISTILAH_BAB: Record<string, string[]> = { ...ISTILAH_DASAR, ...ISTILAH2 };
