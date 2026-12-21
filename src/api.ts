// Adaptasi runtime website Belajar Psikologi.
//
// Di Muse, `api` memanggil server actions Space (database Muse). Di
// website tidak ada database (satu-satunya server adalah /api/saka, AI
// bawaan): fungsi-fungsi yang sama persis, aturan koin
// yang sama persis, tapi penyimpanannya localStorage Chrome pengguna
// sendiri. Progres, jurnal, laporan, dan API key TIDAK PERNAH meninggalkan
// perangkat ini, terpisah dari Muse dan dari pengguna lain — HP baru
// mulai dari awal. File lagu Musik Sendiri ada di IndexedDB (music.ts).
//
// UI (App.tsx, Kuliah.tsx, VideoKuliah.tsx, LatihanVariasi.tsx) adalah file
// asli Muse; hanya lapisan ini yang berbeda.
import { askSaka } from "./saka-ai";
// Suara AI alami membacakan materi dengan key pengguna (suara-ai.ts).
export { suaraAI } from "./suara-ai";

export type ApiResponse<T, K extends keyof T> = T[K] extends (...a: never[]) => Promise<infer R> ? R : never;
export type ApiRequest<T, K extends keyof T> = T[K] extends (a: infer A) => unknown ? A : never;

// Atribut input dari skema server Muse, ditulis langsung (di Muse dibuat
// otomatis dari skema Zod-nya).
export const FIELDS = {
  saveProfile: { name: { name: "name", maxLength: 40 } },
  addJournal: { text: { name: "text", maxLength: 1000, required: true } },
  askSaka: { message: { name: "message", maxLength: 2000, required: true } },
};

const STATE_KEY = "belajar-psikologi-state-v1";
const THEME_PRICES: Record<string, number> = { ungu: 0, senja: 60, hutan: 60, bulan: 120 };

interface Profile { name: string; character: "cowok" | "cewek"; coins: number; onboarded: boolean; theme: string; ownedThemes: string[]; dailyGoalMinutes: number }
interface DailyTime { localDate: string; seconds: number; goalMinutes: number; rewarded: boolean }
interface Completion { lessonId: string; bestScore: number; total: number; localDate: string }
interface Exam { chapterId: string; bestScore: number; total: number; localDate: string }
interface Journal { id: number; lessonId: string | null; emotion: string; intensity: number; text: string; localDate: string; createdAt: string }
interface Practice { localDate: string; lessonId: string }
interface RecordRow { id: number; kind: string; refId: string; title: string; detail: string; score: number; total: number; localDate: string; createdAt: string }
interface Store {
  profile: Profile; completions: Completion[]; exams: Exam[]; journal: Journal[];
  practice: Practice[]; records: RecordRow[]; dailyTime: DailyTime[]; nextId: number;
}

const awal = (): Store => ({
  profile: { name: "", character: "cowok", coins: 0, onboarded: false, theme: "ungu", ownedThemes: ["ungu"], dailyGoalMinutes: 30 },
  completions: [], exams: [], journal: [], practice: [], records: [], dailyTime: [], nextId: 1,
});

let cache: Store | null = null;
function muat(): Store {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<Store>;
      cache = { ...awal(), ...v, profile: { ...awal().profile, ...(v.profile ?? {}) } };
      return cache;
    }
  } catch { /* data rusak: mulai bersih daripada aplikasi mati */ }
  cache = awal();
  return cache;
}
function simpan() {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(cache)); }
  catch { /* penyimpanan penuh: sesi ini tetap jalan */ }
}
const tambahKoin = (s: Store, n: number) => { if (n > 0) s.profile.coins += n; };

