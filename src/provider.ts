// AI Connection website Belajar Psikologi: pengguna cukup menempel
// API key, aplikasi mendeteksi providernya dari pola key yang aman
// dibedakan, mengambil daftar model nyata dari endpoint resmi provider,
// memilih model chat yang cocok, dan menguji koneksi secara nyata.
// Tanpa nama key, tanpa pilihan provider manual, tanpa nama model manual,
// tanpa batas jumlah key.
//
// Provider yang didukung (pola key khas masing-masing):
// - Google Gemini: "AIza…" (lama) dan "AQ.…" (baru)
// - Anthropic Claude: "sk-ant-…"
// - OpenRouter: "sk-or-…"
// - Groq: "gsk_…"
// - OpenAI: "sk-…" / "sk-proj-…" (awalan sk- juga dipakai provider lain;
//   key seperti itu diuji ke OpenAI dan error-nya menjelaskan hal ini)
//
// Key hanya disimpan di localStorage Chrome pengguna dan dikirim lewat
// header ke endpoint resmi providernya. Tidak pernah masuk URL, log,
// export progres, atau repository.

import { generateWithFallback, testGeminiKey } from "./gemini";

export type Provider = "gemini" | "openai" | "anthropic" | "openrouter" | "groq";

export const PROVIDER_LABEL: Record<Provider, string> = {
  gemini: "Google Gemini",
  openai: "OpenAI",
  anthropic: "Anthropic Claude",
  openrouter: "OpenRouter",
  groq: "Groq",
};

export const PROVIDER_HINT: Record<Provider, string> = {
  gemini: "AIza… / AQ.…",
  openai: "sk-… / sk-proj-…",
  anthropic: "sk-ant-…",
  openrouter: "sk-or-…",
  groq: "gsk_…",
};

/** Deteksi provider dari pola key. Urutan penting: pola khas dulu. */
export function detectProvider(raw: string): Provider | null {
  const key = raw.trim();
  if (key.startsWith("AIza") || key.startsWith("AQ.")) return "gemini";
  if (key.startsWith("sk-ant-")) return "anthropic";
  if (key.startsWith("sk-or-")) return "openrouter";
  if (key.startsWith("gsk_")) return "groq";
  if (key.startsWith("sk-")) return "openai";
  return null;
}

const KEY_PATTERNS: RegExp[] = [
  /AIza[0-9A-Za-z_-]{10,}/,
  /AQ\.[0-9A-Za-z._-]{10,}/,
  /sk-ant-[0-9A-Za-z_-]{10,}/,
  /sk-or-[0-9A-Za-z_-]{10,}/,
  /gsk_[0-9A-Za-z_-]{10,}/,
  /sk-[0-9A-Za-z_-]{10,}/,
];

/**
 * Ambil key dari apa pun yang ditempel (pemula sering menyalin sebaris
 * teks utuh, mis. "API key: sk-…"). Null bila tidak ada pola dikenal —
 * format asing tidak ditebak providernya.
 */
export function extractProviderKey(raw: string): string | null {
  const text = raw.trim();
  for (const pattern of KEY_PATTERNS) {
    const match = text.match(pattern);
    if (match) return match[0];
  }
  const compact = text.replace(/\s+/g, "");
  if (detectProvider(compact) && compact.length >= 20) return compact;
  return null;
}

export interface ProviderDiagnostic {
  title: string;
  cause: string;
  fix: string;
}

/** Diagnosis error bahasa Indonesia per provider + status HTTP. */
export function providerDiagnostic(
  provider: Provider,
  status: number | null,
): ProviderDiagnostic {
  const name = PROVIDER_LABEL[provider];
  if (status === null) {
    return {
      title: `Tidak bisa menghubungi ${name}`,
      cause: "Internet terputus, provider lambat menjawab (lebih dari 30 detik), atau browser memblokir permintaan.",
      fix: "Periksa internetmu, lalu tekan Tes lagi. Latihan biasa tetap bisa jalan offline.",
    };
  }
  if (status === 400) {
    return {
      title: `Permintaan ditolak ${name} (400)`,
      cause: "Key mungkin terpotong saat ditempel, atau model yang dicoba tidak menerima permintaan ini.",
      fix: `Salin ulang seluruh key ${name} dari halaman resmi providernya, lalu tes lagi.`,
    };
  }
  if (status === 401) {
    return {
      title: `API key ${name} tidak dikenali (401)`,
      cause: provider === "openai"
        ? "Key salah/kedaluwarsa, atau ini key provider lain yang juga berawalan sk- (mis. DeepSeek) sehingga tidak diterima OpenAI."
        : "Key salah, kedaluwarsa, atau belum aktif.",
      fix: `Periksa key-nya di akun ${name} kamu, atau buat key baru lalu tempel di sini. Pastikan tidak ada spasi di awal/akhir.`,
    };
  }
  if (status === 403) {
    return {
      title: `Akses ditolak ${name} (403)`,
      cause: "Key dibatasi, akun belum mengaktifkan API, atau saldo/izin proyek belum cukup.",
      fix: `Buka dashboard ${name}, periksa izin dan saldo API key ini, atau buat key baru.`,
    };
  }
  if (status === 404) {
    return {
      title: `Model ${name} tidak ditemukan (404)`,
      cause: "Model yang tersedia untuk key ini berubah di sisi provider.",
      fix: "Tekan Tes pada key-mu — aplikasi mengambil daftar model terbaru dan memilih ulang secara otomatis.",
    };
  }
  if (status === 429) {
    return {
      title: `Batas penggunaan ${name} tercapai (429)`,
      cause: "Kuota habis atau permintaan terlalu cepat. Key-mu mungkin benar.",
      fix: "Tunggu sebentar (atau sampai kuota reset), tambah saldo bila perlu, atau pakai key/provider lain. Latihan tanpa AI tetap jalan.",
    };
  }
  if (status >= 500) {
    return {
      title: `Server ${name} bermasalah (${status})`,
      cause: "Gangguan di sisi provider, bukan key-mu.",
      fix: "Tunggu beberapa menit lalu tes lagi.",
    };
  }
  return {
    title: `${name} menolak permintaan (${status})`,
    cause: "Provider mengembalikan error yang tidak umum.",
    fix: "Coba tes lagi. Kalau terus gagal, buat key baru di providernya.",
  };
}

