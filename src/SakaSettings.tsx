// Otak Saka (website): tempel API key saja, provider terdeteksi otomatis
// (Gemini AIza/AQ., OpenAI sk-, Claude sk-ant-, OpenRouter sk-or-, Groq
// gsk_), model diambil dari daftar nyata provider dan koneksinya diuji
// sungguhan. Tanpa nama key, tanpa pilihan provider manual, tanpa batas
// jumlah key. Key hanya di localStorage Chrome ini dan selalu didahulukan.
// Tanpa key, Saka memakai AI bawaan aplikasi (key pemilik di server
// Vercel, tidak pernah sampai browser); bila itu belum aktif, mode lokal
// yang dilabeli jujur: bukan AI.
import { useEffect, useState } from "react";
import { cekAiBawaan, daftarKey, hapusKey, jadikanAktif, modeSaka, tambahKey, ujiKey, type KeyInfo } from "./saka-ai";
import { pop } from "./music";

/** Status AI bawaan ditanya sekali ke server, lalu layarnya disegarkan. */
function useModeSaka() {
  const [, segarkan] = useState(0);
  useEffect(() => { let hidup = true; void cekAiBawaan().then(() => { if (hidup) segarkan((n) => n + 1); }); return () => { hidup = false; }; }, []);
  return modeSaka();
}

export function SakaModeBadge() {
  const m = useModeSaka();
  return (
    <p role="status" className="rounded-2xl px-4 py-2.5 text-sm font-bold leading-snug"
      style={{ background: m.ai ? "var(--good-bg)" : "var(--info-bg)", color: m.ai ? "var(--good-text)" : "var(--info-text)" }}>
      {m.sumber === "key"
        ? `Saka menjawab dengan ${m.label}. Key-mu hanya tersimpan di Chrome ini.`
        : m.sumber === "bawaan"
          ? "Saka menjawab dengan AI bawaan aplikasi — kamu tidak perlu API key. Pertanyaanmu dikirim ke server aplikasi lalu ke Google Gemini; progres, jurnal, dan catatanmu tetap hanya di Chrome ini."
          : "Mode lokal — bukan AI. AI bawaan belum aktif, jadi tanggapan Saka aturan dari kurikulum di perangkat ini. Tempel API key milikmu di Profil > Otak Saka bila ingin diskusi bebas dengan AI."}
    </p>
  );
}

