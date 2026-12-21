// Latihan Variasi: kuliah sungguhan tidak cuma quest pilihan ganda.
// Tiap bab: isian singkat (ketik sendiri), susun urutan, cocokkan konsep,
// pilah emosi-pikiran-tindakan (ketuk atau seret), studi kasus terbuka,
// jurnal terpandu, roleplay ditanggapi Saka, observasi diri, dan ujian
// campuran. Lab, presentasi, dan praktek nyata ada di menu kuliahnya dan
// dihubungkan dari sini. Pilihan ganda hanya satu bagian kecil.
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { CHAPTERS, type Chapter } from "./curriculum";
import { GLOSARIUM } from "./kuliah-data";
import { DIAGRAM, ISIAN, ISTILAH_BAB, PILAH, type PilahKategori } from "./video-latihan-data";
import { pop } from "./music";
import { sakaImg as saka, sakaTenangImg as sakaTenang, naraImg as nara } from "./characters-data";

type State = ApiResponse<typeof api, "getState">;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const acak = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j] as T, r[i] as T]; } return r; };
const normal = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
export const isianBenar = (jawaban: string, terima: string[]) =>
  terima.some((k) => normal(jawaban).includes(normal(k)));

type Tool = "isian" | "urutan" | "cocok" | "pilah" | "kasus" | "jurnal" | "roleplay" | "observasi" | "campuran";

function useSimpan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { kind: "latihan" | "observasi" | "ujian" | "kasus"; refId: string; title: string; detail: string; score?: number; total?: number }) =>
      api.addRecord({ score: 0, total: 0, ...v, localDate: today() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {},
  });
}

const Dim = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-semibold leading-relaxed" style={{ color: "var(--dim)" }}>{children}</p>;
function Kepala({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-2.5">
      <button aria-label="Kembali" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center font-display text-lg" onClick={onBack}>‹</button>
      <h2 className="font-display text-2xl font-extrabold leading-tight">{title}</h2>
    </div>
  );
}
function SakaBilang({ children, tenang }: { children: React.ReactNode; tenang?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <figure className="flex shrink-0 flex-col items-center" style={{ width: 78 }}>
        <img src={tenang ? sakaTenang : saka} alt="Saka" className="h-[78px] w-[78px] object-contain" />
        <figcaption className="font-display text-xs font-extrabold" style={{ color: "var(--dim)" }}>Saka</figcaption>
      </figure>
      <div className="bubble card mt-1 min-w-0 flex-1 px-4 py-3 text-[15px] font-semibold leading-snug">{children}</div>
    </div>
  );
}
function Hasil({ teks, bagus }: { teks: string; bagus: boolean }) {
  return <div role="status" className="rounded-2xl px-4 py-3 text-sm font-bold leading-relaxed"
    style={{ background: bagus ? "var(--good-bg)" : "var(--info-bg)", color: bagus ? "var(--good-text)" : "var(--info-text)" }}>{teks}</div>;
}

