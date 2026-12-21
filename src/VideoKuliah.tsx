// Langkah VIDEO satu mata kuliah — satu layar HP, tanpa scroll.
//
// Perbaikan 2026-12-21 (pengguna: "ko jadi video kuliah saka semua ya?
// dan video kuliah nya gajelas gede banget harus di scrol ga ngepas di hp
// bikin bingung"). Penyebabnya nyata: alur satu pintu dulu mewajibkan
// Video Kuliah Saka di tiap mata kuliah, naskahnya mengulang seluruh
// kuliah (24 adegan), dan layarnya raksasa (papan besar + subtitle besar
// + daftar bab di bawah) sehingga harus di-scroll dan tidak jelas ini
// video apa, sesudah apa, lalu ke mana.
//
// Sekarang:
// 1. CAMPUR, bukan Saka semua. Video utama adalah video sungguhan yang
//    benar untuk mata kuliah itu (Satu Persen / CrashCourse / TED /
//    Einzelgänger, diputar di dalam aplikasi) bila ada. Bahasa Indonesia
//    didahulukan, yang pendek didahulukan. Rangkuman Saka hanya pilihan
//    pendamping, atau utama bila memang tidak ada video luar yang benar
//    (tidak dipaksakan video yang meleset, dan itu dikatakan jujur).
// 2. Saka dipangkas jadi RANGKUMAN PAPAN sekitar dua menit: pembuka satu
//    kalimat, diagram, empat inti, penutup. Bukan kuliah ulang, tanpa
//    jeda latihan dan tanpa daftar bab.
// 3. Satu layar: judul langkahnya, urutan "pertemuan ✓ → video (sekarang)
//    → ujian", pemutarnya, dan satu tombol selesai yang selalu terlihat.
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { CHAPTERS, type Chapter } from "./curriculum";
import { DIAGRAM } from "./video-latihan-data";
import { KartuVideo, VIDEO_YT, type VideoYT } from "./VideoYoutube";
import { pop } from "./music";
import { sakaImg as saka, sakaTenangImg as sakaTenang } from "./characters-data";

type State = ApiResponse<typeof api, "getState">;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Video luar mata kuliah ini, urutan tonton: Indonesia dulu, pendek dulu.
 *  Kompilasi berjam-jam tidak pernah jadi video utama. */
export function videoMataKuliah(c: Chapter): VideoYT[] {
  return VIDEO_YT.filter((v) => v.bab.includes(c.id)).sort((a, b) =>
    (a.bahasa === b.bahasa ? 0 : a.bahasa === "Indonesia" ? -1 : 1)
    || ((a.detik || 900) - (b.detik || 900)));
}

interface Adegan { judul: string; teks: string; papan: string[]; diagram?: boolean }

/** Rangkuman papan Saka: 7 adegan, bukan kuliah ulang. */
export function naskahVideo(c: Chapter): Adegan[] {
  const d = DIAGRAM[c.id];
  const a: Adegan[] = [
    { judul: c.title, papan: [c.desc], teks: `Rangkuman ${c.title} dalam dua menit. Kamu sudah kuliahnya — ini cuma mengikat simpulnya sebelum ujian.` },
  ];
  if (d) a.push({ judul: d.judul, papan: d.simpul, diagram: true, teks: d.keterangan });
  c.lessons.forEach((l, li) => a.push({ judul: `${li + 1}. ${l.t}`, papan: [l.kind], teks: l.materi[0] }));
  a.push({ judul: "Selesai", papan: c.lessons.map((l, li) => `${li + 1}. ${l.t}`),
    teks: "Itu empat intinya. Sekarang ujiannya — empat soal, satu per pertemuan." });
  return a;
}

const kata = (t: string) => t.split(/\s+/).filter(Boolean).length;
const detikAdegan = (a: Adegan) => Math.max(4, kata(a.teks) / 2.5 + 1);

function suaraIndonesia(): SpeechSynthesisVoice | null {
  try { return (window.speechSynthesis?.getVoices() ?? []).find((x) => /^id/i.test(x.lang)) ?? null; }
  catch { return null; }
}