export function SakaSettings() {
  const [keys, setKeys] = useState<KeyInfo[]>(() => daftarKey());
  const [input, setInput] = useState("");
  const [lihat, setLihat] = useState(false);
  const [sibuk, setSibuk] = useState<string>("");
  const [pesan, setPesan] = useState("");
  const [hapusId, setHapusId] = useState<number | null>(null);
  const m = useModeSaka();
  const segar = () => setKeys(daftarKey());

  const tambah = async () => {
    if (input.trim().length < 10) {
      setPesan("Key terlalu pendek. Salin key utuh dari providernya (Gemini/OpenAI/Claude/OpenRouter/Groq), lalu tempel di sini.");
      return;
    }
    setSibuk("tambah"); setPesan("");
    try {
      const k = await tambahKey(input);
      setInput(""); setLihat(false); segar(); pop(k.ok ? "win" : "bad");
      setPesan(k.ok
        ? `${k.providerLabel} terhubung, model otomatis ${k.model ?? "-"}. Saka sekarang memakai AI milikmu.`
        : `Key tersimpan, tapi belum terhubung. ${k.title}${k.fix ? ` ${k.fix}` : ""}`);
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal menambah key. Coba lagi.");
    } finally { setSibuk(""); }
  };

  return (
    <section className="card px-4 py-3.5" aria-label="Otak Saka, API key">
      <h3 className="font-display text-lg font-extrabold">Otak Saka — API Key</h3>
      <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: "var(--dim)" }}>
        {m.sumber === "key"
          ? `Saka menjawab diskusi dan roleplay dengan ${m.label}. Key-mu selalu didahulukan; AI bawaan aplikasi hanya cadangan bila key-mu sedang gagal.`
          : m.sumber === "bawaan"
            ? "Kamu tidak perlu API key: Saka sudah menjawab dengan AI bawaan aplikasi. Key sendiri hanya perlu bila kamu ingin kuota dan modelmu sendiri, dan untuk suara AI alami yang membacakan materi. Semua pelajaran, video, dan latihan tetap jalan tanpa key."
            : "AI bawaan aplikasi belum aktif, jadi Saka memakai mode lokal (bukan AI). Tempel API key milikmu bila ingin diskusi bebas — semua pelajaran, video, dan latihan tetap jalan tanpa key."}
      </p>
      <p className="mt-1 text-sm font-semibold leading-relaxed" style={{ color: "var(--dim)" }}>
        Cukup tempel key-nya. Gemini (AIza…/AQ.…), OpenAI (sk-…), Claude (sk-ant-…), OpenRouter (sk-or-…),
        dan Groq (gsk_…) terdeteksi sendiri, modelnya dipilih otomatis dan diuji nyata. Boleh banyak key, tidak ada batas.
        Key dari Google AI Studio (AIza… lama atau AQ.… baru) dua-duanya bisa. Kalau satu model kena kuota gratis atau
        sudah pensiun, Saka pindah model sendiri — key yang sudah terpasang tidak perlu dipasang ulang. Kalau tetap gagal,
        penyebab persisnya dari Google ditulis di sini beserta cara membetulkannya.
        Key-mu hanya tersimpan di Chrome perangkat ini dan dikirim langsung ke providernya, tidak pernah ke server aplikasi. Tanpa key, yang dikirim ke server aplikasi hanya pertanyaanmu ke Saka.
      </p>
      <div className="mt-2.5 flex gap-2">
        <input aria-label="Tempel API key di sini" type={lihat ? "text" : "password"} autoComplete="off" spellCheck={false}
          value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void tambah(); }}
          placeholder="Tempel API key di sini…" className="card min-w-0 flex-1 px-3.5 py-2.5 font-bold outline-none" />
        <button className="btn btn-soft px-3 text-sm" aria-pressed={lihat} onClick={() => setLihat(!lihat)}>{lihat ? "Sembunyi" : "Lihat"}</button>
      </div>
      <button className="btn btn-main mt-2 w-full py-3 disabled:opacity-40" disabled={!input.trim() || sibuk === "tambah"}
        onClick={() => void tambah()}>
        {sibuk === "tambah" ? "MENDETEKSI PROVIDER DAN MENGUJI…" : "HUBUNGKAN KEY INI"}
      </button>
      {pesan && <p role="status" className="mt-2 rounded-2xl px-4 py-3 text-sm font-bold leading-relaxed"
        style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>{pesan}</p>}

      <div className="mt-3 flex flex-col gap-2">
        {keys.map((k) => (
          <article key={k.id} className="rounded-2xl border-2 px-3.5 py-3" style={{ borderColor: k.aktif ? "var(--accent)" : "var(--border)" }}>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display font-extrabold leading-tight">{k.providerLabel}</p>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-black"
                style={{ background: k.ok ? "var(--good-bg)" : "var(--bad-bg)", color: k.ok ? "var(--good-text)" : "var(--bad-text)" }}>
                {k.ok ? "✓ Terhubung" : "Belum terhubung"}
              </span>
              {k.aktif && <span className="rounded-full px-2.5 py-0.5 text-xs font-black" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>Dipakai Saka</span>}
            </div>
            <p className="mt-0.5 text-sm font-bold" style={{ color: "var(--dim)" }}>
              {k.masked}{k.model ? ` · model ${k.model}` : ""}{k.models.length ? ` · ${k.models.length} model tersedia` : ""}
            </p>
            <p className="mt-0.5 text-sm font-semibold leading-snug">{k.title}{!k.ok && k.fix ? ` ${k.fix}` : ""}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn btn-soft px-3.5 py-2 text-sm disabled:opacity-40" disabled={sibuk === `uji-${k.id}`}
                onClick={async () => {
                  setSibuk(`uji-${k.id}`);
                  try { const r = await ujiKey(k.id); segar(); setPesan(r.ok ? `Tes berhasil: ${r.title}` : `${r.title}${r.fix ? ` ${r.fix}` : ""}`); }
                  catch (e) { setPesan(e instanceof Error ? e.message : "Tes gagal."); }
                  finally { setSibuk(""); }
                }}>{sibuk === `uji-${k.id}` ? "Menguji…" : "Tes lagi"}</button>
              {!k.aktif && (
                <button className="btn btn-soft px-3.5 py-2 text-sm" onClick={() => { jadikanAktif(k.id); segar(); setPesan(`Saka sekarang memakai ${k.providerLabel} ini.`); }}>
                  Pakai key ini
                </button>
              )}
              {hapusId === k.id ? (
                <>
                  <button className="btn px-3.5 py-2 text-sm text-white" style={{ background: "var(--red)" }}
                    onClick={() => { hapusKey(k.id); setHapusId(null); segar(); setPesan("Key dihapus dari Chrome ini."); }}>Ya, hapus</button>
                  <button className="btn btn-soft px-3.5 py-2 text-sm" onClick={() => setHapusId(null)}>Batal</button>
                </>
              ) : (
                <button className="btn btn-soft px-3.5 py-2 text-sm" style={{ color: "var(--red)" }} onClick={() => setHapusId(k.id)}>Hapus</button>
              )}
            </div>
          </article>
        ))}
        {keys.length === 0 && <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>Belum ada key tersimpan di Chrome ini.</p>}
      </div>
    </section>
  );
}
