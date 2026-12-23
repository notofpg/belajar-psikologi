// File asli Muse Space belajar-psikologi (satu sumber). Adaptasi website
// hanya: api lokal Chrome (./api), gambar karakter teks (./characters-data),
// dan panel API key Saka di Profil. Tampilan/fitur tidak digambar ulang.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, FIELDS, type ApiResponse } from "./api";
import { ALUR_BAB, CHAPTERS, SAKA_LINES, TOTAL_LESSONS, lessonId, type Chapter, type Lesson, type Quiz } from "./curriculum";
import { KuliahTab, SakaBerpikir } from "./Kuliah";
import { SakaSettings } from "./SakaSettings";
import { Dengarkan } from "./suara";
import { VideoKuliah } from "./VideoKuliah";
import { DIKTAT } from "./diktat";
import { TUJUAN } from "./kuliah-data";
import { TAHAP, statusMahir, ulangJatuhTempo } from "./mahir";
import { VideoYoutube, VIDEO_YT } from "./VideoYoutube";
import { clearOwnMusic, loadOwnMusic, musicOn, onMusicChange, pop, refreshMusicSource, saveOwnMusic, setMusic, setSound, soundOn } from "./music";
import { sakaImg as saka, sakaTenangImg as sakaTenang, naraImg as nara, kamuCowokImg as kamuCowok, kamuCewekImg as kamuCewek, qoriImg as qori, biboImg as bibo } from "./characters-data";
// Maskot dua aplikasi keluarga, berkas yang sama persis dengan aplikasi
// asalnya: Qori (Belajar Bahasa Inggris) dan Bibo (Belajar Public Speaking).


type State = ApiResponse<typeof api, "getState">;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j] as T, r[i] as T]; } return r; };
const EMOTIONS = ["Tenang", "Senang", "Cemas", "Marah", "Sedih", "Iri", "Malas", "Lelah", "Bangga", "Biasa saja"];
const THEMES = [
  { id: "ungu", name: "Ungu Saka", price: 0, bg: "linear-gradient(160deg,#a583ec,#6d4bc4)" },
  { id: "senja", name: "Senja", price: 60, bg: "linear-gradient(160deg,#ffb35c,#e05f6e)" },
  { id: "hutan", name: "Hutan Tenang", price: 60, bg: "linear-gradient(160deg,#4fc38a,#147a5e)" },
  { id: "bulan", name: "Malam Bulan", price: 120, bg: "linear-gradient(160deg,#3b4a8f,#191427)" },
] as const;

const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Streak dinyalakan TARGET HARIAN: hari terhitung bila waktu belajar aktif
// hari itu mencapai target yang berlaku hari itu. Hari-hari sebelum fitur
// target ada (sebelum catatan waktu pertama) tetap dihitung dari kegiatan
// belajar lama, supaya streak yang sudah ada tidak dihapus. Hari ini yang
// belum tercapai tidak memutus streak kemarin — apinya saja belum nyala.
// Tidak ada hukuman, tidak ada liga, belajar tidak pernah dikunci.
function streakInfo(s: State, secondsToday: number) {
  const rows = new Map(s.dailyTime.map((d) => [d.localDate, d]));
  const first = s.dailyTime.map((d) => d.localDate).sort()[0] ?? today();
  const legacy = new Set([...s.completions, ...s.journal, ...s.practice, ...s.exams, ...s.records].map((r) => r.localDate));
  const met = (k: string) => {
    if (k === today()) return secondsToday >= s.profile.dailyGoalMinutes * 60;
    const row = rows.get(k);
    if (row) return row.seconds >= row.goalMinutes * 60;
    return k < first && legacy.has(k);
  };
  const todayMet = met(today());
  let streak = 0; const d = new Date();
  if (!todayMet) d.setDate(d.getDate() - 1);
  while (met(dateKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  return { streak, todayMet, met };
}

// Waktu belajar aktif, dihitung jujur dan ringan: hanya saat aplikasi
// terbuka di layar (tab terlihat), berhenti saat pindah aplikasi, layar
// mati, atau diam total lebih dari 15 menit. Detiknya dikirim berkala
// (tiap ~20 detik dan saat aplikasi disembunyikan), bukan tiap detik.
function useStudyTime(s: State | undefined) {
  const [live, setLive] = useState<{ date: string; base: number; session: number } | null>(null);
  const [bonus, setBonus] = useState(0);
  const pending = useRef<{ date: string; n: number }>({ date: today(), n: 0 });
  const lastActive = useRef(Date.now());
  const enabled = !!s?.profile.onboarded;

  const flush = () => {
    const { date, n } = pending.current;
    if (!n) return;
    pending.current = { date: today(), n: 0 };
    void api.addStudyTime({ localDate: date, seconds: n })
      .then((r) => { if (r.coinsEarned) { setBonus(r.coinsEarned); pop("win"); } })
      .catch(() => { if (pending.current.date === date) pending.current.n += n; });
  };
  const flushRef = useRef(flush);
  flushRef.current = flush;

  useEffect(() => {
    if (!s || !enabled) return;
    if (!live || live.date !== today()) {
      setLive({ date: today(), base: s.dailyTime.find((d) => d.localDate === today())?.seconds ?? 0, session: 0 });
    }
  }, [s, enabled, live]);

  useEffect(() => {
    if (!enabled) return;
    const aktif = () => { lastActive.current = Date.now(); };
    const sembunyi = () => { if (document.visibilityState === "hidden") flushRef.current(); else aktif(); };
    const opts = { capture: true, passive: true } as const;
    for (const e of ["pointerdown", "keydown", "touchstart", "scroll", "wheel"]) window.addEventListener(e, aktif, opts);
    document.addEventListener("visibilitychange", sembunyi);
    window.addEventListener("pagehide", flushRef.current);
    const t = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActive.current > 15 * 60_000) return; // diam lama: tidak dihitung
      if (pending.current.date !== today()) { flushRef.current(); setLive(null); return; } // lewat tengah malam
      pending.current.n += 5;
      setLive((v) => (v && v.date === today() ? { ...v, session: v.session + 5 } : v));
      if (pending.current.n >= 20) flushRef.current();
    }, 5000);
    return () => {
      clearInterval(t);
      for (const e of ["pointerdown", "keydown", "touchstart", "scroll", "wheel"]) window.removeEventListener(e, aktif, opts);
      document.removeEventListener("visibilitychange", sembunyi);
      window.removeEventListener("pagehide", flushRef.current);
      flushRef.current();
    };
  }, [enabled]);

  return {
    secondsToday: live && live.date === today() ? live.base + live.session : 0,
    bonus, clearBonus: () => setBonus(0), flush: () => flushRef.current(),
  };
}


// SATU PINTU, dari nol sampai master. Metode kuliah psikologi yang benar:
// mata kuliah demi mata kuliah berurutan; tiap mata kuliah empat pertemuan
// (penjelasan, diktat, studi kasus, diskusi, satu cek paham), lalu video
// kuliahnya, lalu ujian mata kuliah. Satu tombol di Beranda selalu membuka
// langkah berikutnya. Kurikulum tetap terbuka semua untuk dilihat, dan
// ujian yang sudah dikerjakan tidak mengunci jalan.
export type Langkah =
  | { jenis: "pertemuan"; ci: number; li: number }
  | { jenis: "video"; ci: number }
  | { jenis: "ujian"; ci: number }
  | { jenis: "tamat" };
/** Ujian mata kuliah lulus bila skor terbaiknya >= 70%. */
function ujianLulus(s: State, ci: number) {
  const e = s.exams.find((x) => x.chapterId === CHAPTERS[ci]?.id);
  return !!e && e.total > 0 && e.bestScore / e.total >= 0.7;
}
/** Mata kuliah terjauh yang sudah pernah disentuh progresnya. Gerbang
 *  ujian tidak pernah menarik mundur progres lama: mata kuliah sebelum
 *  yang terjauh tidak ditagih ujiannya lagi. */
function babTerjauh(s: State) {
  const done = new Set(s.completions.map((c) => c.lessonId));
  const video = new Set(s.records.filter((r) => r.kind === "video").map((r) => r.refId));
  let terjauh = 0;
  CHAPTERS.forEach((c, ci) => {
    if (c.lessons.some((_, li) => done.has(lessonId(ci, li))) || video.has(c.id)
      || s.exams.some((e) => e.chapterId === c.id)) terjauh = Math.max(terjauh, ci);
  });
  return terjauh;
}
function langkahBerikutnya(s: State): Langkah {
  const done = new Set(s.completions.map((c) => c.lessonId));
  const video = new Set(s.records.filter((r) => r.kind === "video").map((r) => r.refId));
  const terjauh = babTerjauh(s);
  for (let ci = 0; ci < CHAPTERS.length; ci++) {
    const c = CHAPTERS[ci]; if (!c) continue;
    for (let li = 0; li < c.lessons.length; li++)
      if (!done.has(lessonId(ci, li))) return { jenis: "pertemuan", ci, li };
    if (!video.has(c.id)) return { jenis: "video", ci };
    // Gerbang ganti mata kuliah: ujian harus lulus dulu. Belum lulus =
    // ulasan + coba lagi, tanpa hukuman. Mata kuliah yang sudah dilewati
    // progres lama (ci < terjauh) tidak ditagih mundur.
    if (!ujianLulus(s, ci) && ci >= terjauh) return { jenis: "ujian", ci };
  }
  return { jenis: "tamat" };
}
/** Langkah PERSIS sesudah pertemuan ini, berurutan: pertemuan berikutnya
 *  di mata kuliah yang sama, atau videonya. Sengaja BUKAN "yang belum
 *  selesai paling awal" — keluhan user 2026-12-21: habis membuka pelajaran
 *  ia dikembalikan lagi ke awal dan harus membuka pelajaran-pelajaran lagi.
 *  Membuka pertemuan 3 lalu selesai harus lanjut ke pertemuan 4, titik. */
function langkahSesudahPertemuan(ci: number, li: number): Langkah {
  return li + 1 < (CHAPTERS[ci]?.lessons.length ?? 0)
    ? { jenis: "pertemuan", ci, li: li + 1 } : { jenis: "video", ci };
}
function langkahSesudahUjian(ci: number): Langkah {
  return ci + 1 < CHAPTERS.length ? { jenis: "pertemuan", ci: ci + 1, li: 0 } : { jenis: "tamat" };
}
// Posisi terakhir disimpan di perangkat: tombol utama Beranda melanjutkan
// tempat kamu benar-benar berhenti, bukan menghitung ulang dari pelajaran
// pertama. Progres selesai tetap di server/localStorage seperti semula.
const POSISI_KEY = "belajar-psikologi-posisi-v1";
function bacaPosisi(): Langkah | null {
  try {
    const l = JSON.parse(localStorage.getItem(POSISI_KEY) ?? "null") as Langkah | null;
    if (!l || typeof l !== "object") return null;
    if (l.jenis === "tamat") return l;
    if (!CHAPTERS[l.ci]) return null;
    if (l.jenis === "pertemuan" && !CHAPTERS[l.ci]?.lessons[l.li]) return null;
    return ["pertemuan", "video", "ujian"].includes(l.jenis) ? l : null;
  } catch { return null; }
}

