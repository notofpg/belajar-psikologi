// Integrasi Gemini untuk Belajar Psikologi standalone.
// Pengguna cukup menempel API key — tanpa nama key, tanpa nama model.
// Mendukung format lama "AIza…" dan format baru "AQ.…". Prefix bukan bukti
// valid: koneksi selalu diuji nyata (daftar model + generateContent kecil).
// Key dikirim lewat header x-goog-api-key ke endpoint resmi Google saja,
// tidak pernah ditulis ke log, kode sumber, atau repository.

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
  // Tempelan bersih satu token panjang: terima apa adanya (format lain tetap
  // dikonfirmasi ke pengguna di UI sebelum disimpan). Token pendek seperti
  // kalimat biasa bukan key.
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

/** Urutkan model text-generation yang tersedia; jangan hardcode model mati. */
export function rankModels(models: GeminiModel[]): string[] {
  const usable = models
    .map((m) => ({ id: m.name.replace(/^models\//, ""), methods: m.supportedGenerationMethods ?? [] }))
    .filter((m) => m.methods.includes("generateContent"))
    .filter((m) => !/embedding|aqa|imagen|veo|tts|audio|image/i.test(m.id));
  if (!usable.length) return [];
  const rank = (id: string) => {
    let score = 0;
    if (/flash/.test(id)) score += 40;
    if (/lite/.test(id)) score += 10;
    if (/pro/.test(id)) score += 20;
    if (/preview|exp/.test(id)) score -= 30;
    const ver = id.match(/(\d+(?:\.\d+)?)/);
    if (ver) score += parseFloat(ver[1]) * 2;
    return score;
  };
  usable.sort((a, b) => rank(b.id) - rank(a.id));
  return usable.map((m) => m.id);
}

/** Pilih model text-generation terbaik yang tersedia. */
export function pickModel(models: GeminiModel[]): string | null {
  return rankModels(models)[0] ?? null;
}

export function errorDiagnostic(status: number | null): { title: string; fix: string } {
  if (status === null) return { title: "Tidak ada koneksi internet", fix: "Periksa internetmu, lalu tekan Tes lagi. Latihan biasa tetap bisa jalan offline." };
  if (status === 400) return { title: "Permintaan ditolak (400)", fix: "Key mungkin terpotong saat ditempel. Salin ulang seluruh key dari Google AI Studio, lalu tes lagi." };
  if (status === 401) return { title: "API key tidak dikenali (401)", fix: "Periksa key-nya: salin ulang dari Google AI Studio > API keys. Pastikan tidak ada spasi di awal/akhir." };
  if (status === 403) return { title: "Akses ditolak (403)", fix: "Proyek Google-mu mungkin belum mengaktifkan Gemini API, atau key dibatasi. Buka Google AI Studio, buat key baru, lalu tempel di sini." };
  if (status === 404) return { title: "Model tidak ditemukan (404)", fix: "Model untuk key ini berubah di sisi Google. Buka Profil > Otak Saka, tekan Tes pada key-mu — aplikasi akan mencari model baru yang tersedia." };
  if (status === 429) return { title: "Batas penggunaan tercapai (429)", fix: "Kuota gratis hari ini habis untuk proyek key ini. Tunggu besok, atau pakai key dari proyek lain. Latihan tanpa AI tetap jalan." };
  if (status >= 500) return { title: `Server Google bermasalah (${status})`, fix: "Ini gangguan di sisi Google, bukan key-mu. Tunggu beberapa menit lalu tes lagi." };
  return { title: `Error ${status}`, fix: "Coba tes lagi. Kalau terus gagal, buat key baru di Google AI Studio." };
}

const BASE = "https://generativelanguage.googleapis.com/v1beta";

/** Penanda khusus: Google tidak menjawab dalam 30 detik (bukan "tidak ada internet"). */
export class GeminiTimeoutError extends Error {
  constructor() { super("timeout"); this.name = "GeminiTimeoutError"; }
}

export function timeoutDiagnostic(): { title: string; fix: string } {
  return {
    title: "Google lama menjawab (lebih dari 30 detik)",
    fix: "Koneksi atau server Google sedang lambat, ini bukan salah key-mu. Tunggu sebentar lalu tekan Tes lagi.",
  };
}

async function geminiFetch(key: string, path: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 30_000);
  try {
    return await fetch(`${BASE}${path}`, {
      ...init,
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key.replace(/\s+/g, ""), ...(init?.headers ?? {}) },
    });
  } catch (err) {
    if (timedOut) throw new GeminiTimeoutError();
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function diagnosticFor(err: unknown): { title: string; fix: string } {
  return err instanceof GeminiTimeoutError ? timeoutDiagnostic() : errorDiagnostic(null);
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

/** Tes nyata: ambil daftar model, pilih yang cocok, lalu generateContent kecil. */
export async function testGeminiKey(key: string): Promise<TestResult> {
  const testedAt = new Date().toISOString();
  let res: Response;
  try {
    res = await geminiFetch(key, "/models?pageSize=100");
  } catch (err) {
    const d = diagnosticFor(err);
    return { ok: false, status: null, title: d.title, fix: d.fix, testedAt };
  }
  if (!res.ok) {
    const d = errorDiagnostic(res.status);
    return { ok: false, status: res.status, title: d.title, fix: d.fix, testedAt };
  }
  const data = (await res.json().catch(() => ({}))) as { models?: GeminiModel[] };
  const models = rankModels(data.models ?? []);
  if (!models.length) {
    return { ok: false, status: 404, models, title: "Tidak ada model teks untuk key ini", fix: "Buat key baru di Google AI Studio dari proyek yang mengaktifkan Gemini API.", testedAt };
  }
  // Daftar model saja tidak cukup: buktikan generateContent benar-benar
  // jalan. Bila model teratas tidak tersedia (404/5xx), turun terurut ke
  // model berikutnya; error auth/kuota tidak sembuh dengan ganti model.
  let last: TestResult | null = null;
  for (const model of models.slice(0, 4)) {
    try {
      const gen = await geminiFetch(key, `/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with exactly: OK" }] }], generationConfig: { maxOutputTokens: 8 } }),
      });
      if (gen.ok) {
        return { ok: true, model, models, title: `Terhubung — model ${model}`, testedAt };
      }
      const d = errorDiagnostic(gen.status);
      last = { ok: false, status: gen.status, model, models, title: d.title, fix: d.fix, testedAt };
      if ([400, 401, 403, 429].includes(gen.status)) break;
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

export async function generateWithGemini(key: string, model: string, prompt: string): Promise<string> {
  let res: Response;
  try {
    res = await geminiFetch(key, `/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
  } catch (err) {
    const d = diagnosticFor(err);
    throw new GeminiHttpError(`${d.title}. ${d.fix}`, null);
  }
  if (!res.ok) {
    const d = errorDiagnostic(res.status);
    throw new GeminiHttpError(`${d.title}. ${d.fix}`, res.status);
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) throw new GeminiHttpError("AI tidak memberi jawaban. Coba lagi ya.", 503);
  return text;
}

/**
 * Generate dengan fallback model terurut pada satu key: model tersimpan
 * dulu, lalu model lain yang pernah ditemukan untuk key ini (maks. 4).
 * Error auth/kuota (400/401/403/429) berhenti di key ini — pemanggil
 * boleh mencoba key terhubung lain.
 */
export async function generateWithFallback(
  key: string,
  preferredModel: string | null,
  knownModels: string[],
  prompt: string,
): Promise<{ text: string; model: string }> {
  const order = [...new Set([preferredModel, ...knownModels].filter(Boolean) as string[])];
  let lastError: unknown = new Error("Tidak ada model untuk key ini.");
  for (const model of order.slice(0, 4)) {
    try {
      const text = await generateWithGemini(key, model, prompt);
      return { text, model };
    } catch (err) {
      lastError = err;
      const status = err instanceof GeminiHttpError ? err.status : null;
      if (status !== null && [400, 401, 403, 429].includes(status)) break;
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
