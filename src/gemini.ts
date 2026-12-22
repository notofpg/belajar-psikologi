// Integrasi Gemini untuk Belajar Psikologi standalone.
// Pengguna cukup menempel API key dari Google AI Studio — tanpa nama key,
// tanpa nama model. Mendukung format lama "AIza…" dan format baru "AQ.…"
// (authorization key; Google menegaskan keduanya dikirim lewat header
// x-goog-api-key ke generativelanguage.googleapis.com, JANGAN Authorization:
// Bearer — AQ. yang dikirim sebagai Bearer ditolak 401). Prefix bukan bukti
// valid: koneksi selalu diuji nyata (daftar model + generateContent kecil).
// Key tidak pernah ditulis ke log, kode sumber, URL, atau repository.
//
// Pelajaran dari keluhan user 2026-12-21 ("AI belum berfungsi padahal sudah
// dipasang api key", "lama banget jawabnya"):
// 1. Daftar model Google memuat model yang TIDAK bisa dipakai key gratis
//    (kuota limit: 0, model berbayar/preview) dan kuota gratis dihitung
//    PER MODEL per proyek. Kode lama berhenti di 429/400 pertama, jadi satu
//    model yang kena kuota membuat seluruh AI terasa mati. Sekarang
//    429/404/400-model/5xx turun ke model berikutnya; yang berhenti hanya
//    error key sungguhan (API_KEY_INVALID, 401, 403).
// 2. Isi error Google dulu dibuang, jadi diagnosisnya menebak. Sekarang
//    reason/status/pesan Google dibaca dan diterjemahkan: penyebab persis
//    + cara membetulkan, dalam bahasa Indonesia.
// 3. Model baru "berpikir" lama secara bawaan. Untuk guru Saka berpikirnya
//    diringankan (2.5 Flash: thinkingBudget 0; Gemini 3/4: thinkingLevel
//    low), jawaban dibatasi, dan bila model menolak setelan itu (400)
//    permintaan diulang polos sekali — cepat tanpa gampang gagal.
// 4. pageSize 100 bisa memotong daftar model; sekarang 1000 + pagination.

export type KeyFormat = "AIza" | "AQ" | "lain";

export function detectKeyFormat(raw: string): KeyFormat {
  const key = raw.trim();
  if (key.startsWith("AIza")) return "AIza";
  if (key.startsWith("AQ.") || key.startsWith("AQ")) return "AQ";
  return "lain";
}

/**
 * Ambil key dari apa pun yang ditempel pengguna. Pemula sering menyalin
 * sebaris teks utuh dari Google AI Studio (mis. "API key: AIza…"), bukan
 * key-nya saja — jangan sampai itu ditolak mentah-mentah.
 * Mengembalikan null bila tidak ada pola key yang dikenali.
 */
export function extractKey(raw: string): string | null {
  const text = raw.trim();
  const aiza = text.match(/AIza[0-9A-Za-z_-]{10,}/);
  if (aiza) return aiza[0];
  const aq = text.match(/AQ\.[0-9A-Za-z._-]{10,}/);
  if (aq) return aq[0];
  const compact = text.replace(/\s+/g, "");
  if (compact.length >= 20 && !/[^\w.\-]/.test(compact)) return compact;
  return null;
}