const PATHS: Record<string, string> = {
  home: "M3 11 12 3l9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 2.2 6 2v11.6l-6-2V6.2z",
  book: "M5 3h13a1 1 0 0 1 1 1v17H6a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2zm1 16h11v2H6z",
  user: "M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z",
  music: "M9 18V6l10-2v11.5a3.5 3.5 0 1 1-2-3.2V6.4L11 8v10.5A3.5 3.5 0 1 1 9 15.3z",
  flame: "M12 2s5 4.5 5 9.5c0 1.7-.7 3-1.7 4C15.6 14 16 12.5 15.5 10 14 11.5 13 12 13 14a2.5 2.5 0 0 1-5 0c0-1 .5-2 1-3C7.5 12.5 7 14 7 15.5A6.5 6.5 0 0 0 13.5 22 7 7 0 0 0 20 15c0-6-5-9-8-13z",
  check: "M9.5 16.2 5 11.7l-1.8 1.8 6.3 6.3L21 8.3 19.2 6.5z",
  x: "M6 5l6 6 6-6 1.5 1.5L13.5 12.5l6 6L18 20l-6-6-6 6-1.5-1.5 6-6-6-6z",
  star: "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z",
  grad: "M12 4 1 9l11 5 9-4.1V17h2V9zM6 12.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5l-6 2.7z",
  heart: "M12 21S3 15.5 3 9.3C3 6 5.4 4 8 4c1.7 0 3.2.9 4 2.2C12.8 4.9 14.3 4 16 4c2.6 0 5 2 5 5.3C21 15.5 12 21 12 21z",
  lock: "M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z",
};
export const Icon = ({ n, s = 22 }: { n: string; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={PATHS[n]} /></svg>
);
export const Coin = ({ s = 20 }: { s?: number }) => (
  <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full font-black text-[#8a6100]"
    style={{ width: s, height: s, fontSize: s * 0.62, background: "radial-gradient(circle at 35% 30%,#ffe27a,#ffc800 60%,#e0a800)", boxShadow: "inset 0 0 0 2px #e0a800" }}>S</span>
);

export function Avatar({ src, name, size = 84, className = "" }: { src: string; name: string; size?: number; className?: string }) {
  return (
    <figure className={`flex shrink-0 flex-col items-center ${className}`} style={{ width: size }}>
      <img src={src} alt={name} width={size} height={size} className="object-contain" style={{ width: size, height: size }} draggable={false} />
      <figcaption className="font-display text-xs font-extrabold" style={{ color: "var(--dim)" }}>{name}</figcaption>
    </figure>
  );
}
export function Say({ src, name, children, size = 76 }: { src: string; name: string; children: React.ReactNode; size?: number }) {
  return (
    <div className="flex items-start gap-2">
      <Avatar src={src} name={name} size={size} />
      <div className="bubble card mt-1 min-w-0 flex-1 px-3.5 py-2.5 text-[14.5px] font-semibold leading-snug">{children}</div>
    </div>
  );
}

export function Breathing({ onDone }: { onDone?: () => void }) {
  const [phase, setPhase] = useState(-1);
  const [secs, setSecs] = useState(0);
  const labels = ["Tarik napas…", "Tahan…", "Buang pelan…", "Tahan…"];
  useEffect(() => {
    if (phase < 0) return;
    const t = setInterval(() => setSecs((v) => {
      if (v + 1 >= 64) { setPhase(-1); pop("win"); onDone?.(); return 0; }
      setPhase(Math.floor((v + 1) / 4) % 4); return v + 1;
    }), 1000);
    return () => clearInterval(t);
  }, [phase >= 0]); // eslint-disable-line
  const big = phase === 0 || phase === 1;
  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <div aria-hidden className="flex items-center justify-center rounded-full text-center font-display font-extrabold text-white"
        style={{ width: 104, height: 104, background: "radial-gradient(circle at 38% 32%,#c4aef7,#9069e0 65%,#6d4bc4)",
          transform: phase < 0 ? "scale(.82)" : big ? "scale(1.12)" : "scale(.78)",
          transition: "transform 3.9s ease-in-out" }}>
        <span className="px-3 text-sm">{phase < 0 ? "Napas 1 menit" : labels[phase]}</span>
      </div>
      {phase < 0
        ? <button className="btn btn-soft px-5 py-2" onClick={() => { setSecs(0); setPhase(0); }}>Mulai napas kotak</button>
        : <button className="btn btn-soft px-5 py-2" onClick={() => setPhase(-1)}>Berhenti ({64 - secs} detik lagi)</button>}
      <p className="text-center text-xs font-semibold" style={{ color: "var(--dim)" }}>Tarik 4 · tahan 4 · buang 4 · tahan 4. Badan yang tenang menenangkan pikiran.</p>
    </div>
  );
}

function QuizStep({ quiz, onAnswer }: { quiz: Quiz; onAnswer: (ok: boolean) => void }) {
  const options = useMemo(() => shuffle(quiz.o.map((text, i) => ({ text, ok: i === quiz.a }))), [quiz]);
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <Say src={saka} name="Saka" size={50}>{quiz.q}</Say>
      <div className="flex flex-col gap-2">
        {options.map((o, i) => {
          const state = picked === null ? "" : o.ok ? "good" : i === picked ? "bad" : "dim";
          return (
            <button key={o.text} disabled={picked !== null}
              className="btn px-3.5 py-2 text-left text-[14.5px] font-bold leading-snug"
              style={state === "good" ? { background: "var(--good-bg)", color: "var(--good-text)", border: "2px solid var(--green)", boxShadow: "0 3px 0 var(--green-dark)" }
                : state === "bad" ? { background: "var(--bad-bg)", color: "var(--bad-text)", border: "2px solid var(--red)", boxShadow: "0 3px 0 var(--red)" }
                : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)", opacity: state === "dim" ? 0.55 : 1 }}
              onClick={() => { setPicked(i); pop(o.ok ? "good" : "bad"); onAnswer(o.ok); }}>
              {o.text}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="rounded-2xl px-3.5 py-2.5 text-[13.5px] font-bold leading-snug" role="status"
          style={{ background: options[picked]?.ok ? "var(--good-bg)" : "var(--info-bg)", color: options[picked]?.ok ? "var(--good-text)" : "var(--info-text)" }}>
          {options[picked]?.ok ? "Betul! " : "Belum tepat, dan itu bagian dari belajar. "}{quiz.why}
        </div>
      )}
    </div>
  );
}

export function Runner({ title, color, steps, onClose }: {
  title: string; color: string; onClose: () => void;
  steps: { node: React.ReactNode; canNext: boolean; nextLabel?: string; onNext?: () => void; hideNext?: boolean; langkah?: string }[];
}) {
  const [i, setI] = useState(0);
  const step = steps[Math.min(i, steps.length - 1)];
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: 0 }); }, [i]);
  return (
    <div className="fixed inset-0 z-40 flex flex-col" style={{ background: "var(--bg)" }}>
      <div className="pt-safe"><div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 pb-1.5 pt-2.5 md:max-w-2xl">
        <button aria-label="Tutup pelajaran" className="btn btn-soft flex h-10 w-10 items-center justify-center" onClick={onClose}><Icon n="x" s={18} /></button>
        <div className="h-4 flex-1 overflow-hidden rounded-full" style={{ background: "var(--surface2)" }} role="progressbar" aria-valuenow={i + 1} aria-valuemax={steps.length} aria-label="Kemajuan pelajaran">
          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((i + 1) / steps.length) * 100}%`, background: color }} />
        </div>
        <span className="font-display text-sm font-extrabold" style={{ color: "var(--dim)" }}>{i + 1}/{steps.length}</span>
      </div></div>
      <div className="mx-auto w-full max-w-xl px-4 md:max-w-2xl">
        {step?.langkah && <p className="font-display text-[17px] font-extrabold leading-tight">Langkah {i + 1} · {step.langkah}</p>}
        {/* Judul utuh, tidak dipotong: boleh turun baris, huruf kecil. */}
        <p className="text-[11.5px] font-extrabold leading-tight" style={{ color: "var(--dim)" }}>{title}</p>
      </div>
      <div ref={scrollRef} className="mx-auto min-h-0 w-full max-w-xl flex-1 overflow-y-auto px-4 py-2 md:max-w-2xl">{step?.node}</div>
      {!step?.hideNext && (
        <div className="pb-safe"><div className="mx-auto w-full max-w-xl px-4 pb-3 pt-1.5 md:max-w-2xl">
          <button className="btn btn-main w-full py-3 text-lg disabled:opacity-40" disabled={!step?.canNext}
            onClick={() => { pop("tap"); step?.onNext?.(); if (i < steps.length - 1) setI(i + 1); }}>
            {step?.nextLabel ?? "LANJUT"}
          </button>
        </div></div>
      )}
    </div>
  );
}

function JournalForm({ prompt, onSave, saving }: { prompt: string; onSave: (e: string, i: number, t: string) => void; saving?: boolean }) {
  const [emotion, setEmotion] = useState("Tenang");
  const [intensity, setIntensity] = useState(5);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  return (
    <div className="flex flex-col gap-2">
      <Say src={sakaTenang} name="Saka" size={62}>{prompt}</Say>
      <p className="font-display text-sm font-extrabold">Perasaanmu sekarang?</p>
      <div className="flex flex-wrap gap-2">
        {EMOTIONS.map((e) => (
          <button key={e} aria-pressed={emotion === e} onClick={() => { setEmotion(e); pop(); }}
            className="btn px-2.5 py-1 text-[13px]"
            style={emotion === e ? { background: "var(--accent)", color: "#fff", boxShadow: "0 3px 0 var(--accent-dark)" }
              : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}>{e}</button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <label className="shrink-0 font-display text-sm font-extrabold" htmlFor="intensity">Seberapa kuat? {intensity}/10</label>
        <input id="intensity" type="range" min={1} max={10} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} className="min-w-0 flex-1 accent-[#9069e0]" />
      </div>
      <textarea aria-label="Tulisan jurnal" value={text} onChange={(e) => setText(e.target.value)} rows={2} {...FIELDS.addJournal.text}
        placeholder="Tulis jujur saja, satu menit. Tidak dinilai, tidak ditunjukkan siapa pun."
        className="card w-full px-4 py-3 font-semibold outline-none" />
      {err && <p className="text-sm font-bold" style={{ color: "var(--red)" }}>{err}</p>}
      <button className="btn btn-green py-2.5 text-base disabled:opacity-50" disabled={saving}
        onClick={() => { if (!text.trim()) { setErr("Tulis dulu satu kalimat saja, sekecil apa pun."); return; } onSave(emotion, intensity, text.trim()); }}>
        Simpan jurnal
      </button>
    </div>
  );
}

// Satu pertemuan kuliah, metode KULIAH bukan hafalan cepat:
// penjelasan kuliah -> pendalaman diktat -> studi kasus -> diskusi ->
// satu cek paham -> selesai. Napas, jurnal, dan praktek adalah pilihan
// di layar terakhir; tidak ada yang menghalangi materi.
function LessonRunner({ ci, li, character, onClose, onLanjut, onTuntas, istirahatLabel }: { ci: number; li: number; character: string; onClose: () => void; onLanjut: () => void; onTuntas: () => void; istirahatLabel: string }) {
  const chapter = CHAPTERS[ci] as Chapter;
  const lesson = chapter.lessons[li] as Lesson;
  const id = lessonId(ci, li);
  const qc = useQueryClient();
  const [cek, setCek] = useState<boolean | null>(null);
  const [pilihan, setPilihan] = useState<"none" | "jurnal" | "napas">("none");
  const [praktik, setPraktik] = useState(false);
  const [journalDone, setJournalDone] = useState(false);
  const [tanya, setTanya] = useState("");
  const [jawabanSaka, setJawabanSaka] = useState("");
  const [result, setResult] = useState<{ coins: number; first: boolean } | null>(null);
  const kamu = character === "cewek" ? kamuCewek : kamuCowok;
  const diktat = DIKTAT[chapter.id]?.[li];

  const finish = useMutation({
    mutationFn: () => api.completeLesson({ lessonId: id, score: cek ? 1 : 0, total: 1, localDate: today() }),
    onSuccess: (r) => { setResult({ coins: r.coinsEarned, first: r.firstTime }); pop("win"); qc.invalidateQueries({ queryKey: ["state"] }); },
    onError: () => setResult({ coins: 0, first: false }),
  });
  const saveJournal = useMutation({
    mutationFn: (v: { e: string; i: number; t: string }) =>
      api.addJournal({ lessonId: id, emotion: v.e, intensity: v.i, text: v.t, localDate: today() }),
    onSuccess: () => { setJournalDone(true); qc.invalidateQueries({ queryKey: ["state"] }); },
    onError: () => {},
  });
  const diskusi = useMutation({
    mutationFn: (text: string) => api.askSaka({
      message: text,
      context: `Kuliah ${chapter.semester}, mata kuliah ${chapter.title}, pertemuan ${li + 1}: ${lesson.t}. Materi: ${lesson.materi.join(" ")} Pertanyaan diskusi: ${lesson.jurnal}`,
      history: [],
    }),
    onSuccess: (r) => setJawabanSaka(r.reply),
    onError: (e) => setJawabanSaka(e instanceof Error && e.message ? `Aku belum bisa menjawab. ${e.message} Materinya tetap punyamu — kamu boleh lanjut, diskusinya bisa dicoba lagi kapan pun.` : "Saka sedang tidak bisa menjawab sekarang. Materinya tetap punyamu; coba diskusi lagi nanti dari Ruang Kuliah."),
  });

  const kindColor = lesson.kind === "Fakta ilmiah" ? "#1899d6" : lesson.kind === "Teori" ? "#e07f00" : lesson.kind === "Filsafat stoik" ? "#6d4bc4" : "#46a302";
  const artiLabel = lesson.kind === "Fakta ilmiah" ? "Label Fakta = didukung riset yang kuat." : lesson.kind === "Teori" ? "Label Teori = kerangka para ahli; berguna, sebagian masih diperdebatkan." : lesson.kind === "Filsafat stoik" ? "Label Filsafat = pendapat stoik berumur dua ribu tahun, bukan hasil laboratorium." : "Label Keterampilan = latihan praktis yang bisa kamu pakai hari ini.";
  const berikutnya = chapter.lessons[li + 1]
    ? `Pertemuan ${li + 2}: ${chapter.lessons[li + 1]?.t}`
    : `Video kuliah ${chapter.title}, lalu ujian mata kuliahnya`;
  return (
    <Runner title={`${chapter.semester} · ${chapter.title} · Pertemuan ${li + 1} dari ${chapter.lessons.length}`} color={chapter.color} onClose={onClose} steps={[
      { langkah: "Penjelasan kuliah", canNext: true, nextLabel: "PENDALAMAN", node: (
        <div className="flex flex-col gap-3">
          <div>
            <span className="rounded-full px-3 py-1 font-display text-xs font-extrabold text-white" style={{ background: kindColor }}>{lesson.kind}</span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold leading-tight">{lesson.t}</h2>
            {li === 0 && ALUR_BAB[chapter.id] && <p className="mt-1 text-[13px] font-bold leading-snug" style={{ color: "var(--dim)" }}><b>Kenapa mata kuliah ini sekarang:</b> {ALUR_BAB[chapter.id]}</p>}
          </div>
          <Dengarkan teks={`${lesson.t}. ${lesson.materi.join(" ")}`} />
          <Say src={saka} name="Saka" size={68}>{lesson.materi[0]}</Say>
          <div className="card px-4 py-3.5 text-[15px] font-semibold leading-relaxed">{lesson.materi[1]}</div>
          <p className="text-xs font-bold" style={{ color: "var(--dim)" }}>{artiLabel}</p>
        </div>) },
      { langkah: "Pendalaman diktat", canNext: true, nextLabel: "STUDI KASUS", node: (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-black uppercase tracking-wide" style={{ color: chapter.dark }}>Diktat {chapter.title} · bagian {li + 1} dari 4</p>
          <h2 className="font-display text-[22px] font-extrabold leading-tight">{diktat?.[0] ?? lesson.t}</h2>
          {diktat && <Dengarkan teks={`${diktat[0]}. ${diktat[1]}`} label="Dengarkan diktat ini" />}
          <div className="card px-4 py-4 text-[15.5px] font-semibold leading-[1.75]">{diktat?.[1]}</div>
          <Say src={kamu} name="Kamu" size={56}>Oke, itu ilmunya. Di hidup nyata bentuknya bagaimana?</Say>
        </div>) },
      { langkah: "Studi kasus", canNext: true, nextLabel: "DISKUSI", node: (
        <div className="flex flex-col gap-3">
          <Dengarkan teks={`Studi kasus. ${lesson.cerita} Pembahasan dosen. ${lesson.jawab}`} label="Dengarkan kasus ini" />
          <Say src={nara} name="Nara" size={72}>{lesson.cerita}</Say>
          <p className="font-display text-sm font-extrabold" style={{ color: "var(--dim)" }}>Pembahasan dosen</p>
          <Say src={saka} name="Saka" size={72}>{lesson.jawab}</Say>
        </div>) },
      { langkah: "Diskusi", canNext: true, nextLabel: "CEK PAHAM", node: (
        <div className="flex flex-col gap-3">
          <Say src={saka} name="Saka" size={68}>{lesson.jurnal}</Say>
          <p className="text-[13px] font-bold" style={{ color: "var(--dim)" }}>Pikirkan sebentar. Kalau mau, tulis jawaban atau pertanyaanmu dan kita diskusikan. Boleh juga langsung lanjut.</p>
          <textarea aria-label="Jawaban atau pertanyaan diskusimu" value={tanya} onChange={(e) => setTanya(e.target.value)} rows={3} {...FIELDS.askSaka.message}
            placeholder="Menurutku… / Saka, aku belum paham bagian…"
            className="card w-full px-4 py-3 font-semibold outline-none" />
          <button className="btn btn-soft py-2.5 disabled:opacity-40" disabled={!tanya.trim() || diskusi.isPending}
            onClick={() => { pop(); diskusi.mutate(tanya.trim()); }}>
            {diskusi.isPending ? "Saka sedang berpikir…" : "Diskusikan dengan Saka"}
          </button>
          {diskusi.isPending && <SakaBerpikir />}
          {jawabanSaka && <Say src={sakaTenang} name="Saka" size={64}>{jawabanSaka}</Say>}
        </div>) },
      { langkah: "Cek paham · satu soal saja", canNext: cek !== null, nextLabel: "SELESAIKAN PERTEMUAN",
        onNext: () => { onTuntas(); if (!result) finish.mutate(); },
        node: (
          <div className="flex flex-col gap-2">
            <p className="text-[12.5px] font-bold" style={{ color: "var(--dim)" }}>Baru saja diajarkan, sekarang coba satu soal. Langsung dibahas.</p>
            <QuizStep key="cek" quiz={lesson.kuis[1]} onAnswer={setCek} />
          </div>) },
      { langkah: "Pertemuan selesai", canNext: true, hideNext: true, node: (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3">
            <img src={sakaTenang} alt="Saka si serigala duduk tenang" className="celebrate h-20 w-20 shrink-0 object-contain" />
            <div className="min-w-0">
              <h2 className="font-display text-[22px] font-extrabold leading-tight">{cek ? "Jernih. Kuliahnya nempel." : "Selesai — dan itu yang penting"}</h2>
              <p className="text-[13px] font-bold leading-snug" style={{ color: "var(--dim)" }}>
                {lesson.t} selesai.{result && result.coins > 0 ? ` +${result.coins} koin.` : ""} Berikutnya: {berikutnya}.
              </p>
            </div>
          </div>
          <section className="card px-4 py-3">
            <p className="font-display text-sm font-extrabold">Praktek di hidupmu <span style={{ color: "var(--dim)" }}>· pilihan, bukan syarat</span></p>
            <p className="mt-1 text-[14px] font-semibold leading-relaxed">{lesson.praktik}</p>
            <button className="btn btn-soft mt-2 px-4 py-2 text-sm disabled:opacity-60" disabled={praktik}
              onClick={() => { setPraktik(true); pop("good"); void api.markPractice({ lessonId: id, localDate: today() }).then(() => qc.invalidateQueries({ queryKey: ["state"] })).catch(() => {}); }}>
              {praktik ? "✓ Tercatat sudah dilakukan" : "Sudah kulakukan"}
            </button>
          </section>
          <div className="grid grid-cols-2 gap-2.5">
            <button className="btn btn-soft py-2.5 text-sm" aria-expanded={pilihan === "jurnal"}
              onClick={() => { pop(); setPilihan(pilihan === "jurnal" ? "none" : "jurnal"); }}>Jurnal 1 menit · pilihan</button>
            <button className="btn btn-soft py-2.5 text-sm" aria-expanded={pilihan === "napas"}
              onClick={() => { pop(); setPilihan(pilihan === "napas" ? "none" : "napas"); }}>Napas 1 menit · pilihan</button>
          </div>
          {pilihan === "napas" && <Breathing />}
          {pilihan === "jurnal" && (journalDone
            ? <Say src={sakaTenang} name="Saka" size={60}>Tersimpan. Yang keluar dari kepala ke kata-kata biasanya mengecil.</Say>
            : <JournalForm prompt={lesson.jurnal} saving={saveJournal.isPending} onSave={(e, i, t) => saveJournal.mutate({ e, i, t })} />)}
          {/* Selesai TIDAK keluar (keluhan user: harus pencet lagi, capek).
              Tombol utama membuka langkah berikutnya beralur saat itu juga. */}
          <button className="btn btn-main w-full py-3 text-lg" onClick={() => { pop("tap"); onLanjut(); }}>LANJUT LANGSUNG ›</button>
          <p className="-mt-1 text-center text-xs font-bold" style={{ color: "var(--dim)" }}>Langsung ke: {berikutnya}</p>
          <button className="btn btn-soft w-full py-2.5 text-sm" onClick={onClose}>{istirahatLabel}</button>
        </div>) },
    ]} />
  );
}

function ExamRunner({ ci, onClose, onLanjut, onTuntas, onBacaLagi }: { ci: number; onClose: () => void; onLanjut: (() => void) | null; onTuntas: () => void; onBacaLagi: (ci: number, li: number) => void }) {
  const chapter = CHAPTERS[ci] as Chapter;
  const qc = useQueryClient();
  // Satu soal per pertemuan; cek paham pertemuan memakai soal satunya.
  // li disimpan supaya ulasan bisa menunjuk pertemuan yang perlu dibaca lagi.
  const questions = useMemo(() => shuffle(chapter.lessons.map((l, li) => ({ quiz: l.kuis[0], li }))), [chapter]);
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => questions.map(() => null));
  const [result, setResult] = useState<{ coins: number; passed: boolean } | null>(null);
  const [ulang, setUlang] = useState(0);
  const score = answers.filter(Boolean).length;
  const salah = questions.filter((_, qi) => answers[qi] === false);
  const record = useMutation({
    mutationFn: () => api.recordExam({ chapterId: chapter.id, score, total: questions.length, localDate: today() }),
    onSuccess: (r) => { setResult({ coins: r.coinsEarned, passed: r.passed }); if (r.passed) onTuntas(); pop(r.passed ? "win" : "tap"); qc.invalidateQueries({ queryKey: ["state"] }); },
    onError: () => { const passed = score / questions.length >= 0.7; setResult({ coins: 0, passed }); if (passed) onTuntas(); },
  });
  return (
    <Runner key={ulang} title={`Ujian mata kuliah · ${chapter.title}`} color={chapter.color} onClose={onClose} steps={[
      { langkah: "Ujian ganti mata kuliah", canNext: true, nextLabel: "MULAI UJIAN", node: (
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-[24px] font-extrabold leading-tight">Ujian {chapter.title}</h2>
          <Say src={saka} name="Saka" size={72}>
            {questions.length} soal dari mata kuliah ini, diacak. Lulus di 70% membuka mata kuliah berikutnya.
            Belum lulus? Dapat ulasan yang perlu dibaca lagi, lalu coba lagi — tanpa hukuman.
          </Say>
        </div>) },
      ...questions.map(({ quiz }, qi) => ({
        langkah: `Soal ujian ${qi + 1} dari ${questions.length}`,
        canNext: answers[qi] !== null,
        nextLabel: qi === questions.length - 1 ? "LIHAT HASIL" : "LANJUT",
        onNext: qi === questions.length - 1 ? () => { if (!result) record.mutate(); } : undefined,
        node: <QuizStep key={quiz.q} quiz={quiz} onAnswer={(ok) => setAnswers((a) => a.map((v, i) => (i === qi ? ok : v)))} />,
      })),
      { langkah: "Hasil ujian", canNext: true, hideNext: true, node: (
        <div className="flex flex-col items-center gap-2.5 text-center">
          <img src={result?.passed ? saka : sakaTenang} alt="Saka si serigala" className="celebrate h-28 w-28 object-contain" />
          <h2 className="font-display text-[28px] font-extrabold leading-none">{score} dari {questions.length}</h2>
          <p className="max-w-sm text-[14px] font-semibold leading-snug" style={{ color: "var(--dim)" }}>
            {result?.passed
              ? `Lulus ${chapter.title}. Mata kuliah berikutnya terbuka — ilmu ini sekarang punyamu, bukan cuma pernah dibaca.`
              : "Belum 70%, dan itu data yang berguna, bukan hukuman. Baca ulasan di bawah, lalu coba lagi. Progresmu tidak hilang."}
          </p>
          {result && result.coins > 0 && <div className="card flex items-center gap-2 px-4 py-2 font-display text-lg font-extrabold"><Coin s={24} /> +{result.coins} koin</div>}
          {result && !result.passed && salah.length > 0 && (
            <section className="w-full max-w-md text-left" aria-label="Ulasan soal yang belum tepat">
              <p className="font-display text-[15px] font-extrabold">Ulasan dulu, baru coba lagi</p>
              <div className="mt-1.5 flex flex-col gap-2">
                {salah.map(({ quiz, li }) => (
                  <article key={quiz.q} className="card px-3.5 py-2.5">
                    <p className="text-[13.5px] font-extrabold leading-snug">{quiz.q}</p>
                    <p className="mt-1 text-[13px] font-semibold leading-snug" style={{ color: "var(--good-text)" }}>Jawaban benar: {quiz.o[quiz.a]}</p>
                    <p className="mt-0.5 text-[13px] font-semibold leading-snug" style={{ color: "var(--dim)" }}>{quiz.why}</p>
                    <button className="btn btn-soft mt-2 px-3 py-1.5 text-[13px]" onClick={() => { pop(); onBacaLagi(ci, li); }}>
                      Baca lagi Pertemuan {li + 1}: {chapter.lessons[li]?.t}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
          {result && !result.passed && (
            <button className="btn btn-main mt-1 w-full max-w-md py-3 text-lg" onClick={() => { setAnswers(questions.map(() => null)); setResult(null); setUlang((u) => u + 1); }}>
              COBA LAGI UJIAN INI
            </button>
          )}
          {result?.passed && onLanjut ? (
            <>
              <button className="btn btn-main mt-1 w-full max-w-md py-3 text-lg" onClick={() => { pop("tap"); onLanjut(); }}>LANJUT LANGSUNG ›</button>
              <p className="text-xs font-bold" style={{ color: "var(--dim)" }}>Langsung ke mata kuliah berikutnya: {CHAPTERS[ci + 1]?.title}</p>
            </>
          ) : result?.passed ? (
            <button className="btn btn-main mt-1 w-full max-w-md py-3 text-lg" onClick={onClose}>SELESAI — JURUSANNYA TAMAT</button>
          ) : null}
          <button className="btn btn-soft w-full max-w-md py-2.5 text-sm" onClick={onClose}>Istirahat dulu</button>
        </div>) },
    ]} />
  );
}

function TargetCard({ goal, seconds, streak, todayMet, onOpen }: {
  goal: number; seconds: number; streak: number; todayMet: boolean; onOpen: () => void;
}) {
  const menit = Math.floor(seconds / 60);
  const sisa = Math.max(0, Math.ceil((goal * 60 - seconds) / 60));
  return (
    <section className="card flex items-center gap-2.5 px-3 py-2 [@media(max-height:820px)]:py-1.5" aria-label="Target belajar harian"
      style={todayMet ? { borderColor: "#ff9600", background: "var(--info-bg)" } : undefined}>
      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white [@media(max-height:740px)]:h-9 [@media(max-height:740px)]:w-9"
        style={{ background: todayMet ? "linear-gradient(160deg,#ffb35c,#ff6b00)" : "var(--surface2)", color: todayMet ? "#fff" : "var(--dim)", boxShadow: todayMet ? "0 3px 0 #d15400" : "0 3px 0 var(--border)" }}>
        <Icon n="flame" s={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[15px] font-extrabold leading-tight [@media(max-height:740px)]:whitespace-nowrap [@media(max-height:740px)]:text-[13px]">
          Target hari ini · {menit}/{goal} menit
        </p>
        <div className="my-1 h-3 overflow-hidden rounded-full" style={{ background: "var(--surface2)" }}
          role="progressbar" aria-label="Kemajuan target harian" aria-valuenow={Math.min(menit, goal)} aria-valuemax={goal}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, (seconds / (goal * 60)) * 100)}%`, background: todayMet ? "#ff9600" : "var(--accent)" }} />
        </div>
        <p className="text-xs font-extrabold leading-tight [@media(max-height:820px)]:text-[11px] [@media(max-height:700px)]:hidden" style={{ color: todayMet ? "#d15400" : "var(--dim)" }}>
          {todayMet ? `Streak nyala ${streak} hari! Sisanya bonus.` : `${sisa} menit lagi nyalain streak`}
        </p>
      </div>
      <button className="btn btn-soft shrink-0 px-3 py-1.5 text-sm" onClick={() => { pop(); onOpen(); }}>Ubah</button>
    </section>
  );
}