export function VideoKuliah({ s, onBack, onLatihan, onUjian, awalCi }: {
  s: State; onBack: () => void; onLatihan: (ci: number) => void;
  onUjian?: (ci: number) => void; awalCi?: number;
}) {
  const [ci, setCi] = useState<number | null>(awalCi ?? null);
  if (ci !== null) {
    const c = CHAPTERS[ci];
    if (c) return <LayarVideo key={c.id} s={s} c={c} ci={ci}
      onBack={awalCi !== undefined ? onBack : () => setCi(null)}
      onLatihan={() => onLatihan(ci)} onUjian={onUjian ? () => onUjian(ci) : undefined} />;
  }
  const ditonton = new Set(s.records.filter((r) => r.kind === "video").map((r) => r.refId));
  return (
    <div className="flex flex-col gap-2.5 py-2">
      <div className="flex items-center gap-2.5">
        <button aria-label="Kembali ke ruang kuliah" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center font-display text-lg" onClick={onBack}>‹</button>
        <h2 className="font-display text-2xl font-extrabold leading-tight">Video Mata Kuliah</h2>
      </div>
      <p className="text-[13.5px] font-semibold leading-snug" style={{ color: "var(--dim)" }}>
        Campur, bukan Saka semua: video sungguhan dari <b>Satu Persen, CrashCourse, TED, Einzelgänger</b> bila ada yang benar untuk mata kuliahnya, rangkuman papan Saka dua menit sebagai pendamping. Di alur harian, video ini muncul sendiri sesudah empat pertemuan, sebelum ujian.
      </p>
      {CHAPTERS.map((c, i) => {
        const yt = videoMataKuliah(c);
        return (
          <button key={c.id} onClick={() => { pop(); setCi(i); }}
            aria-label={`Video mata kuliah ${i + 1} ${c.title}`}
            className="btn flex items-center gap-3 px-3 py-2.5 text-left"
            style={{ background: "var(--surface)", border: `2px solid ${c.color}`, boxShadow: `0 3px 0 ${c.color}` }}>
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-base text-white" style={{ background: c.color }}>▶</span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[15.5px] font-extrabold leading-tight">{i + 1}. {c.title}{ditonton.has(c.id) ? " ✓" : ""}</span>
              <span className="block text-xs font-bold leading-snug" style={{ color: "var(--dim)" }}>
                {yt.length ? `▶ ${yt[0]?.kanal.replace(" - Indonesian Life School", "")}${yt.length > 1 ? ` +${yt.length - 1} lagi` : ""} · rangkuman Saka` : "Rangkuman papan Saka ±2 menit"}
              </span>
            </span>
            <span aria-hidden className="font-display text-xl font-extrabold" style={{ color: "var(--dim)" }}>›</span>
          </button>
        );
      })}
    </div>
  );
}