export function maskKey(raw: string): string {
  const key = raw.trim();
  if (key.length <= 8) return "••••";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export interface GeminiModel {
  name: string;
  supportedGenerationMethods?: string[];
}

/**
 * Urutkan model teks yang tersedia untuk key ini; jangan hardcode model
 * mati. Yang didahulukan: model ringan stabil yang biasanya gratis dan
 * cepat (flash-lite, hydrogen, flash). Yang dihindari/diturunkan: bukan
 * chat (gambar, audio, live, robotik, riset), model besar berbayar yang
 * di tier gratis kuotanya sering 0 (pro/carbon/neon/argon/omni), preview/
 * eksperimen, dan snapshot bertanggal. Urutan ini hanya tebakan awal —
 * tes nyata dan fallback yang membuktikan model mana yang benar jalan.
 */
export function rankModels(models: GeminiModel[]): string[] {
  const usable = models
    .map((m) => ({ id: m.name.replace(/^models\//, ""), methods: m.supportedGenerationMethods ?? [] }))
    .filter((m) => !m.id.includes("/") && (!m.methods.length || m.methods.includes("generateContent")))
    .filter((m) => !/embedding|aqa|imagen|veo|tts|audio|image|live|robotics|computer-use|deep-research|lyria|nano-banana|genie|whisper|guard/i.test(m.id));
  if (!usable.length) return [];
  const rank = (id: string) => {
    const s = id.toLowerCase();
    let score = 0;
    if (/flash-lite/.test(s)) score += 70;
    else if (/hydrogen/.test(s)) score += 65;
    else if (/flash/.test(s)) score += 55;
    else if (/lite|mini|small/.test(s)) score += 40;
    if (/latest/.test(s)) score += 14;
    // 2.5 Flash/Lite berpikirnya bisa dimatikan total; model lebih baru
    // hanya diringankan dan tetap lama (terukur live 2026-12-22).
    if (/2\.5/.test(s) && /flash/.test(s)) score += 8;
    if (/(flash-lite|flash|hydrogen)$/.test(s)) score += 16; // nama stabil, bukan snapshot
    if (/\bpro\b|-pro|carbon|neon|argon|omni|ultra/.test(s)) score -= 45; // sering berbayar, kuota gratis 0
    if (/preview|exp|beta|alpha/.test(s)) score -= 50; // sering terdaftar tapi 404 saat dipakai
    if (/-\d{3}$|-\d{2}-\d{4}|-\d{4}-\d{2}/.test(s)) score -= 28; // snapshot bertanggal
    if (/^gemma/.test(s)) score -= 20;
    const ver = s.match(/(\d+(?:\.\d+)?)/);
    if (ver?.[1]) score += Math.min(12, parseFloat(ver[1]) * 2);
    return score;
  };
  return [...new Set(usable.map((m) => m.id))].sort((a, b) => rank(b) - rank(a) || a.localeCompare(b));
}

/** Pilih model text-generation terbaik yang tersedia. */
export function pickModel(models: GeminiModel[]): string | null {
  return rankModels(models)[0] ?? null;
}

/* ---------------- Error Google dibaca isinya, bukan ditebak ---------------- */

export interface GoogleError {
  status: number;
  /** error.status google.rpc, mis. RESOURCE_EXHAUSTED */
  rpc: string;
  /** ErrorInfo reason, mis. API_KEY_INVALID */
  reason: string;
  /** Pesan asli Google (dipotong, key tidak pernah ikut) */
  message: string;
}

export async function readGoogleError(res: Response, key: string): Promise<GoogleError> {
  const data = (await res.json().catch(() => ({}))) as {
    error?: { status?: string; message?: string; details?: { reason?: string }[] };
  };
  const e = data.error ?? {};
  const reason = (e.details ?? []).map((d) => d.reason ?? "").find(Boolean) ?? "";
  const message = String(e.message ?? "").split(key).join("••••").replace(/\s+/g, " ").trim().slice(0, 220);
  return { status: res.status, rpc: e.status ?? "", reason, message };
}

/** Error key sungguhan: ganti model tidak akan menyembuhkan. */
export function isKeyError(e: GoogleError): boolean {
  return e.reason.startsWith("API_KEY") || e.status === 401 || e.status === 403;
}

export function googleDiagnostic(e: GoogleError, model?: string): { title: string; fix: string } {
  const kata = e.message ? ` Kata Google: “${e.message}”` : "";
  const m = model ? `model ${model}` : "model itu";
  if (e.reason === "API_KEY_INVALID") return {
    title: "Google bilang API key ini tidak valid",
    fix: `Key-nya terpotong, salah salin, sudah dihapus, atau key AIza lama tanpa pembatasan yang sejak 2026 ditolak Google. Buka Google AI Studio > Get API key, buat key baru (sekarang berawalan AQ.), salin utuh tanpa spasi, lalu tempel di sini.${kata}`,
  };
  if (e.reason === "API_KEY_HTTP_REFERRER_BLOCKED" || e.reason === "API_KEY_IP_ADDRESS_BLOCKED"
    || e.reason === "API_KEY_ANDROID_APP_BLOCKED" || e.reason === "API_KEY_IOS_APP_BLOCKED") return {
    title: "Key ini dibatasi, jadi website ini tidak boleh memakainya",
    fix: `Di Google Cloud Console > Credentials, key ini punya pembatasan aplikasi/alamat. Paling gampang: buat key baru di Google AI Studio tanpa pembatasan aplikasi, lalu tempel di sini.${kata}`,
  };
  if (e.reason === "API_KEY_SERVICE_BLOCKED" || (e.status === 403 && /blocked|not enabled|permission/i.test(e.message))) return {
    title: "Google menolak key ini untuk Gemini API (403)",
    fix: `Biasanya pembatasan API pada key-nya salah pilih, Gemini API belum aktif di proyeknya, atau key dianggap bocor. Buat key baru langsung di Google AI Studio > Get API key (jangan diubah-ubah di Cloud Console), lalu tempel di sini.${kata}`,
  };
  if (e.status === 401 || e.reason === "ACCESS_TOKEN_TYPE_UNSUPPORTED") return {
    title: "Google belum menerima key AQ. ini (401)",
    fix: `Key AQ. baru kadang belum aktif penuh atau proyeknya bermasalah di sisi Google — ini kejadian yang dikenal, bukan salah tempel. Tunggu beberapa menit lalu Tes lagi; kalau tetap 401, buat key baru di proyek baru di Google AI Studio, lalu tempel di sini.${kata}`,
  };
  if (e.status === 403) return {
    title: "Akses ditolak Google (403)",
    fix: `Bisa karena verifikasi akun/tier gratis belum selesai, proyek belum berhak, atau key dibatasi. Buka Google AI Studio, selesaikan permintaan verifikasi bila muncul, buat key baru, lalu tempel di sini.${kata}`,
  };
  if (e.status === 429) {
    const perHari = /PerDay|per day/i.test(e.message);
    const nol = /limit: 0|limit 0/i.test(e.message);
    return {
      title: nol ? `${m} tidak termasuk gratis untuk key ini (429, kuota 0)` : `Kuota ${m} habis (429)`,
      fix: nol
        ? `Model itu berbayar di proyekmu. Aplikasi otomatis mencoba model lain yang gratis; kalau semua habis, tunggu reset harian atau pakai key proyek lain.${kata}`
        : perHari
          ? `Kuota gratis harian model itu habis (dihitung per proyek, reset tengah malam waktu Pasifik). Aplikasi otomatis mencoba model lain; key baru di proyek yang sama tidak menambah kuota.${kata}`
          : `Terlalu cepat untuk batas per menitnya. Tunggu sekitar satu menit lalu coba lagi; aplikasi juga otomatis mencoba model lain.${kata}`,
    };
  }
  if (e.status === 404) return {
    title: `${m} sudah tidak tersedia (404)`,
    fix: `Google memensiunkan atau membatasi model itu. Aplikasi mencari model pengganti sendiri; tekan Tes lagi bila perlu.${kata}`,
  };
  if (e.status === 400 && e.rpc === "FAILED_PRECONDITION") return {
    title: `${m} butuh billing/berbayar (400)`,
    fix: `Model atau fitur itu tidak ada di tier gratis proyekmu. Aplikasi otomatis mencoba model gratis lain.${kata}`,
  };
  if (e.status === 400) return {
    title: `Permintaan ditolak ${m} (400)`,
    fix: `Model itu tidak menerima setelan permintaannya. Aplikasi mengulang polos dan mencoba model lain sendiri.${kata}`,
  };
  if (e.status >= 500) return {
    title: `Server Google sedang bermasalah (${e.status})`,
    fix: `Ini gangguan di sisi Google, bukan key-mu. Aplikasi mencoba model lain; kalau tetap gagal, tunggu beberapa menit.${kata}`,
  };
  return { title: `Google menolak permintaan (${e.status}${e.rpc ? ` ${e.rpc}` : ""})`, fix: `Coba Tes lagi. Kalau terus gagal, buat key baru di Google AI Studio.${kata}` };
}

export function errorDiagnostic(status: number | null): { title: string; fix: string } {
  if (status === null) return { title: "Tidak bisa menghubungi Google", fix: "Internet terputus atau browser memblokir permintaan. Periksa internetmu, lalu tekan Tes lagi. Pelajaran biasa tetap jalan offline." };
  return googleDiagnostic({ status, rpc: "", reason: "", message: "" });
}

const BASE = "https://generativelanguage.googleapis.com/v1beta";
/** Cukup untuk jawaban ringkas ~110 kata; batas lama 800 membuat model
 *  mengoceh dan generasi lama (keluhan 2026-12-22). */
const MAX_OUTPUT = 340;

/** Penanda khusus: Google tidak menjawab tepat waktu (bukan "tidak ada internet"). */
export class GeminiTimeoutError extends Error {
  constructor() { super("timeout"); this.name = "GeminiTimeoutError"; }
}

export function timeoutDiagnostic(): { title: string; fix: string } {
  return {
    title: "Google lama sekali menjawab",
    fix: "Koneksi atau server Google sedang lambat, ini bukan salah key-mu. Coba lagi sebentar lagi — biasanya jauh lebih cepat.",
  };
}

/**
 * Satu panggilan ke Google yang batas waktunya menutup SELURUH jawaban,
 * termasuk membaca isinya. Dulu timer berhenti begitu header datang,
 * padahal isi jawaban bisa menggantung semenit lebih saat model berpikir
 * (terukur live 88-128 detik, 2026-12-22).
 */
async function geminiJson(
  key: string, path: string, init?: RequestInit, timeoutMs = 11_000,
): Promise<{ status: number; ok: boolean; data: Record<string, unknown> }> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  try {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      signal: controller.signal,
      credentials: "omit",
      // x-goog-api-key saja. Authorization: Bearer membuat key AQ. ditolak 401.
      headers: { "Content-Type": "application/json", "x-goog-api-key": key.replace(/\s+/g, ""), ...(init?.headers ?? {}) },
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { status: res.status, ok: res.ok, data };
  } catch (err) {
    if (timedOut) throw new GeminiTimeoutError();
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** Error Google dari isi respons yang sudah dibaca. */
function googleErrorDari(status: number, data: Record<string, unknown>, key: string): GoogleError {
  const e = (data.error ?? {}) as { status?: string; message?: string; details?: { reason?: string }[] };
  const reason = (e.details ?? []).map((d) => d.reason ?? "").find(Boolean) ?? "";
  const message = String(e.message ?? "").split(key).join("••••").replace(/\s+/g, " ").trim().slice(0, 220);
  return { status, rpc: e.status ?? "", reason, message };
}

function diagnosticFor(err: unknown): { title: string; fix: string } {
  return err instanceof GeminiTimeoutError ? timeoutDiagnostic() : errorDiagnostic(null);
}

/**
 * Setelan cepat per keluarga model. 2.5 Flash/Lite: berpikir dimatikan.
 * Gemini 3/4: thinkingLevel low ("minimal" ditolak sebagian model).
 * Selain itu polos. Temperature sengaja tidak dikirim — model baru ada
 * yang menolaknya. Bila setelan ini ditolak 400, pemanggil mengulang polos.
 */
export function fastConfig(model: string): Record<string, unknown> {
  const s = model.toLowerCase();
  if (/2\.5/.test(s) && /flash/.test(s)) return { maxOutputTokens: MAX_OUTPUT, thinkingConfig: { thinkingBudget: 0 } };
  if (/gemini-[34]/.test(s) || /hydrogen/.test(s) || /flash(-lite)?-latest/.test(s))
    return { maxOutputTokens: MAX_OUTPUT, thinkingConfig: { thinkingLevel: "low" } };
  return { maxOutputTokens: MAX_OUTPUT };
}

interface GenData {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}
const teksDari = (d: GenData): string =>
  (d.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();

/** Satu panggilan generateContent; 400 setelan diulang polos sekali. */
async function generateOnce(
  key: string, model: string, prompt: string, maxOutputTokens?: number, timeoutMs = 11_000,
): Promise<{ text: string } | { error: GoogleError } | { kosong: string }> {
  const mulai = Date.now();
  const kirim = (config: Record<string, unknown> | null, sisaMs: number) =>
    geminiJson(key, `/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        ...(config ? { generationConfig: config } : {}),
      }),
    }, Math.max(1000, sisaMs));
  const config = { ...fastConfig(model), ...(maxOutputTokens ? { maxOutputTokens } : {}) };
  let res = await kirim(config, timeoutMs);
  if (res.status === 400) {
    const e = googleErrorDari(res.status, res.data, key);
    if (isKeyError(e) || e.rpc === "FAILED_PRECONDITION") return { error: e };
    res = await kirim(null, timeoutMs - (Date.now() - mulai)); // ulangi polos, sisa waktu yang sama
  }
  if (!res.ok) return { error: googleErrorDari(res.status, res.data, key) };
  const data = res.data as GenData;
  const text = teksDari(data);
  if (text) return { text };
  const sebab = data.promptFeedback?.blockReason ?? data.candidates?.[0]?.finishReason ?? "";
  return { kosong: sebab };
}

export interface TestResult {
  ok: boolean;
  model?: string;
  /** Semua model teks kompatibel, terurut — untuk fallback model. */
  models?: string[];
  status?: number | null;
  title: string;
  fix?: string;
  testedAt: string;
}

/** Daftar model nyata untuk key ini, semua halaman. */
export async function listGeminiModels(key: string): Promise<{ models: string[] } | { error: GoogleError }> {
  const semua: GeminiModel[] = [];
  let token = "";
  for (let halaman = 0; halaman < 4; halaman++) {
    const res = await geminiJson(key, `/models?pageSize=1000${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`, undefined, 8_000);
    if (!res.ok) return { error: googleErrorDari(res.status, res.data, key) };
    const data = res.data as { models?: GeminiModel[]; nextPageToken?: string };
    semua.push(...(data.models ?? []));
    token = data.nextPageToken ?? "";
    if (!token) break;
  }
  return { models: rankModels(semua) };
}

/**
 * Tes nyata: ambil daftar model untuk key ini, lalu buktikan
 * generateContent sungguhan (harus ada teksnya). Model yang kena kuota,
 * pensiun, berbayar, atau menjawab kosong dilewati ke model berikutnya —
 * daftar Google memang memuat model yang tidak bisa dipakai key gratis.
 * Yang menghentikan tes hanya error key sungguhan.
 */
export async function testGeminiKey(key: string): Promise<TestResult> {
  const testedAt = new Date().toISOString();
  let daftar: Awaited<ReturnType<typeof listGeminiModels>>;
  try {
    daftar = await listGeminiModels(key);
  } catch (err) {
    const d = diagnosticFor(err);
    return { ok: false, status: null, title: d.title, fix: d.fix, testedAt };
  }
  if ("error" in daftar) {
    const d = googleDiagnostic(daftar.error);
    return { ok: false, status: daftar.error.status, title: d.title, fix: d.fix, testedAt };
  }
  const models = daftar.models;
  if (!models.length) {
    return { ok: false, status: 404, models, title: "Tidak ada model teks untuk key ini", fix: "Buat key baru di Google AI Studio dari proyek yang mengaktifkan Gemini API.", testedAt };
  }
  const dilewati: string[] = [];
  let last: TestResult | null = null;
  // Keluhan user 2026-12-21: diskusi Saka menampilkan 404 padahal key AI
  // Studio sudah dipasang. Daftar Google memuat banyak model yang terdaftar
  // tapi 404/429 saat dipakai, dan batas lama (8 di tes, 6 di chat) bisa
  // habis sebelum sampai ke model yang benar-benar jalan — lalu 404 terakhir
  // ditampilkan seolah key-nya yang salah. 404 itu cepat, jadi sekarang
  // dicoba jauh lebih banyak model, dibatasi waktu, bukan dibatasi angka kecil.
  const tenggat = Date.now() + 45_000;
  for (const model of models.slice(0, 20)) {
    if (last && Date.now() > tenggat) break;
    try {
      const r = await generateOnce(key, model, "Balas persis satu kata: OK", 256);
      if ("text" in r) {
        return {
          ok: true, model, models, testedAt,
          title: `Terhubung — model ${model}${dilewati.length ? ` (${dilewati.length} model lain dilewati: ${dilewati.slice(0, 3).join(", ")})` : ""}`,
        };
      }
      if ("kosong" in r) {
        dilewati.push(`${model} menjawab kosong`);
        last = { ok: false, status: 503, model, models, title: `Model ${model} menjawab kosong`, fix: "Aplikasi mencoba model lain sendiri. Kalau semua kosong, coba Tes lagi beberapa menit lagi.", testedAt };
        continue;
      }
      const d = googleDiagnostic(r.error, model);
      last = { ok: false, status: r.error.status, model, models, title: d.title, fix: d.fix, testedAt };
      if (isKeyError(r.error)) break;
      dilewati.push(`${model} ${r.error.status}`);
    } catch (err) {
      const d = diagnosticFor(err);
      last = { ok: false, status: null, model, models, title: d.title, fix: d.fix, testedAt };
      if (err instanceof GeminiTimeoutError) break;
    }
  }
  return last as TestResult;
}

/** Error generate dengan status HTTP Google (null = jaringan/timeout). */
export class GeminiHttpError extends Error {
  status: number | null;
  constructor(message: string, status: number | null) {
    super(message);
    this.name = "GeminiHttpError";
    this.status = status;
  }
}

export async function generateWithGemini(key: string, model: string, prompt: string, timeoutMs = 11_000): Promise<string> {
  let r: Awaited<ReturnType<typeof generateOnce>>;
  try {
    r = await generateOnce(key, model, prompt, undefined, timeoutMs);
  } catch (err) {
    const d = diagnosticFor(err);
    throw new GeminiHttpError(`${d.title}. ${d.fix}`, null);
  }
  if ("text" in r) return r.text;
  if ("kosong" in r) {
    throw new GeminiHttpError(
      r.kosong === "SAFETY" || r.kosong === "PROHIBITED_CONTENT"
        ? "Google menyaring jawaban untuk pertanyaan itu. Coba tanya dengan kata lain yang lebih umum."
        : `Model ${model} menjawab kosong. Aplikasi mencoba model lain.`,
      503,
    );
  }
  const d = googleDiagnostic(r.error, model);
  const err = new GeminiHttpError(`${d.title}. ${d.fix}`, r.error.status);
  (err as GeminiHttpError & { keyError?: boolean }).keyError = isKeyError(r.error);
  throw err;
}

/**
 * Generate dengan fallback model terurut pada satu key: model tersimpan
 * dulu, lalu model lain yang pernah ditemukan untuk key ini. Kuota habis
 * (429), model pensiun (404), berbayar, kosong, dan gangguan Google turun
 * ke model berikutnya — kuota gratis itu per model, jadi model sebelah
 * sering masih bisa. Yang berhenti hanya error key sungguhan.
 */
export async function generateWithFallback(
  key: string,
  preferredModel: string | null,
  knownModels: string[],
  prompt: string,
): Promise<{ text: string; model: string }> {
  const order = [...new Set([preferredModel, ...knownModels].filter(Boolean) as string[])];
  let lastError: unknown = new Error("Tidak ada model untuk key ini.");
  // Tenggat keseluruhan 20 detik; satu model lambat (timeout 11 detik)
  // tidak membunuh pertanyaan — model ringan berikutnya dicoba.
  const tenggat = Date.now() + 20_000;
  for (const model of order.slice(0, 14)) {
    const sisa = tenggat - Date.now();
    if (sisa < 2500) break;
    try {
      const text = await generateWithGemini(key, model, prompt, Math.min(11_000, sisa));
      return { text, model };
    } catch (err) {
      lastError = err;
      if ((err as { keyError?: boolean })?.keyError) break;
    }
  }
  throw lastError;
}

// --- Penyimpanan key lokal (banyak key, tanpa batas dua) ---
export interface StoredKey {
  id: string;
  key: string;
  model?: string;
  status: "belum-dites" | "terhubung" | "gagal";
  lastTest?: string;
  note?: string;
}

const KEYS_STORAGE = "belajar-psikologi-gemini-keys";
const ACTIVE_STORAGE = "belajar-psikologi-gemini-active";

export function loadKeys(): StoredKey[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEYS_STORAGE) ?? "[]") as StoredKey[];
    return Array.isArray(parsed) ? parsed.filter((k) => k && typeof k.key === "string") : [];
  } catch {
    return [];
  }
}

export function saveKeys(keys: StoredKey[]): void {
  localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys));
}

export function loadActiveKeyId(): string | null {
  return localStorage.getItem(ACTIVE_STORAGE);
}

export function saveActiveKeyId(id: string | null): void {
  if (id) localStorage.setItem(ACTIVE_STORAGE, id);
  else localStorage.removeItem(ACTIVE_STORAGE);
}
