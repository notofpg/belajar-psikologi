// Musik latar website: lagu loop ringan yang SAMA dengan Muse (tenang),
// dikemas sebagai file teks base64 di public/ supaya ikut ter-push ke
// GitHub apa adanya (push snapshot hanya menerima file teks UTF-8).
// Dimuat lazy saat musik pertama menyala dan di-decode bertahap supaya UI
// tidak macet di HP. Bukan sintesis live — itu yang dulu bikin HP ngeleg.
// Musik Sendiri: file pilihan pengguna hanya di IndexedDB perangkat ini,
// tidak pernah di-upload ke mana pun.

let builtinBlobUrl: string | null = null;

async function decodeBase64Chunked(text: string): Promise<ArrayBuffer> {
  const clean = text.replace(/\s+/g, "");
  const CHUNK = 65536;
  const parts: Uint8Array[] = [];
  let total = 0;
  for (let i = 0; i < clean.length; i += CHUNK) {
    const bin = atob(clean.slice(i, i + CHUNK));
    const bytes = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
    parts.push(bytes);
    total += bytes.length;
    if (i + CHUNK < clean.length) await new Promise((r) => setTimeout(r, 0));
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) { out.set(p, offset); offset += p.length; }
  return out.buffer as ArrayBuffer;
}

async function builtinUrl(): Promise<string> {
  if (builtinBlobUrl) return builtinBlobUrl;
  const probe = document.createElement("audio");
  const opus = Boolean(probe.canPlayType('audio/ogg; codecs="opus"'));
  const urutan = opus
    ? [["music-opus.txt", "audio/ogg; codecs=opus"], ["music-aac.txt", "audio/mp4"]]
    : [["music-aac.txt", "audio/mp4"], ["music-opus.txt", "audio/ogg; codecs=opus"]];
  for (const [file, type] of urutan) {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}${file}`);
      if (!res.ok) continue;
      const bytes = await decodeBase64Chunked(await res.text());
      builtinBlobUrl = URL.createObjectURL(new Blob([bytes], { type }));
      return builtinBlobUrl;
    } catch { /* coba format berikutnya */ }
  }
  throw new Error("lagu bawaan tidak bisa dimuat");
}

let audio: HTMLAudioElement | null = null;
let ownUrl: string | null = null;
export let musicOn = false;
const listeners = new Set<() => void>();
export const onMusicChange = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const emit = () => listeners.forEach((f) => f());

function ensureAudio() {
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = "none";
    document.addEventListener("visibilitychange", () => {
      if (!audio) return;
      if (document.hidden) audio.pause();
      else if (musicOn) void audio.play().catch(() => {});
    });
  }
  return audio;
}

export async function setMusic(on: boolean) {
  const a = ensureAudio();
  musicOn = on;
  if (on) {
    try {
    if (!a.src) {
      const own = await loadOwnMusic().catch(() => null);
      a.src = own ? (ownUrl = URL.createObjectURL(own.file)) : await builtinUrl();
    }
    await a.play().catch(() => { musicOn = false; });
    } catch { musicOn = false; }
  } else a.pause();
  emit();
}

export async function refreshMusicSource() {
  const a = ensureAudio();
  const own = await loadOwnMusic().catch(() => null);
  if (ownUrl) { URL.revokeObjectURL(ownUrl); ownUrl = null; }
  try {
    a.src = own ? (ownUrl = URL.createObjectURL(own.file)) : await builtinUrl();
  } catch { return; }
  if (musicOn) await a.play().catch(() => {});
  emit();
}

// ---- Musik Sendiri (IndexedDB lokal) ----
export interface OwnMusic { name: string; size: number; file: Blob }
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open("belajar-psikologi", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("kv");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function kv<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await idb();
  return new Promise((res, rej) => {
    const req = fn(db.transaction("kv", mode).objectStore("kv"));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
export const loadOwnMusic = () => kv<OwnMusic | undefined>("readonly", (s) => s.get("ownMusic")).then((v) => v ?? null);
export const saveOwnMusic = (m: OwnMusic) => kv("readwrite", (s) => s.put(m, "ownMusic"));
export const clearOwnMusic = () => kv("readwrite", (s) => s.delete("ownMusic"));

// ---- Suara ketuk lembut (satu osilator pendek, murah) ----
let actx: AudioContext | null = null;
export let soundOn = localStorage.getItem("bp-sound") !== "off";
export function setSound(on: boolean) { soundOn = on; localStorage.setItem("bp-sound", on ? "on" : "off"); emit(); }
export function pop(kind: "tap" | "good" | "bad" | "win" = "tap") {
  if (!soundOn) return;
  try {
    actx ??= new AudioContext();
    if (actx.state === "suspended") void actx.resume();
    const notes = kind === "good" ? [660, 880] : kind === "win" ? [523, 659, 784, 1046] : kind === "bad" ? [220] : [520];
    notes.forEach((fr, i) => {
      const t = actx!.currentTime + i * 0.09;
      const o = actx!.createOscillator(); const g = actx!.createGain();
      o.type = "sine"; o.frequency.value = fr;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(actx!.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch { /* suara tidak tersedia, aplikasi tetap jalan */ }
}
