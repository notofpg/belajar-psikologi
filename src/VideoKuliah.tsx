// Video Kuliah: video tutorial animasi di dalam aplikasi untuk tiap mata kuliah.
// Jujur: ini BUKAN rekaman manusia dan bukan file video berat — Saka
// menjelaskan langkah demi langkah dengan papan/diagram yang beranimasi,
// contoh hidup nyata, jeda latihan, subtitle besar, dan narasi suara
// perangkat (bisa dimatikan). Ringan di HP dan tetap jalan offline.
// Isinya dari kurikulum asli yang sama dengan pelajarannya, satu sumber.
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { ALUR_BAB, CHAPTERS, type Chapter } from "./curriculum";
import { TUJUAN } from "./kuliah-data";
import { DIAGRAM } from "./video-latihan-data";
import { pop } from "./music";
import { sakaImg as saka, sakaTenangImg as sakaTenang, naraImg as nara } from "./characters-data";

type State = ApiResponse<typeof api, "getState">;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export interface Adegan {
  jenis: "pembuka" | "papan" | "materi" | "contoh" | "jeda" | "ringkasan" | "penutup";
  penanda: string;          // bab video (chapter marker)
  judul: string;
  teks: string;             // narasi = subtitle besar
  siapa: "saka" | "nara";
  papan?: string[];         // baris/simpul yang muncul bertahap di papan
  label?: string;
}

/** Susun naskah video satu bab dari kurikulum asli. */
export function naskahVideo(c: Chapter, ci: number): Adegan[] {
  const d = DIAGRAM[c.id];
  const tujuan = TUJUAN[c.id] ?? [];
  const a: Adegan[] = [
    { jenis: "pembuka", penanda: "Pembuka", judul: `Mata kuliah ${ci + 1} · ${c.title}`, siapa: "saka",
      teks: `Halo, aku Saka. Ini kuliah ${c.title}. ${ALUR_BAB[c.id] ?? c.desc} Duduk yang nyaman, kita jalan pelan-pelan.`,
      papan: tujuan.length ? ["Setelah video ini kamu bisa:", ...tujuan] : [c.desc] },
  ];
  if (d) a.push({ jenis: "papan", penanda: "Peta mata kuliah ini", judul: d.judul, siapa: "saka",
    teks: `Lihat papan ini dulu. ${d.simpul.join(", lalu ")}. ${d.keterangan}`, papan: d.simpul });
  c.lessons.forEach((l, li) => {
    const penanda = `${li + 1}. ${l.t}`;
    a.push({ jenis: "materi", penanda, judul: l.t, siapa: "saka", label: l.kind,
      teks: l.materi[0], papan: [l.t, l.kind] });
    a.push({ jenis: "materi", penanda, judul: l.t, siapa: "saka", label: l.kind,
      teks: l.materi[1], papan: [l.t, "Kenapa ini penting buat hidupmu"] });
    a.push({ jenis: "contoh", penanda, judul: "Contoh hidup nyata", siapa: "nara",
      teks: l.cerita, papan: ["Contoh hidup nyata"] });
    a.push({ jenis: "contoh", penanda, judul: "Contoh hidup nyata", siapa: "saka",
      teks: l.jawab, papan: ["Contoh hidup nyata", l.t] });
    a.push({ jenis: "jeda", penanda, judul: "Jeda latihan", siapa: "saka",
      teks: `Kita jeda sebentar. Latihan nyatanya: ${l.praktik} Video berhenti di sini. Lakukan atau catat dulu, baru tekan lanjut.`,
      papan: ["Jeda latihan", l.praktik] });
  });
  a.push({ jenis: "ringkasan", penanda: "Ringkasan", judul: "Ringkasan mata kuliah ini", siapa: "saka",
    teks: `Ringkasan ${c.title}: ${c.lessons.map((l) => l.t).join("; ")}. ${d ? d.keterangan : ""}`,
    papan: c.lessons.map((l, li) => `${li + 1}. ${l.t}`) });
  a.push({ jenis: "penutup", penanda: "Ringkasan", judul: "Selesai — sekarang latihan", siapa: "saka",
    teks: "Ilmu yang cuma ditonton cepat hilang. Sekarang buktikan di Latihan Variasi: isian, susun urutan, cocokkan konsep, dan kasus terbuka. Bukan cuma pilihan ganda.",
    papan: ["Tonton", "Latih", "Praktek di hidup nyata"] });
  return a;
}

