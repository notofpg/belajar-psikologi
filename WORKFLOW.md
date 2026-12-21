# Aturan Kerja Tetap — Belajar Psikologi

Satu nama di semua tempat: **Belajar Psikologi** (Space Muse
`belajar-psikologi`, repo dan proyek Vercel dengan nama yang sama).
Maskotnya Saka si serigala; Qori (Belajar Bahasa Inggris) dan Bibo
(Belajar Public Speaking) adalah aplikasi terpisah dengan progres terpisah.

## Cara kerja

1. **Laporkan dulu, baru kerjakan.** Satu langkah hati-hati setelah user setuju.
2. **Push/deploy hanya setelah user setuju.** Tidak ada push diam-diam,
   hanya file yang berubah, repo private, tanpa force push.
3. **Satu sumber file.** File asli Muse Space `belajar-psikologi`
   (`client/src`) adalah sumbernya, termasuk Video Kuliah dan Latihan
   Variasi. Website tidak pernah digambar ulang versi sederhana dan tidak
   boleh ketinggalan versi Muse: bila Muse berubah, sinkronkan ulang
   sebelum melaporkan website lengkap. `node scripts/sync-from-muse.mjs`
   dry-run dulu, `--apply` setelah user setuju.
   Pengecualian yang tidak ditimpa sinkronisasi: `.env`/secret dan runtime
   adapter standalone (`api.ts`, `saka-ai.ts`, `SakaSettings.tsx`,
   `provider.ts`, `gemini.ts`, `music.ts`, `main.tsx`, `theme.css`,
   `characters-data.ts`, `vite-env.d.ts`) serta tambalan kecil di `App.tsx`
   (panel Otak Saka) dan `Kuliah.tsx` (label mode Saka) yang ditulis ulang
   oleh skrip sinkronisasi.
4. **Secret scan bersih** sebelum push. API key hanya ditempel user di
   aplikasinya sendiri, di localStorage Chrome-nya.
5. **Screenshot HP 390px** Muse vs website sebelum klaim sama.
6. **Cek HP asli adalah penentu.** Rasa ringan, musik, suara narasi video,
   key asli, dan install PWA hanya terbukti di HP user.

## Aturan produk

- Tanpa liga, rank, atau kompetisi antar pengguna. Gamifikasi tidak pernah
  menghalangi belajar; koin hanya untuk tema.
- Seperti kuliah sungguhan dan lengkap: video tutorial tiap bab, materi,
  latihan variasi non-pilihan-ganda, praktikum, kasus, praktek, tugas,
  diskusi, ujian, transkrip. Pilihan ganda secukupnya saja.
- Jujur soal bukti: Fakta ilmiah / Teori / Filsafat stoik / Keterampilan.
  Bukan diagnosis, bukan terapi; jalur SEJIWA 119 tekan 8 dan 112 selalu ada.
- Video adalah animasi di dalam aplikasi, jangan pernah diklaim rekaman
  manusia. Tanpa API key, Saka mode lokal dan dilabeli bukan AI.
- Avatar bernama (Saka, Nara, Kamu cowok/cewek), pas HP, ringan, tidak buram.
