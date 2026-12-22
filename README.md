# Belajar Psikologi

Kuliah psikologi dan stoik dari dasar bersama **Saka**, serigala guru
berkacamata dan sweater ungu. Satu keluarga dengan Belajar Bahasa Inggris
(Qori si rubah) dan Belajar Public Speaking (Bibo si burung).

Tujuannya jelas: paham dirimu, bisa jeda sebelum bereaksi, mengendalikan
emosi dan nafsu — termasuk doomscrolling — dan punya sistem harian.
Bahasa sederhana, ilmunya tidak dikurangi sampai salah. Tiap materi
dilabeli jujur: **Fakta ilmiah / Teori / Filsafat stoik / Keterampilan**.

> Aplikasi belajar, bukan pengganti psikolog atau terapi, dan tidak
> mendiagnosis siapa pun. Kalau sedih atau cemasmu berat, lama, mengganggu
> hidup — apalagi muncul pikiran menyakiti diri — telepon layanan
> **SEJIWA Kemenkes 119 lalu tekan 8**, darurat **112**, atau cerita ke satu
> orang yang kamu percaya, hari ini juga.

## Isinya

- **14 bab, 56 pelajaran, 8 semester** — pengantar, otak dan tubuh,
  pikiran dan tafsir, ilmu emosi, kepribadian, perkembangan hidup,
  psikologi sosial, kesehatan mental dasar, konseling dasar, psikologi
  positif, kebiasaan dan nafsu, stoik, riset dan anti-pseudosains, sampai
  sistem hidupmu. Peta bawah ke atas, satu tombol LANJUT, karakter Kamu
  cowok/cewek, koin hanya untuk tema, tanpa liga dan tanpa kompetisi.
- **Video Kuliah Saka** — tiap bab ada video tutorialnya: Saka menjelaskan
  langkah demi langkah di papan, diagram beranimasi, contoh hidup nyata
  bersama Nara, jeda latihan yang menghentikan video sendiri, subtitle
  besar, narasi suara perangkat (bisa dimatikan), play/pause/ulang,
  kecepatan 0,75–2×, penanda bab video, dan ringkasan. Jujur: ini video
  animasi di dalam aplikasi, bukan rekaman manusia dan bukan file video
  berat, jadi ringan di HP dan jalan offline.
- **Latihan Variasi** — bukan cuma quest pilihan ganda: isian singkat yang
  diketik sendiri, susun urutan diagram, cocokkan konsep, pilah
  emosi-pikiran-tindakan (seret atau ketuk), studi kasus terbuka, jurnal
  terpandu, roleplay ditanggapi Saka, observasi diri, dan ujian campuran
  (pilihan ganda + isian + urutan + terbuka).
- **Ruang Kuliah lengkap** — silabus dan tujuan, praktikum/lab sungguhan
  (waktu reaksi, memori angka, Stroop, eksperimen diri), 8 studi kasus,
  praktek emosi dan nafsu (timer tunda keinginan, checklist
  anti-doomscrolling, tangga paparan, komunikasi asertif, napas, jurnal),
  tugas mingguan, presentasi refleksi, diskusi dengan Saka, UTS/UAS/
  remedial, transkrip nilai dan sertifikat bab, perpustakaan (glosarium,
  Marcus Aurelius sampai Beck dan Frankl, etika, batasan).
- **Musik** — loop tenang ringan (satu file, dimuat saat pertama menyala)
  dan **Musik Sendiri**: lagumu hanya di IndexedDB perangkat ini.

## Progres dan API key

Website ini tidak punya database. Satu-satunya server adalah fungsi
Vercel `/api/saka` untuk AI bawaan (lihat di bawah).

- Progres, jurnal, laporan, dan transkrip hanya di **localStorage Chrome
  pengguna**, lagu sendiri di IndexedDB. Terpisah dari Muse dan dari
  pengguna lain; HP baru mulai dari awal.
- **Diskusi Saka**: tempel API key milikmu di Profil > Otak Saka. Gemini
  (AIza…/AQ.…), OpenAI (sk-…), Anthropic Claude (sk-ant-…), OpenRouter
  (sk-or-…), dan Groq (gsk_…) terdeteksi otomatis, modelnya diambil dari
  daftar nyata provider dan koneksinya diuji sungguhan. Tanpa batas jumlah
  key, error dijelaskan dalam bahasa Indonesia. Key hanya di localStorage
  Chrome ini dan dikirim lewat header ke endpoint resmi providernya.
- **Tanpa key, Saka memakai AI bawaan aplikasi** (2026-12-21): browser
  hanya mengirim pertanyaan ke `/api/saka`; tiga key Gemini gratis pemilik
  tinggal di environment Vercel (`GEMINI_API_KEY_1/2/3`, dipakai bergantian,
  kena kuota 429 pindah key) dan tidak pernah sampai ke browser. Prompt
  Saka dikunci di server, model ringan cepat di-cache, rem anti-abuse
  longgar saja (10 pertanyaan/menit, 300/hari per IP). Key pengguna sendiri
  selalu didahulukan. Bila key env belum dipasang, Saka memakai **mode
  lokal yang dilabeli jelas: bukan AI**. Suara AI alami membacakan materi
  tetap memakai key pengguna (kuota suara cepat habis); tanpa key, suara
  perangkat berlabel. Semua pelajaran, video, dan latihan tetap jalan.
  Cara pemilik memasang key: lihat `.env.example`.

## Menjalankan

```bash
npm install
npm run dev        # pengembangan
npm test           # tes inti
npm run typecheck  # TypeScript
npm run build      # produksi ke dist/ (ikon PWA dibuat otomatis)
npm run preview    # lihat hasil build
```

Node >= 20. Tidak butuh file `.env` (lihat `.env.example`).

## Satu sumber file

Sumbernya file asli Muse Space `belajar-psikologi` (`client/src`); Muse
adalah preview, file yang sama menjadi website ini. Yang berbeda hanya
adaptasi runtime: `src/api.ts` (localStorage, bukan database Muse),
`src/saka-ai.ts` + `src/SakaSettings.tsx` + `src/provider.ts` +
`src/gemini.ts` (API key pengguna / mode lokal), `src/music.ts` (lagu yang
sama sebagai teks base64), `src/characters-data.ts` (gambar WebP yang sama
sebagai data URI teks), `src/main.tsx`, dan utilitas safe-area di
`src/theme.css`. Sinkronisasi: `node scripts/sync-from-muse.mjs`
(dry-run dulu). Lihat `WORKFLOW.md`.

PWA: manifest, ikon Saka asli dibuat saat build dari
`scripts/saka-icon-data.mjs` (piksel saka.webp yang sama, dikemas teks),
status bar menyatu dengan latar aplikasi (`theme-color` = `--bg` terang
`#f3f0fc` / gelap `#191427`, bukan strip warna lain), service worker dengan versi cache
mengikuti isi build, offline setelah kunjungan pertama. `vercel.json`
siap pakai dengan CSP yang hanya mengizinkan font Google dan endpoint
resmi lima provider AI.