const kata = (t: string) => t.split(/\s+/).filter(Boolean).length;
/** Perkiraan detik satu adegan pada kecepatan 1x (narasi ±150 kata/menit). */
export const detikAdegan = (a: Adegan) => Math.max(4, kata(a.teks) / 2.5 + 1);
export const menitVideo = (c: Chapter, ci: number) =>
  Math.max(1, Math.round(naskahVideo(c, ci).reduce((n, a) => n + detikAdegan(a), 0) / 60));

function suaraIndonesia(): SpeechSynthesisVoice | null {
  try {
    const v = window.speechSynthesis?.getVoices() ?? [];
    return v.find((x) => /^id/i.test(x.lang)) ?? null;
  } catch { return null; }
}

export function VideoKuliah({ s, onBack, onLatihan, awalCi }: {
  s: State; onBack: () => void; onLatihan: (ci: number) => void; awalCi?: number;
}) {
  const [ci, setCi] = useState<number | null>(awalCi ?? null);
  if (ci !== null) {
    const c = CHAPTERS[ci];
    if (c) return <Pemutar key={c.id} c={c} ci={ci} onBack={() => setCi(null)} onLatihan={() => onLatihan(ci)} />;
  }
  const ditonton = new Set(s.records.filter((r) => r.kind === "video").map((r) => r.refId));
  return (
    <div className="flex flex-col gap-3 py-2">
      <div className="flex items-center gap-2.5">
        <button aria-label="Kembali ke ruang kuliah" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center font-display text-lg" onClick={onBack}>‹</button>
        <h2 className="font-display text-2xl font-extrabold leading-tight">Video Kuliah Saka</h2>
      </div>
      <div className="flex items-start gap-2">
        <img src={saka} alt="Saka" className="h-[78px] w-[78px] shrink-0 object-contain" />
        <div className="bubble card mt-1 min-w-0 flex-1 px-4 py-3 text-[15px] font-semibold leading-snug">
          Tiap bab ada video tutorialnya: aku menjelaskan di papan, ada diagram, contoh hidup nyata, dan jeda latihan.
          Jujur ya — ini <b>video animasi di dalam aplikasi</b> dengan subtitle besar dan suara perangkatmu, bukan rekaman manusia. Ringan, tidak makan kuota.
        </div>
      </div>
      {CHAPTERS.map((c, i) => (
        <button key={c.id} onClick={() => { pop(); setCi(i); }}
          aria-label={`Putar video bab ${i + 1} ${c.title}`}
          className="btn flex items-center gap-3 overflow-hidden px-3 py-3 text-left"
          style={{ background: "var(--surface)", border: `2px solid ${c.color}`, boxShadow: `0 3px 0 ${c.color}` }}>
          <span className="relative flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl" style={{ background: `linear-gradient(140deg, ${c.color}, ${c.dark})` }}>
            <img src={saka} alt="" className="absolute bottom-0 left-0 h-14 w-14 object-contain" />
            <span aria-hidden className="relative ml-6 flex h-9 w-9 items-center justify-center rounded-full bg-white font-display text-base" style={{ color: c.dark }}>▶</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="text-[11px] font-black uppercase tracking-wide" style={{ color: c.dark }}>{c.semester} · Bab {i + 1} · ±{menitVideo(c, i)} menit</span>
            <span className="block font-display text-[17px] font-extrabold leading-tight">{c.title}</span>
            <span className="block text-xs font-bold leading-snug" style={{ color: "var(--dim)" }}>
              {ditonton.has(c.id) ? "✓ Sudah ditonton sampai selesai" : c.desc}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Pemutar({ c, ci, onBack, onLatihan }: { c: Chapter; ci: number; onBack: () => void; onLatihan: () => void }) {
  const qc = useQueryClient();
  const adegan = useMemo(() => naskahVideo(c, ci), [c, ci]);
  const [i, setI] = useState(0);
  const [main, setMain] = useState(false);
  const [kecepatan, setKecepatan] = useState(1);
  const [suara, setSuara] = useState(true);
  const [selesai, setSelesai] = useState(false);
  const [jedaSiap, setJedaSiap] = useState(false);
  const tersimpan = useRef(false);
  const a = adegan[Math.min(i, adegan.length - 1)] as Adegan;
  const adaSuara = typeof window !== "undefined" && "speechSynthesis" in window;

  const simpan = useMutation({
    mutationFn: () => api.addRecord({ kind: "video", refId: c.id, title: `Video kuliah: ${c.title}`,
      detail: `Ditonton sampai selesai (${adegan.length} adegan).`, score: adegan.length, total: adegan.length, localDate: today() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {},
  });

  const berhentiSuara = () => { try { window.speechSynthesis?.cancel(); } catch { /* tidak ada suara */ } };
  useEffect(() => () => berhentiSuara(), []);

  const lanjut = () => {
    if (i + 1 < adegan.length) { setI(i + 1); setJedaSiap(false); }
    else {
      setMain(false); setSelesai(true); berhentiSuara();
      if (!tersimpan.current) { tersimpan.current = true; simpan.mutate(); pop("win"); }
    }
  };
  const lanjutRef = useRef(lanjut);
  lanjutRef.current = lanjut;

  // Mesin pemutar: narasi suara perangkat bila menyala (adegan pindah saat
  // suara selesai), dengan pengaman waktu; tanpa suara, subtitle berjalan
  // mengikuti panjang teks. Adegan jeda latihan berhenti sendiri.
  useEffect(() => {
    if (!main || selesai) return;
    const adeganIni = adegan[i];
    if (!adeganIni) return;
    let hidup = true;
    const selesaiAdegan = () => {
      if (!hidup) return;
      hidup = false;
      if (adeganIni.jenis === "jeda") { setMain(false); setJedaSiap(true); return; }
      lanjutRef.current();
    };
    const detik = detikAdegan(adeganIni) / kecepatan;
    let timer = window.setTimeout(selesaiAdegan, (suara && adaSuara ? detik * 1.5 + 4 : detik) * 1000);
    if (suara && adaSuara) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(adeganIni.teks);
        u.lang = "id-ID"; u.rate = Math.min(2, kecepatan);
        const v = suaraIndonesia(); if (v) u.voice = v;
        u.onend = selesaiAdegan;
        u.onerror = () => { /* pengaman waktu yang memindahkan adegan */ };
        window.speechSynthesis.speak(u);
      } catch { /* subtitle tetap jalan */ }
    }
    return () => { hidup = false; window.clearTimeout(timer); timer = 0; };
  }, [main, i, kecepatan, suara, selesai, adegan, adaSuara]);

  const ke = (n: number) => { berhentiSuara(); setSelesai(false); setJedaSiap(false); setI(Math.max(0, Math.min(adegan.length - 1, n))); };
  const penanda = useMemo(() => {
    const out: { nama: string; mulai: number }[] = [];
    adegan.forEach((x, n) => { if (!out.some((p) => p.nama === x.penanda)) out.push({ nama: x.penanda, mulai: n }); });
    return out;
  }, [adegan]);
  const diagram = a.jenis === "papan" || (a.papan?.length ?? 0) > 2 && a.jenis !== "ringkasan" && a.jenis !== "pembuka";

  return (
    <div className="flex flex-col gap-3 py-2">
      <div className="flex items-center gap-2.5">
        <button aria-label="Kembali ke daftar video" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center font-display text-lg"
          onClick={() => { berhentiSuara(); onBack(); }}>‹</button>
        <div className="min-w-0">
          <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: c.dark }}>Video kuliah · Bab {ci + 1} · ±{menitVideo(c, ci)} menit</p>
          <h2 className="font-display text-xl font-extrabold leading-tight">{c.title}</h2>
        </div>
      </div>

      {/* Layar video */}
      <section aria-label={`Video ${c.title}`} className="overflow-hidden rounded-3xl text-white" style={{ background: "linear-gradient(165deg,#332a4d,#191427)" }}>
        <div className="flex items-center gap-2 px-4 pt-3">
          <span className="rounded-full px-2.5 py-0.5 font-display text-[11px] font-extrabold" style={{ background: c.color }}>{a.penanda}</span>
          {a.label && <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-display text-[11px] font-extrabold">{a.label}</span>}
          <span className="flex-1" />
          <span className="font-display text-xs font-extrabold opacity-80">Adegan {i + 1}/{adegan.length}</span>
        </div>

        <div key={i} className="px-4 pb-2 pt-2.5">
          {/* Papan tulis */}
          <div className="min-h-[168px] rounded-2xl border-4 px-4 py-3" style={{ background: "#22382f", borderColor: "#8a6a45" }}>
            <p className="video-muncul font-display text-lg font-extrabold leading-tight text-[#ffe9a8]">{a.judul}</p>
            {diagram ? (
              <div className="mt-2.5 flex flex-col gap-1">
                {(a.papan ?? []).map((simpul, n) => (
                  <div key={simpul} className="video-muncul flex items-center gap-2" style={{ animationDelay: `${n * 0.55}s` }}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-extrabold" style={{ background: c.color }}>{n + 1}</span>
                    <span className="rounded-xl bg-white/12 px-3 py-1 font-display text-[15px] font-extrabold leading-tight">{simpul}</span>
                    {n < (a.papan?.length ?? 0) - 1 && <span aria-hidden className="panah-jalan font-display font-extrabold text-[#ffe9a8]">↓</span>}
                  </div>
                ))}
              </div>
            ) : (
              <ul className="mt-2 flex flex-col gap-1.5">
                {(a.papan ?? []).map((baris, n) => (
                  <li key={`${baris}-${n}`} className="video-muncul text-[15px] font-bold leading-snug" style={{ animationDelay: `${n * 0.45}s` }}>
                    {n === 0 && a.jenis !== "ringkasan" ? baris : `• ${baris}`}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Guru dan subtitle besar */}
          <div className="mt-2 flex items-end gap-2">
            <figure className="flex shrink-0 flex-col items-center" style={{ width: 92 }}>
              <img src={a.siapa === "nara" ? nara : a.jenis === "jeda" ? sakaTenang : saka}
                alt={a.siapa === "nara" ? "Nara" : "Saka si serigala guru"}
                className={`h-[92px] w-[92px] object-contain ${main ? "saka-bicara" : ""}`} draggable={false} />
              <figcaption className="font-display text-xs font-extrabold opacity-85">{a.siapa === "nara" ? "Nara" : "Saka"}</figcaption>
            </figure>
            <p aria-live="polite" className="video-muncul min-h-[96px] min-w-0 flex-1 rounded-2xl bg-black/70 px-4 py-3 text-[18px] font-extrabold leading-snug">
              {a.teks}
            </p>
          </div>
        </div>

        {/* Garis waktu */}
        <div className="px-4">
          <input type="range" min={0} max={adegan.length - 1} value={i} aria-label="Geser adegan video"
            onChange={(e) => ke(Number(e.target.value))} className="w-full accent-[#ffc800]" />
        </div>

        {/* Kontrol */}
        <div className="flex flex-wrap items-center justify-center gap-2 px-3 pb-4 pt-1">
          <button aria-label="Adegan sebelumnya" className="btn flex h-11 w-11 items-center justify-center bg-white/12 font-display text-lg" onClick={() => ke(i - 1)}>⏮</button>
          <button aria-label={main ? "Jeda video" : "Putar video"}
            className="btn flex h-14 w-14 items-center justify-center rounded-full font-display text-2xl"
            style={{ background: "#ffc800", color: "#332a4d", boxShadow: "0 4px 0 #e0a800" }}
            onClick={() => {
              if (main) { setMain(false); berhentiSuara(); }
              else if (jedaSiap) { setJedaSiap(false); if (i + 1 < adegan.length) { setI(i + 1); setMain(true); } }
              else { setSelesai(false); setMain(true); }
            }}>{main ? "❚❚" : "▶"}</button>
          <button aria-label="Adegan berikutnya" className="btn flex h-11 w-11 items-center justify-center bg-white/12 font-display text-lg" onClick={() => ke(i + 1)}>⏭</button>
          <button aria-label="Ulang video dari awal" className="btn h-11 bg-white/12 px-3 font-display text-sm font-extrabold"
            onClick={() => { ke(0); setMain(true); }}>↺ Ulang</button>
          <button aria-label={`Kecepatan video ${kecepatan} kali, ketuk untuk ganti`} className="btn h-11 bg-white/12 px-3 font-display text-sm font-extrabold"
            onClick={() => { berhentiSuara(); setKecepatan(kecepatan === 1 ? 1.25 : kecepatan === 1.25 ? 1.5 : kecepatan === 1.5 ? 2 : kecepatan === 2 ? 0.75 : 1); }}>
            {kecepatan}×
          </button>
          <button aria-label={suara ? "Matikan narasi suara" : "Nyalakan narasi suara"} aria-pressed={suara}
            className="btn h-11 bg-white/12 px-3 font-display text-sm font-extrabold"
            onClick={() => { berhentiSuara(); setSuara(!suara); }}>
            {suara ? "🔊 Suara" : "🔇 Bisu"}
          </button>
        </div>
      </section>

      {jedaSiap && (
        <div className="rounded-2xl px-4 py-3.5" role="status" style={{ background: "var(--good-bg)", color: "var(--good-text)" }}>
          <p className="font-display font-extrabold">Jeda latihan — video berhenti sendiri.</p>
          <p className="mt-0.5 text-sm font-bold">Lakukan atau catat latihan di papan tadi. Sudah? Tekan tombol putar untuk lanjut.</p>
        </div>
      )}
      {!adaSuara && <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>Perangkat ini tidak menyediakan suara bacaan, jadi video berjalan dengan subtitle besar saja.</p>}
      {adaSuara && suara && !suaraIndonesia() && (
        <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>Suara bahasa Indonesia belum ada di perangkat ini — suara bawaan yang membaca, subtitle besarnya tetap yang utama. Suara bisa dimatikan.</p>
      )}

      {selesai ? (
        <section className="card flex flex-col items-center gap-2 px-4 py-4 text-center">
          <img src={sakaTenang} alt="Saka tenang" className="celebrate h-24 w-24 object-contain" />
          <p className="font-display text-xl font-extrabold">Video mata kuliah ini selesai ✓</p>
          <p className="text-sm font-semibold" style={{ color: "var(--dim)" }}>Tercatat di progresmu. Sekarang buktikan ilmunya — bukan cuma pilihan ganda.</p>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={onLatihan}>KE LATIHAN VARIASI BAB INI</button>
          <button className="btn btn-soft w-full py-3" onClick={() => { ke(0); setMain(true); }}>Tonton ulang</button>
        </section>
      ) : (
        <section className="card px-4 py-3.5">
          <p className="font-display font-extrabold">Bab video ini</p>
          <div className="mt-2 flex flex-col gap-1.5">
            {penanda.map((p) => (
              <button key={p.nama} onClick={() => { ke(p.mulai); setMain(true); }}
                aria-current={a.penanda === p.nama ? "true" : undefined}
                className="btn flex items-center gap-2.5 px-3.5 py-2.5 text-left"
                style={a.penanda === p.nama ? { background: "var(--info-bg)", border: `2px solid ${c.color}` }
                  : { background: "var(--surface)", border: "2px solid var(--border)" }}>
                <span aria-hidden style={{ color: c.dark }}>▶</span>
                <span className="min-w-0 flex-1 text-[15px] font-bold leading-tight">{p.nama}</span>
                <span className="text-xs font-black" style={{ color: "var(--dim)" }}>adegan {p.mulai + 1}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