export const api = {
  async getState(_args: Record<string, never>) {
    const s = muat();
    return {
      profile: { ...s.profile, ownedThemes: [...s.profile.ownedThemes] },
      dailyTime: s.dailyTime.map((d) => ({ localDate: d.localDate, seconds: d.seconds, goalMinutes: d.goalMinutes })),
      completions: s.completions.map((c) => ({ ...c })),
      exams: s.exams.map((e) => ({ ...e })),
      journal: [...s.journal].sort((a, b) => b.id - a.id).slice(0, 200).map((j) => ({ ...j })),
      practice: s.practice.map((p) => ({ ...p })),
      records: [...s.records].sort((a, b) => b.id - a.id).slice(0, 400).map((r) => ({ ...r })),
    };
  },

  async saveProfile(args: { name: string; character: "cowok" | "cewek" }) {
    const s = muat();
    s.profile = { ...s.profile, name: args.name.trim().slice(0, 40), character: args.character, onboarded: true };
    simpan();
    return { ok: true };
  },

  async completeLesson(args: { lessonId: string; score: number; total: number; localDate: string }) {
    const s = muat();
    const ada = s.completions.find((c) => c.lessonId === args.lessonId);
    let coinsEarned = 0;
    if (!ada) {
      coinsEarned = 10 + args.score * 2;
      s.completions.push({ lessonId: args.lessonId, bestScore: args.score, total: args.total, localDate: args.localDate });
      tambahKoin(s, coinsEarned);
    } else if (args.score > ada.bestScore) {
      ada.bestScore = args.score; ada.total = args.total;
    }
    simpan();
    return { coinsEarned, firstTime: !ada };
  },

  async recordExam(args: { chapterId: string; score: number; total: number; localDate: string }) {
    const s = muat();
    const passed = args.total > 0 && args.score / args.total >= 0.7;
    const ada = s.exams.find((e) => e.chapterId === args.chapterId);
    const wasPassed = ada ? ada.total > 0 && ada.bestScore / ada.total >= 0.7 : false;
    const coinsEarned = passed && !wasPassed ? 25 : 0;
    if (!ada) s.exams.push({ chapterId: args.chapterId, bestScore: args.score, total: args.total, localDate: args.localDate });
    else if (args.score >= ada.bestScore) { ada.bestScore = args.score; ada.total = args.total; ada.localDate = args.localDate; }
    tambahKoin(s, coinsEarned);
    simpan();
    return { coinsEarned, passed };
  },

  async addJournal(args: { lessonId: string | null; emotion: string; intensity: number; text: string; localDate: string }) {
    const s = muat();
    const row: Journal = { id: s.nextId++, lessonId: args.lessonId, emotion: args.emotion,
      intensity: args.intensity, text: args.text.trim().slice(0, 1000), localDate: args.localDate,
      createdAt: new Date().toISOString() };
    s.journal.push(row);
    simpan();
    return { id: row.id };
  },

  async deleteJournal(args: { id: number }) {
    const s = muat();
    s.journal = s.journal.filter((j) => j.id !== args.id);
    simpan();
    return { ok: true };
  },

  async markPractice(args: { lessonId: string; localDate: string }) {
    const s = muat();
    const hariIni = s.practice.filter((p) => p.localDate === args.localDate);
    if (hariIni.some((p) => p.lessonId === args.lessonId)) return { coinsEarned: 0 };
    s.practice.push({ ...args });
    const coinsEarned = hariIni.length === 0 ? 5 : 0; // bonus sekali per hari
    tambahKoin(s, coinsEarned);
    simpan();
    return { coinsEarned };
  },

  async chooseTheme(args: { theme: "ungu" | "senja" | "hutan" | "bulan" }) {
    const s = muat();
    const harga = THEME_PRICES[args.theme] ?? 0;
    if (!s.profile.ownedThemes.includes(args.theme)) {
      if (s.profile.coins < harga) {
        return { ok: false, message: `Koinmu belum cukup. Tema ini ${harga} koin, koinmu ${s.profile.coins}. Selesaikan pelajaran untuk dapat koin.` };
      }
      s.profile.coins -= harga;
      s.profile.ownedThemes.push(args.theme);
    }
    s.profile.theme = args.theme;
    simpan();
    return { ok: true, message: "Tema dipakai." };
  },

  async resetAll(_args: Record<string, never>) {
    cache = awal();
    simpan();
    return { ok: true };
  },

  async addRecord(args: {
    kind: "lab" | "kasus" | "praktek" | "tugas" | "refleksi" | "observasi" | "ujian" | "video" | "latihan";
    refId: string; title: string; detail: string; score: number; total: number; localDate: string;
  }) {
    const s = muat();
    const samaHariIni = s.records.some((r) => r.localDate === args.localDate && r.kind === args.kind && r.refId === args.refId);
    const row: RecordRow = { id: s.nextId++, kind: args.kind, refId: args.refId.slice(0, 80),
      title: args.title.trim().slice(0, 160), detail: args.detail.trim().slice(0, 4000),
      score: args.score, total: args.total, localDate: args.localDate, createdAt: new Date().toISOString() };
    s.records.push(row);
    const coinsEarned = samaHariIni ? 0 : 5; // bonus sekali per kegiatan per hari
    tambahKoin(s, coinsEarned);
    simpan();
    return { id: row.id, coinsEarned };
  },

  async deleteRecord(args: { id: number }) {
    const s = muat();
    s.records = s.records.filter((r) => r.id !== args.id);
    simpan();
    return { ok: true };
  },

  // Target harian: aturan sama persis dengan server Muse. Waktu aktif
  // dihitung UI (aplikasi terlihat di layar), bonus 15 koin sekali saat
  // target hari itu pertama tercapai, tanpa hukuman bila belum.
  async addStudyTime(args: { localDate: string; seconds: number }) {
    const s = muat();
    let row = s.dailyTime.find((d) => d.localDate === args.localDate);
    if (!row) { row = { localDate: args.localDate, seconds: 0, goalMinutes: s.profile.dailyGoalMinutes, rewarded: false }; s.dailyTime.push(row); }
    row.seconds = Math.min(86400, row.seconds + Math.max(0, Math.min(3600, Math.floor(args.seconds))));
    row.goalMinutes = s.profile.dailyGoalMinutes; // target yang berlaku hari ini
    const met = row.seconds >= row.goalMinutes * 60;
    const coinsEarned = met && !row.rewarded ? 15 : 0;
    if (met) row.rewarded = true;
    tambahKoin(s, coinsEarned);
    simpan();
    return { seconds: row.seconds, goalMinutes: row.goalMinutes, met, coinsEarned };
  },

  async setDailyGoal(args: { minutes: number; localDate: string }) {
    const s = muat();
    s.profile.dailyGoalMinutes = Math.max(5, Math.min(180, Math.floor(args.minutes)));
    const row = s.dailyTime.find((d) => d.localDate === args.localDate);
    if (row) row.goalMinutes = s.profile.dailyGoalMinutes; // hari lama tidak ditulis ulang
    simpan();
    return { ok: true };
  },

  // Diskusi Saka: key pengguna didahulukan, lalu AI bawaan aplikasi
  // (/api/saka), mode lokal berlabel bila dua-duanya tidak ada. saka-ai.ts.
  askSaka,
};