export interface ProviderTestResult {
  ok: boolean;
  provider: Provider;
  model?: string;
  models?: string[];
  status?: number | null;
  title: string;
  cause?: string;
  fix?: string;
  testedAt: string;
}

export class ProviderHttpError extends Error {
  status: number | null;
  provider: Provider;
  constructor(provider: Provider, status: number | null) {
    const d = providerDiagnostic(provider, status);
    super(`${d.title}. ${d.fix}`);
    this.name = "ProviderHttpError";
    this.provider = provider;
    this.status = status;
  }
}

const OPENAI_COMPATIBLE: Record<string, string> = {
  openai: "https://api.openai.com/v1",
  groq: "https://api.groq.com/openai/v1",
  openrouter: "https://openrouter.ai/api/v1",
};

/**
 * Batas waktu menutup pembacaan isi jawaban juga, bukan hanya header —
 * dulu jawaban bisa menggantung semenit lebih (2026-12-22).
 */
async function providerJson(
  url: string,
  init: RequestInit,
  timeoutMs = 15_000,
): Promise<{ status: number; ok: boolean; data: Record<string, unknown> }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { status: res.status, ok: res.ok, data };
  } finally {
    clearTimeout(timer);
  }
}

function headersFor(provider: Provider, key: string): Record<string, string> {
  if (provider === "anthropic") {
    return {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      // Wajib agar Anthropic mengizinkan panggilan langsung dari browser.
      "anthropic-dangerous-direct-browser-access": "true",
    };
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${key}`,
  };
}

/**
 * Urutkan model chat dari daftar nyata provider: utamakan model kecil/
 * cepat/hemat yang cukup untuk guru Saka, hindari model bukan chat
 * (embedding, audio, gambar, moderasi) dan varian preview bila ada pilihan.
 */
export function rankChatModels(provider: Provider, ids: string[]): string[] {
  const usable = ids.filter(
    (id) =>
      !/embedding|whisper|tts|audio|dall-e|image|moderation|rerank|guard|vision-only/i.test(id),
  );
  const score = (id: string): number => {
    const s = id.toLowerCase();
    let value = 0;
    if (/mini|flash|haiku|lite|small|8b|instant/.test(s)) value += 40;
    if (/sonnet|gpt-4o|llama-3\.3|70b/.test(s)) value += 20;
    if (/opus|o1|o3|pro|405b|120b/.test(s)) value -= 15;
    if (/preview|exp|beta|alpha/.test(s)) value -= 25;
    if (provider === "openrouter" && /:free$/.test(s)) value += 10;
    const version = s.match(/(\d+(?:\.\d+)?)/);
    if (version?.[1]) value += Math.min(20, parseFloat(version[1]));
    return value;
  };
  return [...new Set(usable)].sort((a, b) => score(b) - score(a));
}

async function listModels(provider: Provider, key: string): Promise<string[]> {
  const url =
    provider === "anthropic"
      ? "https://api.anthropic.com/v1/models?limit=100"
      : `${OPENAI_COMPATIBLE[provider]}/models`;
  let res: Awaited<ReturnType<typeof providerJson>>;
  try {
    res = await providerJson(url, { headers: headersFor(provider, key) }, 8_000);
  } catch {
    throw new ProviderHttpError(provider, null);
  }
  if (!res.ok) throw new ProviderHttpError(provider, res.status);
  const data = res.data as { data?: { id?: string }[] };
  const ids = (data.data ?? [])
    .map((m) => m.id ?? "")
    .filter(Boolean);
  return rankChatModels(provider, ids);
}

async function chatOnce(
  provider: Provider,
  key: string,
  model: string,
  prompt: string,
  maxTokens?: number,
): Promise<string> {
  let res: Awaited<ReturnType<typeof providerJson>>;
  try {
    if (provider === "anthropic") {
      res = await providerJson("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: headersFor(provider, key),
        body: JSON.stringify({
          model,
          max_tokens: maxTokens ?? 400,
          messages: [{ role: "user", content: prompt }],
        }),
      }, 15_000);
    } else {
      res = await providerJson(`${OPENAI_COMPATIBLE[provider]}/chat/completions`, {
        method: "POST",
        headers: headersFor(provider, key),
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: maxTokens ?? 400,
        }),
      }, 15_000);
    }
  } catch {
    throw new ProviderHttpError(provider, null);
  }
  if (!res.ok) throw new ProviderHttpError(provider, res.status);
  const data = res.data as {
    choices?: { message?: { content?: string } }[];
    content?: { type?: string; text?: string }[];
  };
  const text =
    provider === "anthropic"
      ? (data.content ?? []).map((c) => c.text ?? "").join("").trim()
      : (data.choices?.[0]?.message?.content ?? "").trim();
  if (!text) throw new ProviderHttpError(provider, 503);
  return text;
}

/**
 * Tes koneksi nyata satu key: deteksi provider, ambil daftar model dari
 * endpoint resmi, pilih model chat, lalu buktikan satu panggilan kecil.
 * Model yang 404/5xx turun ke model berikutnya; error auth/kuota berhenti.
 */
export async function testProviderKey(rawKey: string): Promise<ProviderTestResult> {
  const testedAt = new Date().toISOString();
  const key = rawKey.trim().replace(/\s+/g, "");
  const provider = detectProvider(key);
  if (!provider) {
    return {
      ok: false,
      provider: "gemini",
      status: 400,
      title: "Format key tidak dikenali",
      cause: "Pola key ini tidak cocok dengan provider yang didukung, jadi providernya tidak ditebak.",
      fix: "Yang didukung: Gemini (AIza…/AQ.…), OpenAI (sk-…), Anthropic Claude (sk-ant-…), OpenRouter (sk-or-…), Groq (gsk_…). Salin key utuh dari providernya lalu tempel lagi.",
      testedAt,
    };
  }
  if (provider === "gemini") {
    const result = await testGeminiKey(key);
    return {
      ok: result.ok,
      provider,
      model: result.model,
      models: result.models,
      status: result.status,
      title: result.title,
      cause: result.ok ? undefined : result.title,
      fix: result.fix,
      testedAt: result.testedAt,
    };
  }
  let models: string[];
  try {
    models = await listModels(provider, key);
  } catch (err) {
    const status = err instanceof ProviderHttpError ? err.status : null;
    const d = providerDiagnostic(provider, status);
    return { ok: false, provider, status, title: d.title, cause: d.cause, fix: d.fix, testedAt };
  }
  if (!models.length) {
    return {
      ok: false,
      provider,
      status: 404,
      models,
      title: `Tidak ada model chat untuk key ${PROVIDER_LABEL[provider]} ini`,
      cause: "Daftar model provider tidak memuat model chat yang bisa dipakai Saka.",
      fix: `Periksa izin key di dashboard ${PROVIDER_LABEL[provider]}, atau buat key baru.`,
      testedAt,
    };
  }
  let last: ProviderTestResult | null = null;
  for (const model of models.slice(0, 6)) {
    try {
      await chatOnce(provider, key, model, "Reply with exactly: OK", 256); // 8 token habis dimakan "berpikir" model baru
      return {
        ok: true,
        provider,
        model,
        models: models.slice(0, 40),
        title: `Terhubung — ${PROVIDER_LABEL[provider]} model ${model}`,
        testedAt,
      };
    } catch (err) {
      const status = err instanceof ProviderHttpError ? err.status : null;
      const d = providerDiagnostic(provider, status);
      last = {
        ok: false, provider, status, model, models: models.slice(0, 40),
        title: d.title, cause: d.cause, fix: d.fix, testedAt,
      };
      if (status !== null && [401, 403].includes(status)) break; // 429/400/404 itu per model
    }
  }
  return last as ProviderTestResult;
}

/**
 * Generate teks dengan fallback model terurut pada satu key provider
 * mana pun. Error auth/kuota berhenti di key ini; pemanggil boleh
 * mencoba key terhubung lain.
 */
export async function generateWithProvider(
  provider: Provider,
  key: string,
  preferredModel: string | null,
  knownModels: string[],
  prompt: string,
): Promise<{ text: string; model: string }> {
  if (provider === "gemini") {
    return generateWithFallback(key, preferredModel, knownModels, prompt);
  }
  const order = [...new Set([preferredModel, ...knownModels].filter(Boolean) as string[])];
  let lastError: unknown = new Error(`Tidak ada model untuk key ${PROVIDER_LABEL[provider]} ini.`);
  for (const model of order.slice(0, 6)) {
    try {
      const text = await chatOnce(provider, key, model, prompt, 400);
      return { text, model };
    } catch (err) {
      lastError = err;
      const status = err instanceof ProviderHttpError ? err.status : null;
      if (status !== null && [401, 403].includes(status)) break; // 429/400/404 itu per model
    }
  }
  throw lastError;
}