export function LatihanVariasi({ s, awalCi, onBack, onMenu, onVideo }: {
  s: State; awalCi: number; onBack: () => void;
  onMenu: (v: "lab" | "tugas" | "praktek" | "ujian") => void; onVideo: () => void;
}) {
  const [ci, setCi] = useState(awalCi);
  const [tool, setTool] = useState<Tool | null>(null);
  const c = CHAPTERS[ci] as Chapter;
  const kembali = () => setTool(null);
  if (tool === "isian") return <Isian c={c} onBack={kembali} />;
  if (tool === "urutan") return <Urutan c={c} onBack={kembali} />;
  if (tool === "cocok") return <Cocok c={c} onBack={kembali} />;
  if (tool === "pilah") return <Pilah c={c} ci={ci} onBack={kembali} />;
  if (tool === "kasus") return <KasusTerbuka c={c} onBack={kembali} />;
  if (tool === "jurnal") return <JurnalTerpandu c={c} onBack={kembali} />;
  if (tool === "roleplay") return <Roleplay c={c} onBack={kembali} />;
  if (tool === "observasi") return <ObservasiDiri c={c} onBack={kembali} />;
  if (tool === "campuran") return <Campuran c={c} onBack={kembali} />;

  const pernah = (ref: string) => s.records.some((r) => r.refId === ref);
  const menu: { id: Tool; ikon: string; judul: string; isi: string }[] = [
    { id: "isian", ikon: "✏️", judul: "Isian Singkat", isi: "Ketik jawabannya sendiri, bukan memilih" },
    { id: "urutan", ikon: "🧩", judul: "Susun Urutan", isi: "Rangkai lagi diagram bab ini" },
    { id: "cocok", ikon: "🔗", judul: "Cocokkan Konsep", isi: "Istilah dengan artinya yang benar" },
    { id: "pilah", ikon: "🗂️", judul: "Pilah Emosi · Pikiran · Tindakan", isi: "Seret atau ketuk kartunya ke kotak yang tepat" },
    { id: "kasus", ikon: "🔎", judul: "Studi Kasus Terbuka", isi: "Analisis dengan katamu sendiri" },
    { id: "jurnal", ikon: "📓", judul: "Jurnal Terpandu", isi: "Kejadian, rasa, pelajaran — langkah demi langkah" },
    { id: "roleplay", ikon: "🎭", judul: "Roleplay dengan Saka", isi: "Ucapkan kalimatmu di situasi nyata, Saka menanggapi" },
    { id: "observasi", ikon: "👁️", judul: "Observasi Diri", isi: "Catat pemicu, perasaan, dan tindakan aslimu" },
    { id: "campuran", ikon: "🎓", judul: "Ujian Campuran", isi: "Pilihan ganda + isian + urutan + terbuka" },
  ];
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Latihan Variasi" onBack={onBack} />
      <SakaBilang>
        Kuliah sungguhan bukan cuma quest pilihan ganda. Di sini kamu <b>menulis, menyusun, mencocokkan, menganalisis, bermain peran, dan mengamati dirimu</b>. Pilihan ganda cuma satu bagian kecil.
      </SakaBilang>
      <label className="font-display text-sm font-extrabold" htmlFor="bab-latihan">Bab yang dilatih</label>
      <select id="bab-latihan" value={ci} onChange={(e) => setCi(Number(e.target.value))}
        className="card w-full px-3.5 py-3 font-bold outline-none">
        {CHAPTERS.map((x, i) => <option key={x.id} value={i}>Bab {i + 1} · {x.title}</option>)}
      </select>
      <button className="btn flex w-full items-center gap-3 px-4 py-3 text-left text-white"
        style={{ background: `linear-gradient(120deg, ${c.dark}, ${c.color})`, boxShadow: `0 4px 0 ${c.dark}` }} onClick={onVideo}>
        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-display" style={{ color: c.dark }}>▶</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] font-extrabold leading-tight">Belum nonton videonya?</span>
          <span className="text-xs font-bold opacity-90">Video Kuliah Saka — {c.title}, dengan papan dan subtitle</span>
        </span>
      </button>
      <div className="grid grid-cols-2 gap-2.5">
        {menu.map((m) => (
          <button key={m.id} onClick={() => { pop(); setTool(m.id); }}
            className="btn flex flex-col items-start gap-1 px-3.5 py-3 text-left"
            style={{ background: "var(--surface)", border: `2px solid ${c.color}`, boxShadow: `0 3px 0 ${c.color}` }}>
            <span aria-hidden className="text-2xl">{m.ikon}</span>
            <span className="font-display text-[15px] font-extrabold leading-tight">{m.judul}</span>
            <span className="text-xs font-bold leading-snug" style={{ color: "var(--dim)" }}>
              {pernah(`${m.id}-${c.id}`) || (m.id === "campuran" && pernah(`campuran-${c.id}`)) ? "✓ Pernah dikerjakan · " : ""}{m.isi}
            </span>
          </button>
        ))}
      </div>
      <p className="font-display font-extrabold">Bagian kuliah lainnya</p>
      <div className="grid grid-cols-2 gap-2.5">
        {([["lab", "🔬 Praktikum / Lab"], ["tugas", "🎤 Presentasi Refleksi"], ["praktek", "🧘 Praktek Nyata"], ["ujian", "📝 UTS · UAS · Remedial"]] as const).map(([v, label]) => (
          <button key={v} className="btn btn-soft px-3.5 py-3 text-left font-display text-[15px] font-extrabold" onClick={() => onMenu(v)}>{label}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Isian singkat ---------- */
function Isian({ c, onBack, onSelesai }: { c: Chapter; onBack: () => void; onSelesai?: (benar: number, total: number) => void }) {
  const soal = ISIAN[c.id] ?? [];
  const simpan = useSimpan();
  const [i, setI] = useState(0);
  const [teks, setTeks] = useState("");
  const [cek, setCek] = useState<null | boolean>(null);
  const [skor, setSkor] = useState(0);
  const [tamat, setTamat] = useState(false);
  const q = soal[i];
  if (tamat || !q) return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Isian Singkat" onBack={onBack} />
      <SakaBilang tenang>{skor} dari {soal.length} benar, dan kamu mengetiknya sendiri — itu jauh lebih kuat daripada menebak pilihan. Yang belum, baca lagi penjelasannya di video.</SakaBilang>
      <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
    </div>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Isian Singkat" onBack={onBack} />
      <Dim>Soal {i + 1} dari {soal.length} · {c.title}. Ketik kata atau frasa pendek dengan bahasamu sendiri — contohnya soal "gelombang emosi biasanya ______ kalau tidak dipanasi" cukup dijawab "turun".</Dim>
      <SakaBilang>{q.soal}</SakaBilang>
      <input aria-label="Jawaban isianmu" value={teks} onChange={(e) => setTeks(e.target.value)} disabled={cek !== null}
        onKeyDown={(e) => { if (e.key === "Enter" && teks.trim() && cek === null) setCek(isianBenar(teks, q.terima)); }}
        placeholder="Ketik jawabanmu…" className="card w-full px-4 py-3.5 text-lg font-bold outline-none" />
      {cek === null ? (
        <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!teks.trim()}
          onClick={() => { const b = isianBenar(teks, q.terima); setCek(b); pop(b ? "good" : "bad"); }}>PERIKSA JAWABANKU</button>
      ) : (
        <>
          <Hasil bagus={cek} teks={cek ? `Benar. ${q.kenapa}` : `Belum. Jawaban yang dicari: “${q.jawab}”. ${q.kenapa}`} />
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => {
            const total = skor + (cek ? 1 : 0); setSkor(total); setTeks(""); setCek(null);
            if (i + 1 < soal.length) setI(i + 1);
            else if (onSelesai) onSelesai(total, soal.length);
            else {
              setTamat(true);
              simpan.mutate({ kind: "latihan", refId: `isian-${c.id}`, title: `Isian singkat: ${c.title}`, detail: `${total} dari ${soal.length} benar.`, score: total, total: soal.length });
            }
          }}>{i + 1 < soal.length ? "SOAL BERIKUTNYA" : "LIHAT HASIL"}</button>
        </>
      )}
    </div>
  );
}

/* ---------- Susun urutan ---------- */
function Urutan({ c, onBack, onSelesai }: { c: Chapter; onBack: () => void; onSelesai?: (benar: boolean) => void }) {
  const d = DIAGRAM[c.id];
  const simpan = useSimpan();
  const [ronde, setRonde] = useState(0);
  const kartu = useMemo(() => acak(d?.simpul ?? []), [c.id, ronde]); // eslint-disable-line
  const [pilih, setPilih] = useState<string[]>([]);
  const [hasil, setHasil] = useState<null | boolean>(null);
  if (!d) return null;
  const sisa = kartu.filter((k) => !pilih.includes(k));
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Susun Urutan" onBack={onBack} />
      <SakaBilang>Ini diagram <b>{d.judul}</b> dari video, tapi kartunya kuacak. Ketuk kartunya sesuai urutan yang benar, dari awal sampai akhir.</SakaBilang>
      <div className="flex min-h-[120px] flex-col gap-1.5 rounded-2xl border-4 px-4 py-3" style={{ background: "#22382f", borderColor: "#8a6a45" }}>
        {pilih.length === 0 && <p className="font-bold text-white/70">Papanmu masih kosong…</p>}
        {pilih.map((k, n) => (
          <div key={k} className="video-muncul flex items-center gap-2 text-white">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-extrabold" style={{ background: c.color }}>{n + 1}</span>
            <span className="rounded-xl bg-white/12 px-3 py-1 font-display text-[15px] font-extrabold">{k}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {sisa.map((k) => (
          <button key={k} className="btn btn-soft px-3.5 py-2.5 font-display text-[15px] font-extrabold" disabled={hasil !== null}
            onClick={() => { pop(); setPilih([...pilih, k]); }}>{k}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <button className="btn btn-soft flex-1 py-3 disabled:opacity-40" disabled={!pilih.length || hasil !== null}
          onClick={() => setPilih(pilih.slice(0, -1))}>↩ Mundur satu</button>
        <button className="btn btn-soft flex-1 py-3" onClick={() => { setPilih([]); setHasil(null); setRonde(ronde + 1); }}>↺ Acak ulang</button>
      </div>
      {hasil === null ? (
        <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={pilih.length !== d.simpul.length}
          onClick={() => {
            const b = pilih.every((k, n) => k === d.simpul[n]); setHasil(b); pop(b ? "win" : "bad");
            if (!onSelesai) simpan.mutate({ kind: "latihan", refId: `urutan-${c.id}`, title: `Susun urutan: ${d.judul}`, detail: b ? "Urutan benar." : `Urutanmu: ${pilih.join(" → ")}`, score: b ? 1 : 0, total: 1 });
          }}>PERIKSA URUTANKU</button>
      ) : (
        <>
          <Hasil bagus={hasil} teks={hasil ? `Persis. ${d.keterangan}` : `Belum. Urutan yang benar: ${d.simpul.join(" → ")}. ${d.keterangan}`} />
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => (onSelesai ? onSelesai(hasil) : onBack())}>LANJUT</button>
        </>
      )}
    </div>
  );
}

/* ---------- Cocokkan konsep ---------- */
function Cocok({ c, onBack }: { c: Chapter; onBack: () => void }) {
  const simpan = useSimpan();
  const istilah = useMemo(() => (ISTILAH_BAB[c.id] ?? []).map((n) => GLOSARIUM.find((g) => g[0] === n)).filter(Boolean) as [string, string, string][], [c.id]);
  const arti = useMemo(() => acak(istilah), [istilah]);
  const [pilih, setPilih] = useState<string | null>(null);
  const [cocok, setCocok] = useState<string[]>([]);
  const [salah, setSalah] = useState(0);
  const [pesan, setPesan] = useState("");
  const selesai = cocok.length === istilah.length && istilah.length > 0;
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Cocokkan Konsep" onBack={onBack} />
      <Dim>Ketuk satu istilah, lalu ketuk artinya yang benar. {cocok.length}/{istilah.length} cocok{salah ? ` · ${salah} kali keliru, tidak apa-apa` : ""}.</Dim>
      <div className="flex flex-wrap gap-2">
        {istilah.map(([nama, label]) => (
          <button key={nama} disabled={cocok.includes(nama)} aria-pressed={pilih === nama}
            className="btn px-3.5 py-2.5 text-left disabled:opacity-45"
            style={pilih === nama ? { background: "var(--info-bg)", border: `3px solid ${c.color}` } : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}
            onClick={() => { pop(); setPilih(nama); setPesan(""); }}>
            <span className="block font-display text-[15px] font-extrabold leading-tight">{cocok.includes(nama) ? "✓ " : ""}{nama}</span>
            <span className="text-[11px] font-black" style={{ color: "var(--dim)" }}>{label}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {arti.map(([nama, , isi]) => (
          <button key={nama} disabled={cocok.includes(nama) || !pilih}
            className="btn px-4 py-3 text-left text-[15px] font-semibold leading-snug disabled:opacity-45"
            style={{ background: cocok.includes(nama) ? "var(--good-bg)" : "var(--surface)", border: "2px solid var(--border)" }}
            onClick={() => {
              if (pilih === nama) {
                const baru = [...cocok, nama]; setCocok(baru); setPilih(null); pop("good"); setPesan("");
                if (baru.length === istilah.length) simpan.mutate({ kind: "latihan", refId: `cocok-${c.id}`, title: `Cocokkan konsep: ${c.title}`, detail: `${istilah.length} istilah cocok, ${salah} kali keliru.`, score: istilah.length, total: istilah.length });
              } else { setSalah(salah + 1); pop("bad"); setPesan("Bukan pasangan itu. Baca lagi pelan-pelan — istilahnya memberi petunjuk."); }
            }}>{isi}</button>
        ))}
      </div>
      {pesan && <Hasil bagus={false} teks={pesan} />}
      {selesai && (
        <>
          <SakaBilang tenang>Semua cocok. Istilah ini sekarang alatmu, bukan sekadar kata di buku.</SakaBilang>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
        </>
      )}
    </div>
  );
}

/* ---------- Pilah emosi / pikiran / tindakan ---------- */
function Pilah({ c, ci, onBack }: { c: Chapter; ci: number; onBack: () => void }) {
  const simpan = useSimpan();
  const kartu = useMemo(() => acak(PILAH.slice((ci % 3) * 6, (ci % 3) * 6 + 6)), [ci]);
  const [tempat, setTempat] = useState<Record<string, PilahKategori>>({});
  const [pilih, setPilih] = useState<string | null>(null);
  const [dicek, setDicek] = useState(false);
  const kategori: { nama: PilahKategori; warna: string; petunjuk: string }[] = [
    { nama: "Emosi", warna: "#e05f6e", petunjuk: "yang dirasakan badan" },
    { nama: "Pikiran", warna: "#9069e0", petunjuk: "kalimat di kepala" },
    { nama: "Tindakan", warna: "#46a302", petunjuk: "yang kamu lakukan" },
  ];
  const sisa = kartu.filter((k) => !tempat[k.teks]);
  const benar = kartu.filter((k) => tempat[k.teks] === k.kategori).length;
  const taruh = (teks: string, k: PilahKategori) => { setTempat({ ...tempat, [teks]: k }); setPilih(null); pop(); };
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Pilah Tiga Hal" onBack={onBack} />
      <SakaBilang>Seret kartunya ke kotak yang tepat — atau ketuk kartu, lalu ketuk kotaknya. Contoh dulu: <b>"dadaku panas"</b> itu Emosi, <b>"dia pasti benci aku"</b> itu Pikiran, <b>"aku keluar ruangan"</b> itu Tindakan. Ingat: perasaan bukan perintah, pikiran bukan fakta.</SakaBilang>
      <div className="flex flex-wrap gap-2">
        {sisa.map((k) => (
          <button key={k.teks} draggable aria-pressed={pilih === k.teks}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", k.teks)}
            className="btn px-3.5 py-2.5 text-left text-[15px] font-bold"
            style={pilih === k.teks ? { background: "var(--info-bg)", border: `3px solid ${c.color}` } : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}
            onClick={() => setPilih(pilih === k.teks ? null : k.teks)}>{k.teks}</button>
        ))}
        {sisa.length === 0 && <Dim>Semua kartu sudah di kotaknya. Periksa sekarang.</Dim>}
      </div>
      {kategori.map((k) => (
        <section key={k.nama} aria-label={`Kotak ${k.nama}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); const t = e.dataTransfer.getData("text/plain"); if (t) taruh(t, k.nama); }}
          className="rounded-3xl border-[3px] px-4 py-3" style={{ borderColor: k.warna, background: "var(--surface)" }}>
          <div className="flex items-center gap-2">
            <p className="font-display text-lg font-extrabold" style={{ color: k.warna }}>{k.nama}</p>
            <p className="text-xs font-bold" style={{ color: "var(--dim)" }}>{k.petunjuk}</p>
            <span className="flex-1" />
            <button className="btn btn-soft px-3 py-1.5 text-sm disabled:opacity-40" disabled={!pilih || dicek}
              onClick={() => pilih && taruh(pilih, k.nama)}>Taruh di sini</button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {kartu.filter((x) => tempat[x.teks] === k.nama).map((x) => (
              <button key={x.teks} disabled={dicek} aria-label={`${x.teks}. Ketuk untuk mengambil kembali`}
                className="btn px-3 py-2 text-left text-sm font-bold"
                style={{ background: dicek ? (x.kategori === k.nama ? "var(--good-bg)" : "var(--bad-bg)") : "var(--surface2)", border: "2px solid var(--border)" }}
                onClick={() => { const t = { ...tempat }; delete t[x.teks]; setTempat(t); }}>
                {dicek ? (x.kategori === k.nama ? "✓ " : `✕ seharusnya ${x.kategori} · `) : ""}{x.teks}
              </button>
            ))}
          </div>
        </section>
      ))}
      {!dicek ? (
        <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={sisa.length > 0}
          onClick={() => { setDicek(true); pop(benar === kartu.length ? "win" : "good");
            simpan.mutate({ kind: "latihan", refId: `pilah-${c.id}`, title: `Pilah emosi-pikiran-tindakan: ${c.title}`, detail: `${benar} dari ${kartu.length} tepat.`, score: benar, total: kartu.length }); }}>
          PERIKSA PILAHANKU</button>
      ) : (
        <>
          <Hasil bagus={benar === kartu.length} teks={`${benar} dari ${kartu.length} tepat. Membedakan tiga hal ini di kepala adalah keterampilan, dan kamu baru saja melatihnya dengan tanganmu sendiri.`} />
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
        </>
      )}
    </div>
  );
}

/* ---------- Kasus terbuka, jurnal terpandu, roleplay, observasi ---------- */
function Kolom({ label, value, set, ph, rows = 3 }: { label: string; value: string; set: (v: string) => void; ph: string; rows?: number }) {
  return (
    <label className="flex flex-col gap-1 font-display text-sm font-extrabold">{label}
      <textarea aria-label={label} rows={rows} value={value} placeholder={ph} onChange={(e) => set(e.target.value)}
        className="card w-full px-3.5 py-2.5 font-body font-semibold outline-none" />
    </label>
  );
}
function PilihPelajaran({ c, li, setLi }: { c: Chapter; li: number; setLi: (n: number) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {c.lessons.map((l, n) => (
        <button key={l.t} aria-pressed={li === n} onClick={() => setLi(n)}
          className="btn px-3 py-2 text-sm font-bold"
          style={li === n ? { background: "var(--info-bg)", border: `3px solid ${c.color}` } : { background: "var(--surface)", border: "2px solid var(--border)" }}>
          {n + 1}. {l.t}
        </button>
      ))}
    </div>
  );
}

function KasusTerbuka({ c, onBack }: { c: Chapter; onBack: () => void }) {
  const simpan = useSimpan();
  const [li, setLi] = useState(0);
  const [f, setF] = useState({ terjadi: "", rasa: "", langkah: "" });
  const [dibuka, setDibuka] = useState(false);
  const l = c.lessons[li] as Chapter["lessons"][number];
  const cukup = f.terjadi.trim().length >= 10 && f.langkah.trim().length >= 10;
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Studi Kasus Terbuka" onBack={onBack} />
      <PilihPelajaran c={c} li={li} setLi={(n) => { setLi(n); setDibuka(false); setF({ terjadi: "", rasa: "", langkah: "" }); }} />
      <div className="flex items-start gap-2">
        <img src={nara} alt="Nara" className="h-[78px] w-[78px] shrink-0 object-contain" />
        <div className="bubble card mt-1 min-w-0 flex-1 px-4 py-3 text-[15px] font-semibold leading-snug">“{l.cerita}”</div>
      </div>
      <Dim>Tidak ada pilihan ganda di sini. Analisis seperti mahasiswa psikologi, dengan katamu sendiri.</Dim>
      <Kolom label="1. Apa yang sebenarnya terjadi? (fakta, bukan tafsir)" value={f.terjadi} set={(v) => setF({ ...f, terjadi: v })} ph="Faktanya…" />
      <Kolom label="2. Pikiran dan perasaan apa yang bermain?" value={f.rasa} set={(v) => setF({ ...f, rasa: v })} ph="Pikirannya… perasaannya…" />
      <Kolom label="3. Langkah sehat apa yang kamu sarankan? Kenapa?" value={f.langkah} set={(v) => setF({ ...f, langkah: v })} ph="Langkahnya… karena…" />
      {!dibuka ? (
        <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={!cukup || simpan.isPending}
          onClick={() => simpan.mutate({ kind: "kasus", refId: `kasus-${c.id}`, title: `Kasus terbuka: ${l.t}`,
            detail: `Kasus: ${l.cerita}\n\nFakta: ${f.terjadi.trim()}\nPikiran & perasaan: ${f.rasa.trim()}\nLangkah: ${f.langkah.trim()}` },
            { onSuccess: () => { setDibuka(true); pop("win"); } })}>
          KUMPULKAN ANALISISKU</button>
      ) : (
        <>
          <SakaBilang tenang>Analisismu tersimpan. Ini caraku melihat kasus yang sama — bandingkan, bukan untuk mengganti jawabanmu: <b>{l.jawab}</b></SakaBilang>
          <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
        </>
      )}
      {!cukup && <Dim>Isi minimal nomor 1 dan 3 dengan beberapa kalimat. Jujur lebih penting dari bagus.</Dim>}
    </div>
  );
}

function JurnalTerpandu({ c, onBack }: { c: Chapter; onBack: () => void }) {
  const qc = useQueryClient();
  const [li, setLi] = useState(0);
  const [emosi, setEmosi] = useState("Tenang");
  const [kuat, setKuat] = useState(5);
  const [f, setF] = useState({ kejadian: "", pikiran: "", pelajaran: "" });
  const [beres, setBeres] = useState(false);
  const l = c.lessons[li] as Chapter["lessons"][number];
  const simpan = useMutation({
    mutationFn: () => api.addJournal({ lessonId: null, emotion: emosi, intensity: kuat, localDate: today(),
      text: `Jurnal terpandu — ${l.t}\nPertanyaan: ${l.jurnal}\nKejadian: ${f.kejadian.trim()}\nPikiranku: ${f.pikiran.trim()}\nYang kupelajari / langkah kecil: ${f.pelajaran.trim()}`.slice(0, 1000) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["state"] }); setBeres(true); pop("win"); }, onError: () => {},
  });
  if (beres) return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Jurnal Terpandu" onBack={onBack} />
      <SakaBilang tenang>Tersimpan di Jurnalmu. Marcus Aurelius menulis seperti ini untuk dirinya sendiri — kamu baru saja melakukan hal yang sama.</SakaBilang>
      <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
    </div>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Jurnal Terpandu" onBack={onBack} />
      <PilihPelajaran c={c} li={li} setLi={setLi} />
      <SakaBilang tenang>{l.jurnal}</SakaBilang>
      <p className="font-display text-sm font-extrabold">Perasaanmu sekarang?</p>
      <div className="flex flex-wrap gap-2">
        {["Tenang", "Senang", "Cemas", "Marah", "Sedih", "Iri", "Malas", "Lelah", "Bangga"].map((e) => (
          <button key={e} aria-pressed={emosi === e} onClick={() => setEmosi(e)} className="btn px-3.5 py-1.5 text-sm"
            style={emosi === e ? { background: "var(--accent)", color: "#fff", boxShadow: "0 3px 0 var(--accent-dark)" } : { background: "var(--surface)", border: "2px solid var(--border)" }}>{e}</button>
        ))}
      </div>
      <label className="font-display text-sm font-extrabold" htmlFor="kuat-jurnal">Seberapa kuat? {kuat}/10</label>
      <input id="kuat-jurnal" type="range" min={1} max={10} value={kuat} onChange={(e) => setKuat(Number(e.target.value))} className="w-full accent-[#9069e0]" />
      <Kolom label="Langkah 1 · Kejadiannya apa?" value={f.kejadian} set={(v) => setF({ ...f, kejadian: v })} ph="Tadi…" />
      <Kolom label="Langkah 2 · Pikiran apa yang lewat di kepala?" value={f.pikiran} set={(v) => setF({ ...f, pikiran: v })} ph="Pikiranku bilang…" />
      <Kolom label="Langkah 3 · Pelajaran atau satu langkah kecil besok?" value={f.pelajaran} set={(v) => setF({ ...f, pelajaran: v })} ph="Besok aku akan…" />
      <button className="btn btn-green w-full py-3.5 text-lg disabled:opacity-40"
        disabled={f.kejadian.trim().length < 5 || simpan.isPending} onClick={() => simpan.mutate()}>SIMPAN JURNAL</button>
    </div>
  );
}

function Roleplay({ c, onBack }: { c: Chapter; onBack: () => void }) {
  const simpan = useSimpan();
  const [li, setLi] = useState(0);
  const [kalimat, setKalimat] = useState("");
  const [tanggapan, setTanggapan] = useState("");
  const l = c.lessons[li] as Chapter["lessons"][number];
  const minta = useMutation({
    mutationFn: () => api.askSaka({
      message: `Roleplay bab ${c.title}, pelajaran ${l.t}. Situasinya: ${l.cerita} Aku yang berada di posisi itu, dan kalimat yang akan kuucapkan persisnya: "${kalimat.trim()}" Tanggapi sebagai guru: apa yang sudah kuat dari kalimatku, satu perbaikan kecil, dan contoh versi yang lebih tenang/asertif bila perlu.`,
      context: "Roleplay latihan psikologi", history: [],
    }),
    onSuccess: (r) => {
      setTanggapan(r.reply);
      simpan.mutate({ kind: "latihan", refId: `roleplay-${c.id}`, title: `Roleplay: ${l.t}`,
        detail: `Situasi: ${l.cerita}\nKalimatku: "${kalimat.trim()}"\n\nTanggapan Saka:\n${r.reply}`.slice(0, 3900) });
    },
    onError: (e) => setTanggapan(e instanceof Error && e.message ? `Aku belum bisa menanggapi lewat AI-mu. ${e.message}` : "Aku sedang tidak bisa menanggapi. Kalimatmu tetap latihan yang nyata — coba lagi sebentar lagi."),
  });
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Roleplay dengan Saka" onBack={onBack} />
      <PilihPelajaran c={c} li={li} setLi={(n) => { setLi(n); setTanggapan(""); }} />
      <SakaBilang>Situasinya begini: <b>“{l.cerita}”</b> Sekarang kamu yang di posisi itu. Tulis <b>persis kalimat yang akan kamu ucapkan</b> — bukan teori, kalimat aslinya. Ucapkan keras-keras juga kalau bisa.</SakaBilang>
      <Kolom label="Kalimat yang akan kuucapkan" value={kalimat} set={setKalimat} ph="“Sebentar, aku butuh…”" rows={4} />
      <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40"
        disabled={kalimat.trim().length < 10 || minta.isPending} onClick={() => minta.mutate()}>
        {minta.isPending ? "SAKA SEDANG MENDENGARKAN…" : "UCAPKAN KE SAKA"}</button>
      {tanggapan && (
        <>
          <SakaBilang tenang>{tanggapan}</SakaBilang>
          <button className="btn btn-soft w-full py-3" onClick={onBack}>Selesai roleplay</button>
        </>
      )}
    </div>
  );
}

function ObservasiDiri({ c, onBack }: { c: Chapter; onBack: () => void }) {
  const simpan = useSimpan();
  const [f, setF] = useState({ kapan: "", pemicu: "", rasa: "", tindakan: "", hasil: "" });
  const [beres, setBeres] = useState(false);
  const kolom = (k: keyof typeof f, label: string, ph: string) => (
    <label className="flex flex-col gap-1 font-display text-sm font-extrabold">{label}
      <input aria-label={label} value={f[k]} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })}
        className="card w-full px-3.5 py-2.5 font-body font-semibold outline-none" />
    </label>
  );
  if (beres) return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Observasi Diri" onBack={onBack} />
      <SakaBilang tenang>Tercatat. Ilmuwan tidak menebak dirinya — ia mengumpulkan data. Kumpulkan beberapa hari, polanya akan bicara sendiri.</SakaBilang>
      <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
    </div>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Observasi Diri" onBack={onBack} />
      <Dim>Satu kejadian nyata hari ini yang berhubungan dengan {c.title}. Catat seperti peneliti, tanpa menghakimi.</Dim>
      {kolom("kapan", "Kapan dan di mana?", "Jam 23.10, di kasur")}
      {kolom("pemicu", "Pemicunya apa?", "Notifikasi, lelah, bertengkar…")}
      {kolom("rasa", "Perasaan dan pikirannya?", "Cemas; 'sebentar saja'")}
      {kolom("tindakan", "Yang benar-benar kulakukan?", "Scroll 40 menit")}
      {kolom("hasil", "Akibatnya / yang kupelajari?", "Tidur larut; pemicunya lelah")}
      <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40"
        disabled={!f.pemicu.trim() || !f.tindakan.trim() || simpan.isPending}
        onClick={() => simpan.mutate({ kind: "observasi", refId: `observasi-${c.id}`, title: `Observasi diri: ${c.title}`,
          detail: `Kapan: ${f.kapan}\nPemicu: ${f.pemicu}\nRasa & pikiran: ${f.rasa}\nTindakan: ${f.tindakan}\nAkibat/pelajaran: ${f.hasil}` },
          { onSuccess: () => { setBeres(true); pop("win"); } })}>SIMPAN OBSERVASI</button>
    </div>
  );
}

/* ---------- Ujian campuran ---------- */
function Campuran({ c, onBack }: { c: Chapter; onBack: () => void }) {
  const simpan = useSimpan();
  const [langkah, setLangkah] = useState(0);
  const [poin, setPoin] = useState(0);
  const [pilih, setPilih] = useState<number | null>(null);
  const [terbuka, setTerbuka] = useState("");
  const kuis = (c.lessons[0] as Chapter["lessons"][number]).kuis[0];
  const opsi = useMemo(() => acak(kuis.o.map((teks, n) => ({ teks, ok: n === kuis.a }))), [c.id]); // eslint-disable-line
  const total = 4;

  if (langkah === 1) return <Isian c={c} onBack={onBack} onSelesai={(b, t) => { setPoin(poin + (b === t ? 1 : b > 0 ? 0.5 : 0)); setLangkah(2); }} />;
  if (langkah === 2) return <Urutan c={c} onBack={onBack} onSelesai={(b) => { setPoin(poin + (b ? 1 : 0)); setLangkah(3); }} />;
  if (langkah === 4) return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Ujian Campuran" onBack={onBack} />
      <SakaBilang tenang>
        Nilai ujian campuran {c.title}: <b>{poin} dari {total}</b>. Kamu diuji dengan memilih, mengetik, menyusun, dan menjelaskan — seperti kuliah sungguhan.
        {poin >= 3 ? " Lulus dengan kuat." : " Belum kuat tidak apa-apa: tonton videonya lagi, lalu remedial."}
      </SakaBilang>
      <button className="btn btn-main w-full py-3.5 text-lg" onClick={onBack}>SELESAI</button>
    </div>
  );
  return (
    <div className="flex flex-col gap-3 py-2">
      <Kepala title="Ujian Campuran" onBack={onBack} />
      <Dim>Bagian {langkah + 1} dari {total}: {["pilihan ganda (secukupnya saja)", "isian singkat", "susun urutan", "terbuka"][langkah]} · {c.title}</Dim>
      {langkah === 0 && (
        <>
          <SakaBilang>{kuis.q}</SakaBilang>
          {opsi.map((o, n) => (
            <button key={o.teks} disabled={pilih !== null} className="btn px-4 py-3 text-left text-[15px] font-bold"
              style={pilih === null ? { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }
                : o.ok ? { background: "var(--good-bg)", color: "var(--good-text)", border: "2px solid var(--green)" }
                : n === pilih ? { background: "var(--bad-bg)", color: "var(--bad-text)", border: "2px solid var(--red)" }
                : { background: "var(--surface)", border: "2px solid var(--border)", opacity: 0.55 }}
              onClick={() => { setPilih(n); pop(o.ok ? "good" : "bad"); if (o.ok) setPoin(poin + 1); }}>{o.teks}</button>
          ))}
          {pilih !== null && (
            <>
              <Hasil bagus={opsi[pilih]?.ok ?? false} teks={kuis.why} />
              <button className="btn btn-main w-full py-3.5 text-lg" onClick={() => setLangkah(1)}>KE ISIAN SINGKAT</button>
            </>
          )}
        </>
      )}
      {langkah === 3 && (
        <>
          <SakaBilang>Terakhir, bagian terbuka: jelaskan dengan katamu sendiri apa inti <b>{c.title}</b>, dan satu contoh nyatanya di hidupmu.</SakaBilang>
          <Kolom label="Jawaban terbukaku" value={terbuka} set={setTerbuka} ph="Intinya… Di hidupku ini terlihat saat…" rows={6} />
          <button className="btn btn-main w-full py-3.5 text-lg disabled:opacity-40" disabled={terbuka.trim().length < 30 || simpan.isPending}
            onClick={() => {
              const akhir = poin + 1; setPoin(akhir);
              simpan.mutate({ kind: "ujian", refId: `campuran-${c.id}`, title: `Ujian campuran: ${c.title}`,
                detail: `Nilai ${akhir} dari ${total} (pilihan ganda, isian, urutan, terbuka).\n\nJawaban terbuka:\n${terbuka.trim()}`.slice(0, 3900),
                score: Math.round(akhir * 10), total: total * 10 },
                { onSuccess: () => { setLangkah(4); pop("win"); } });
            }}>KUMPULKAN UJIAN</button>
          {terbuka.trim().length > 0 && terbuka.trim().length < 30 && <Dim>Sedikit lagi — beberapa kalimat supaya benar-benar penjelasanmu.</Dim>}
        </>
      )}
    </div>
  );
}