function LayarVideo({ s, c, ci, onBack, onLatihan, onUjian }: {
  s: State; c: Chapter; ci: number; onBack: () => void; onLatihan: () => void; onUjian?: () => void;
}) {
  const qc = useQueryClient();
  const yt = useMemo(() => videoMataKuliah(c), [c]);
  const [mode, setMode] = useState<"yt" | "saka">(yt.length ? "yt" : "saka");
  const [pilih, setPilih] = useState(0);
  const [diputar, setDiputar] = useState<string | null>(null);
  const sudah = s.records.some((r) => r.kind === "video" && r.refId === c.id);
  const v = yt[Math.min(pilih, Math.max(0, yt.length - 1))];

  const catat = useMutation({
    mutationFn: (apa: string) => api.addRecord({ kind: "video", refId: c.id,
      title: `Video mata kuliah: ${c.title}`.slice(0, 160), detail: apa, score: 1, total: 1, localDate: today() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {},
  });
  const selesai = () => {
    pop("win");
    if (!sudah) catat.mutate(mode === "yt" && v ? `YouTube: ${v.judul} (${v.kanal})` : "Rangkuman papan Saka");
    if (onUjian) onUjian(); else onBack();
  };

  return (
    <div className="fixed inset-0 z-40" style={{ background: "var(--bg)" }} role="dialog" aria-label={`Video mata kuliah ${c.title}`}>
      <div className="pt-safe pb-safe mx-auto flex h-full w-full max-w-xl flex-col gap-2 px-4 py-2 md:max-w-2xl">
        <div className="flex items-center gap-2.5">
          <button aria-label="Kembali" className="btn btn-soft flex h-9 w-9 shrink-0 items-center justify-center font-display text-lg" onClick={onBack}>‹</button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: c.dark }}>Langkah video · Mata kuliah {ci + 1} dari {CHAPTERS.length}</p>
            <h2 className="truncate font-display text-[19px] font-extrabold leading-tight">{c.title}</h2>
          </div>
        </div>

        {/* Di mana kamu sekarang, selalu terlihat */}
        <ol className="flex items-center gap-1.5 text-[11.5px] font-black" aria-label="Urutan mata kuliah ini">
          <li className="rounded-full px-2.5 py-1" style={{ background: "var(--good-bg)", color: "var(--good-text)" }}>✓ 4 pertemuan</li>
          <li aria-hidden style={{ color: "var(--dim)" }}>→</li>
          <li aria-current="step" className="rounded-full px-2.5 py-1 text-white" style={{ background: c.color }}>▶ Video ini</li>
          <li aria-hidden style={{ color: "var(--dim)" }}>→</li>
          <li className="rounded-full px-2.5 py-1" style={{ background: "var(--surface2)", color: "var(--dim)" }}>Ujian</li>
        </ol>

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-2">
          {mode === "yt" && v ? (
            <>
              <KartuVideo key={v.id} v={v} ringkas aktif={diputar === v.id}
                onPutar={() => setDiputar(v.id)} onTutup={() => setDiputar(null)} />
              {yt.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11.5px] font-black" style={{ color: "var(--dim)" }}>Video mata kuliah ini:</span>
                  {yt.map((x, n) => (
                    <button key={x.id} aria-pressed={n === pilih}
                      aria-label={`Video ${n + 1}: ${x.judul}`}
                      className="btn px-2.5 py-1 text-[12px]"
                      style={n === pilih ? { background: "var(--accent)", color: "#fff", boxShadow: "0 2px 0 var(--accent-dark)" }
                        : { background: "var(--surface)", border: "2px solid var(--border)" }}
                      onClick={() => { pop(); setDiputar(null); setPilih(n); }}>
                      {n + 1} · {x.kanal.replace(" - Indonesian Life School", "")}
                    </button>
                  ))}
                </div>
              )}
              <button className="btn btn-soft flex items-center gap-2.5 px-3 py-1.5 text-left" onClick={() => { pop(); setDiputar(null); setMode("saka"); }}>
                <img src={saka} alt="" className="h-8 w-8 shrink-0 object-contain" />
                <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight">Rangkuman papan Saka ±2 menit <span className="font-bold" style={{ color: "var(--dim)" }}>(pilihan, tanpa internet)</span></span>
                <span aria-hidden style={{ color: "var(--dim)" }}>›</span>
              </button>
            </>
          ) : (
            <>
              {!yt.length && (
                <p className="text-[12.5px] font-bold leading-snug" style={{ color: "var(--dim)" }}>
                  Jujur: belum ada video YouTube yang benar-benar tepat untuk mata kuliah ini, jadi tidak kupaksakan yang meleset. Ini rangkuman papanku, dua menit.
                </p>
              )}
              <PemutarSaka c={c} />
              {yt.length > 0 && (
                <button className="btn btn-soft py-2 text-[13px]" onClick={() => { pop(); setMode("yt"); }}>
                  ‹ Kembali ke video {yt[0]?.kanal.replace(" - Indonesian Life School", "")}
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <button className="btn btn-main w-full py-3 text-[16px]" onClick={selesai}>
            {sudah ? (onUjian ? "LANJUT KE UJIAN" : "SELESAI") : onUjian ? "SUDAH KUTONTON — LANJUT UJIAN" : "SUDAH KUTONTON"}
          </button>
          <div className="flex gap-2">
            <button className="btn btn-soft flex-1 py-1.5 text-[12.5px]" onClick={onBack}>Nanti saja</button>
            <button className="btn btn-soft flex-1 py-1.5 text-[12.5px]" onClick={onLatihan}>Latihan mata kuliah ini</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Pemutar rangkuman Saka: papan kecil, subtitle terbaca, satu baris kontrol. */
function PemutarSaka({ c }: { c: Chapter }) {
  const adegan = useMemo(() => naskahVideo(c), [c]);
  const [i, setI] = useState(0);
  const [main, setMain] = useState(false);
  const [suara, setSuara] = useState(true);
  const a = adegan[Math.min(i, adegan.length - 1)] as Adegan;
  const adaSuara = typeof window !== "undefined" && "speechSynthesis" in window;
  const berhenti = () => { try { window.speechSynthesis?.cancel(); } catch { /* tidak ada suara */ } };
  useEffect(() => () => berhenti(), []);
  const iRef = useRef(i); iRef.current = i;

  useEffect(() => {
    if (!main) return;
    const ini = adegan[i]; if (!ini) return;
    let hidup = true;
    const next = () => {
      if (!hidup) return; hidup = false;
      if (iRef.current + 1 < adegan.length) setI(iRef.current + 1); else setMain(false);
    };
    const detik = detikAdegan(ini);
    const timer = window.setTimeout(next, (suara && adaSuara ? detik * 1.5 + 4 : detik) * 1000);
    if (suara && adaSuara) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(ini.teks);
        u.lang = "id-ID";
        const v = suaraIndonesia(); if (v) u.voice = v;
        u.onend = next;
        window.speechSynthesis.speak(u);
      } catch { /* subtitle tetap jalan */ }
    }
    return () => { hidup = false; window.clearTimeout(timer); };
  }, [main, i, suara, adegan, adaSuara]);

  const ke = (n: number) => { berhenti(); setI(Math.max(0, Math.min(adegan.length - 1, n))); };
  return (
    <section aria-label={`Rangkuman papan Saka ${c.title}`} className="overflow-hidden rounded-3xl text-white" style={{ background: "linear-gradient(165deg,#332a4d,#191427)" }}>
      <div key={i} className="px-3.5 pt-3">
        <div className="rounded-2xl border-4 px-3.5 py-2.5" style={{ background: "#22382f", borderColor: "#8a6a45" }}>
          <p className="video-muncul font-display text-[16px] font-extrabold leading-tight text-[#ffe9a8]">{a.judul}</p>
          {a.diagram ? (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {a.papan.map((p, n) => (
                <span key={p} className="video-muncul flex items-center gap-1.5" style={{ animationDelay: `${n * 0.4}s` }}>
                  <span className="rounded-lg bg-white/12 px-2 py-0.5 font-display text-[13px] font-extrabold leading-tight">{n + 1}. {p}</span>
                  {n < a.papan.length - 1 && <span aria-hidden className="panah-jalan font-extrabold text-[#ffe9a8]">→</span>}
                </span>
              ))}
            </div>
          ) : (
            <ul className="mt-1">
              {a.papan.map((p) => <li key={p} className="video-muncul text-[13px] font-bold leading-snug text-white/85">{p}</li>)}
            </ul>
          )}
        </div>
        <div className="mt-2 flex items-start gap-2">
          <img src={i === adegan.length - 1 ? sakaTenang : saka} alt="Saka"
            className={`h-14 w-14 shrink-0 object-contain ${main ? "saka-bicara" : ""}`} draggable={false} />
          <p aria-live="polite" className="video-muncul min-h-[84px] min-w-0 flex-1 rounded-2xl bg-black/70 px-3.5 py-2.5 text-[15px] font-bold leading-snug">
            {a.teks}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 px-3 pb-3 pt-2">
        <button aria-label="Adegan sebelumnya" className="btn flex h-10 w-10 items-center justify-center bg-white/12 font-display" onClick={() => ke(i - 1)}>⏮</button>
        <button aria-label={main ? "Jeda rangkuman" : "Putar rangkuman Saka"}
          className="btn flex h-12 w-12 items-center justify-center rounded-full font-display text-xl"
          style={{ background: "#ffc800", color: "#332a4d", boxShadow: "0 4px 0 #e0a800" }}
          onClick={() => { if (main) { setMain(false); berhenti(); } else { if (i === adegan.length - 1) setI(0); setMain(true); } }}>
          {main ? "❚❚" : "▶"}
        </button>
        <button aria-label="Adegan berikutnya" className="btn flex h-10 w-10 items-center justify-center bg-white/12 font-display" onClick={() => ke(i + 1)}>⏭</button>
        <span className="font-display text-xs font-extrabold opacity-80">{i + 1}/{adegan.length}</span>
        <button aria-label={suara ? "Matikan narasi suara" : "Nyalakan narasi suara"} aria-pressed={suara}
          className="btn h-10 bg-white/12 px-2.5 font-display text-[12.5px] font-extrabold"
          onClick={() => { berhenti(); setSuara(!suara); }}>{suara ? "🔊" : "🔇"}</button>
      </div>
    </section>
  );
}
