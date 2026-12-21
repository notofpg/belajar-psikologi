// Suara AI alami untuk membacakan MATERI di website (aturan user
// 2026-12-21: dengar sambil baca, suara seperti manusia sungguhan bukan
// hanya suara Google perangkat; quest/soal dan pilihan jawaban TIDAK
// bersuara — komponen Dengarkan hanya dipasang di layar materi).
//
// Memakai API key milik pengguna sendiri yang sudah terpasang:
// - Gemini: model TTS yang benar-benar ada untuk key itu ditemukan dari
//   daftar model Google (flash-lite-tts/flash-tts didahulukan, pro
//   dihindari karena tidak gratis), suara Charon yang tenang.
// - OpenAI: /v1/audio/speech, jadi tidak hanya Google.
// Tanpa key yang cocok -> null, UI memakai suara perangkat berlabel jujur.
// Rekaman disimpan di IndexedDB perangkat: mendengar ulang materi yang
// sama tidak membakar kuota dan tetap jalan offline.
import { kandidatKey } from "./saka-ai";

const hash = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${s.length}`;
};

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open("belajar-psikologi-suara", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("audio");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function cacheBaca(k: string): Promise<{ audio: Blob; sumber: string } | null> {
  try {
    const db = await idb();
    return await new Promise((res) => {
      const r = db.transaction("audio").objectStore("audio").get(k);
      r.onsuccess = () => res((r.result as { audio: Blob; sumber: string }) ?? null);
      r.onerror = () => res(null);
    });
  } catch { return null; }
}
async function cacheTulis(k: string, v: { audio: Blob; sumber: string }) {
  try {
    const db = await idb();
    db.transaction("audio", "readwrite").objectStore("audio").put(v, k);
  } catch { /* penyimpanan penuh: suara tetap bunyi, hanya tidak disimpan */ }
}

async function fetchBatas(url: string, init: RequestInit, ms = 45_000): Promise<Response> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...init, signal: c.signal, credentials: "omit" }); }
  finally { clearTimeout(t); }
}

/** PCM mentah L16 dari model TTS lama dibungkus jadi WAV yang bisa diputar. */
export function pcmKeWav(pcm: Uint8Array, rate = 24000): Blob {
  const kepala = new ArrayBuffer(44);
  const v = new DataView(kepala);
  const tulis = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  tulis(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); tulis(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  tulis(36, "data"); v.setUint32(40, pcm.length, true);
  return new Blob([kepala, pcm as BlobPart], { type: "audio/wav" });
}

/** Model TTS terurut dari daftar nyata: ringan/gratis dulu, pro belakangan. */
export function rankTtsModels(ids: string[]): string[] {
  return ids.filter((id) => /tts/i.test(id)).sort((a, b) => {
    const skor = (s: string) => (/lite/.test(s) ? 30 : 0) + (/flash/.test(s) ? 20 : 0)
      - (/pro/.test(s) ? 40 : 0) - (/preview/.test(s) ? 5 : 0)
      + Math.min(10, parseFloat(s.match(/(\d+(?:\.\d+)?)/)?.[1] ?? "0") * 2);
    return skor(b) - skor(a);
  });
}

let modelTtsCache: string[] | null = null;
async function suaraGemini(key: string, teks: string): Promise<Blob> {
  const BASE = "https://generativelanguage.googleapis.com/v1beta";
  const kepala = { "Content-Type": "application/json", "x-goog-api-key": key.replace(/\s+/g, "") };
  if (!modelTtsCache) {
    const res = await fetchBatas(`${BASE}/models?pageSize=1000`, { headers: kepala }, 15_000);
    if (!res.ok) throw new Error(`Daftar model suara Google ditolak (${res.status}).`);
    const data = (await res.json().catch(() => ({}))) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
    modelTtsCache = rankTtsModels((data.models ?? [])
      .filter((m) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
      .map((m) => m.name.replace(/^models\//, "")));
  }
  if (!modelTtsCache.length) throw new Error("Key Google ini tidak punya model suara.");
  let terakhir = 0;
  for (const model of modelTtsCache.slice(0, 4)) {
    const res = await fetchBatas(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", headers: kepala,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: `Bacakan teks berikut dengan suara guru yang tenang, hangat, dan jelas dalam bahasa Indonesia, tanpa menambah atau mengurangi kata:\n\n${teks}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } },
        },
      }),
    });
    if (!res.ok) { terakhir = res.status; if (res.status === 401 || res.status === 403) break; continue; }
    const data = (await res.json().catch(() => ({}))) as {
      candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[];
    };
    const bagian = (data.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data)?.inlineData;
    if (!bagian?.data) continue;
    const bytes = Uint8Array.from(atob(bagian.data), (c) => c.charCodeAt(0));
    const mime = bagian.mimeType ?? "";
    if (/L16|pcm/i.test(mime) && !/wav/i.test(mime)) {
      return pcmKeWav(bytes, Number(mime.match(/rate=(\d+)/)?.[1] ?? 24000));
    }
    return new Blob([bytes as BlobPart], { type: mime.split(";")[0] || "audio/wav" });
  }
  throw new Error(terakhir === 429
    ? "Kuota suara AI Google hari ini habis untuk key ini."
    : `Suara AI Google belum bisa dibuat (${terakhir || "kosong"}).`);
}

async function suaraOpenAI(key: string, teks: string): Promise<Blob> {
  let terakhir = 0;
  for (const model of ["gpt-4o-mini-tts", "tts-1"]) {
    const res = await fetchBatas("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, voice: "onyx", input: teks, response_format: "mp3" }),
    });
    if (res.ok) return res.blob();
    terakhir = res.status;
    if (res.status === 401 || res.status === 403) break;
  }
  throw new Error(terakhir === 429 ? "Kuota suara OpenAI habis." : `Suara AI OpenAI belum bisa dibuat (${terakhir}).`);
}

/** Materi -> suara AI alami, atau null bila tidak ada key yang cocok. */
export async function suaraAI(teks: string): Promise<{ audio: Blob; sumber: string } | null> {
  const keys = kandidatKey().filter((k) => k.provider === "gemini" || k.provider === "openai");
  if (!keys.length) return null;
  const k = hash(teks);
  const tersimpan = typeof indexedDB !== "undefined" ? await cacheBaca(k) : null;
  if (tersimpan) return tersimpan;
  let galat: unknown = null;
  for (const key of keys) {
    try {
      const audio = key.provider === "gemini" ? await suaraGemini(key.key, teks) : await suaraOpenAI(key.key, teks);
      const hasil = { audio, sumber: key.provider === "gemini" ? "Suara AI Saka (Gemini, key milikmu)" : "Suara AI Saka (OpenAI, key milikmu)" };
      if (typeof indexedDB !== "undefined") void cacheTulis(k, hasil);
      return hasil;
    } catch (e) { galat = e; }
  }
  throw galat instanceof Error ? galat : new Error("Suara AI belum bisa dibuat.");
}
