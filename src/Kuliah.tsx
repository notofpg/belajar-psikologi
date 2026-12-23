// Ruang kuliah: silabus, praktikum/lab, studi kasus, praktek emosi & nafsu,
// tugas & refleksi, diskusi Saka, UTS/UAS/remedial, transkrip & sertifikat,
// perpustakaan. Di website semua catatan tersimpan hanya di Chrome pengguna (./api).
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, FIELDS, type ApiResponse } from "./api";

import { ALUR_BAB, CHAPTERS, lessonId, type Quiz } from "./curriculum";
import { CHECKLIST_DOOM, ETIKA, GLOSARIUM, KASUS, TOKOH, TUGAS, TUJUAN, type Kasus } from "./kuliah-data";
import { pop } from "./music";
import { SakaModeBadge } from "./SakaSettings";
import { sakaImg as saka, sakaTenangImg as sakaTenang, kamuCowokImg as kamuCowok, kamuCewekImg as kamuCewek } from "./characters-data";
import { VideoKuliah } from "./VideoKuliah";
import { VideoYoutube, VIDEO_YT } from "./VideoYoutube";
import { LatihanVariasi } from "./LatihanVariasi";
import { statusMahir, ulangBerikutnya, ulangJatuhTempo } from "./mahir";

export type State = ApiResponse<typeof api, "getState">;
type Rec = State["records"][number];
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j] as T, r[i] as T]; } return r; };

function useSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { kind: "lab" | "kasus" | "praktek" | "tugas" | "refleksi" | "observasi" | "ujian" | "latihan"; refId: string; title: string; detail: string; score?: number; total?: number }) =>
      api.addRecord({ score: 0, total: 0, ...v, localDate: today() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }),
    onError: () => {},
  });
}

export function SakaSay({ children, tenang, size = 78 }: { children: React.ReactNode; tenang?: boolean; size?: number }) {
  return (
    <div className="flex items-start gap-2">
      <figure className="flex shrink-0 flex-col items-center" style={{ width: size }}>
        <img src={tenang ? sakaTenang : saka} alt="Saka" width={size} height={size} className="object-contain" style={{ width: size, height: size }} draggable={false} />
        <figcaption className="font-display text-xs font-extrabold" style={{ color: "var(--dim)" }}>Saka</figcaption>
      </figure>
      <div className="bubble card mt-1 min-w-0 flex-1 px-3.5 py-2.5 text-[14.5px] font-semibold leading-snug">{children}</div>
    </div>
  );
}
const H = ({ children }: { children: React.ReactNode }) => <h2 className="font-display text-2xl font-extrabold leading-tight">{children}</h2>;
const Dim = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-semibold leading-relaxed" style={{ color: "var(--dim)" }}>{children}</p>;

/** Penanda menunggu yang jujur: detiknya jalan, dan bila lama dikatakan lama. */
export function SakaBerpikir() {
  const [detik, setDetik] = useState(0);
  useEffect(() => { const id = setInterval(() => setDetik((d) => d + 1), 1000); return () => clearInterval(id); }, []);
  return (
    <p role="status" className="text-sm font-bold leading-relaxed" style={{ color: "var(--dim)" }}>
      Saka sedang berpikir… {detik > 0 ? `${detik} detik` : ""}
      {detik >= 6 && detik < 14 ? " — agak lama, biasanya jaringan atau server AI-nya sibuk. Pertanyaanmu tidak hilang." : ""}
      {detik >= 14 ? " — lama sekali. Saka berhenti menunggu sekitar 20 detik; kalau gagal, penyebabnya ditulis jelas di sini, bukan diam saja." : ""}
    </p>
  );
}
const Label = ({ t }: { t: string }) => (
  <span className="rounded-full px-2.5 py-0.5 font-display text-[11px] font-extrabold text-white"
    style={{ background: t === "Fakta ilmiah" ? "#1899d6" : t === "Teori" ? "#e07f00" : t === "Filsafat stoik" ? "#6d4bc4" : "#46a302" }}>{t}</span>
);

function Back({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-2.5">
      <button aria-label="Kembali ke ruang kuliah" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center font-display text-lg" onClick={onBack}>‹</button>
      <H>{title}</H>
    </div>
  );
}

function QuizRun({ questions, onFinish }: { questions: Quiz[]; onFinish: (score: number, answers: boolean[]) => void }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const quiz = questions[i];
  const options = useMemo(() => (quiz ? shuffle(quiz.o.map((text, k) => ({ text, ok: k === quiz.a }))) : []), [i]); // eslint-disable-line
  if (!quiz) return null;
  return (
    <div className="flex flex-col gap-2">
      <p className="font-display text-[13px] font-extrabold" style={{ color: "var(--dim)" }}>Soal {i + 1} dari {questions.length}</p>
      <SakaSay size={50}>{quiz.q}</SakaSay>
      {options.map((o, k) => (
        <button key={o.text} disabled={picked !== null} className="btn px-3.5 py-2 text-left text-[14.5px] font-bold leading-snug"
          style={picked === null ? { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }
            : o.ok ? { background: "var(--good-bg)", color: "var(--good-text)", border: "2px solid var(--green)" }
            : k === picked ? { background: "var(--bad-bg)", color: "var(--bad-text)", border: "2px solid var(--red)" }
            : { background: "var(--surface)", border: "2px solid var(--border)", opacity: 0.55 }}
          onClick={() => { setPicked(k); pop(o.ok ? "good" : "bad"); if (o.ok) setScore((v) => v + 1); setAnswers((a) => [...a, o.ok]); }}>{o.text}</button>
      ))}
      {picked !== null && (
        <>
          <div className="rounded-2xl px-3.5 py-2.5 text-[13.5px] font-bold leading-snug" role="status" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>{quiz.why}</div>
          <button className="btn btn-main w-full py-3 text-lg" onClick={() => {
            if (i + 1 < questions.length) { setI(i + 1); setPicked(null); } else onFinish(score, answers);
          }}>{i + 1 < questions.length ? "LANJUT" : "LIHAT HASIL"}</button>
        </>
      )}
    </div>
  );
}

