// Dengarkan materi sambil membaca. HANYA materi yang dibacakan —
// quest/soal dan pilihan jawaban sengaja TIDAK ada suaranya (aturan user
// 2026-12-21), jadi komponen ini hanya dipasang di layar materi.
//
// Suaranya: di website, bila ada API key milik pengguna, materi dibacakan
// suara AI yang alami seperti manusia (Gemini TTS atau OpenAI, lihat
// adapter api.ts website) dan rekamannya disimpan di perangkat supaya
// mendengar ulang tidak membakar kuota. Tanpa itu, suara perangkat
// (speechSynthesis) — dilabeli jujur apa adanya, tidak diklaim AI.
// Teksnya tetap di layar selama berbunyi: dengar sambil baca.
import { useEffect, useRef, useState } from "react";
import { suaraAI } from "./api";

let hentikanSemua: (() => void) | null = null;

// Materi DIBACAKAN SENDIRI saat layarnya dibuka (permintaan user
// 2026-12-21: "bukan aku yang baca, aku lebih enak ngedengar sambil
// membaca"), bukan menunggu tombol dicari dulu. Soal dan pilihan jawaban
// tetap tanpa suara — komponen ini memang hanya ada di layar materi.
// Saklarnya di baris yang sama, diingat di perangkat. Bila browser
// memblokir suara otomatis, tombol ▶ tetap ada dan sekali ketuk jalan.
const OTOMATIS_KEY = "belajar-psikologi-suara-otomatis";
const otomatisNyala = () => { try { return localStorage.getItem(OTOMATIS_KEY) !== "0"; } catch { return true; } };

export function Dengarkan({ teks, label = "Dengarkan materi ini" }: { teks: string; label?: string }) {
  const [keadaan, setKeadaan] = useState<"diam" | "menyiapkan" | "bunyi" | "jeda">("diam");
  const [sumber, setSumber] = useState("");
  const [galat, setGalat] = useState("");
  const [otomatis, setOtomatis] = useState(otomatisNyala);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef("");
  const hidup = useRef(true);

  const berhenti = () => {
    try { window.speechSynthesis?.cancel(); } catch { /* tidak ada suara perangkat */ }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = ""; }
    if (hidup.current) setKeadaan("diam");
  };
  useEffect(() => () => { hidup.current = false; berhenti(); }, []); // eslint-disable-line

  const suaraPerangkat = () => {
    if (!("speechSynthesis" in window)) {
      setGalat("Perangkat ini tidak punya suara bacaan. Materinya tetap bisa dibaca di layar.");
      setKeadaan("diam");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = "id-ID";
    u.rate = 0.96;
    const v = window.speechSynthesis.getVoices().find((x) => /^id/i.test(x.lang));
    if (v) u.voice = v;
    u.onend = () => { if (hidup.current) setKeadaan("diam"); };
    u.onerror = () => { if (hidup.current) setKeadaan("diam"); };
    setSumber("Suara perangkatmu");
    setKeadaan("bunyi");
    window.speechSynthesis.speak(u);
  };

  const mulai = async () => {
    hentikanSemua?.(); // satu suara dalam satu waktu
    hentikanSemua = berhenti;
    setGalat("");
    setKeadaan("menyiapkan");
    try {
      const r = await suaraAI(teks);
      if (!hidup.current) return;
      if (r) {
        const url = URL.createObjectURL(r.audio);
        urlRef.current = url;
        const a = new Audio(url);
        audioRef.current = a;
        a.onended = () => { if (hidup.current) setKeadaan("diam"); };
        setSumber(r.sumber);
        setKeadaan("bunyi");
        await a.play();
        return;
      }
    } catch (e) {
      if (!hidup.current) return;
      // Suara AI gagal (kuota/key): katakan sebabnya, lalu tetap bacakan
      // dengan suara perangkat supaya belajarnya tidak berhenti.
      setGalat(e instanceof Error && e.message ? `${e.message} Sementara ini kubacakan dengan suara perangkatmu.` : "");
    }
    if (hidup.current) suaraPerangkat();
  };

  useEffect(() => { if (otomatisNyala()) void mulai(); }, []); // eslint-disable-line

  const jedaLanjut = () => {
    if (audioRef.current) {
      if (keadaan === "bunyi") { audioRef.current.pause(); setKeadaan("jeda"); }
      else { void audioRef.current.play(); setKeadaan("bunyi"); }
    } else if (keadaan === "bunyi") { window.speechSynthesis?.pause(); setKeadaan("jeda"); }
    else { window.speechSynthesis?.resume(); setKeadaan("bunyi"); }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        {keadaan === "diam" && (
          <button className="btn btn-soft px-4 py-2 text-sm" onClick={() => void mulai()}>
            <span aria-hidden>▶ </span>{label}
          </button>
        )}
        {keadaan === "menyiapkan" && (
          <button className="btn btn-soft px-4 py-2 text-sm disabled:opacity-60" disabled>Menyiapkan suara…</button>
        )}
        {(keadaan === "bunyi" || keadaan === "jeda") && (
          <>
            <button className="btn btn-main px-4 py-2 text-sm" onClick={jedaLanjut}>
              {keadaan === "bunyi" ? "⏸ Jeda" : "▶ Lanjut dengar"}
            </button>
            <button className="btn btn-soft px-3.5 py-2 text-sm" onClick={berhenti}>Berhenti</button>
            <span className="text-xs font-bold" style={{ color: "var(--dim)" }}>{sumber} · baca sekalian ya</span>
          </>
        )}
        <button className="btn btn-soft px-3 py-2 text-xs" aria-pressed={otomatis}
          onClick={() => {
            const baru = !otomatis; setOtomatis(baru);
            try { localStorage.setItem(OTOMATIS_KEY, baru ? "1" : "0"); } catch { /* penuh */ }
            if (!baru) berhenti(); else if (keadaan === "diam") void mulai();
          }}>
          Dibacakan otomatis: {otomatis ? "nyala" : "mati"}
        </button>
      </div>
      {galat && <p role="status" className="text-xs font-bold leading-snug" style={{ color: "var(--dim)" }}>{galat}</p>}
    </div>
  );
}
