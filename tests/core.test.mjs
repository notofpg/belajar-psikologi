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
  assert.equal(VIDEO_YT.length, 33);
  const ids = new Set(VIDEO_YT.map((v) => v.id));
  assert.equal(ids.size, 33, "tidak ada video duplikat");
  for (const v of VIDEO_YT) {
    assert.match(v.id, /^[A-Za-z0-9_-]{11}$/, v.judul);
    assert.ok(v.judul.length > 10 && v.kanal && (v.detik === 0 || v.detik > 60) /* 0 = durasi tidak diberikan YouTube saat dicek, tidak ditampilkan */, v.id);
    assert.equal(v.poin.length, 3, v.id);
    assert.ok(v.kenapa.length > 15 && v.refleksi.length > 10, v.id);
    assert.ok(v.bab.length >= 1 && v.bab.every((b) => CHAPTERS.some((c) => c.id === b)), `${v.id}: bab terkait nyata`);
  }
  assert.ok(VIDEO_YT.some((v) => v.bahasa === "Indonesia") && VIDEO_YT.some((v) => v.bahasa === "Inggris"));
  const punya = CHAPTERS.filter((c) => VIDEO_YT.some((v) => v.bab.includes(c.id)));
  assert.ok(punya.length >= 30, `langkah video tidak Saka semua: ${punya.length}/36 mata kuliah punya video sungguhan`);
  // Tugas Saka (2026-12-21): TIAP video Inggris punya video rangkuman
  // Bahasa Indonesia buatan Saka; video Indonesia tidak perlu.
  for (const v of VIDEO_YT.filter((x) => x.bahasa === "Inggris")) {
    const r = RANGKUMAN_SAKA[v.id];
    assert.ok(r && r.judul.length > 8 && r.adegan.length >= 5, `${v.id}: rangkuman Saka ada`);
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