function RecordList({ records, kosong }: { records: Rec[]; kosong: string }) {
  const qc = useQueryClient();
  const del = useMutation({ mutationFn: (id: number) => api.deleteRecord({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {} });
  if (!records.length) return <Dim>{kosong}</Dim>;
  return (
    <div className="flex flex-col gap-2">
      {records.slice(0, 20).map((r) => (
        <article key={r.id} className="card px-4 py-3">
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 font-display font-extrabold leading-tight">{r.title}</p>
            <span className="shrink-0 text-xs font-bold" style={{ color: "var(--dim)" }}>
              {new Date(r.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
            </span>
            <button aria-label={`Hapus catatan ${r.title}`} className="flex h-8 w-8 shrink-0 items-center justify-center" style={{ color: "var(--dim)" }} onClick={() => del.mutate(r.id)}>✕</button>
          </div>
          {r.detail && <p className="mt-1 whitespace-pre-wrap text-sm font-semibold leading-relaxed">{r.detail}</p>}
        </article>
      ))}
    </div>
  );
}

type View = "youtube" | "hub" | "video" | "latihan" | "silabus" | "lab" | "kasus" | "praktek" | "tugas" | "diskusi" | "ujian" | "transkrip" | "perpustakaan" | "ulang";

export function KuliahTab({ s, onLesson, onBreathing, onJournal }: {
  s: State; onLesson: (ci: number, li: number) => void; onBreathing: () => void; onJournal: () => void;
}) {
  const [view, setView] = useState<View>("hub");
  const [latihanCi, setLatihanCi] = useState(0);
  useEffect(() => { document.querySelector("main")?.scrollTo({ top: 0 }); }, [view]);
  const back = () => setView("hub");
  if (view === "youtube") return <VideoYoutube onBack={back} />;
  if (view === "video") return <VideoKuliah s={s} onBack={back} onLatihan={(ci) => { setLatihanCi(ci); setView("latihan"); }} />;
  if (view === "latihan") return <LatihanVariasi key={latihanCi} s={s} awalCi={latihanCi} onBack={back} onMenu={(v) => setView(v)} onVideo={() => setView("video")} />;
  if (view === "silabus") return <Silabus s={s} onLesson={onLesson} onBack={back} />;
  if (view === "lab") return <Lab s={s} onBack={back} />;
  if (view === "kasus") return <KasusView s={s} onBack={back} />;
  if (view === "praktek") return <Praktek s={s} onBack={back} onBreathing={onBreathing} onJournal={onJournal} />;
  if (view === "tugas") return <Tugas s={s} onBack={back} />;
  if (view === "diskusi") return <Diskusi s={s} onBack={back} />;
  if (view === "ujian") return <Ujian s={s} onBack={back} />;
  if (view === "transkrip") return <Transkrip s={s} onBack={back} />;
  if (view === "perpustakaan") return <Perpustakaan onBack={back} />;
  if (view === "ulang") return <Pengulangan s={s} onBack={back} onLesson={onLesson} />;

  const n = (k: string) => s.records.filter((r) => r.kind === k).length;
  const passed = s.exams.filter((e) => e.total > 0 && e.bestScore / e.total >= 0.7).length;
  const menu: { id: View; ikon: string; judul: string; isi: string; warna: string }[] = [
    { id: "video", ikon: "▶️", judul: "Video Mata Kuliah", isi: `Guru sungguhan + rangkuman Saka, per mata kuliah · ${n("video")} catatan video`, warna: "#6d4bc4" },
    { id: "youtube", ikon: "📺", judul: "Video YouTube Pilihan", isi: `${VIDEO_YT.length} video Satu Persen, TED, CrashCourse, stoik · embed resmi`, warna: "#c24454" },
    { id: "latihan", ikon: "🧩", judul: "Latihan Variasi", isi: "Isian, urutan, cocokkan, pilah, roleplay, ujian campuran", warna: "#e07f00" },
    { id: "silabus", ikon: "📋", judul: "Silabus & Tujuan", isi: `${CHAPTERS.length} mata kuliah, 8 semester, tujuan tiap mata kuliah`, warna: "#9069e0" },
    { id: "lab", ikon: "🔬", judul: "Praktikum / Lab", isi: `Reaksi, memori, Stroop, observasi · ${n("lab") + n("observasi")} hasil`, warna: "#1899d6" },
    { id: "kasus", ikon: "🗂️", judul: "Studi Kasus", isi: `${KASUS.length} kasus hidup nyata untuk dianalisis`, warna: "#e07f00" },
    { id: "praktek", ikon: "🧘", judul: "Praktek Emosi & Nafsu", isi: `Tunda keinginan, anti-scroll, asertif · ${n("praktek")} laporan`, warna: "#46a302" },
    { id: "tugas", ikon: "✍️", judul: "Tugas & Refleksi", isi: "Tugas mingguan dan presentasi ke Saka", warna: "#e05f6e" },
    { id: "diskusi", ikon: "💬", judul: "Diskusi dengan Saka", isi: "Tanya materi apa saja ke gurumu", warna: "#6d4bc4" },
    { id: "ujian", ikon: "📝", judul: "UTS · UAS · Remedial", isi: "Ujian tengah dan akhir tiap mata kuliah", warna: "#c2447c" },
    { id: "transkrip", ikon: "🎓", judul: "Transkrip & Sertifikat", isi: `${passed} mata kuliah lulus · nilai dan IPK belajarmu`, warna: "#b8860b" },
    { id: "perpustakaan", ikon: "📚", judul: "Perpustakaan", isi: "Istilah, tokoh, etika, jalur bantuan", warna: "#147a5e" },
  ];
  return (
    <div className="flex flex-col gap-2.5 py-2">
      <div>
        <h2 className="font-display text-xl font-extrabold leading-tight">Ruang Kuliah{s.profile.name ? ` ${s.profile.name}` : ""}</h2>
        <p className="text-[13px] font-bold" style={{ color: "var(--dim)" }}>Bukan cuma materi: video, latihan, praktikum, kasus, tugas, ujian. Semua terbuka, tidak ada yang dikunci. Pelajaran hariannya tetap di Beranda.</p>
      </div>
      {(() => {
        const tempo = ulangJatuhTempo(s, today());
        const berikut = tempo.length ? null : ulangBerikutnya(s, today());
        return (
          <button onClick={() => { pop(); setView("ulang"); }}
            className="btn flex items-center gap-3 px-3.5 py-2.5 text-left"
            style={{ background: tempo.length ? "var(--info-bg)" : "var(--surface)", border: `2px solid ${tempo.length ? "var(--accent)" : "var(--border)"}`, boxShadow: `0 3px 0 ${tempo.length ? "var(--accent-dark)" : "var(--border)"}` }}
            aria-label={`Pengulangan terjadwal: ${tempo.length ? `${tempo.length} pertemuan jatuh tempo hari ini` : "tidak ada yang jatuh tempo hari ini"}`}>
            <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold text-white" style={{ background: tempo.length ? "var(--accent)" : "var(--surface2)", color: tempo.length ? "#fff" : "var(--dim)" }}>↻</span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[15px] font-extrabold leading-tight">
                Pengulangan terjadwal{tempo.length ? ` · ${tempo.length} jatuh tempo` : ""}
              </span>
              <span className="block text-xs font-bold leading-snug" style={{ color: "var(--dim)" }}>
                {tempo.length
                  ? "Ulang singkat hari ini supaya ilmu lama tidak hilang. Dua menit saja."
                  : berikut
                    ? `Tidak ada yang jatuh tempo. Berikutnya ${new Date(`${berikut}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long" })}.`
                    : "Sesudah pertemuan pertamamu selesai, jadwal pengulangannya muncul di sini."}
              </span>
            </span>
            <span aria-hidden className="font-display text-xl font-extrabold" style={{ color: "var(--dim)" }}>›</span>
          </button>
        );
      })()}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        {menu.map((m) => (
          <button key={m.id} onClick={() => { pop(); setView(m.id); }}
            className="btn flex flex-col items-start gap-0.5 px-3 py-2 text-left md:py-3"
            style={{ background: "var(--surface)", border: `2px solid ${m.warna}`, boxShadow: `0 3px 0 ${m.warna}` }}>
            <span className="flex items-center gap-1.5"><span aria-hidden className="text-lg">{m.ikon}</span>
            <span className="font-display text-[14px] font-extrabold leading-tight md:text-base">{m.judul}</span></span>
            <span className="line-clamp-1 text-xs font-bold leading-snug md:line-clamp-2" style={{ color: "var(--dim)" }}>{m.isi}</span>
          </button>
        ))}
      </div>
      <Dim>Aplikasi belajar, bukan diagnosis atau terapi. Batasan dan jalur bantuan ada di Perpustakaan.</Dim>
    </div>
  );
}

// Pengulangan terjadwal: ilmu yang tidak diulang akan hilang, itu fakta
// ingatan. Tiap pertemuan selesai diulang berjeda 1, 3, 7, 14, 30, lalu
// 60 hari — satu soal dari pertemuan itu, langsung dibahas. Yang keliru
// ditunjukkan jalan membacanya lagi. Tidak pernah mengunci materi baru.
function Pengulangan({ s, onBack, onLesson }: { s: State; onBack: () => void; onLesson: (ci: number, li: number) => void }) {
  const save = useSave();
  const tempo = useMemo(() => ulangJatuhTempo(s, today()), [s]);
  const berikut = tempo.length ? null : ulangBerikutnya(s, today());
  const [sesi, setSesi] = useState<{ ci: number; li: number; id: string; tahap: number; bebas: boolean }[] | null>(null);
  const [hasil, setHasil] = useState<boolean[] | null>(null);

  const mulaiTempo = () => setSesi(tempo.slice(0, 8).map((t) => ({ ...t, bebas: false })));
  const mulaiBebas = () => {
    const done = new Set(s.completions.map((c) => c.lessonId));
    const semua = CHAPTERS.flatMap((c, ci) => c.lessons.map((_, li) => ({ ci, li, id: lessonId(ci, li), tahap: 0, bebas: true })))
      .filter((x) => done.has(x.id));
    setSesi(shuffle(semua).slice(0, 8));
  };

  if (sesi && hasil === null) {
    const soal = sesi.map((x) => CHAPTERS[x.ci]?.lessons[x.li]?.kuis[x.tahap % 2]).filter((q): q is Quiz => !!q);
    return (
      <div className="flex flex-col gap-3 py-2">
        <Back title="Pengulangan terjadwal" onBack={() => setSesi(null)} />
        <QuizRun key={sesi.map((x) => x.id).join()} questions={soal} onFinish={(_skor, jawaban) => {
          setHasil(jawaban);
          sesi.forEach((x, n) => save.mutate({
            kind: "latihan", refId: x.bebas ? `bebas-${x.id}` : `ulang-${x.id}`,
            title: `Pengulangan: ${CHAPTERS[x.ci]?.lessons[x.li]?.t}`,
            detail: jawaban[n] ? "Ingat dengan benar." : "Belum ingat — dibaca lagi.",
            score: jawaban[n] ? 1 : 0, total: 1,
          }));
          pop(jawaban.every(Boolean) ? "win" : "tap");
        }} />
      </div>
    );
  }
  if (sesi && hasil) {
    const benar = hasil.filter(Boolean).length;
    const keliru = sesi.filter((_, n) => !hasil[n]);
    return (
      <div className="flex flex-col gap-3 py-2">
        <Back title="Pengulangan selesai" onBack={onBack} />
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <img src={benar === hasil.length ? saka : sakaTenang} alt="Saka si serigala" className="celebrate h-32 w-32 object-contain" />
          <p className="font-display text-3xl font-extrabold">{benar} dari {hasil.length} ingat</p>
          <Dim>{benar === hasil.length
            ? "Semua nempel. Jadwal berikutnya sudah diatur lebih jauh — itulah tanda ingatan menguat."
            : "Yang keliru bukan kegagalan, itu peta: di situlah ingatanmu perlu disiram lagi. Baca pertemuannya sebentar, jadwalnya tetap jalan."}</Dim>
        </div>
        {keliru.map((x) => (
          <button key={x.id} className="btn btn-soft flex items-center gap-2.5 px-3.5 py-2.5 text-left"
            aria-label={`Baca lagi pertemuan ${CHAPTERS[x.ci]?.lessons[x.li]?.t}`}
            onClick={() => { pop(); onLesson(x.ci, x.li); }}>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-[14.5px] font-extrabold leading-tight">{CHAPTERS[x.ci]?.lessons[x.li]?.t}</span>
              <span className="block text-[11.5px] font-bold" style={{ color: "var(--dim)" }}>{CHAPTERS[x.ci]?.title} · baca lagi pertemuannya</span>
            </span>
            <span aria-hidden className="font-display text-xl font-extrabold" style={{ color: "var(--dim)" }}>›</span>
          </button>
        ))}
        <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Pengulangan terjadwal" onBack={onBack} />
      <SakaSay>
        Kuliah yang benar tidak berhenti di "pernah dibaca". Ingatan menguat kalau diulang <b>berjeda</b>: sehari,
        tiga hari, seminggu, dua minggu, sebulan, dua bulan sesudah pertemuan. Satu soal singkat tiap pertemuan,
        langsung dibahas. Inilah yang membuat ilmu nempel bertahun-tahun.
      </SakaSay>
      {tempo.length ? (
        <>
          <p className="font-display font-extrabold">{tempo.length} pertemuan jatuh tempo hari ini{tempo.length > 8 ? " — kita ambil 8 yang paling terlambat dulu" : ""}</p>
          <ul className="flex flex-col gap-1.5">
            {tempo.slice(0, 8).map((t) => (
              <li key={t.id} className="card flex items-center gap-2.5 px-3.5 py-2">
                <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-[12px] font-extrabold text-white" style={{ background: CHAPTERS[t.ci]?.color }}>↻</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[14.5px] font-extrabold leading-tight">{CHAPTERS[t.ci]?.lessons[t.li]?.t}</span>
                  <span className="block text-[11.5px] font-bold" style={{ color: "var(--dim)" }}>{CHAPTERS[t.ci]?.title} · pengulangan ke-{t.tahap + 1}{t.terlambat > 0 ? ` · terlambat ${t.terlambat} hari, tidak apa-apa` : ""}</span>
                </span>
              </li>
            ))}
          </ul>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => { pop(); mulaiTempo(); }}>
            MULAI PENGULANGAN ({Math.min(8, tempo.length)} SOAL)
          </button>
        </>
      ) : (
        <>
          <div className="card px-4 py-3.5 text-center">
            <p className="font-display text-xl font-extrabold">Tidak ada yang jatuh tempo hari ini</p>
            <p className="mt-1 text-sm font-semibold" style={{ color: "var(--dim)" }}>
              {s.completions.length === 0
                ? "Selesaikan pertemuan pertamamu di Beranda, jadwal pengulangannya mulai dari situ."
                : berikut
                  ? `Pengulangan berikutnya ${new Date(`${berikut}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}. Istirahat juga bagian dari belajar.`
                  : "Semua pengulanganmu beres."}
            </p>
          </div>
          {s.completions.length > 0 && (
            <button className="btn btn-soft w-full py-3" onClick={() => { pop(); mulaiBebas(); }}>
              Latihan bebas dari yang sudah selesai
            </button>
          )}
        </>
      )}
      <Dim>Terlambat mengulang tidak dihukum dan tidak memutus apa pun. Jadwalnya menyesuaikan dari pengulangan terakhirmu.</Dim>
    </div>
  );
}

function Silabus({ s, onLesson, onBack }: { s: State; onLesson: (ci: number, li: number) => void; onBack: () => void }) {
  const [open, setOpen] = useState<number | null>(0);
  const done = new Set(s.completions.map((c) => c.lessonId));
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Silabus Kuliah" onBack={onBack} />
      <Dim>Delapan semester, dari pengantar sampai sistem hidupmu. Tiap mata kuliah 3 SKS, 4 pertemuan, diakhiri UAS. Ketuk mata kuliah untuk melihat tujuannya.</Dim>
      {CHAPTERS.map((c, ci) => {
        const doneN = c.lessons.filter((_, li) => done.has(lessonId(ci, li))).length;
        const exam = s.exams.find((e) => e.chapterId === c.id);
        return (
          <section key={c.id} className="card overflow-hidden">
            <button className="w-full px-4 py-3 text-left text-white" style={{ background: c.color }}
              aria-expanded={open === ci} onClick={() => { pop(); setOpen(open === ci ? null : ci); }}>
              <span className="text-[11px] font-black uppercase tracking-wide opacity-85">{c.semester} · Bab {ci + 1} · 3 SKS</span>
              <span className="block font-display text-lg font-extrabold leading-tight">{c.title}</span>
              <span className="text-xs font-extrabold opacity-95">{doneN}/{c.lessons.length} pertemuan{exam ? ` · ujian terbaik ${exam.bestScore}/${exam.total}` : ""}</span>
            </button>
            {open === ci && (
              <div className="flex flex-col gap-2.5 px-4 py-3">
                <p className="text-sm font-semibold leading-relaxed">{c.desc}</p>
                {ALUR_BAB[c.id] && <p className="text-sm font-semibold leading-relaxed" style={{ color: "var(--dim)" }}><b>Kenapa mata kuliah ini di sini:</b> {ALUR_BAB[c.id]}</p>}
                <p className="font-display text-sm font-extrabold">Setelah mata kuliah ini kamu bisa:</p>
                <ul className="flex flex-col gap-1">
                  {(TUJUAN[c.id] ?? []).map((t) => <li key={t} className="flex gap-2 text-sm font-semibold"><span aria-hidden style={{ color: c.dark }}>●</span>{t}</li>)}
                </ul>
                {c.lessons.map((l, li) => (
                  <button key={l.t} onClick={() => onLesson(ci, li)} className="btn btn-soft flex items-center gap-2 px-3.5 py-2.5 text-left">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                      style={{ background: done.has(lessonId(ci, li)) ? c.color : "var(--surface2)", color: done.has(lessonId(ci, li)) ? "#fff" : "var(--dim)" }}>
                      {done.has(lessonId(ci, li)) ? "✓" : li + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-[15px] font-bold leading-tight">{l.t}</span>
                    <Label t={l.kind} />
                  </button>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Lab({ s, onBack }: { s: State; onBack: () => void }) {
  const [tool, setTool] = useState<"menu" | "reaksi" | "memori" | "stroop" | "observasi">("menu");
  if (tool !== "menu") {
    const back = () => setTool("menu");
    return tool === "reaksi" ? <Reaksi onBack={back} /> : tool === "memori" ? <Memori onBack={back} />
      : tool === "stroop" ? <Stroop onBack={back} /> : <Observasi s={s} onBack={back} />;
  }
  const items = [
    ["reaksi", "Tes Waktu Reaksi", "Seberapa cepat otak dan jarimu menjawab. Praktikum tertua dalam psikologi — Wundt, 1879."],
    ["memori", "Tes Memori Angka", "Berapa angka bisa ditahan meja kecil di kepalamu? Ini memori kerja."],
    ["stroop", "Tes Perhatian Stroop", "Sebut warna tintanya, bukan katanya. Rasakan otakmu bertengkar dengan dirinya."],
    ["observasi", "Eksperimen Diri", "Hipotesis, ubah satu hal, amati hasilnya. Kamu ilmuwannya, hidupmu lab-nya."],
  ] as const;
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Praktikum / Lab" onBack={onBack} />
      <SakaSay>Di lab kita tidak menebak, kita <b>mengukur</b>. Hasilmu tersimpan, jadi kamu bisa melihat perubahanmu sendiri dari waktu ke waktu. Bukan untuk dibandingkan dengan orang lain.</SakaSay>
      {items.map(([id, judul, isi]) => (
        <button key={id} onClick={() => { pop(); setTool(id); }} className="btn btn-soft px-4 py-3.5 text-left">
          <span className="block font-display text-lg font-extrabold">{judul}</span>
          <span className="text-sm font-semibold" style={{ color: "var(--dim)" }}>{isi}</span>
        </button>
      ))}
      <p className="font-display font-extrabold">Catatan hasil lab</p>
      <RecordList records={s.records.filter((r) => r.kind === "lab" || r.kind === "observasi")} kosong="Belum ada hasil. Mulai dari Tes Waktu Reaksi, cuma setengah menit." />
    </div>
  );
}

function Reaksi({ onBack }: { onBack: () => void }) {
  const save = useSave();
  const [phase, setPhase] = useState<"idle" | "wait" | "go" | "early" | "done">("idle");
  const [trials, setTrials] = useState<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(0);
  const saved = useRef(false);
  const start = () => {
    setPhase("wait");
    timer.current = setTimeout(() => { started.current = performance.now(); setPhase("go"); }, 1200 + Math.random() * 2800);
  };
  const tap = () => {
    if (phase === "wait") { if (timer.current) clearTimeout(timer.current); setPhase("early"); return; }
    if (phase !== "go") return;
    const ms = Math.round(performance.now() - started.current);
    const next = [...trials, ms];
    setTrials(next); pop("good");
    if (next.length >= 3) {
      setPhase("done");
      if (!saved.current) {
        saved.current = true;
        const avg = Math.round(next.reduce((a, b) => a + b, 0) / next.length);
        save.mutate({ kind: "lab", refId: "reaksi", title: `Waktu reaksi: rata-rata ${avg} milidetik`, detail: `Tiga percobaan: ${next.join(", ")} ms.`, score: avg });
      }
    } else start();
  };
  const avg = trials.length ? Math.round(trials.reduce((a, b) => a + b, 0) / trials.length) : 0;
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Tes Waktu Reaksi" onBack={onBack} />
      <Dim>Tunggu sampai kotak jadi <b>hijau</b>, lalu ketuk secepatnya. Tiga kali. Jangan menebak — itu juga data tentang impulsivitas.</Dim>
      <button onClick={phase === "idle" || phase === "early" ? start : tap}
        aria-label={phase === "go" ? "Ketuk sekarang" : "Kotak tes reaksi"}
        className="flex h-56 w-full flex-col items-center justify-center gap-1 rounded-3xl font-display text-2xl font-extrabold text-white"
        style={{ background: phase === "go" ? "#46a302" : phase === "wait" ? "#d33131" : phase === "done" ? "#6d4bc4" : "#9069e0" }}>
        {phase === "idle" && "Ketuk untuk mulai"}
        {phase === "wait" && "Tunggu hijau…"}
        {phase === "go" && "KETUK!"}
        {phase === "early" && "Terlalu cepat! Ketuk untuk coba lagi"}
        {phase === "done" && `Rata-rata ${avg} ms`}
        <span className="text-sm font-bold opacity-90">{trials.length ? `Percobaan: ${trials.join(" ms · ")} ms` : "3 percobaan"}</span>
      </button>
      {phase === "done" && (
        <>
          <SakaSay tenang>Tersimpan. Manusia umumnya sekitar seperempat detik. Yang menarik bukan angkamu hari ini, tapi: apakah kamu lebih lambat saat kurang tidur? Uji sendiri minggu ini.</SakaSay>
          <button className="btn btn-soft py-3" onClick={() => { setTrials([]); saved.current = false; setPhase("idle"); }}>Ulangi tes</button>
        </>
      )}
    </div>
  );
}

function Memori({ onBack }: { onBack: () => void }) {
  const save = useSave();
  const [level, setLevel] = useState(3);
  const [digits, setDigits] = useState("");
  const [phase, setPhase] = useState<"idle" | "show" | "type" | "done">("idle");
  const [answer, setAnswer] = useState("");
  const [best, setBest] = useState(0);
  const begin = (lv: number) => {
    const d = Array.from({ length: lv }, () => Math.floor(Math.random() * 10)).join("");
    setLevel(lv); setDigits(d); setAnswer(""); setPhase("show");
    setTimeout(() => setPhase("type"), 900 + lv * 450);
  };
  const check = () => {
    if (answer.trim() === digits) { pop("good"); setBest(level); begin(level + 1); }
    else {
      pop("bad"); setPhase("done");
      save.mutate({ kind: "lab", refId: "memori", title: `Memori angka: kuat sampai ${best || level - 1} angka`, detail: `Berhenti di ${level} angka (${digits}). Memori kerja manusia umumnya sekitar 5–9 butir.`, score: best || level - 1 });
    }
  };
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Tes Memori Angka" onBack={onBack} />
      <Dim>Angka muncul sebentar lalu hilang. Ketik ulang persis. Benar = naik satu angka.</Dim>
      {phase === "idle" && <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => begin(3)}>MULAI DARI 3 ANGKA</button>}
      {phase === "show" && (
        <div className="card flex h-40 items-center justify-center" role="status" aria-label={`Hafalkan ${level} angka`}>
          <span className="font-display text-5xl font-extrabold tracking-[.2em]">{digits}</span>
        </div>
      )}
      {phase === "type" && (
        <div className="flex flex-col gap-2.5">
          <p className="font-display font-extrabold">{level} angka tadi apa?</p>
          <input aria-label="Ketik angka yang kamu hafal" inputMode="numeric" autoFocus value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ""))}
            onKeyDown={(e) => { if (e.key === "Enter" && answer) check(); }}
            className="card w-full px-4 py-3.5 text-center font-display text-3xl font-extrabold tracking-[.2em] outline-none" />
          <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!answer} onClick={check}>PERIKSA</button>
        </div>
      )}
      {phase === "done" && (
        <>
          <SakaSay tenang>Meja kecil di kepalamu kuat sampai <b>{best || level - 1} angka</b>. Itu normal — memori kerja memang sempit. Makanya orang pintar menulis, bukan menahan semuanya di kepala.</SakaSay>
          <button className="btn btn-soft py-3" onClick={() => { setBest(0); setPhase("idle"); }}>Ulangi tes</button>
        </>
      )}
    </div>
  );
}

const WARNA = [
  { nama: "Merah", hex: "#e03131" }, { nama: "Biru", hex: "#1971c2" },
  { nama: "Hijau", hex: "#2f9e44" }, { nama: "Ungu", hex: "#7048e8" },
];
function Stroop({ onBack }: { onBack: () => void }) {
  const save = useSave();
  const [round, setRound] = useState<{ kata: string; tinta: (typeof WARNA)[number] }[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ score: number; detik: number } | null>(null);
  const started = useRef(0);
  const begin = () => {
    setRound(Array.from({ length: 10 }, () => {
      const tinta = WARNA[Math.floor(Math.random() * 4)] as (typeof WARNA)[number];
      const lain = WARNA.filter((w) => w.nama !== tinta.nama);
      return { kata: (lain[Math.floor(Math.random() * 3)] as (typeof WARNA)[number]).nama, tinta };
    }));
    setI(0); setScore(0); setResult(null); started.current = performance.now();
  };
  const pick = (nama: string) => {
    if (!round) return;
    const ok = nama === round[i]?.tinta.nama;
    const sc = score + (ok ? 1 : 0);
    pop(ok ? "good" : "bad");
    if (i + 1 >= round.length) {
      const detik = Math.round((performance.now() - started.current) / 100) / 10;
      setResult({ score: sc, detik }); setRound(null);
      save.mutate({ kind: "lab", refId: "stroop", title: `Stroop: ${sc}/10 dalam ${detik} detik`, detail: "Menyebut warna tinta saat kata bertengkar dengan warna. Mengukur perhatian dan kendali impuls.", score: sc, total: 10 });
    } else { setScore(sc); setI(i + 1); }
  };
  const cur = round?.[i];
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Tes Perhatian Stroop" onBack={onBack} />
      <Dim>Ketuk <b>warna tintanya</b>, abaikan katanya. Otakmu ingin membaca — tugasmu menahan impuls itu. Persis otot yang dipakai menahan scroll.</Dim>
      {!round && !result && <button className="btn btn-main w-full py-3.5 text-lg" onClick={begin}>MULAI 10 SOAL</button>}
      {cur && (
        <>
          <p className="font-display text-sm font-extrabold" style={{ color: "var(--dim)" }}>Soal {i + 1} dari 10 · benar {score}</p>
          <div className="card flex h-36 items-center justify-center">
            <span className="font-display text-6xl font-extrabold uppercase" style={{ color: cur.tinta.hex }}>{cur.kata}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {WARNA.map((w) => (
              <button key={w.nama} className="btn btn-soft py-3.5 font-display text-lg font-extrabold" onClick={() => pick(w.nama)}>
                <span aria-hidden className="mr-2 inline-block h-4 w-4 rounded-full align-middle" style={{ background: w.hex }} />{w.nama}
              </button>
            ))}
          </div>
        </>
      )}
      {result && (
        <>
          <SakaSay tenang><b>{result.score} dari 10</b> dalam {result.detik} detik. Terasa berat? Itu kendali impuls yang sedang bekerja. Otot yang sama, dilatih tiap hari, yang bilang 'nanti' pada nafsu.</SakaSay>
          <button className="btn btn-soft py-3" onClick={begin}>Main lagi</button>
        </>
      )}
    </div>
  );
}

function Observasi({ s, onBack }: { s: State; onBack: () => void }) {
  const save = useSave();
  const [f, setF] = useState({ dugaan: "", ubah: "", amati: "", hasil: "" });
  const [msg, setMsg] = useState("");
  const field = (k: keyof typeof f, label: string, ph: string) => (
    <label className="flex flex-col gap-1 font-display text-sm font-extrabold">{label}
      <textarea aria-label={label} rows={2} value={f[k]} placeholder={ph}
        onChange={(e) => setF({ ...f, [k]: e.target.value })} className="card w-full px-3.5 py-2.5 font-body font-semibold outline-none" />
    </label>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Eksperimen Diri" onBack={onBack} />
      <SakaSay>Ilmuwan tidak berdebat dengan perasaan, dia menguji. Contoh: 'Kalau HP dicas di luar kamar, aku tidur lebih cepat.' Ubah <b>satu hal</b>, amati beberapa hari, tulis hasilnya jujur.</SakaSay>
      {field("dugaan", "1 · Hipotesisku (dugaan)", "Kalau aku…, maka…")}
      {field("ubah", "2 · Satu hal yang kuubah", "HP dicas di ruang tengah mulai malam ini")}
      {field("amati", "3 · Yang kuamati", "Jam berapa aku benar-benar tidur, 5 hari")}
      {field("hasil", "4 · Hasilnya (isi setelah dijalani, boleh menyusul)", "3 dari 5 malam tidur sebelum jam 11…")}
      {msg && <p className="text-sm font-bold" role="status" style={{ color: "var(--green-dark)" }}>{msg}</p>}
      <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!f.dugaan.trim() || save.isPending}
        onClick={() => save.mutate(
          { kind: "observasi", refId: `obs-${Date.now()}`, title: `Eksperimen: ${f.dugaan.trim().slice(0, 80)}`,
            detail: [`Diubah: ${f.ubah}`, `Diamati: ${f.amati}`, f.hasil.trim() ? `Hasil: ${f.hasil}` : "Hasil: belum, sedang dijalani."].join("\n") },
          { onSuccess: () => { setF({ dugaan: "", ubah: "", amati: "", hasil: "" }); setMsg("Eksperimen tercatat di lab. Jalani, lalu kembali tulis hasilnya sebagai eksperimen baru."); pop("win"); } })}>
        CATAT EKSPERIMEN
      </button>
      <RecordList records={s.records.filter((r) => r.kind === "observasi")} kosong="Belum ada eksperimen. Yang pertama bisa soal HP dan tidurmu." />
    </div>
  );
}

function KasusView({ s, onBack }: { s: State; onBack: () => void }) {
  const [kasus, setKasus] = useState<Kasus | null>(null);
  const [phase, setPhase] = useState<"baca" | "soal" | "hasil">("baca");
  const [score, setScore] = useState(0);
  const save = useSave();
  const selesai = new Set(s.records.filter((r) => r.kind === "kasus").map((r) => r.refId));
  if (!kasus) return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Studi Kasus" onBack={onBack} />
      <Dim>Di kuliah psikologi, teori diuji pada kasus. Baca ceritanya, analisis seperti psikolog, lalu ambil pelajarannya untuk hidupmu. Tokohnya karangan, polanya nyata.</Dim>
      {KASUS.map((k) => (
        <button key={k.id} onClick={() => { pop(); setKasus(k); setPhase("baca"); }} className="btn btn-soft px-4 py-3 text-left">
          <span className="text-[11px] font-black uppercase tracking-wide" style={{ color: "var(--accent-dark)" }}>{k.bab}{selesai.has(k.id) ? " · ✓ selesai" : ""}</span>
          <span className="block font-display text-lg font-extrabold leading-tight">{k.judul}</span>
        </button>
      ))}
    </div>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title={kasus.judul} onBack={() => setKasus(null)} />
      {phase === "baca" && (
        <>
          <div className="card px-4 py-3.5 text-[15px] font-semibold leading-relaxed">{kasus.cerita}</div>
          <SakaSay>Baca pelan-pelan. Jangan buru-buru menghakimi tokohnya — psikolog bertanya dulu: <b>apa pemicunya, apa tafsirnya, apa yang bisa diubah?</b></SakaSay>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setPhase("soal")}>ANALISIS KASUSNYA</button>
        </>
      )}
      {phase === "soal" && (
        <QuizRun questions={kasus.soal} onFinish={(sc) => {
          setScore(sc); setPhase("hasil");
          save.mutate({ kind: "kasus", refId: kasus.id, title: `Kasus: ${kasus.judul}`, detail: `Analisis ${sc}/${kasus.soal.length}. ${kasus.pelajaran}`, score: sc, total: kasus.soal.length });
        }} />
      )}
      {phase === "hasil" && (
        <>
          <SakaSay tenang>Analisismu <b>{score} dari {kasus.soal.length}</b>. Pelajaran kasus ini: {kasus.pelajaran}</SakaSay>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setKasus(null)}>KASUS LAIN</button>
        </>
      )}
    </div>
  );
}

function Praktek({ s, onBack, onBreathing, onJournal }: { s: State; onBack: () => void; onBreathing: () => void; onJournal: () => void }) {
  const [tool, setTool] = useState<"menu" | "tunda" | "lingkungan" | "paparan" | "asertif">("menu");
  if (tool === "tunda") return <Tunda onBack={() => setTool("menu")} />;
  if (tool === "lingkungan") return <Lingkungan s={s} onBack={() => setTool("menu")} />;
  if (tool === "paparan") return <Paparan s={s} onBack={() => setTool("menu")} />;
  if (tool === "asertif") return <Asertif s={s} onBack={() => setTool("menu")} />;
  const items: [string, string, () => void][] = [
    ["Jeda Napas 1 Menit", "Tarik 4 · tahan 4 · buang 4 · tahan 4. Senjata pertama saat emosi memuncak.", onBreathing],
    ["Tunda Keinginan", "Timer untuk nafsu yang berteriak 'sekarang'. Jawab: 'nanti'.", () => setTool("tunda")],
    ["Desain Lingkungan Anti-Scroll", "Daftar periksa malam yang kamu menangkan.", () => setTool("lingkungan")],
    ["Tangga Paparan Bertahap", "Hadapi takut sedikit-sedikit, dengan aman.", () => setTool("paparan")],
    ["Komunikasi Asertif", "Rumus kalimat jujur tanpa menyerang.", () => setTool("asertif")],
    ["Jurnal Emosi 1 Menit", "Yang keluar ke kata-kata biasanya mengecil.", onJournal],
  ];
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Praktek Emosi & Nafsu" onBack={onBack} />
      <SakaSay>Ini ruang prakteknya. Ilmu yang tidak dilatih di badan akan hilang saat emosi datang. <b>Satu praktek kecil hari ini</b> lebih berharga dari sepuluh bab yang cuma dibaca.</SakaSay>
      {items.map(([judul, isi, go]) => (
        <button key={judul} onClick={() => { pop(); go(); }} className="btn btn-soft px-4 py-3 text-left">
          <span className="block font-display text-lg font-extrabold leading-tight">{judul}</span>
          <span className="text-sm font-semibold" style={{ color: "var(--dim)" }}>{isi}</span>
        </button>
      ))}
      <p className="font-display font-extrabold">Laporan praktekmu</p>
      <RecordList records={s.records.filter((r) => r.kind === "praktek")} kosong="Belum ada laporan. Praktek pertamamu bisa Tunda Keinginan 1 menit." />
    </div>
  );
}

function Tunda({ onBack }: { onBack: () => void }) {
  const save = useSave();
  const [ingin, setIngin] = useState("");
  const [menit, setMenit] = useState(10);
  const [sisa, setSisa] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [catat, setCatat] = useState("");
  useEffect(() => {
    if (sisa === null || sisa <= 0) return;
    const t = setTimeout(() => { if (sisa - 1 <= 0) { setSisa(0); setDone(true); pop("win"); } else setSisa(sisa - 1); }, 1000);
    return () => clearTimeout(t);
  }, [sisa]);
  const lapor = (hasil: string) => {
    save.mutate({ kind: "praktek", refId: "tunda", title: `Tunda keinginan ${menit} menit: ${ingin || "keinginan kuat"}`.slice(0, 150),
      detail: `${hasil}${catat.trim() ? `\n${catat.trim()}` : ""}` }, { onSuccess: () => { pop("win"); onBack(); } });
  };
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Tunda Keinginan" onBack={onBack} />
      {sisa === null && (
        <>
          <Dim>Keinginan kuat itu gelombang: naik, memuncak, turun. Kamu tidak harus menang selamanya — cukup lewati puncaknya. Selama timer jalan, lakukan hal lain: air putih, jalan, wudu, keluar kamar.</Dim>
          <input aria-label="Keinginan yang mau ditunda" value={ingin} onChange={(e) => setIngin(e.target.value)}
            placeholder="Yang mau kutunda: scroll / jajan / …" className="card w-full px-4 py-3 font-bold outline-none" />
          <div className="grid grid-cols-3 gap-2.5">
            {[1, 5, 10].map((m) => (
              <button key={m} aria-pressed={menit === m} onClick={() => setMenit(m)} className="btn py-3 font-display font-extrabold"
                style={menit === m ? { background: "var(--accent)", color: "#fff", boxShadow: "0 3px 0 var(--accent-dark)" } : { background: "var(--surface)", border: "2px solid var(--border)" }}>
                {m} menit
              </button>
            ))}
          </div>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setSisa(menit * 60)}>MULAI MENUNDA</button>
        </>
      )}
      {sisa !== null && !done && (
        <>
          <div className="card flex flex-col items-center gap-1 py-8">
            <span className="font-display text-6xl font-extrabold tabular-nums">{Math.floor(sisa / 60)}:{String(sisa % 60).padStart(2, "0")}</span>
            <span className="px-4 text-center text-sm font-bold" style={{ color: "var(--dim)" }}>Gelombangnya sedang lewat. Kamu cuma perlu tidak menaikinya.</span>
          </div>
          <SakaSay tenang>Aku temani. Napas pelan. Keinginan bukan perintah.</SakaSay>
          <button className="btn btn-soft py-2.5 text-sm" onClick={() => { setSisa(0); setDone(true); }}>Akhiri lebih awal dan lapor jujur</button>
        </>
      )}
      {done && (
        <>
          <SakaSay tenang>Waktunya selesai. Rasakan: masih sekuat tadi? Sekarang kamu yang memilih, bukan gelombangnya.</SakaSay>
          <textarea aria-label="Catatan laporan praktek" rows={2} value={catat} onChange={(e) => setCatat(e.target.value)}
            placeholder="Apa yang terasa? Apa yang kamu lakukan selama menunggu?" className="card w-full px-3.5 py-2.5 font-semibold outline-none" />
          <div className="grid grid-cols-2 gap-2.5">
            <button className="btn btn-green py-3" onClick={() => lapor("Bertahan. Keinginannya mengecil dan aku memilih tidak.")}>Aku bertahan</button>
            <button className="btn btn-soft py-3" onClick={() => lapor("Masih kulakukan, tapi dengan sadar setelah jeda. Data untuk besok.")}>Tetap kulakukan</button>
          </div>
          <Dim>Dua-duanya laporan yang jujur. Yang dilatih adalah jedanya.</Dim>
        </>
      )}
    </div>
  );
}

function Lingkungan({ s, onBack }: { s: State; onBack: () => void }) {
  const save = useSave();
  const [cek, setCek] = useState<boolean[]>(CHECKLIST_DOOM.map(() => false));
  const n = cek.filter(Boolean).length;
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Lingkungan Anti-Scroll" onBack={onBack} />
      <Dim>Tekad kalah oleh lingkungan hampir tiap malam. Jadi kita ubah lingkungannya sekali, supaya tekad jarang dibutuhkan. Centang yang benar-benar sudah kamu lakukan sekarang.</Dim>
      {CHECKLIST_DOOM.map((c, i) => (
        <button key={c} aria-pressed={cek[i]} onClick={() => { pop(); setCek(cek.map((v, k) => (k === i ? !v : v))); }}
          className="btn flex items-center gap-3 px-4 py-3 text-left text-[15px] font-bold"
          style={cek[i] ? { background: "var(--good-bg)", color: "var(--good-text)", border: "2px solid var(--green)" } : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}>
          <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display font-extrabold text-white" style={{ background: cek[i] ? "#46a302" : "var(--surface2)" }}>{cek[i] ? "✓" : ""}</span>
          {c}
        </button>
      ))}
      <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!n || save.isPending}
        onClick={() => save.mutate({ kind: "praktek", refId: "lingkungan", title: `Lingkungan anti-scroll: ${n} dari ${CHECKLIST_DOOM.length} terpasang`,
          detail: CHECKLIST_DOOM.filter((_, i) => cek[i]).map((c) => `✓ ${c}`).join("\n"), score: n, total: CHECKLIST_DOOM.length },
          { onSuccess: () => { pop("win"); onBack(); } })}>
        SIMPAN LAPORAN ({n}/{CHECKLIST_DOOM.length})
      </button>
      <RecordList records={s.records.filter((r) => r.refId === "lingkungan")} kosong="" />
    </div>
  );
}

function Paparan({ s, onBack }: { s: State; onBack: () => void }) {
  const save = useSave();
  const [takut, setTakut] = useState("");
  const [tangga, setTangga] = useState(["", "", "", ""]);
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Tangga Paparan" onBack={onBack} />
      <Dim>Takut mengecil saat dihadapi sedikit-sedikit dengan aman. Buat tangga dari yang paling ringan sampai tujuanmu. Jangan loncat — anak tangga yang bisa kamu jalani minggu ini lebih baik dari yang gagah tapi tidak pernah dicoba. Kalau takutmu soal trauma berat, ini wilayah profesional, bukan latihan sendiri.</Dim>
      <input aria-label="Yang kamu takuti" value={takut} onChange={(e) => setTakut(e.target.value)}
        placeholder="Yang kutakuti: bicara di depan orang…" className="card w-full px-4 py-3 font-bold outline-none" />
      {tangga.map((t, i) => (
        <label key={i} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white" style={{ background: "#9069e0" }}>{i + 1}</span>
          <input aria-label={`Anak tangga ${i + 1}`} value={t}
            placeholder={i === 0 ? "Paling ringan: latihan sendiri di kamar" : i === 3 ? "Tujuannya" : `Langkah ${i + 1}`}
            onChange={(e) => setTangga(tangga.map((v, k) => (k === i ? e.target.value : v)))}
            className="card min-w-0 flex-1 px-3.5 py-2.5 font-semibold outline-none" />
        </label>
      ))}
      {msg && <p className="text-sm font-bold" role="status" style={{ color: "var(--green-dark)" }}>{msg}</p>}
      <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!takut.trim() || !tangga[0]?.trim() || save.isPending}
        onClick={() => save.mutate({ kind: "praktek", refId: "paparan", title: `Tangga paparan: ${takut.trim()}`.slice(0, 150),
          detail: tangga.map((t, i) => t.trim() ? `${i + 1}. ${t.trim()}` : "").filter(Boolean).join("\n") },
          { onSuccess: () => { setMsg("Tangga tersimpan. Minggu ini cukup anak tangga pertama."); pop("win"); } })}>
        SIMPAN TANGGA
      </button>
      <RecordList records={s.records.filter((r) => r.refId === "paparan")} kosong="" />
    </div>
  );
}

function Asertif({ s, onBack }: { s: State; onBack: () => void }) {
  const save = useSave();
  const [f, setF] = useState({ saat: "", rasa: "", butuh: "", minta: "" });
  const kalimat = f.saat && f.rasa && f.minta
    ? `Saat ${f.saat}, aku merasa ${f.rasa}.${f.butuh ? ` Aku butuh ${f.butuh}.` : ""} Bisakah ${f.minta}?` : "";
  const field = (k: keyof typeof f, label: string, ph: string) => (
    <label className="flex flex-col gap-1 font-display text-sm font-extrabold">{label}
      <input aria-label={label} value={f[k]} placeholder={ph}
        onChange={(e) => setF({ ...f, [k]: e.target.value })} className="card w-full px-3.5 py-2.5 font-body font-semibold outline-none" />
    </label>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Komunikasi Asertif" onBack={onBack} />
      <Dim>Rumusnya: kejadian (bukan tuduhan) → perasaanku → kebutuhanku → permintaan jelas. 'Kamu selalu…' membuat orang bertahan. 'Saat…, aku merasa…' membuka telinga.</Dim>
      {field("saat", "Saat… (kejadian, bukan tuduhan)", "chat-ku tidak dibalas dua hari")}
      {field("rasa", "Aku merasa…", "cemas dan tidak dianggap")}
      {field("butuh", "Aku butuh… (boleh kosong)", "kepastian kecil saja")}
      {field("minta", "Bisakah…? (permintaan jelas)", "kamu balas singkat saja kalau sedang sibuk")}
      {kalimat && <div className="rounded-2xl px-4 py-3.5 text-[15px] font-bold leading-relaxed" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>“{kalimat}”</div>}
      <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!kalimat || save.isPending}
        onClick={() => save.mutate({ kind: "praktek", refId: "asertif", title: "Kalimat asertif", detail: kalimat },
          { onSuccess: () => { pop("win"); onBack(); } })}>
        SIMPAN KALIMATKU
      </button>
      <RecordList records={s.records.filter((r) => r.refId === "asertif")} kosong="" />
    </div>
  );
}

function Tugas({ s, onBack }: { s: State; onBack: () => void }) {
  const save = useSave();
  const minggu = Math.floor(Date.now() / (7 * 86400000));
  const tugas = TUGAS[minggu % TUGAS.length] as (typeof TUGAS)[number];
  const [laporan, setLaporan] = useState("");
  const [refleksi, setRefleksi] = useState("");
  const [bab, setBab] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [msg, setMsg] = useState("");
  const [proyek, setProyek] = useState({ masalah: "", ilmu: "", rencana: "", ukuran: "" });
  const [proyekMsg, setProyekMsg] = useState("");
  const proyekAda = s.records.some((r) => r.kind === "tugas" && r.refId === "proyek-akhir");
  const minta = useMutation({
    mutationFn: () => api.askSaka({
      message: `Ini presentasi refleksiku tentang bab ${CHAPTERS[bab]?.title}: ${refleksi.trim()}\n\nBeri umpan balik sebagai guru: apa yang sudah jernih, satu hal yang perlu diperdalam, dan satu pertanyaan untukku.`,
      context: "Presentasi refleksi mahasiswa", history: [],
    }),
    onSuccess: (r) => {
      setFeedback(r.reply);
      save.mutate({ kind: "refleksi", refId: CHAPTERS[bab]?.id ?? "", title: `Refleksi: ${CHAPTERS[bab]?.title}`,
        detail: `${refleksi.trim()}\n\n— Umpan balik Saka:\n${r.reply}` });
    },
    onError: (e) => {
      save.mutate({ kind: "refleksi", refId: CHAPTERS[bab]?.id ?? "", title: `Refleksi: ${CHAPTERS[bab]?.title}`, detail: refleksi.trim() });
      setFeedback(`Refleksimu tersimpan. Saka belum bisa memberi umpan balik: ${e instanceof Error && e.message ? e.message : "sambungannya putus, coba lagi sebentar lagi."}`);
    },
  });
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Tugas & Refleksi" onBack={onBack} />
      <section className="card flex flex-col gap-2.5 px-4 py-3.5" style={{ borderColor: "#e05f6e" }}>
        <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: "#c2447c" }}>Tugas minggu ini</p>
        <p className="font-display text-xl font-extrabold leading-tight">{tugas.judul}</p>
        <p className="text-sm font-semibold leading-relaxed">{tugas.isi}</p>
        <textarea aria-label="Laporan tugas mingguan" rows={4} value={laporan} onChange={(e) => setLaporan(e.target.value)}
          placeholder="Tulis laporanmu di sini setelah dijalani. Jujur lebih penting dari bagus."
          className="card w-full px-3.5 py-2.5 font-semibold outline-none" />
        <button className="btn btn-main w-full py-3 disabled:opacity-40" disabled={!laporan.trim() || save.isPending}
          onClick={() => save.mutate({ kind: "tugas", refId: `minggu-${minggu}`, title: `Tugas: ${tugas.judul}`, detail: laporan.trim().slice(0, 3900) },
            { onSuccess: () => { setLaporan(""); setMsg("Tugas terkumpul. Saka mencatatnya di transkrip kegiatanmu."); pop("win"); } })}>
          KUMPULKAN TUGAS
        </button>
        {msg && <p className="text-sm font-bold" role="status" style={{ color: "var(--green-dark)" }}>{msg}</p>}
      </section>

      <section className="card flex flex-col gap-2.5 px-4 py-3.5" style={{ borderColor: "#b8860b" }}>
        <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: "#b8860b" }}>Puncak jurusan · seperti skripsi kecilmu{proyekAda ? " · sudah terkumpul ✓" : ""}</p>
        <p className="font-display text-xl font-extrabold leading-tight">Proyek Akhir: Sistem Hidupku</p>
        <Dim>
          Mahir bukan cuma tahu, tapi memakai. Pilih satu masalah nyata di hidupmu, sebut ilmu dari kuliah ini yang
          kamu pakai, buat rencana 30 hari yang kecil dan jelas, dan tentukan cara mengukur berhasilnya.
          {proyekAda ? " Kamu sudah pernah mengumpulkan; mengumpulkan lagi menggantikan yang lama sebagai versi terbaru." : ""}
        </Dim>
        {([
          ["masalah", "Masalah nyata yang mau kuubah", "Contoh: scroll HP sampai jam 1 malam, besoknya emosi dan malas."],
          ["ilmu", "Ilmu dari kuliah ini yang kupakai", "Contoh: dopamin dan hadiah acak, desain situasi Gross, dikotomi kendali."],
          ["rencana", "Rencana 30 hariku (kecil, jelas, bisa diulang)", "Contoh: jam 22.30 HP di luar kamar, baca 5 menit, tidur. Setiap hari, tanpa kecuali besar."],
          ["ukuran", "Cara mengukur berhasilnya", "Contoh: dari 7 malam, minimal 5 malam HP berhenti jam 22.30. Dicatat di jurnal."],
        ] as const).map(([k, label, contoh]) => (
          <div key={k}>
            <label className="font-display text-sm font-extrabold" htmlFor={`proyek-${k}`}>{label}</label>
            <textarea id={`proyek-${k}`} rows={2} value={proyek[k]}
              onChange={(e) => setProyek((p) => ({ ...p, [k]: e.target.value }))}
              placeholder={contoh} className="card mt-1 w-full px-3.5 py-2.5 font-semibold outline-none" />
          </div>
        ))}
        <button className="btn btn-main w-full py-3 disabled:opacity-40"
          disabled={save.isPending || Object.values(proyek).some((v) => v.trim().length < 10)}
          onClick={() => save.mutate({
            kind: "tugas", refId: "proyek-akhir", title: "Proyek Akhir: Sistem Hidupku",
            detail: `Masalah: ${proyek.masalah.trim()}\nIlmu yang dipakai: ${proyek.ilmu.trim()}\nRencana 30 hari: ${proyek.rencana.trim()}\nUkuran berhasil: ${proyek.ukuran.trim()}`.slice(0, 3900),
          }, { onSuccess: () => { setProyekMsg("Proyek akhirmu terkumpul. Sekarang jalani 30 harinya — di situlah mahirnya dibuktikan, bukan di kertas ini."); pop("win"); } })}>
          KUMPULKAN PROYEK AKHIR
        </button>
        {Object.values(proyek).some((v) => v.trim().length > 0 && v.trim().length < 10) &&
          <Dim>Isi keempatnya dengan beberapa kata lagi supaya rencananya benar-benar jelas.</Dim>}
        {proyekMsg && <p className="text-sm font-bold" role="status" style={{ color: "var(--green-dark)" }}>{proyekMsg}</p>}
      </section>

      <section className="card flex flex-col gap-2.5 px-4 py-3.5">
        <p className="font-display text-xl font-extrabold leading-tight">Presentasi refleksi</p>
        <Dim>Pilih bab, lalu jelaskan dengan katamu sendiri: apa ilmunya, dan apa yang berubah di hidupmu. Saka memberi umpan balik seperti dosen.</Dim>
        <label className="font-display text-sm font-extrabold" htmlFor="bab-refleksi">Mata kuliah yang dipresentasikan</label>
        <select id="bab-refleksi" value={bab} onChange={(e) => setBab(Number(e.target.value))}
          className="card w-full px-3.5 py-2.5 font-bold outline-none">
          {CHAPTERS.map((c, ci) => <option key={c.id} value={ci}>Bab {ci + 1} · {c.title}</option>)}
        </select>
        <textarea aria-label="Tulisan refleksi" rows={5} value={refleksi} onChange={(e) => setRefleksi(e.target.value)}
          placeholder="Yang kupelajari… Di hidupku ini terlihat saat… Yang mulai kuubah…"
          className="card w-full px-3.5 py-2.5 font-semibold outline-none" />
        <button className="btn btn-main w-full py-3 disabled:opacity-40" disabled={refleksi.trim().length < 30 || minta.isPending}
          onClick={() => minta.mutate()}>
          {minta.isPending ? "SAKA SEDANG MEMBACA…" : "PRESENTASIKAN KE SAKA"}
        </button>
        {refleksi.trim().length > 0 && refleksi.trim().length < 30 && <Dim>Sedikit lagi — minimal beberapa kalimat supaya Saka bisa menanggapi dengan benar.</Dim>}
        {feedback && <SakaSay>{feedback}</SakaSay>}
      </section>
      <p className="font-display font-extrabold">Tugas dan refleksi tersimpan</p>
      <RecordList records={s.records.filter((r) => r.kind === "tugas" || r.kind === "refleksi")} kosong="Belum ada. Tugas minggu ini menunggumu di atas." />
    </div>
  );
}

function Diskusi({ s, onBack }: { s: State; onBack: () => void }) {
  const kamu = s.profile.character === "cewek" ? kamuCewek : kamuCowok;
  const [msgs, setMsgs] = useState<{ role: "kamu" | "saka"; text: string; detik?: number }[]>([
    { role: "saka", text: "Duduk sini. Tanya apa saja soal materi atau hidupmu — emosi, nafsu, kebiasaan, stoik. Aku gurumu, bukan psikolog klinis, jadi aku tidak mendiagnosis. Tapi aku akan jujur dan jelas." },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  const mulaiTanya = useRef(0);
  const ask = useMutation({
    mutationFn: (text: string) => api.askSaka({ message: text, context: "", history: msgs.slice(-4) }),
    onSuccess: (r) => setMsgs((m) => [...m, {
      role: "saka", text: r.reply,
      detik: Math.max(1, Math.round((Date.now() - mulaiTanya.current) / 1000)),
    }]),
    onError: (e) => setMsgs((m) => [...m, { role: "saka", text: e instanceof Error && e.message ? `Aku belum bisa menjawab lewat AI-mu. ${e.message} Key bisa diperiksa di Profil > Otak Saka, atau hapus key-nya untuk kembali ke mode lokal.` : "Aku sedang tidak bisa menjawab — sambungannya putus. Coba lagi sebentar lagi." }]),
  });
  const send = (text: string) => {
    const t = text.trim(); if (!t || ask.isPending) return;
    setMsgs((m) => [...m, { role: "kamu", text: t }]); setInput("");
    mulaiTanya.current = Date.now(); ask.mutate(t);
  };
  const chips = ["Kenapa aku kalah terus sama HP malam hari?", "Jelaskan dikotomi kendali pakai contoh hidupku", "Aku cemas soal orang tuaku yang makin tua", "Apa beda fakta, teori, dan filsafat di aplikasi ini?"];
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Diskusi dengan Saka" onBack={onBack} />
      <SakaModeBadge />
      {msgs.map((m, i) => m.role === "saka" ? (
        <div key={i} className="flex flex-col gap-1">
          <SakaSay>{m.text}</SakaSay>
          {m.detik ? <p className="pl-[86px] text-xs font-bold" style={{ color: "var(--dim)" }}>Dijawab dalam {m.detik} detik</p> : null}
        </div>
      ) : (
        <div key={i} className="flex items-start justify-end gap-2">
          <div className="min-w-0 max-w-[80%] rounded-3xl px-4 py-3 text-[15px] font-semibold leading-snug text-white" style={{ background: "#6d4bc4" }}>{m.text}</div>
          <figure className="flex shrink-0 flex-col items-center" style={{ width: 56 }}>
            <img src={kamu} alt="Kamu" className="h-14 w-14 object-contain" />
            <figcaption className="font-display text-xs font-extrabold" style={{ color: "var(--dim)" }}>Kamu</figcaption>
          </figure>
        </div>
      ))}
      {ask.isPending && <SakaBerpikir />}
      <div ref={endRef} />
      {msgs.length <= 1 && (
        <div className="flex flex-col gap-2">
          {chips.map((c) => <button key={c} className="btn btn-soft px-4 py-2.5 text-left text-sm font-bold" onClick={() => send(c)}>{c}</button>)}
        </div>
      )}
      <div className="sticky bottom-0 flex gap-2 pb-1 pt-1" style={{ background: "var(--bg)" }}>
        <input aria-label="Tulis pertanyaan untuk Saka" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(input); }}
          {...FIELDS.askSaka.message} placeholder="Tanya Saka…" className="card min-w-0 flex-1 px-4 py-3 font-semibold outline-none" />
        <button className="btn btn-main shrink-0 px-5 disabled:opacity-40" disabled={!input.trim() || ask.isPending} onClick={() => send(input)}>Kirim</button>
      </div>
    </div>
  );
}

function Ujian({ s, onBack }: { s: State; onBack: () => void }) {
  const save = useSave();
  const qc = useQueryClient();
  const [run, setRun] = useState<{ ci: number; jenis: "UTS" | "UAS" | "Remedial" | "Komprehensif"; phase: "belajar" | "soal" | "hasil"; score: number } | null>(null);
  const questions = useMemo(() => {
    if (!run) return [];
    // Komprehensif akhir: satu soal dari tiap mata kuliah, seluruh jurusan.
    if (run.jenis === "Komprehensif")
      return shuffle(CHAPTERS.map((c, ci) => c.lessons[ci % 4]?.kuis[ci % 2]).filter((q): q is Quiz => !!q));
    const c = CHAPTERS[run.ci];
    if (!c) return [];
    const lessons = run.jenis === "UTS" ? c.lessons.slice(0, 2) : c.lessons;
    return shuffle(lessons.flatMap((l) => l.kuis));
  }, [run?.ci, run?.jenis]); // eslint-disable-line

  if (run) {
    const c = (CHAPTERS[run.ci] ?? { title: "Seluruh Jurusan", lessons: [] }) as (typeof CHAPTERS)[number];
    const lulus = questions.length > 0 && run.score / questions.length >= 0.7;
    return (
      <div className="flex flex-col gap-3 py-2">
        <Back title={`${run.jenis} · ${c.title}`} onBack={() => setRun(null)} />
        {run.phase === "belajar" && (
          <>
            <SakaSay>Remedial bukan hukuman. Baca ulang inti mata kuliah ini pelan-pelan, baru uji lagi. Mengulang dengan jeda justru cara ingatan menguat.</SakaSay>
            {c.lessons.map((l) => (
              <div key={l.t} className="card px-4 py-3">
                <div className="flex items-center gap-2"><p className="min-w-0 flex-1 font-display font-extrabold leading-tight">{l.t}</p><Label t={l.kind} /></div>
                <p className="mt-1 text-sm font-semibold leading-relaxed">{l.materi[0]}</p>
                <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: "var(--dim)" }}>{l.materi[1]}</p>
              </div>
            ))}
            <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setRun({ ...run, phase: "soal" })}>SIAP, MULAI REMEDIAL</button>
          </>
        )}
        {run.phase === "soal" && (
          <QuizRun questions={questions} onFinish={(sc) => {
            setRun({ ...run, phase: "hasil", score: sc });
            save.mutate({ kind: "ujian",
              refId: run.jenis === "Komprehensif" ? "komprehensif-akhir" : `${run.jenis}-${c.id}`,
              title: run.jenis === "Komprehensif" ? `Ujian Komprehensif Akhir: ${sc}/${questions.length}` : `${run.jenis} ${c.title}: ${sc}/${questions.length}`,
              detail: sc / questions.length >= 0.7 ? "Lulus." : "Belum 70%. Remedial terbuka kapan saja.", score: sc, total: questions.length });
            if (run.jenis === "UAS" || run.jenis === "Remedial") void api.recordExam({ chapterId: c.id, score: sc, total: questions.length, localDate: today() })
              .then(() => qc.invalidateQueries({ queryKey: ["state"] })).catch(() => {});
          }} />
        )}
        {run.phase === "hasil" && (
          <>
            <div className="flex flex-col items-center gap-2 py-3 text-center">
              <img src={lulus ? saka : sakaTenang} alt="Saka si serigala" className="celebrate h-36 w-36 object-contain" />
              <p className="font-display text-3xl font-extrabold">{run.score} dari {questions.length}</p>
              <Dim>{run.jenis === "Komprehensif"
                ? lulus ? "Komprehensif lulus. Seluruh jurusan, dari pengantar sampai sistem hidup, masih ada di kepalamu. Itu mahir yang sebenarnya."
                  : "Belum 70% untuk seluruh jurusan — wajar, ini ujian terberat di aplikasi ini. Pengulangan terjadwal dan remedial per mata kuliah adalah jalannya. Boleh diulang kapan saja."
                : lulus ? `${run.jenis} lulus. Nilai ini masuk transkripmu.` : "Belum 70%, dan itu data yang berguna. Ambil remedialnya — baca intinya dulu, lalu uji lagi. Tidak ada yang dikunci."}</Dim>
            </div>
            {!lulus && run.jenis !== "Remedial" && run.jenis !== "Komprehensif" && (
              <button className="btn btn-green w-full py-3.5 text-lg" onClick={() => setRun({ ci: run.ci, jenis: "Remedial", phase: "belajar", score: 0 })}>AMBIL REMEDIAL</button>
            )}
            <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setRun(null)}>SELESAI</button>
          </>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="UTS · UAS · Remedial" onBack={onBack} />
      <Dim>UTS menguji dua pelajaran pertama, UAS seluruh bab, remedial membaca ulang intinya dulu baru diuji. Lulus di 70%. Ujian di sini untuk menguatkan ingatan, bukan menghakimi.</Dim>
      {(() => {
        const st = statusMahir(s);
        return (
          <section className="card px-4 py-3.5" style={{ borderColor: "#b8860b" }}>
            <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: "#b8860b" }}>Puncak jurusan · sesudah semua mata kuliah</p>
            <p className="font-display text-xl font-extrabold leading-tight">Ujian Komprehensif Akhir</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed">
              {CHAPTERS.length} soal, satu dari tiap mata kuliah — dari pengantar sampai sistem hidupmu.
              Lulus di 70%. {st.komprehensif !== null
                ? `Terbaikmu ${Math.round(st.komprehensif * 100)}%${st.komprehensifLulus ? " — sudah lulus" : ""}.`
                : `Kamu baru lulus ${st.lulus} dari ${st.total} mata kuliah; ujian ini paling masuk akal sesudah semuanya, tapi tidak dikunci.`}
            </p>
            <button className="btn btn-main mt-2.5 w-full py-3" aria-label="Mulai ujian komprehensif akhir"
              onClick={() => { pop(); setRun({ ci: -1, jenis: "Komprehensif", phase: "soal", score: 0 }); }}>
              MULAI UJIAN KOMPREHENSIF
            </button>
          </section>
        );
      })()}
      {CHAPTERS.map((c, ci) => {
        const exam = s.exams.find((e) => e.chapterId === c.id);
        const passed = exam && exam.total > 0 && exam.bestScore / exam.total >= 0.7;
        return (
          <section key={c.id} className="card px-4 py-3">
            <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: c.dark }}>{c.semester} · Bab {ci + 1}{passed ? " · ✓ lulus" : exam ? ` · terbaik ${exam.bestScore}/${exam.total}` : ""}</p>
            <p className="font-display text-lg font-extrabold leading-tight">{c.title}</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["UTS", "UAS", "Remedial"] as const).map((j) => (
                <button key={j} className="btn btn-soft py-2.5 text-sm" aria-label={`${j} bab ${ci + 1} ${c.title}`}
                  onClick={() => { pop(); setRun({ ci, jenis: j, phase: j === "Remedial" ? "belajar" : "soal", score: 0 }); }}>{j}</button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function grade(pct: number) {
  return pct >= 0.9 ? { g: "A", p: 4 } : pct >= 0.82 ? { g: "AB", p: 3.5 } : pct >= 0.75 ? { g: "B", p: 3 }
    : pct >= 0.7 ? { g: "BC", p: 2.5 } : pct >= 0.6 ? { g: "C", p: 2 } : { g: "D", p: 1 };
}

function Transkrip({ s, onBack }: { s: State; onBack: () => void }) {
  const [sertifikat, setSertifikat] = useState<number | null>(null);
  const done = new Set(s.completions.map((c) => c.lessonId));
  const rows = CHAPTERS.map((c, ci) => {
    const exam = s.exams.find((e) => e.chapterId === c.id);
    const pct = exam && exam.total ? exam.bestScore / exam.total : null;
    return { c, ci, exam, pct, doneN: c.lessons.filter((_, li) => done.has(lessonId(ci, li))).length };
  });
  const dinilai = rows.filter((r) => r.pct !== null);
  const ipk = dinilai.length ? dinilai.reduce((a, r) => a + grade(r.pct as number).p * 3, 0) / (dinilai.length * 3) : null;
  const sks = rows.filter((r) => (r.pct ?? 0) >= 0.7).length * 3;

  if (sertifikat === -1) {
    return (
      <div className="flex flex-col gap-3 py-2">
        <Back title="Sertifikat Kelulusan Jurusan" onBack={() => setSertifikat(null)} />
        <div className="rounded-3xl px-5 py-6 text-center" style={{ background: "var(--surface)", border: "4px double #b8860b" }}>
          <img src={saka} alt="Saka, guru psikologimu" className="mx-auto h-28 w-28 object-contain" />
          <p className="mt-1 text-[11px] font-black uppercase tracking-[.2em]" style={{ color: "#b8860b" }}>Belajar Psikologi · Sertifikat Kelulusan Jurusan</p>
          <p className="mt-3 text-sm font-semibold" style={{ color: "var(--dim)" }}>Diberikan kepada</p>
          <p className="font-display text-3xl font-extrabold">{s.profile.name || "Kamu"}</p>
          <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-relaxed">
            yang telah menyelesaikan <b>{CHAPTERS.length} mata kuliah</b> jurusan psikologi dari nol,
            lulus <b>Ujian Komprehensif Akhir</b>, dan mengumpulkan <b>Proyek Akhir: Sistem Hidupku</b>.
            Dari tidak tahu apa-apa soal pikiran dan emosi, sampai memegang setirnya sendiri.
          </p>
          <p className="mt-3 text-sm font-bold italic" style={{ color: "var(--dim)" }}>“Kamu bukan lagi penumpang di kepalamu sendiri.”</p>
          <div className="mt-4 flex items-end justify-between text-xs font-extrabold" style={{ color: "var(--dim)" }}>
            <span>{new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="text-center">Saka<br /><span className="font-bold">Serigala guru psikologimu</span></span>
          </div>
        </div>
        <Dim>Sertifikat belajar pribadi dari aplikasi ini — bukan ijazah resmi dan bukan izin praktik psikologi. Nilainya ada di ilmu dan sistem hidup yang kamu jalani. Tangkapan layar boleh kamu simpan.</Dim>
      </div>
    );
  }
  if (sertifikat !== null) {
    const r = rows[sertifikat] as (typeof rows)[number];
    return (
      <div className="flex flex-col gap-3 py-2">
        <Back title="Sertifikat" onBack={() => setSertifikat(null)} />
        <div className="rounded-3xl px-5 py-6 text-center" style={{ background: "var(--surface)", border: "4px double #b8860b" }}>
          <img src={saka} alt="Saka, guru psikologimu" className="mx-auto h-28 w-28 object-contain" />
          <p className="mt-1 text-[11px] font-black uppercase tracking-[.2em]" style={{ color: "#b8860b" }}>Belajar Psikologi · Sertifikat Kelulusan Bab</p>
          <p className="mt-3 text-sm font-semibold" style={{ color: "var(--dim)" }}>Diberikan kepada</p>
          <p className="font-display text-3xl font-extrabold">{s.profile.name || "Kamu"}</p>
          <p className="mx-auto mt-2 max-w-sm text-sm font-semibold leading-relaxed">
            yang telah menyelesaikan dan lulus ujian <b>{r.c.title}</b> ({r.c.semester}, 3 SKS)
            {r.exam ? ` dengan nilai terbaik ${r.exam.bestScore}/${r.exam.total} (${grade(r.pct ?? 0).g})` : ""}.
          </p>
          <p className="mt-3 text-sm font-bold italic" style={{ color: "var(--dim)" }}>“Ilmu ini sekarang punyamu. Jaga dengan praktek.”</p>
          <div className="mt-4 flex items-end justify-between text-xs font-extrabold" style={{ color: "var(--dim)" }}>
            <span>{r.exam ? new Date(`${r.exam.localDate}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : ""}</span>
            <span className="text-center">Saka<br /><span className="font-bold">Serigala guru psikologimu</span></span>
          </div>
        </div>
        <Dim>Sertifikat belajar pribadi dari aplikasi ini — bukan ijazah resmi, dan tidak perlu jadi itu untuk berharga. Tangkapan layar boleh kamu simpan.</Dim>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Transkrip Nilai" onBack={onBack} />
      <div className="grid grid-cols-3 gap-2.5">
        {[[ipk === null ? "—" : ipk.toFixed(2), "IPK belajar"], [`${sks}`, "SKS lulus"], [`${s.completions.length}`, "pelajaran"]].map(([v, l]) => (
          <div key={l} className="card flex flex-col items-center px-2 py-3">
            <span className="font-display text-2xl font-extrabold" style={{ color: "var(--accent-dark)" }}>{v}</span>
            <span className="text-center text-xs font-extrabold" style={{ color: "var(--dim)" }}>{l}</span>
          </div>
        ))}
      </div>
      {ipk === null && <SakaSay>Transkripmu masih kosong karena belum ada ujian. Selesaikan satu bab lalu ambil UAS-nya di ruang ujian — nilaimu muncul di sini.</SakaSay>}
      {(() => {
        const st = statusMahir(s);
        const baris: [boolean, string][] = [
          [st.lulus === st.total, `Semua mata kuliah lulus ujian — ${st.lulus} dari ${st.total}`],
          [st.komprehensifLulus, st.komprehensif === null ? "Ujian Komprehensif Akhir — belum diambil (di ruang Ujian)" : `Ujian Komprehensif Akhir — terbaik ${Math.round(st.komprehensif * 100)}%${st.komprehensifLulus ? ", lulus" : ", perlu 70%"}`],
          [st.proyek, st.proyek ? "Proyek Akhir: Sistem Hidupku — terkumpul" : "Proyek Akhir: Sistem Hidupku — belum dikumpulkan (di Tugas & Refleksi)"],
        ];
        return (
          <section className="card px-4 py-3.5" style={{ borderColor: "#b8860b" }} aria-label="Jalan menuju mahir">
            <p className="font-display text-lg font-extrabold leading-tight">Jalan menuju mahir</p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {baris.map(([ok, teks]) => (
                <li key={teks} className="flex gap-2 text-sm font-bold leading-snug">
                  <span aria-hidden style={{ color: ok ? "var(--green-dark)" : "var(--dim)" }}>{ok ? "✓" : "○"}</span>
                  <span style={{ color: ok ? undefined : "var(--dim)" }}>{teks}</span>
                </li>
              ))}
            </ul>
            {st.mahir
              ? <button className="btn btn-main mt-3 w-full py-3" onClick={() => { pop("win"); setSertifikat(-1); }}>🎓 LIHAT SERTIFIKAT KELULUSAN JURUSAN</button>
              : <p className="mt-2 text-xs font-bold" style={{ color: "var(--dim)" }}>Tiga-tiganya beres, sertifikat kelulusan jurusan terbuka. Tidak ada yang dikunci — urutannya bebas.</p>}
          </section>
        );
      })()}
      {rows.map((r) => (
        <section key={r.c.id} className="card flex items-center gap-3 px-4 py-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold text-white"
            style={{ background: r.pct === null ? "var(--surface2)" : r.pct >= 0.7 ? "#46a302" : "#e07f00", color: r.pct === null ? "var(--dim)" : "#fff" }}>
            {r.pct === null ? "—" : grade(r.pct).g}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display font-extrabold leading-tight">{r.c.title}</p>
            <p className="text-xs font-bold" style={{ color: "var(--dim)" }}>
              {r.c.semester} · 3 SKS · {r.doneN}/{r.c.lessons.length} pertemuan{r.exam ? ` · ujian ${r.exam.bestScore}/${r.exam.total}` : " · belum ujian"}
            </p>
          </div>
          {(r.pct ?? 0) >= 0.7 && (
            <button className="btn btn-soft shrink-0 px-3 py-2 text-sm" aria-label={`Sertifikat ${r.c.title}`}
              onClick={() => { pop("win"); setSertifikat(r.ci); }}>🎓 Sertifikat</button>
          )}
        </section>
      ))}
      <p className="font-display font-extrabold">Kegiatan kuliah</p>
      <Dim>
        {s.records.filter((r) => r.kind === "lab").length} praktikum · {s.records.filter((r) => r.kind === "kasus").length} studi kasus ·{" "}
        {s.records.filter((r) => r.kind === "praktek").length} laporan praktek · {s.records.filter((r) => r.kind === "tugas").length} tugas ·{" "}
        {s.records.filter((r) => r.kind === "refleksi").length} refleksi · {s.journal.length} jurnal. IPK di sini alat melihat kemajuanmu sendiri, bukan untuk dibandingkan.
      </Dim>
    </div>
  );
}

function Perpustakaan({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<"istilah" | "tokoh" | "etika">("istilah");
  const [cari, setCari] = useState("");
  const istilah = GLOSARIUM.filter(([t, , d]) => `${t} ${d}`.toLowerCase().includes(cari.toLowerCase()));
  return (
    <div className="flex flex-col gap-3 py-2">
      <Back title="Perpustakaan" onBack={onBack} />
      <div className="grid grid-cols-3 gap-2">
        {([["istilah", "Istilah"], ["tokoh", "Tokoh"], ["etika", "Etika"]] as const).map(([id, l]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => { pop(); setTab(id); }} className="btn py-2.5 font-display font-extrabold"
            style={tab === id ? { background: "var(--accent)", color: "#fff", boxShadow: "0 3px 0 var(--accent-dark)" } : { background: "var(--surface)", border: "2px solid var(--border)" }}>{l}</button>
        ))}
      </div>
      {tab === "istilah" && (
        <>
          <input aria-label="Cari istilah psikologi" value={cari} onChange={(e) => setCari(e.target.value)}
            placeholder="Cari istilah: dopamin, stoik, memori…" className="card w-full px-4 py-3 font-semibold outline-none" />
          {istilah.map(([t, label, d]) => (
            <div key={t} className="card px-4 py-3">
              <div className="flex items-center gap-2"><p className="min-w-0 flex-1 font-display font-extrabold">{t}</p><Label t={label} /></div>
              <p className="mt-1 text-sm font-semibold leading-relaxed">{d}</p>
            </div>
          ))}
          {!istilah.length && <Dim>Tidak ketemu. Coba kata lain, atau tanya Saka di ruang diskusi.</Dim>}
        </>
      )}
      {tab === "tokoh" && TOKOH.map((t) => (
        <article key={t.nama} className="card px-4 py-3.5">
          <div className="flex items-center gap-2"><p className="min-w-0 flex-1 font-display text-lg font-extrabold leading-tight">{t.nama}</p><Label t={t.label} /></div>
          <p className="text-xs font-black" style={{ color: "var(--dim)" }}>{t.tahun}</p>
          <p className="mt-1.5 text-sm font-semibold leading-relaxed">{t.isi}</p>
          <p className="mt-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>Pakai hari ini: {t.pakai}</p>
        </article>
      ))}
      {tab === "etika" && (
        <>
          {ETIKA.map((e) => (
            <div key={e.judul} className="card px-4 py-3.5">
              <p className="font-display font-extrabold leading-tight">{e.judul}</p>
              <p className="mt-1 text-sm font-semibold leading-relaxed">{e.isi}</p>
            </div>
          ))}
          <section className="card px-4 py-3.5" style={{ borderColor: "var(--green)" }}>
            <p className="font-display text-lg font-extrabold">Batasan aplikasi ini dan jalur bantuan</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed">
              Belajar Psikologi tempat belajar ilmu dan melatih keterampilan. Ia <b>bukan</b> pengganti psikolog, psikiater, atau terapi, tidak mendiagnosis siapa pun, dan sertifikatnya bukan ijazah resmi.
              Kalau sedih atau cemasmu berat, lama, mengganggu hidup — apalagi muncul pikiran menyakiti diri — itu tanda perlu bantuan manusia, bukan tanda lemah.
            </p>
            <ul className="mt-2 flex flex-col gap-1 text-sm font-extrabold">
              <li>Layanan SEJIWA Kemenkes: telepon <a className="underline" href="tel:119">119</a> lalu tekan 8</li>
              <li>Darurat: <a className="underline" href="tel:112">112</a></li>
              <li>Puskesmas terdekat bisa jadi pintu pertama.</li>
              <li>Atau cerita ke satu orang yang kamu percaya, hari ini juga.</li>
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