function TargetModal({ s, seconds, streak, todayMet, met, onClose, onChanged }: {
  s: State; seconds: number; streak: number; todayMet: boolean;
  met: (k: string) => boolean; onClose: () => void; onChanged: () => void;
}) {
  const qc = useQueryClient();
  const [msg, setMsg] = useState("");
  const set = useMutation({
    mutationFn: (minutes: number) => api.setDailyGoal({ minutes, localDate: today() }),
    onSuccess: (_r, minutes) => {
      setMsg(`Targetmu sekarang ${minutes} menit sehari, berlaku mulai hari ini.`);
      qc.invalidateQueries({ queryKey: ["state"] }); onChanged();
    },
    onError: () => setMsg("Gagal menyimpan target, coba lagi sebentar lagi."),
  });
  const hari = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const k = dateKey(d);
    const row = s.dailyTime.find((r) => r.localDate === k);
    return { k, label: d.toLocaleDateString("id-ID", { weekday: "short" }).slice(0, 2),
      menit: Math.floor((k === today() ? seconds : row?.seconds ?? 0) / 60), nyala: met(k), ini: k === today() };
  });
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: "var(--bg)" }} role="dialog" aria-label="Target belajar harian">
      <div className="pt-safe pb-safe mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <button aria-label="Tutup target harian" className="btn btn-soft flex h-10 w-10 items-center justify-center" onClick={onClose}><Icon n="x" s={18} /></button>
          <h2 className="font-display text-2xl font-extrabold">Target harian</h2>
        </div>
        <Say src={saka} name="Saka" size={84}>
          {todayMet
            ? `Hari ini sudah ${Math.floor(seconds / 60)} menit dan streakmu nyala, ${streak} hari. Itu bukan motivasi, itu sistem — dan sistemmu jalan.`
            : "Satu target kecil yang sama tiap hari mengalahkan semangat besar yang datang seminggu sekali. Capai targetnya, apinya nyala."}
        </Say>
        <section className="card px-4 py-3.5">
          <h3 className="font-display text-lg font-extrabold">Berapa menit sehari?</h3>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {[5, 10, 15, 30, 45, 60].map((m) => (
              <button key={m} aria-pressed={s.profile.dailyGoalMinutes === m} disabled={set.isPending}
                onClick={() => { pop(); set.mutate(m); }}
                className="btn flex flex-col items-center py-2.5"
                style={s.profile.dailyGoalMinutes === m
                  ? { background: "var(--accent)", color: "#fff", boxShadow: "0 4px 0 var(--accent-dark)" }
                  : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}>
                <span className="font-display text-xl font-extrabold leading-none">{m}</span>
                <span className="text-[11px] font-black opacity-85">menit{m === 30 ? " · bawaan" : ""}</span>
              </button>
            ))}
          </div>
          {msg && <p className="mt-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-bold" role="status" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>{msg}</p>}
          <p className="mt-2.5 text-[13px] font-semibold leading-relaxed" style={{ color: "var(--dim)" }}>
            Target yang terlalu besar cuma bikin api sering mati. Pilih yang sanggup kamu lakukan bahkan di hari paling capek — naikkan nanti kalau sudah terasa ringan.
          </p>
        </section>
        <section className="card px-4 py-3.5">
          <h3 className="font-display text-lg font-extrabold">7 hari terakhir</h3>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {hari.map((h) => (
              <div key={h.k} className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-black" style={{ color: "var(--dim)" }}>{h.label}</span>
                <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={h.nyala
                    ? { background: "linear-gradient(160deg,#ffb35c,#ff6b00)", color: "#fff" }
                    : { background: "var(--surface2)", color: "var(--dim)", outline: h.ini ? "2px dashed var(--accent)" : undefined, outlineOffset: 2 }}>
                  <Icon n="flame" s={20} />
                </span>
                <span className="text-[11px] font-black" style={{ color: h.nyala ? "#d15400" : "var(--dim)" }}>{h.menit ? `${h.menit}m` : "—"}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center font-display font-extrabold">
            Streak sekarang {streak} hari{todayMet ? " · api hari ini nyala" : " · api hari ini belum nyala"}
          </p>
        </section>
        <section className="card px-4 py-3.5 text-[13px] font-semibold leading-relaxed">
          <h3 className="font-display text-lg font-extrabold">Cara waktunya dihitung</h3>
          <p className="mt-1">
            Jujur saja: waktu jalan hanya saat aplikasi ini terbuka di layar — pelajaran, video, kuliah, jurnal, semuanya terhitung.
            Pindah aplikasi, layar mati, atau diam total lebih dari 15 menit, hitungannya berhenti sendiri. Jadi apinya tidak bisa dinyalakan dengan meninggalkan HP menyala.
          </p>
          <p className="mt-2">
            Target tercapai memberi bonus 15 koin sekali sehari. Belum tercapai? <b>Tidak ada hukuman</b> — tidak ada hati yang hilang,
            tidak ada yang dikunci, tidak ada liga. Besok apinya menunggu dinyalakan lagi, itu saja.
          </p>
        </section>
        <button className="btn btn-main w-full py-3.5 text-lg" onClick={onClose}>LANJUT BELAJAR</button>
      </div>
    </div>
  );
}

export function App() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [tab, setTab] = useState<"beranda" | "peta" | "kuliah" | "jurnal" | "profil">("beranda");
  const [open, setOpen] = useState<{ ci: number; li: number } | null>(null);
  const [exam, setExam] = useState<number | null>(null);
  const [breathing, setBreathing] = useState(false);
  const [ytBab, setYtBab] = useState<string | null>(null);
  const [targetOpen, setTargetOpen] = useState(false);
  const [videoCi, setVideoCi] = useState<number | null>(null);
  const [kursus, setKursus] = useState<number | null>(null);
  const [posisi, setPosisi] = useState<Langkah | null>(bacaPosisi);
  const simpanPosisi = (l: Langkah) => {
    setPosisi(l);
    try { localStorage.setItem(POSISI_KEY, JSON.stringify(l)); } catch { /* penyimpanan penuh */ }
  };
  // Satu jalan membuka langkah apa pun: posisi disimpan, layar lama diganti
  // di tempat (tidak pernah mampir Beranda/awal), dan halaman mata kuliah
  // yang sedang terbuka tetap tinggal di belakang sebagai tempat kembali.
  const buka = (l: Langkah) => {
    simpanPosisi(l);
    setOpen(l.jenis === "pertemuan" ? { ci: l.ci, li: l.li } : null);
    setVideoCi(l.jenis === "video" ? l.ci : null);
    setExam(l.jenis === "ujian" ? l.ci : null);
    if (l.jenis !== "tamat") setKursus((k) => (k === null ? k : l.ci));
  };
  const waktu = useStudyTime(q.data);
  useSyncExternalStore(onMusicChange, () => `${musicOn}-${soundOn}`);

  if (q.isPending) return (
    <div className="flex min-h-dvh-safe flex-col items-center justify-center gap-3" style={{ background: "var(--bg)" }}>
      <img src={sakaTenang} alt="Saka si serigala" className="h-32 w-32 object-contain" />
      <p className="font-display font-extrabold" style={{ color: "var(--dim)" }}>Saka sedang menyiapkan kelasmu…</p>
    </div>
  );
  if (q.error || !q.data) return (
    <div className="flex min-h-dvh-safe flex-col items-center justify-center gap-3 px-6 text-center" style={{ background: "var(--bg)" }}>
      <img src={saka} alt="Saka si serigala" className="h-28 w-28 object-contain" />
      <p className="font-display text-xl font-extrabold">Kelasnya belum bisa dibuka</p>
      <p className="text-sm font-semibold" style={{ color: "var(--dim)" }}>Progresmu aman. Coba lagi sebentar lagi.</p>
      <button className="btn btn-main px-6 py-3" onClick={() => q.refetch()}>Coba lagi</button>
    </div>
  );
  const s = q.data;
  if (!s.profile.onboarded) return <Welcome onDone={() => qc.invalidateQueries({ queryKey: ["state"] })} />;

  const done = new Set(s.completions.map((c) => c.lessonId));
  const { streak, todayMet, met } = streakInfo(s, waktu.secondsToday);
  const theme = THEMES.find((t) => t.id === s.profile.theme) ?? THEMES[0];
  const kamu = s.profile.character === "cewek" ? kamuCewek : kamuCowok;
  const line = SAKA_LINES[new Date().getDate() % SAKA_LINES.length];
  const langkah = posisi ?? langkahBerikutnya(s);
  const ciSekarang = langkah.jenis === "tamat" ? CHAPTERS.length - 1 : langkah.ci;

  return (
    <div className="mx-auto flex h-dvh-safe w-full max-w-xl flex-col md:max-w-3xl" style={{ background: "var(--bg)" }}>
      <header className="pt-safe flex items-center gap-2 px-4 pb-1.5 pt-2.5 [@media(max-height:740px)]:pb-1 [@media(max-height:740px)]:pt-1.5">
        <span className="flex items-center gap-1.5 font-display text-lg font-extrabold" aria-label={`${s.profile.coins} koin`}><Coin />{s.profile.coins}</span>
        <button className="ml-1 flex items-center gap-1 rounded-full px-1.5 font-display text-lg font-extrabold" style={{ color: todayMet ? "#ff9600" : "var(--dim)" }}
          aria-label={`Streak ${streak} hari, api hari ini ${todayMet ? "nyala" : "belum nyala"}. Buka target harian`}
          onClick={() => { pop(); setTargetOpen(true); }}>
          <Icon n="flame" s={20} />{streak}
        </button>
        <span className="flex-1" />
        <button aria-label={musicOn ? "Matikan musik latar" : "Nyalakan musik latar"} aria-pressed={musicOn}
          className="btn btn-soft flex h-10 items-center gap-1.5 px-3 text-sm [@media(max-height:740px)]:h-9"
          style={musicOn ? { color: "var(--accent-dark)", borderColor: "var(--accent)" } : undefined}
          onClick={() => void setMusic(!musicOn)}>
          <Icon n="music" s={18} />{musicOn ? "Musik nyala" : "Musik"}
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 [@media(max-height:740px)]:pb-1.5">
        {tab === "beranda" && (
          <div className="grid min-h-full grid-cols-[minmax(0,1fr)] content-start gap-2 [@media(max-height:740px)]:gap-1.5 [@media(max-height:540px)]:gap-1 md:grid-cols-2 md:content-center md:gap-4 md:py-2">
            <div className="flex min-w-0 flex-col gap-2 [@media(max-height:740px)]:gap-1.5 [@media(max-height:540px)]:gap-1 md:gap-3">
            <section className="relative overflow-hidden rounded-3xl px-4 py-2 text-white [@media(max-height:820px)]:py-1.5" style={{ background: theme.bg }}>
              <div className="flex items-center gap-3">
                <img src={saka} alt="Saka, serigala guru psikologimu" className="h-[52px] w-[52px] shrink-0 object-contain [@media(max-height:820px)]:h-10 [@media(max-height:820px)]:w-10 md:h-24 md:w-24" />
                <div className="min-w-0">
                  <p className="font-display text-xs font-extrabold opacity-85">Saka · guru psikologimu</p>
                  <p className="font-display text-[14px] font-extrabold leading-snug [@media(max-height:820px)]:text-[12.5px] [@media(max-height:820px)]:leading-tight">{s.profile.name ? `Halo, ${s.profile.name}. ` : ""}{line}</p>
                </div>
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs font-extrabold [@media(max-height:700px)]:hidden">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-black/25">
                  <div className="h-full rounded-full bg-[#ffc800]" style={{ width: `${(s.completions.length / TOTAL_LESSONS) * 100}%` }} />
                </div>
                {s.completions.length}/{TOTAL_LESSONS} pertemuan
              </div>
            </section>

            <TargetCard goal={s.profile.dailyGoalMinutes} seconds={waktu.secondsToday}
              streak={streak} todayMet={todayMet} onOpen={() => setTargetOpen(true)} />
            </div>
            <div className="flex min-w-0 flex-col gap-2 [@media(max-height:740px)]:gap-1.5 [@media(max-height:540px)]:gap-1 md:gap-3">

            {/* SATU PINTU: satu tombol, langkah berikutnya berurutan dari
                nol sampai master. Bukan banyak menu yang harus dipilih. */}
            {langkah.jenis !== "tamat" ? (
              <section className="card px-4 py-2.5 [@media(max-height:820px)]:py-2">
                <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: CHAPTERS[langkah.ci]?.dark }}>
                  {CHAPTERS[langkah.ci]?.semester} · Mata kuliah {langkah.ci + 1}/{CHAPTERS.length} · {CHAPTERS[langkah.ci]?.title}
                </p>
                <h1 className="mt-0.5 font-display text-[20px] font-extrabold leading-tight [@media(max-height:820px)]:text-[18px] md:text-2xl">
                  {langkah.jenis === "pertemuan" ? CHAPTERS[langkah.ci]?.lessons[langkah.li]?.t
                    : langkah.jenis === "video" ? `Video: ${CHAPTERS[langkah.ci]?.title}`
                    : `Ujian mata kuliah: ${CHAPTERS[langkah.ci]?.title}`}
                </h1>
                <p className="mt-0.5 text-[13px] font-semibold [@media(max-height:820px)]:text-xs [@media(max-height:820px)]:leading-snug [@media(max-height:640px)]:hidden" style={{ color: "var(--dim)" }}>
                  {langkah.jenis === "pertemuan"
                    ? `Pertemuan ${langkah.li + 1} dari 4 · kuliah → diktat → kasus → diskusi → satu cek paham`
                    : langkah.jenis === "video"
                      ? "Empat pertemuan selesai. Sekarang videonya — guru sungguhan di YouTube bila ada yang tepat, atau rangkuman Saka dua menit. Satu layar, lalu ujian."
                      : "Penutup mata kuliah ini. Sesudahnya mata kuliah berikutnya terbuka di tombol yang sama."}
                </p>
                <button className="btn btn-main mt-2 w-full py-3 text-lg [@media(max-height:820px)]:mt-1.5 [@media(max-height:820px)]:py-2 [@media(max-height:540px)]:py-1.5"
                  onClick={() => { pop(); buka(langkah); }}>
                  {s.completions.length || langkah.jenis !== "pertemuan" ? "LANJUT LANGKAH INI" : "MULAI KULIAH"}
                </button>
              </section>
            ) : (
              <section className="card px-4 py-4 text-center">
                <img src={sakaTenang} alt="Saka tenang" className="mx-auto h-24 w-24 object-contain" />
                <h1 className="font-display text-2xl font-extrabold">Semua mata kuliah selesai.</h1>
                <p className="mt-1 text-sm font-semibold" style={{ color: "var(--dim)" }}>
                  {statusMahir(s).mahir
                    ? "Komprehensif lulus, proyek akhir terkumpul — kamu mahir, sungguhan. Sertifikat kelulusan jurusan ada di Transkrip. Sekarang yang dijaga sistem hariannya."
                    : "Tinggal puncaknya: Ujian Komprehensif Akhir dan Proyek Akhir di Ruang Kuliah, lalu sertifikat kelulusan jurusan. Pengulangan terjadwal menjaga ilmunya tetap nempel."}
                </p>
                <button className="btn btn-main mt-3 w-full py-3.5 text-lg" onClick={() => setTab("kuliah")}>KE RUANG KULIAH</button>
              </section>
            )}

            <section className="card px-3.5 py-2 [@media(max-height:740px)]:py-1.5" aria-label="Peta jalur jurusan psikologi">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 font-display text-[15px] font-extrabold leading-tight">Peta Jalur</p>
                <button className="btn btn-soft shrink-0 px-2.5 py-1 text-[12px]" onClick={() => { pop(); setTab("peta"); }}>Lihat peta ›</button>
              </div>
              {/* Node kecil mata kuliah ini: 4 pertemuan, video, lalu ujian
                  gerbangnya. Yang menyala = langkahmu sekarang. */}
              <div className="mt-1.5 flex items-start justify-between px-1" aria-hidden>
                {CHAPTERS[ciSekarang]?.lessons.map((_, li) => {
                  const beres = done.has(lessonId(ciSekarang, li));
                  const ini = langkah.jenis === "pertemuan" && langkah.li === li;
                  return (
                    <span key={li} className="flex w-11 flex-col items-center gap-0.5">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-[13px] font-extrabold [@media(max-height:820px)]:h-8 [@media(max-height:820px)]:w-8 ${ini ? "current-node" : ""}`}
                        style={{ background: beres ? "var(--green)" : ini ? CHAPTERS[ciSekarang]?.color : "var(--surface2)",
                          color: beres || ini ? "#fff" : "var(--dim)",
                          boxShadow: `0 3px 0 ${beres ? "var(--green-dark)" : ini ? CHAPTERS[ciSekarang]?.dark : "var(--border)"}` }}>
                        {beres ? "✓" : li + 1}
                      </span>
                      <span className="text-[9.5px] font-black leading-none [@media(max-height:820px)]:hidden" style={{ color: "var(--dim)" }}>Temu {li + 1}</span>
                    </span>
                  );
                })}
                {(() => {
                  const videoBeres = s.records.some((r) => r.kind === "video" && r.refId === CHAPTERS[ciSekarang]?.id);
                  const iniVideo = langkah.jenis === "video";
                  const lulus = ujianLulus(s, ciSekarang);
                  const iniUjian = langkah.jenis === "ujian";
                  return (<>
                    <span className="flex w-11 flex-col items-center gap-0.5">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full font-display text-[12px] font-extrabold [@media(max-height:820px)]:h-8 [@media(max-height:820px)]:w-8 ${iniVideo ? "current-node" : ""}`}
                        style={{ background: videoBeres ? "var(--green)" : iniVideo ? CHAPTERS[ciSekarang]?.color : "var(--surface2)",
                          color: videoBeres || iniVideo ? "#fff" : "var(--dim)",
                          boxShadow: `0 3px 0 ${videoBeres ? "var(--green-dark)" : iniVideo ? CHAPTERS[ciSekarang]?.dark : "var(--border)"}` }}>
                        {videoBeres ? "✓" : "▶"}
                      </span>
                      <span className="text-[9.5px] font-black leading-none [@media(max-height:820px)]:hidden" style={{ color: "var(--dim)" }}>Video</span>
                    </span>
                    <span className="flex w-11 flex-col items-center gap-0.5">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full [@media(max-height:820px)]:h-8 [@media(max-height:820px)]:w-8 ${iniUjian ? "current-node" : ""}`}
                        style={{ background: lulus ? "var(--green)" : iniUjian ? "#7c5cd6" : "var(--surface2)",
                          color: lulus || iniUjian ? "#fff" : "var(--dim)",
                          boxShadow: `0 3px 0 ${lulus ? "var(--green-dark)" : iniUjian ? "#5b3fb8" : "var(--border)"}` }}>
                        {lulus ? <Icon n="check" s={17} /> : <Icon n="grad" s={17} />}
                      </span>
                      <span className="text-[9.5px] font-black leading-none [@media(max-height:820px)]:hidden" style={{ color: "var(--dim)" }}>Ujian</span>
                    </span>
                  </>);
                })()}
              </div>
              <p className="mt-1 text-center text-[11px] font-black leading-tight [@media(max-height:820px)]:hidden" style={{ color: "var(--dim)" }}>
                {ciSekarang + 1 < CHAPTERS.length
                  ? `Lulus ujian membuka: ${CHAPTERS[ciSekarang + 1]?.title}`
                  : "Ujian terakhir sebelum Puncak Mahir"}
              </p>
            </section>
            </div>
          </div>
        )}

        {tab === "peta" && <PetaJalur s={s} done={done} langkah={langkah} kamu={kamu} onKursus={setKursus}
          onExam={(ci) => buka({ jenis: "ujian", ci })} onPuncak={() => setTab("kuliah")} />}
        {tab === "kuliah" && <KuliahTab s={s} onLesson={(ci, li) => buka({ jenis: "pertemuan", ci, li })} onBreathing={() => setBreathing(true)} onJournal={() => setTab("jurnal")} />}
        {tab === "jurnal" && <JournalTab s={s} />}
        {tab === "profil" && <ProfileTab s={s} kamu={kamu} streak={streak} />}
      </main>

      {/* Pintu Qori & Bibo DIPAKU di atas navigasi bawah, di luar area
          scroll: di HP sekecil apa pun kedua pintu selalu terlihat utuh
          tanpa scroll dan tidak terpotong. Dulu di dasar Beranda yang
          bisa di-scroll, jadi di layar pendek ia tenggelam. */}
      {tab === "beranda" && (
        <div className="grid grid-cols-2 gap-2.5 px-4 pb-2 pt-1" aria-label="Pindah ke aplikasi belajar lain">
          <a href="https://belajar-bahasa-inggris-app.vercel.app" target="_blank" rel="noreferrer"
            aria-label="Pindah ke aplikasi Belajar Bahasa Inggris bareng Qori"
            className="btn flex min-h-[56px] min-w-0 items-center gap-1.5 overflow-hidden border-2 border-[#f3c48f] bg-[#fff7ec] px-2 py-1 text-left [@media(max-height:640px)]:min-h-[50px] sm:gap-2 sm:px-2.5"
            style={{ boxShadow: "0 3px 0 #f3c48f" }}>
            <img src={qori} alt="Qori, maskot Belajar Bahasa Inggris" width={40} height={40} decoding="async" draggable={false} className="h-8 w-8 shrink-0 object-contain min-[400px]:h-10 min-[400px]:w-10 [@media(max-height:640px)]:h-9 [@media(max-height:640px)]:w-9 [@media(max-width:399px)]:h-8 [@media(max-width:399px)]:w-8" />
            <span className="min-w-0">
              <span className="block font-display text-[clamp(11.5px,3.5vw,14.5px)] font-extrabold leading-[1.12] text-[#8a4b00] sm:whitespace-nowrap">Bahasa Inggris</span>
              <span className="block text-[11.5px] font-bold leading-tight text-[#a06a2c]">bareng Qori ›</span>
            </span>
          </a>
          <a href="https://belajar-public-speaking-id.vercel.app" target="_blank" rel="noreferrer"
            aria-label="Pindah ke aplikasi Belajar Public Speaking bareng Bibo"
            className="btn flex min-h-[56px] min-w-0 items-center gap-1.5 overflow-hidden border-2 border-[#c7d2fe] bg-[#eef2ff] px-2 py-1 text-left [@media(max-height:640px)]:min-h-[50px] sm:gap-2 sm:px-2.5"
            style={{ boxShadow: "0 3px 0 #c7d2fe" }}>
            <img src={bibo} alt="Bibo, maskot Belajar Public Speaking" width={40} height={40} decoding="async" draggable={false} className="h-8 w-8 shrink-0 object-contain min-[400px]:h-10 min-[400px]:w-10 [@media(max-height:640px)]:h-9 [@media(max-height:640px)]:w-9 [@media(max-width:399px)]:h-8 [@media(max-width:399px)]:w-8" />
            <span className="min-w-0">
              <span className="block font-display text-[clamp(11.5px,3.5vw,14.5px)] font-extrabold leading-[1.12] text-[#312e81] sm:whitespace-nowrap">Public Speaking</span>
              <span className="block text-[11.5px] font-bold leading-tight text-[#4338ca]">bareng Bibo ›</span>
            </span>
          </a>
        </div>
      )}

      <nav className="pb-safe grid grid-cols-5 border-t-2 px-2 pt-1.5" style={{ borderColor: "var(--border)", background: "var(--surface)" }} aria-label="Menu utama">
        {([["beranda", "home", "Beranda"], ["peta", "map", "Peta"], ["kuliah", "grad", "Kuliah"], ["jurnal", "book", "Jurnal"], ["profil", "user", "Profil"]] as const).map(([id, icon, label]) => (
          <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => { pop(); setTab(id); }}
            className="flex flex-col items-center gap-0.5 rounded-2xl py-1.5 font-display text-xs font-extrabold [@media(max-height:740px)]:py-1"
            style={tab === id ? { color: "var(--accent-dark)", background: "var(--info-bg)" } : { color: "var(--dim)" }}>
            <Icon n={icon} s={24} />{label}
          </button>
        ))}
      </nav>

      {breathing && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-2 px-6" style={{ background: "var(--bg)" }} role="dialog" aria-label="Latihan napas">
          <img src={sakaTenang} alt="Saka duduk tenang" className="h-28 w-28 object-contain" />
          <Breathing />
          <button className="btn btn-main mt-2 px-8 py-3" onClick={() => setBreathing(false)}>SELESAI</button>
        </div>
      )}
      {/* Halaman mata kuliah TETAP terpasang di belakang pelajaran/video/
          ujian yang dibuka darinya: menutup pelajaran kembali ke daftar
          pelajaran yang sama, di posisi scroll yang sama — bukan ke awal. */}
      {kursus !== null && (
        <MataKuliah s={s} ci={kursus} done={done} onClose={() => setKursus(null)}
          onLesson={(ci, li) => buka({ jenis: "pertemuan", ci, li })}
          onVideo={(ci) => buka({ jenis: "video", ci })}
          onExam={(ci) => buka({ jenis: "ujian", ci })}
          onYoutube={(bab) => setYtBab(bab)} />
      )}
      {open && <LessonRunner key={`${open.ci}-${open.li}`} ci={open.ci} li={open.li} character={s.profile.character} onClose={() => setOpen(null)}
        istirahatLabel={kursus !== null ? "Kembali ke daftar pelajaran" : "Istirahat dulu"}
        onTuntas={() => simpanPosisi(langkahSesudahPertemuan(open.ci, open.li))}
        onLanjut={() => buka(langkahSesudahPertemuan(open.ci, open.li))} />}
      {ytBab && (
        <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: "var(--bg)" }} role="dialog" aria-label="Video YouTube mata kuliah ini">
          <div className="pt-safe pb-safe mx-auto w-full max-w-xl px-4 md:max-w-3xl"><VideoYoutube babAwal={ytBab} onBack={() => setYtBab(null)} /></div>
        </div>
      )}
      {videoCi !== null && (
        <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: "var(--bg)" }} role="dialog" aria-label="Video kuliah">
          <div className="pt-safe pb-safe mx-auto w-full max-w-xl px-4 md:max-w-3xl">
            <VideoKuliah s={s} awalCi={videoCi} onBack={() => setVideoCi(null)} onLatihan={() => { setVideoCi(null); setKursus(null); setTab("kuliah"); }} onUjian={(ci) => buka({ jenis: "ujian", ci })} />
          </div>
        </div>
      )}
      {exam !== null && <ExamRunner key={exam} ci={exam} onClose={() => setExam(null)}
        onTuntas={() => simpanPosisi(langkahSesudahUjian(exam))}
        onBacaLagi={(ci, li) => buka({ jenis: "pertemuan", ci, li })}
        onLanjut={exam + 1 < CHAPTERS.length ? () => buka(langkahSesudahUjian(exam)) : null} />}
      {targetOpen && (
        <TargetModal s={s} seconds={waktu.secondsToday} streak={streak} todayMet={todayMet} met={met}
          onClose={() => setTargetOpen(false)} onChanged={() => waktu.flush()} />
      )}
      {waktu.bonus > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6" style={{ background: "rgba(25,20,39,.55)" }} role="dialog" aria-label="Target harian tercapai">
          <div className="card flex w-full max-w-sm flex-col items-center gap-2 px-5 py-5 text-center">
            <span aria-hidden className="celebrate flex h-20 w-20 items-center justify-center rounded-full text-white"
              style={{ background: "linear-gradient(160deg,#ffb35c,#ff6b00)", boxShadow: "0 5px 0 #d15400" }}>
              <Icon n="flame" s={46} />
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-tight">Target tercapai!</h2>
            <p className="font-semibold" style={{ color: "var(--dim)" }}>
              {s.profile.dailyGoalMinutes} menit hari ini selesai, streakmu nyala {streak} hari.
              Bukan karena semangat — karena kamu datang lagi. Itu seluruh rahasianya.
            </p>
            <div className="mt-1 flex items-center gap-2 font-display text-xl font-extrabold"><Coin s={26} /> +{waktu.bonus} koin</div>
            <button className="btn btn-main mt-2 w-full py-3.5 text-lg" onClick={() => { waktu.clearBonus(); qc.invalidateQueries({ queryKey: ["state"] }); }}>
              LANJUT
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Welcome({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [character, setCharacter] = useState<"cowok" | "cewek">("cowok");
  const save = useMutation({ mutationFn: () => api.saveProfile({ name: name.trim(), character }), onSuccess: onDone, onError: () => {} });
  return (
    <div className="mx-auto flex h-dvh-safe w-full max-w-xl flex-col overflow-y-auto px-5 py-2 pb-safe md:max-w-2xl" style={{ background: "var(--bg)" }}>
      <div className="flex flex-1 flex-col justify-center gap-2.5">
        <Say src={saka} name="Saka" size={68}>
          Halo! Aku <b>Saka</b>, serigala guru psikologimu. Qori mengajar bahasa Inggris, Bibo mengajar bicara. Di sini kita belajar <b>dirimu sendiri</b> — emosi, nafsu, dan cara memegang setirnya.
        </Say>
        <div className="card px-4 py-2.5 text-sm font-semibold leading-snug">
          Kuliah psikologi sungguhan, dari nol sampai mahir: {CHAPTERS.length} mata kuliah, 8 semester, diktat, video, ujian, sampai proyek akhir. Tiap pelajaran berlabel fakta, teori, atau filsafat. Lima menit sehari cukup.
        </div>
        <div>
          <p className="mb-2 font-display font-extrabold">Karakter Kamu</p>
          <div className="grid grid-cols-2 gap-2.5">
            {([["cowok", kamuCowok, "Cowok"], ["cewek", kamuCewek, "Cewek"]] as const).map(([id, img, label]) => (
              <button key={id} aria-pressed={character === id} onClick={() => { setCharacter(id); pop(); }}
                className="btn flex flex-col items-center py-2"
                style={character === id ? { background: "var(--info-bg)", border: "3px solid var(--accent)", boxShadow: "0 3px 0 var(--accent-dark)" }
                  : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}>
                <img src={img} alt={`Kamu ${label.toLowerCase()}`} className="h-14 w-14 object-contain md:h-20 md:w-20" />
                <span className="font-display font-extrabold">{label}</span>
              </button>
            ))}
          </div>
        </div>
        <label className="font-display font-extrabold" htmlFor="nama">Namamu <span className="text-sm" style={{ color: "var(--dim)" }}>(boleh kosong)</span></label>
        <input id="nama" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.saveProfile.name} placeholder="Nama panggilanmu"
          className="card -mt-2 w-full px-4 py-3 font-bold outline-none" />
        <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-50" disabled={save.isPending} onClick={() => save.mutate()}>
          MULAI DARI DASAR
        </button>
        <p className="text-center text-xs font-semibold" style={{ color: "var(--dim)" }}>
          Aplikasi belajar, bukan pengganti psikolog atau terapi. Jalur bantuan ada di Profil.
        </p>
      </div>
    </div>
  );
}

// PETA JALUR jurusan psikologi: node bulat kecil berkelok kiri-kanan,
// dibaca dari BAWAH ke ATAS naik tingkatan (titik mulai di bawah, puncak
// mahir di atas), banner semester ringkas, Saka + Kamu berdiri di samping
// node saat ini. Tiap mata kuliah satu node, di atasnya node ujiannya:
// lulus ujian membuka mata kuliah berikutnya. Yang terkunci hanya jalur
// majunya — progres lama tidak pernah ditagih mundur.
const GESER = [0, 52, 72, 52, 0, -52, -72, -52];
function PetaJalur({ s, done, langkah, kamu, onKursus, onExam, onPuncak }: {
  s: State; done: Set<string>; langkah: Langkah; kamu: string;
  onKursus: (ci: number) => void; onExam: (ci: number) => void; onPuncak: () => void;
}) {
  const video = new Set(s.records.filter((r) => r.kind === "video").map((r) => r.refId));
  const semester = [...new Set(CHAPTERS.map((c) => c.semester))];
  const pertemuanSelesai = (ci: number) => CHAPTERS[ci]?.lessons.filter((_, li) => done.has(lessonId(ci, li))).length ?? 0;
  const lulusPenuh = (ci: number) => pertemuanSelesai(ci) === 4 && video.has(CHAPTERS[ci]?.id ?? "") && ujianLulus(s, ci);
  const pertamaBelum = CHAPTERS.findIndex((_, ci) => !lulusPenuh(ci));
  const batasBuka = Math.max(babTerjauh(s), pertamaBelum === -1 ? CHAPTERS.length - 1 : pertamaBelum);
  const ciSekarang = langkah.jenis === "tamat" ? CHAPTERS.length - 1 : langkah.ci;
  const [pesan, setPesan] = useState("");
  const nodeSekarang = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = setTimeout(() => nodeSekarang.current?.scrollIntoView({ block: "center", behavior: "auto" }), 60);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(""), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  const Node = ({ ci, jenis }: { ci: number; jenis: "bab" | "ujian" }) => {
    const c = CHAPTERS[ci] as Chapter;
    const n = ci * 2 + (jenis === "ujian" ? 1 : 0);
    const geser = GESER[n % GESER.length] ?? 0;
    const selesai = pertemuanSelesai(ci);
    const ujian = s.exams.find((e) => e.chapterId === c.id);
    const lulus = jenis === "bab" ? lulusPenuh(ci) : ujianLulus(s, ci);
    const terkunciBab = ci > batasBuka;
    const terkunci = jenis === "bab" ? terkunciBab
      : terkunciBab || !(selesai === 4 && video.has(c.id)) && !ujian;
    const ini = ci === ciSekarang && langkah.jenis !== "tamat"
      && (jenis === "ujian" ? langkah.jenis === "ujian" : langkah.jenis !== "ujian");
    const ukuran = jenis === "bab" ? 58 : 50;
    const warna = lulus ? "var(--green)" : terkunci ? "var(--surface2)" : jenis === "ujian" ? "#7c5cd6" : c.color;
    const bayangan = lulus ? "var(--green-dark)" : terkunci ? "var(--border)" : jenis === "ujian" ? "#5b3fb8" : c.dark;
    const label = jenis === "bab" ? c.title : "Ujian";
    const keterangan = jenis === "bab"
      ? lulus ? "lulus ✓" : terkunci ? "terkunci" : `${selesai}/4 pertemuan${video.has(c.id) ? " · video ✓" : ""}`
      : lulus ? `lulus ${ujian?.bestScore}/${ujian?.total} ✓`
        : ujian ? `belum lulus ${ujian.bestScore}/${ujian.total} · coba lagi`
        : terkunci ? "sesudah video" : "siap diuji";
    return (
      <div ref={ini ? nodeSekarang : undefined} className="relative flex justify-center" style={{ minHeight: ukuran + 34 }}>
        <div className="relative flex flex-col items-center" style={{ transform: `translateX(${geser}px)` }}>
          {ini && (
            <span className="absolute top-3 z-10 whitespace-nowrap rounded-full px-2.5 py-0.5 font-display text-[11px] font-extrabold text-white"
              style={{ background: "var(--accent)", boxShadow: "0 2px 0 var(--accent-dark)",
                ...(geser >= 0 ? { left: "calc(50% + 40px)" } : { right: "calc(50% + 40px)" }) }}>Kamu di sini</span>
          )}
          <button
            aria-label={jenis === "bab"
              ? `Mata kuliah ${ci + 1} ${c.title}, ${keterangan}${ini ? ", kamu di sini" : ""}`
              : `Ujian mata kuliah ${c.title}, ${keterangan}${ini ? ", kamu di sini" : ""}`}
            className={`btn flex items-center justify-center rounded-full font-display font-extrabold text-white ${ini ? "current-node" : ""}`}
            style={{ width: ukuran, height: ukuran, borderRadius: "50%", background: warna, boxShadow: `0 4px 0 ${bayangan}`,
              color: terkunci ? "var(--dim)" : "#fff", fontSize: jenis === "bab" ? 19 : 16 }}
            onClick={() => {
              pop(terkunci ? "bad" : "tap");
              if (terkunci) {
                setPesan(jenis === "bab"
                  ? `Masih terkunci. Lulus ujian ${CHAPTERS[batasBuka]?.title} dulu, nanti ${c.title} terbuka.`
                  : `Ujian ${c.title} terbuka sesudah 4 pertemuan dan videonya selesai.`);
                return;
              }
              if (jenis === "bab") onKursus(ci); else onExam(ci);
            }}>
            {lulus ? <Icon n="check" s={jenis === "bab" ? 26 : 22} />
              : terkunci ? <Icon n="lock" s={20} />
              : jenis === "ujian" ? <Icon n="grad" s={24} /> : ci + 1}
          </button>
          <span className="mt-1 w-[128px] text-center font-display text-[12px] font-extrabold leading-tight"
            style={{ color: terkunci ? "var(--dim)" : "var(--text)" }}>{label}</span>
          <span className="w-[128px] text-center text-[10.5px] font-black leading-tight"
            style={{ color: lulus ? "var(--green-dark)" : "var(--dim)" }}>{keterangan}</span>
          {ini && (
            <span aria-hidden className="pointer-events-none absolute top-0 flex items-end"
              style={geser >= 0 ? { right: "calc(50% + 44px)" } : { left: "calc(50% + 44px)" }}>
              <img src={saka} alt="" width={58} height={58} className="shrink-0 object-contain" style={{ width: 58, height: 58 }} draggable={false} />
              <img src={kamu} alt="" width={50} height={50} className="-ml-3 shrink-0 object-contain" style={{ width: 50, height: 50 }} draggable={false} />
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex flex-col gap-1 py-2">
      <div>
        <h2 className="font-display text-[22px] font-extrabold leading-tight">Peta Jalur Psikologi</h2>
        <p className="text-[13px] font-bold leading-snug" style={{ color: "var(--dim)" }}>
          Naik dari bawah: {CHAPTERS.length} mata kuliah, {TOTAL_LESSONS} pertemuan, 8 semester.
          Tiap mata kuliah ditutup ujiannya — lulus membuka yang berikutnya.
        </p>
        <p className="mt-1 flex flex-wrap gap-x-3 text-[11.5px] font-black" style={{ color: "var(--dim)" }}>
          <span><span aria-hidden style={{ color: "var(--green-dark)" }}>●</span> lulus</span>
          <span><span aria-hidden style={{ color: "var(--accent)" }}>●</span> kamu di sini</span>
          <span><span aria-hidden>●</span> terkunci</span>
          <span><span aria-hidden style={{ color: "#7c5cd6" }}>●</span> node ujian</span>
        </p>
      </div>

      {/* Puncak di paling atas */}
      <div className="relative flex justify-center pt-8">
        <div className="flex flex-col items-center">
          <button aria-label="Puncak mahir: ujian komprehensif akhir dan proyek akhir di Ruang Kuliah"
            className="btn flex h-[62px] w-[62px] items-center justify-center rounded-full text-white"
            style={{ borderRadius: "50%", background: "linear-gradient(160deg,#ffb35c,#e07f00)", boxShadow: "0 4px 0 #b25f00" }}
            onClick={() => { pop(); onPuncak(); }}>
            <Icon n="star" s={30} />
          </button>
          <span className="mt-1 w-[160px] text-center font-display text-[12.5px] font-extrabold leading-tight">Puncak Mahir</span>
          <span className="w-[180px] text-center text-[10.5px] font-black leading-tight" style={{ color: "var(--dim)" }}>
            komprehensif + proyek akhir{ulangJatuhTempo(s, today()).length ? ` · ${ulangJatuhTempo(s, today()).length} pengulangan jatuh tempo` : ""}
          </span>
        </div>
      </div>

      {[...semester].reverse().map((sem) => {
        const bab = CHAPTERS.map((c, ci) => ({ c, ci })).filter(({ c }) => c.semester === sem);
        const lulusSem = bab.filter(({ ci }) => lulusPenuh(ci)).length;
        const warnaSem = bab[0]?.c.color ?? "var(--accent)";
        const gelapSem = bab[0]?.c.dark ?? "var(--accent-dark)";
        return (
          <section key={sem} aria-label={`${sem} ${TAHAP[sem]?.nama ?? ""}`} className="flex flex-col">
            {[...bab].reverse().map(({ c, ci }) => (
              <div key={c.id} className="flex flex-col gap-1">
                <Node ci={ci} jenis="ujian" />
                <Node ci={ci} jenis="bab" />
              </div>
            ))}
            <div className="mx-auto my-2 w-full max-w-md rounded-2xl px-3.5 py-2 text-white"
              style={{ background: warnaSem, boxShadow: `0 3px 0 ${gelapSem}` }}>
              <p className="font-display text-[14.5px] font-extrabold leading-tight">
                {sem} · {TAHAP[sem]?.nama}
                <span className="float-right text-[12px]">{lulusSem}/{bab.length} lulus</span>
              </p>
              <p className="text-[11.5px] font-bold leading-snug opacity-95">Sesudahnya kamu bisa {TAHAP[sem]?.bisa}.</p>
            </div>
          </section>
        );
      })}

      <div className="flex flex-col items-center pb-3 pt-1">
        <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full font-display text-[15px] font-extrabold text-white"
          style={{ background: "var(--green)", boxShadow: "0 4px 0 var(--green-dark)" }}>▶</span>
        <span className="mt-1 font-display text-[12.5px] font-extrabold">Titik mulai</span>
        <span className="text-[10.5px] font-black" style={{ color: "var(--dim)" }}>dari nol, naik pelan-pelan. Tidak ada liga.</span>
      </div>

      {pesan && (
        <p role="status" className="fixed bottom-24 left-1/2 z-30 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl px-4 py-3 text-center text-[13.5px] font-extrabold leading-snug text-white"
          style={{ background: "var(--accent-dark)", boxShadow: "0 4px 0 rgba(0,0,0,.25)" }}>{pesan}</p>
      )}
    </div>
  );
}

// Satu mata kuliah utuh: silabus, diktat lengkap yang bisa dibaca,
// pertemuan, video, studi kasus di dalam pertemuan, ujian.
function MataKuliah({ s, ci, done, onClose, onLesson, onVideo, onExam, onYoutube }: {
  s: State; ci: number; done: Set<string>; onClose: () => void;
  onLesson: (ci: number, li: number) => void; onVideo: (ci: number) => void;
  onExam: (ci: number) => void; onYoutube: (bab: string) => void;
}) {
  const c = CHAPTERS[ci] as Chapter;
  const ujian = s.exams.find((e) => e.chapterId === c.id);
  const ditonton = s.records.some((r) => r.kind === "video" && r.refId === c.id);
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto" style={{ background: "var(--bg)" }} role="dialog" aria-label={`Mata kuliah ${c.title}`}>
      <div className="pt-safe pb-safe mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-3 md:max-w-3xl">
        <div className="flex items-center gap-3">
          <button aria-label="Tutup mata kuliah" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center" onClick={onClose}><Icon n="x" s={18} /></button>
          <p className="text-xs font-black uppercase tracking-wide" style={{ color: c.dark }}>{c.semester} · Mata kuliah {ci + 1} dari {CHAPTERS.length} · 3 SKS</p>
        </div>
        <section className="rounded-3xl px-4 py-3.5 text-white" style={{ background: c.color, boxShadow: `0 4px 0 ${c.dark}` }}>
          <h2 className="font-display text-[26px] font-extrabold leading-tight">{c.title}</h2>
          <p className="mt-1 text-[14px] font-bold leading-relaxed">{c.desc}</p>
          {ALUR_BAB[c.id] && <p className="mt-2 text-[13px] font-bold leading-relaxed opacity-95"><b>Kenapa di sini:</b> {ALUR_BAB[c.id]}</p>}
        </section>
        <section className="card px-4 py-3.5">
          <h3 className="font-display text-lg font-extrabold">Silabus — sesudah mata kuliah ini kamu bisa</h3>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {(TUJUAN[c.id] ?? []).map((t) => (
              <li key={t} className="flex gap-2 text-[14px] font-semibold leading-relaxed"><span aria-hidden style={{ color: c.dark }}>●</span>{t}</li>
            ))}
          </ul>
          <p className="mt-2.5 text-[12.5px] font-bold" style={{ color: "var(--dim)" }}>
            Urutannya: 4 pertemuan kuliah (penjelasan, diktat, studi kasus, diskusi, satu cek paham) → video (guru sungguhan bila ada yang tepat, atau rangkuman Saka) → ujian mata kuliah.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h3 className="font-display text-lg font-extrabold">Pertemuan</h3>
          {c.lessons.map((l, li) => (
            <button key={l.t} onClick={() => { pop(); onLesson(ci, li); }} className="btn btn-soft flex items-center gap-3 px-3.5 py-2.5 text-left"
              aria-label={`Pertemuan ${li + 1} ${l.t}${done.has(lessonId(ci, li)) ? " (selesai)" : ""}`}>
              <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white"
                style={{ background: done.has(lessonId(ci, li)) ? c.color : "var(--surface2)", color: done.has(lessonId(ci, li)) ? "#fff" : "var(--dim)" }}>
                {done.has(lessonId(ci, li)) ? "✓" : li + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[15.5px] font-extrabold leading-tight">{l.t}</span>
                <span className="block text-[11.5px] font-bold" style={{ color: "var(--dim)" }}>{l.kind} · diktat: {DIKTAT[c.id]?.[li]?.[0]}</span>
              </span>
              <span aria-hidden className="font-display text-xl font-extrabold" style={{ color: "var(--dim)" }}>›</span>
            </button>
          ))}
          <div className="grid grid-cols-2 gap-2.5">
            <button className="btn btn-soft py-3 text-sm" onClick={() => { pop(); onVideo(ci); }}>▶ Video mata kuliah{ditonton ? " ✓" : ""}</button>
            <button className="btn btn-soft py-3 text-sm" onClick={() => { pop(); onExam(ci); }}>
              Ujian mata kuliah{ujian ? ` · ${ujian.bestScore}/${ujian.total}` : ""}
            </button>
          </div>
          {VIDEO_YT.some((v) => v.bab.includes(c.id)) && (
            <button className="btn btn-soft py-2.5 text-sm" onClick={() => { pop(); onYoutube(c.id); }}>
              ▶ Video YouTube pilihan untuk mata kuliah ini ({VIDEO_YT.filter((v) => v.bab.includes(c.id)).length})
            </button>
          )}
        </section>
        <section className="flex flex-col gap-2.5">
          <h3 className="font-display text-lg font-extrabold">Diktat kuliah lengkap</h3>
          {(DIKTAT[c.id] ?? []).map(([judul, isi], n) => (
            <article key={judul} className="card px-4 py-3.5">
              <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: c.dark }}>Bagian {n + 1} · pertemuan {n + 1}</p>
              <h4 className="mt-0.5 font-display text-[17px] font-extrabold leading-tight">{judul}</h4>
              <p className="mt-1.5 text-[14.5px] font-semibold leading-[1.75]">{isi}</p>
            </article>
          ))}
        </section>
        <button className="btn btn-main w-full py-3 text-lg" onClick={onClose}>KEMBALI</button>
      </div>
    </div>
  );
}

function JournalTab({ s }: { s: State }) {
  const qc = useQueryClient();
  const [writing, setWriting] = useState(false);
  const add = useMutation({
    mutationFn: (v: { e: string; i: number; t: string }) => api.addJournal({ lessonId: null, emotion: v.e, intensity: v.i, text: v.t, localDate: today() }),
    onSuccess: () => { setWriting(false); pop("good"); qc.invalidateQueries({ queryKey: ["state"] }); },
    onError: () => {},
  });
  const del = useMutation({ mutationFn: (id: number) => api.deleteJournal({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {} });
  return (
    <div className="flex flex-col gap-3 py-2">
      {writing ? (
        <>
          <JournalForm prompt="Satu menit saja. Apa yang sebenarnya kamu rasakan, dan apa yang terjadi?" saving={add.isPending}
            onSave={(e, i, t) => add.mutate({ e, i, t })} />
          <button className="btn btn-soft py-2.5" onClick={() => setWriting(false)}>Batal</button>
        </>
      ) : (
        <>
          <Say src={sakaTenang} name="Saka" size={80}>
            {s.journal.length ? "Ini catatanmu. Data kecilmu sendiri lebih jujur dari mood hari ini." : "Belum ada catatan. Jurnal 1 menit pertamamu bisa sekarang — jujur saja, tidak dinilai."}
          </Say>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setWriting(true)}>TULIS JURNAL 1 MENIT</button>
        </>
      )}
      {s.journal.map((j) => (
        <article key={j.id} className="card px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="rounded-full px-2.5 py-0.5 font-display text-xs font-extrabold" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>{j.emotion} · {j.intensity}/10</span>
            <span className="text-xs font-bold" style={{ color: "var(--dim)" }}>
              {new Date(j.createdAt).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })} · {new Date(j.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <span className="flex-1" />
            <button aria-label="Hapus catatan jurnal ini" className="flex h-9 w-9 items-center justify-center" style={{ color: "var(--dim)" }} onClick={() => del.mutate(j.id)}><Icon n="x" s={15} /></button>
          </div>
          <p className="mt-1.5 whitespace-pre-wrap text-[15px] font-semibold leading-relaxed">{j.text}</p>
        </article>
      ))}
    </div>
  );
}

function ProfileTab({ s, kamu, streak }: { s: State; kamu: string; streak: number }) {
  const qc = useQueryClient();
  const [name, setName] = useState(s.profile.name);
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState("");
  const [own, setOwn] = useState<{ name: string; size: number } | null>(null);
  useEffect(() => { void loadOwnMusic().then((m) => setOwn(m ? { name: m.name, size: m.size } : null)).catch(() => {}); }, []);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["state"] });
  const saveProfile = useMutation({
    mutationFn: (v: { name: string; character: "cowok" | "cewek" }) => api.saveProfile(v),
    onSuccess: invalidate, onError: () => setMsg("Gagal menyimpan, coba lagi."),
  });
  const theme = useMutation({
    mutationFn: (t: "ungu" | "senja" | "hutan" | "bulan") => api.chooseTheme({ theme: t }),
    onSuccess: (r) => { setMsg(r.message); if (r.ok) pop("win"); invalidate(); }, onError: () => setMsg("Gagal, coba lagi."),
  });
  const reset = useMutation({ mutationFn: () => api.resetAll({}), onSuccess: invalidate, onError: () => setMsg("Gagal mereset, coba lagi.") });
  const examsPassed = s.exams.filter((e) => e.total > 0 && e.bestScore / e.total >= 0.7).length;

  return (
    <div className="flex flex-col gap-3 py-2">
      <section className="card flex items-center gap-3 px-4 py-3">
        <Avatar src={kamu} name="Kamu" size={84} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl font-extrabold leading-tight">{s.profile.name || "Kamu"}</h2>
          <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>Mahasiswa Saka · {s.completions.length} dari {TOTAL_LESSONS} pertemuan</p>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-display font-extrabold">
            <span className="flex items-center gap-1.5"><Coin s={18} />{s.profile.coins}</span>
            <span className="flex items-center gap-1" style={{ color: "#ff9600" }}><Icon n="flame" s={17} />{streak} hari</span>
            <span className="flex items-center gap-1" style={{ color: "var(--green-dark)" }}><Icon n="star" s={17} />{examsPassed} ujian lulus</span>
            <span className="flex items-center gap-1" style={{ color: "var(--dim)" }}><Icon n="book" s={16} />{s.journal.length} jurnal</span>
          </div>
        </div>
      </section>

      <section className="card px-4 py-3.5">
        <h3 className="font-display text-lg font-extrabold">Karakter dan nama</h3>
        <div className="mt-2 grid grid-cols-2 gap-2.5">
          {([["cowok", kamuCowok, "Cowok"], ["cewek", kamuCewek, "Cewek"]] as const).map(([id, img, label]) => (
            <button key={id} aria-pressed={s.profile.character === id}
              onClick={() => { pop(); saveProfile.mutate({ name: s.profile.name, character: id }); }}
              className="btn flex items-center justify-center gap-2 py-1.5"
              style={s.profile.character === id ? { background: "var(--info-bg)", border: "3px solid var(--accent)" }
                : { background: "var(--surface)", border: "2px solid var(--border)" }}>
              <img src={img} alt="" className="h-11 w-11 object-contain" /><span className="font-display font-extrabold">{label}</span>
            </button>
          ))}
        </div>
        <div className="mt-2.5 flex gap-2">
          <input aria-label="Namamu" value={name} onChange={(e) => setName(e.target.value)} {...FIELDS.saveProfile.name} placeholder="Nama panggilanmu"
            className="card min-w-0 flex-1 px-3.5 py-2.5 font-bold outline-none" />
          <button className="btn btn-main px-5" onClick={() => saveProfile.mutate({ name: name.trim(), character: s.profile.character })}>Simpan</button>
        </div>
        <p className="mt-1.5 text-xs font-bold" style={{ color: "var(--dim)" }}>Ganti karakter kapan saja, progres tidak hilang.</p>
      </section>

      <section className="card px-4 py-3.5">
        <h3 className="font-display text-lg font-extrabold">Tema Beranda</h3>
        <p className="text-xs font-bold" style={{ color: "var(--dim)" }}>Koin hanya untuk tema. Belajar tidak pernah dikunci koin.</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {THEMES.map((t) => (
            <button key={t.id} onClick={() => theme.mutate(t.id)} aria-pressed={s.profile.theme === t.id}
              aria-label={`Tema ${t.name}${s.profile.ownedThemes.includes(t.id) ? "" : `, ${t.price} koin`}`}
              className="flex flex-col items-center gap-1">
              <span className="h-14 w-full rounded-2xl" style={{ background: t.bg, outline: s.profile.theme === t.id ? "3px solid var(--accent)" : "2px solid var(--border)", outlineOffset: 2 }} />
              <span className="text-center font-display text-xs font-extrabold leading-tight">{t.name}</span>
              <span className="flex items-center gap-1 text-[11px] font-black" style={{ color: "var(--dim)" }}>
                {s.profile.ownedThemes.includes(t.id) ? "Punya" : <><Coin s={12} />{t.price}</>}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card px-4 py-3.5">
        <h3 className="font-display text-lg font-extrabold">Musik dan suara</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="btn btn-soft px-4 py-2 text-sm" aria-pressed={musicOn} onClick={() => void setMusic(!musicOn)}>
            Musik latar: {musicOn ? "nyala" : "mati"}
          </button>
          <button className="btn btn-soft px-4 py-2 text-sm" aria-pressed={soundOn} onClick={() => { setSound(!soundOn); pop(); }}>
            Suara ketuk: {soundOn ? "nyala" : "mati"}
          </button>
        </div>
        <p className="mt-2 text-sm font-semibold" style={{ color: "var(--dim)" }}>
          {own ? `Musik Sendiri: ${own.name} (${(own.size / 1048576).toFixed(1)} MB). Tersimpan hanya di perangkat ini.` : "Musik bawaan: loop tenang ringan. Atau pilih lagumu sendiri — tersimpan hanya di perangkat ini, tidak di-upload ke mana pun."}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <label className="btn btn-soft cursor-pointer px-4 py-2 text-sm">
            {own ? "Ganti lagu" : "Pilih Musik Sendiri"}
            <input type="file" accept="audio/*" className="sr-only" aria-label="Pilih file lagu dari HP"
              onChange={async (e) => {
                const f = e.target.files?.[0]; if (!f) return;
                if (f.size > 15 * 1048576) { setMsg("File-nya lebih dari 15 MB, aplikasi bisa terasa berat. Pilih yang lebih kecil ya."); return; }
                await saveOwnMusic({ name: f.name, size: f.size, file: f });
                setOwn({ name: f.name, size: f.size });
                setMsg(f.size > 5 * 1048576 ? "Tersimpan. File di atas 5 MB bisa terasa agak berat di HP lama." : "Lagu tersimpan di perangkat ini.");
                await refreshMusicSource();
              }} />
          </label>
          {own && (
            <button className="btn btn-soft px-4 py-2 text-sm" onClick={async () => { await clearOwnMusic(); setOwn(null); await refreshMusicSource(); setMsg("Kembali ke musik bawaan."); }}>
              Hapus, pakai bawaan
            </button>
          )}
        </div>
      </section>

      {msg && <p className="rounded-2xl px-4 py-3 text-sm font-bold" role="status" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>{msg}</p>}

      <SakaSettings />

      <section className="card px-4 py-3.5" style={{ borderColor: "var(--green)" }}>
        <h3 className="flex items-center gap-2 font-display text-lg font-extrabold"><span style={{ color: "var(--red)" }}><Icon n="heart" s={19} /></span>Kalau emosi terasa berat</h3>
        <p className="mt-1 text-sm font-semibold leading-relaxed">
          Aplikasi ini tempat belajar, bukan pengganti psikolog atau terapi, dan tidak mendiagnosis siapa pun.
          Kalau sedih atau cemasmu berat, lama, mengganggu hidup — apalagi muncul pikiran menyakiti diri — itu tanda perlu bantuan manusia, bukan tanda lemah.
        </p>
        <ul className="mt-2 flex flex-col gap-1 text-sm font-extrabold">
          <li>Layanan SEJIWA Kemenkes: telepon <a className="underline" href="tel:119">119</a> lalu tekan 8</li>
          <li>Darurat: <a className="underline" href="tel:112">112</a></li>
          <li>Atau cerita ke satu orang yang kamu percaya, hari ini juga.</li>
        </ul>
      </section>

      <section className="card px-4 py-3.5">
        <h3 className="font-display text-lg font-extrabold">Satu keluarga</h3>
        <p className="mt-1 text-sm font-semibold" style={{ color: "var(--dim)" }}>
          Qori si rubah mengajar Belajar Bahasa Inggris, Bibo si burung mengajar Belajar Public Speaking, Saka si serigala di sini. Progres tiap aplikasi terpisah. Progres, jurnal, dan laporan website ini tersimpan hanya di Chrome perangkat ini — terpisah dari Muse, jadi HP baru mulai dari awal.
        </p>
      </section>

      {confirmReset ? (
        <section className="card px-4 py-3.5" style={{ borderColor: "var(--red)" }}>
          <p className="font-display font-extrabold">Hapus semua progres, jurnal, koin, dan ujian?</p>
          <p className="text-sm font-semibold" style={{ color: "var(--dim)" }}>Tidak bisa dikembalikan.</p>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <button className="btn btn-soft py-2.5" onClick={() => setConfirmReset(false)}>Batal</button>
            <button className="btn py-2.5 text-white" style={{ background: "var(--red)", boxShadow: "0 4px 0 #d33131" }} onClick={() => reset.mutate()}>Ya, hapus semua</button>
          </div>
        </section>
      ) : (
        <button className="btn btn-soft w-full py-3" style={{ color: "var(--red)" }} onClick={() => setConfirmReset(true)}>Reset progres</button>
      )}
      <div className="flex items-end justify-center gap-2 pt-1">
        <Avatar src={saka} name="Saka" size={64} /><Avatar src={nara} name="Nara" size={64} /><Avatar src={kamu} name="Kamu" size={64} />
      </div>
    </div>
  );
}
