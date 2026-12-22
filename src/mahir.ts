// Jalur 0 -> Mahir: peta tahap per semester, pengulangan terjadwal
// (spaced repetition), dan syarat kelulusan akhir jurusan.
// Metode kuliah yang benar bukan cuma "materi selesai": ilmu harus
// diulang berjeda supaya nempel bertahun-tahun, lalu dibuktikan di
// ujian komprehensif dan proyek akhir. Semua tetap tidak mengunci
// belajar — ini penanda penguasaan, bukan gerbang.

import { CHAPTERS, lessonId } from "./curriculum";

/** Nama tahap dan kemampuan nyata sesudah tiap semester. */
export const TAHAP: Record<string, { nama: string; bisa: string }> = {
  "Semester 1": { nama: "Fondasi", bisa: "membedakan pikiran, perasaan, dan tindakan, lalu melihatnya saat sedang terjadi" },
  "Semester 2": { nama: "Pikiran & Emosi", bisa: "memeriksa pikiran otomatis dan mengatur marah, cemas, sedih sebelum meledak" },
  "Semester 3": { nama: "Diri & Bukti", bisa: "mengenali kepribadian dan egomu, serta menguji klaim psikologi dengan bukti" },
  "Semester 4": { nama: "Orang Lain & Batas", bisa: "menjaga batasan, berkomunikasi menenangkan, dan tahu kapan perlu bantuan manusia" },
  "Semester 5": { nama: "Terapi & Tumbuh", bisa: "memakai alat terapi dasar untuk diri sendiri dan melatih yang baik, bukan cuma mengurangi yang buruk" },
  "Semester 6": { nama: "Nafsu & Kebiasaan", bisa: "mengalahkan impuls, adiksi HP, dan prokrastinasi dengan desain lingkungan, bukan tekad" },
  "Semester 7": { nama: "Stoik & Makna", bisa: "menjalankan latihan stoik lengkap dan menjawab untuk apa hidupmu" },
  "Semester 8": { nama: "Mahir: Sistem Hidup", bisa: "memegang satu hari penuh dengan sistemmu sendiri dan bangkit sesudah kambuh" },
};

/** Jeda pengulangan sesudah pertemuan selesai, dalam hari.
 *  Mengulang tepat sebelum lupa jauh lebih kuat daripada mengulang
 *  berkali-kali dalam satu hari. */
export const JEDA_ULANG = [1, 3, 7, 14, 30, 60];

interface StateRingkas {
  completions: { lessonId: string; localDate: string }[];
  exams: { chapterId: string; bestScore: number; total: number }[];
  records: { kind: string; refId: string; localDate: string; score: number; total: number }[];
}

const hariAntara = (dari: string, ke: string) =>
  Math.round((new Date(`${ke}T00:00:00`).getTime() - new Date(`${dari}T00:00:00`).getTime()) / 86400000);

export interface UlangItem {
  ci: number; li: number; id: string; tahap: number; jatuhTempo: string; terlambat: number;
}

/** Pertemuan yang pengulangannya jatuh tempo hari ini atau sudah lewat,
 *  paling terlambat duluan. Tahap naik tiap pengulangan tercatat;
 *  sesudah tahap terakhir, jedanya tetap 60 hari (pemeliharaan). */
export function ulangJatuhTempo(s: StateRingkas, hariIni: string): UlangItem[] {
  const selesai = new Map(s.completions.map((c) => [c.lessonId, c.localDate]));
  const riwayat = new Map<string, string[]>();
  for (const r of s.records) {
    if (r.kind !== "latihan" || !r.refId.startsWith("ulang-")) continue;
    const id = r.refId.slice("ulang-".length);
    riwayat.set(id, [...(riwayat.get(id) ?? []), r.localDate]);
  }
  const hasil: UlangItem[] = [];
  CHAPTERS.forEach((c, ci) => c.lessons.forEach((_, li) => {
    const id = lessonId(ci, li);
    const tglSelesai = selesai.get(id);
    if (!tglSelesai) return;
    const ulang = (riwayat.get(id) ?? []).sort();
    const tahap = ulang.length;
    const dasar = ulang[ulang.length - 1] ?? tglSelesai;
    const jeda = JEDA_ULANG[Math.min(tahap, JEDA_ULANG.length - 1)] ?? 60;
    const lewat = hariAntara(dasar, hariIni) - jeda;
    if (lewat < 0) return;
    const tempo = new Date(`${dasar}T00:00:00`);
    tempo.setDate(tempo.getDate() + jeda);
    hasil.push({
      ci, li, id, tahap, terlambat: lewat,
      jatuhTempo: `${tempo.getFullYear()}-${String(tempo.getMonth() + 1).padStart(2, "0")}-${String(tempo.getDate()).padStart(2, "0")}`,
    });
  }));
  return hasil.sort((a, b) => b.terlambat - a.terlambat);
}

/** Tanggal pengulangan berikutnya yang paling dekat (bila tidak ada yang jatuh tempo). */
export function ulangBerikutnya(s: StateRingkas, hariIni: string): string | null {
  const selesai = new Map(s.completions.map((c) => [c.lessonId, c.localDate]));
  if (!selesai.size) return null;
  let terdekat: string | null = null;
  CHAPTERS.forEach((c, ci) => c.lessons.forEach((_, li) => {
    const id = lessonId(ci, li);
    const tglSelesai = selesai.get(id);
    if (!tglSelesai) return;
    const ulang = s.records
      .filter((r) => r.kind === "latihan" && r.refId === `ulang-${id}`)
      .map((r) => r.localDate).sort();
    const dasar = ulang[ulang.length - 1] ?? tglSelesai;
    const jeda = JEDA_ULANG[Math.min(ulang.length, JEDA_ULANG.length - 1)] ?? 60;
    const tempo = new Date(`${dasar}T00:00:00`);
    tempo.setDate(tempo.getDate() + jeda);
    const kunci = `${tempo.getFullYear()}-${String(tempo.getMonth() + 1).padStart(2, "0")}-${String(tempo.getDate()).padStart(2, "0")}`;
    if (kunci > hariIni && (!terdekat || kunci < terdekat)) terdekat = kunci;
  }));
  return terdekat;
}

/** Syarat mahir yang jujur: semua mata kuliah lulus ujian (>=70%),
 *  ujian komprehensif akhir lulus, dan proyek akhir terkumpul.
 *  Bukan ijazah resmi — bukti penguasaan di aplikasi ini. */
export function statusMahir(s: StateRingkas) {
  const lulus = CHAPTERS.filter((c) => {
    const e = s.exams.find((x) => x.chapterId === c.id);
    return !!e && e.total > 0 && e.bestScore / e.total >= 0.7;
  }).length;
  const komp = s.records.filter((r) => r.kind === "ujian" && r.refId === "komprehensif-akhir" && r.total > 0);
  const kompTerbaik = komp.length ? Math.max(...komp.map((r) => r.score / r.total)) : null;
  const proyek = s.records.some((r) => r.kind === "tugas" && r.refId === "proyek-akhir");
  return {
    lulus, total: CHAPTERS.length,
    komprehensif: kompTerbaik, komprehensifLulus: kompTerbaik !== null && kompTerbaik >= 0.7,
    proyek,
    mahir: lulus === CHAPTERS.length && kompTerbaik !== null && kompTerbaik >= 0.7 && proyek,
  };
}
