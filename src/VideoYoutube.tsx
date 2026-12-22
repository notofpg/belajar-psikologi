// Perpustakaan Video YouTube pilihan: kurasi dari kanal tepercaya
// (Satu Persen, TED, CrashCourse, Einzelgänger). Ini video MILIK MEREKA —
// tidak diunduh, tidak di-reupload, tidak diklaim sendiri. Diputar lewat
// embed resmi YouTube LANGSUNG DI DALAM aplikasi (permintaan pengguna
// 2026-12-21: tidak usah pindah ke aplikasi YouTube). Ketuk poster ->
// pemutar dimuat di tempat yang sama dan langsung berputar
// (autoplay+playsinline), satu pemutar saja dalam satu waktu supaya HP
// ringan, musik latar dimatikan. Iframe baru dimuat saat diketuk.
// referrerPolicy strict-origin (bukan no-referrer): pemutar YouTube
// menolak jalan (error 153) bila asal halaman disembunyikan total.
// AUDIT ALUR 2026-12-21: ke-22 video dicek ulang ke sumbernya — 11 judul
// yang dulu dipotong/diubah disamakan persis judul aslinya, nama kanal
// Satu Persen dilengkapi persis di YouTube, durasi semua cocok, semua
// playableInEmbed. Tiga pasangan bab yang dipaksakan dibuang (CrashCourse
// #25 bukan bab pikiran otomatis; disiplin stoik bukan biografi tokoh;
// ekspektasi stoik bukan terapi ACT), dan tiap kartu kini bilang video
// ini ditonton sesudah bab apa.
// Semua link diverifikasi 2026-12-21 lewat oEmbed resmi YouTube (judul,
// kanal, bisa di-embed) dan durasi dari halaman videonya.
//
// PERBAIKAN 2026-12-21 (pengguna: "video-videonya enggak bisa dibuka
// semua"): penyebab aslinya bukan kreator — ke-22 video dicek ulang satu
// per satu, semuanya playableInEmbed=true. Di website, CSP vercel.json
// tidak punya frame-src, jadi default-src 'self' MEMBLOKIR iframe
// YouTube sebelum sempat dimuat (ditambah Referrer-Policy no-referrer).
// CSP website diperbaiki (frame-src YouTube + referrer strict-origin +
// izin autoplay/fullscreen/encrypted-media untuk pemutar). Di sini
// pemutar juga tidak lagi loading=lazy (baru dimuat saat diketuk, jadi
// harus langsung jalan) dan hidupnya dibuktikan lewat jabat tangan
// postMessage resmi pemutar (enablejsapi): bila dalam 12 detik tidak ada
// kabar dari youtube.com, atau pemutar mengirim error, muncul baris
// jujur + Coba lagi + cadangan sumbernya — bukan kotak kosong diam-diam.
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { CHAPTERS } from "./curriculum";
import { musicOn, pop, setMusic } from "./music";
import { sakaImg as saka, sakaTenangImg as sakaTenang } from "./characters-data";
import { RANGKUMAN_SAKA } from "./rangkuman-video";

export interface VideoYT {
  id: string; judul: string; kanal: string; detik: number; bahasa: "Indonesia" | "Inggris";
  topik: string; bab: string[]; kenapa: string; poin: [string, string, string]; refleksi: string;
}
const SP = "Satu Persen - Indonesian Life School"; // nama kanal persis di YouTube
export const VIDEO_YT: VideoYT[] = [
  { id: "oUDDOZZHen8", judul: "Tips Mengontrol Emosi dan Sifat Sensitif (Belajar Psikologi: Seri Emosi Manusia)", kanal: SP, detik: 928, bahasa: "Indonesia", topik: "Kontrol emosi", bab: ["regulasi", "emosi"],
    kenapa: "Regulasi emosi dijelaskan bahasa Indonesia santai, sejalan model Gross di bab kita.",
    poin: ["Regulasi emosi bukan menghilangkan marah atau sedih", "Mengontrol ekspektasi dan tafsir mengubah rasa", "Perilaku tetap pilihanmu saat emosi kuat"],
    refleksi: "Ekspektasi apa yang paling sering membuatmu meledak?" },
  { id: "vVyUCOVUIaQ", judul: "Tips Mengendalikan Emosi (Agar Tidak Mudah Marah)", kanal: SP, detik: 639, bahasa: "Indonesia", topik: "Kontrol emosi", bab: ["marah"],
    kenapa: "Praktis dan pendek soal marah, cocok sesudah bab Menguasai Marah.",
    poin: ["Marah yang tidak dikendalikan menyakiti orang dan diri", "Kenali pemicumu sebelum meledak", "Jeda dan napas sebelum membalas"],
    refleksi: "Pemicu marahmu yang paling sering apa, dan jedamu bagaimana?" },
  { id: "THo1mNcYj3c", judul: "Menghadapi Perasaan Negatif Dalam Diri (Belajar Psikologi: Seri Emosi)", kanal: SP, detik: 536, bahasa: "Indonesia", topik: "Kontrol emosi", bab: ["sedih", "act"],
    kenapa: "Berdamai dengan perasaan negatif, bukan memeranginya — jembatan ke bab ACT.",
    poin: ["Perasaan negatif itu manusiawi, bukan musuh", "Dikenali dan diterima dulu, baru diatur", "Melihat dampak emosi sebelum bertindak"],
    refleksi: "Perasaan apa yang selama ini kamu perangi?" },
  { id: "U8-NC39ruUM", judul: "Cara Menghilangkan Rasa Takut Dinilai Orang (Jangan Dengarkan Mereka)", kanal: SP, detik: 617, bahasa: "Indonesia", topik: "Ego dan cemas", bab: ["ego", "cemas"],
    kenapa: "Takut dihakimi adalah ego dan cemas bekerja sama. Video ini membongkarnya.",
    poin: ["Kita melebih-lebihkan seberapa orang memperhatikan kita", "Komentar orang bukan vonis hidupmu", "Berhenti hidup dari penilaian penonton"],
    refleksi: "Penilaian siapa yang paling kamu takuti? Kenapa dia?" },
  { id: "_nPNIIU2KZo", judul: "Cara Mengurangi Kecanduan Gadget (Metode Dopamine Detox)", kanal: SP, detik: 417, bahasa: "Indonesia", topik: "Nafsu, dopamin, HP", bab: ["dopamin", "nafsu"],
    kenapa: "Kecanduan gadget bahasa Indonesia. Ingat catatan Saka: detoksnya diwaraskan, bukan siksa total.",
    poin: ["Gadget menarik karena cara kerja otak, bukan karena kamu lemah", "Kurangi pemicu paling adiktif", "Isi kekosongannya dengan pengganti nyata"],
    refleksi: "Pemicu HP apa yang mau kamu turunkan bulan ini?" },
  { id: "ma5URNMPz0c", judul: "Sosial Media Berdampak Pada Kesehatan Mental? (Mengatasi Dampak Buruk Media Sosial)", kanal: SP, detik: 641, bahasa: "Indonesia", topik: "Nafsu, dopamin, HP", bab: ["dopamin", "sosial"],
    kenapa: "Dampak media sosial ke mental, nyambung bab dopamin dan membandingkan diri.",
    poin: ["Perbandingan pasif menggerus suasana hati", "Desain aplikasi memang memancing kembali", "Batasan layar itu perawatan mental"],
    refleksi: "Sesudah scroll panjang, perasaanmu biasanya bagaimana?" },
  { id: "O37070Ez53Y", judul: "Semua Hal yang Perlu Lo Tau Tentang Filosofi Stoikisme | Satu Insight Episode 37", kanal: SP, detik: 1271, bahasa: "Indonesia", topik: "Stoik", bab: ["stoik", "stoik2"],
    kenapa: "Jujur dua arah: sisi baik stoikisme dan kritiknya. Mahasiswa sungguhan dengar dua-duanya.",
    poin: ["Ajaran baik stoikisme untuk hidup tenang", "Kritik dan sisi gelap yang jarang dibahas", "Bedanya stoik sungguhan dan poser"],
    refleksi: "Bagian stoik mana yang menolongmu, mana yang perlu kamu waspadai?" },
  { id: "5HK3IGGZQuU", judul: "Cara Buat Hidup Tenang dan Bahagia di Ketidakpastian (3 Ajaran Hidup dari Filosofi Stoicism)", kanal: SP, detik: 527, bahasa: "Indonesia", topik: "Stoik", bab: ["stoik", "cemas"],
    kenapa: "Tiga ajaran stoik untuk panik dan overthinking, pendek dan langsung bisa dipakai.",
    poin: ["Pisahkan yang bisa dan tidak bisa dikontrol", "Tenang di tengah ketidakpastian itu dilatih", "Bahagia tidak menunggu keadaan sempurna"],
    refleksi: "Ketidakpastian apa yang sedang kamu lawan hari ini?" },
  { id: "ozaFsRbcC4o", judul: "Meditasi Sederhana untuk Pemula (Cara Mengatasi Cemas, Overthinking, dan Stress)", kanal: SP, detik: 384, bahasa: "Indonesia", topik: "Mindfulness", bab: ["mindfulness"],
    kenapa: "Pintu masuk meditasi yang tidak mistis, bahasa Indonesia.",
    poin: ["Apa itu meditasi sebenarnya", "Teknik konsentrasi dan kesadaran", "Pemula yang pikirannya melayang itu normal"],
    refleksi: "Dua menit napas hari ini: apa yang kamu sadari?" },
  { id: "7RUX0WgTpfI", judul: "3 Hal Untuk Meningkatkan Disiplin Diri", kanal: SP, detik: 694, bahasa: "Indonesia", topik: "Disiplin dan kebiasaan", bab: ["prokrastinasi", "kontrol"],
    kenapa: "Disiplin diri versi praktis Indonesia, teman bab sistem kontrol diri.",
    poin: ["Tidak disiplin menghabiskan waktu dan kepercayaan", "Tiga hal yang membangun disiplin", "Mulai dari yang kecil dan jelas"],
    refleksi: "Satu keputusan sekali-untuk-selamanya apa yang mau kamu buat?" },
  { id: "vVqRPy2jrmY", judul: "Lawan Rasa Malas dan Jadi Lebih Produktif dengan Prinsip Kaizen", kanal: SP, detik: 463, bahasa: "Indonesia", topik: "Disiplin dan kebiasaan", bab: ["identitas", "kebiasaan"],
    kenapa: "Kaizen: perbaikan sangat kecil terus-menerus. Persis filosofi aplikasi ini.",
    poin: ["Malas dilawan dengan langkah sekecil mungkin", "Perbaikan 1% yang menumpuk", "Konsisten mengalahkan semangat besar"],
    refleksi: "Perbaikan 1% apa yang bisa kamu lakukan hari ini?" },
  { id: "oj6qAJm5OmA", judul: "Pengantar Filsafat Timur: Belajar Apa Itu Makna Hidup", kanal: SP, detik: 658, bahasa: "Indonesia", topik: "Makna hidup", bab: ["makna"],
    kenapa: "Makna hidup dari Timur — Wu Wei dan nrimo ing pandum — teman bab Frankl.",
    poin: ["Dunia yang gila membuat orang bertanya soal makna", "Wu Wei: bertindak tanpa memaksa", "Nrimo ing pandum: menerima bagianmu dengan lapang"],
    refleksi: "Apa yang perlu kamu terima, dan apa yang tetap kamu perjuangkan?" },
  { id: "vo4pMVb0R6M", judul: "Intro to Psychology: Crash Course Psychology #1", kanal: "CrashCourse", detik: 654, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["pengantar"],
    kenapa: "Kuliah psikologi sungguhan yang ditonton mahasiswa sedunia. Nyalakan subtitle.",
    poin: ["Psikologi sebagai ilmu, bukan tebakan", "Tokoh dan aliran besarnya", "Kenapa pikiran manusia sulit diteliti"],
    refleksi: "Apa beda psikologi ilmiah dan kata motivasi?" },
  { id: "gAMbkJk6gnE", judul: "Feeling All the Feels: Crash Course Psychology #25", kanal: "CrashCourse", detik: 651, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["emosi"],
    kenapa: "Teori emosi dari kuliah aslinya: badan, pikiran, dan rasa saling mendahului.",
    poin: ["Teori-teori emosi dan urutannya", "Pikiran ikut menentukan emosi", "Sistem saraf di balik rasa"],
    refleksi: "Emosimu lebih sering mulai dari badan atau pikiran?" },
  { id: "4KbSRXP0wik", judul: "Emotion, Stress, and Health: Crash Course Psychology #26", kanal: "CrashCourse", detik: 619, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["regulasi", "abnormal"],
    kenapa: "Stres kronis dan badan, dijelaskan dosen YouTube terbaik di bidangnya.",
    poin: ["Emosi dasar dan ekspresi wajah", "Stres singkat berguna, kronis merusak", "Pesimisme, sedih, dan kesehatan"],
    refleksi: "Stresmu sekarang singkat atau sudah tidak pernah mati?" },
  { id: "arj7oStGLkU", judul: "Inside the Mind of a Master Procrastinator | Tim Urban | TED", kanal: "TED", detik: 844, bahasa: "Inggris", topik: "Disiplin dan kebiasaan", bab: ["prokrastinasi"],
    kenapa: "TED paling terkenal soal menunda: lucu, lalu menusuk di akhir. Ada subtitle Indonesia di TED.",
    poin: ["Monyet kesenangan seketika melawan pengambil keputusan rasional", "Monster panik hanya bangun saat ada tenggat", "Yang berbahaya: menunda hal tanpa tenggat, seperti hidupmu sendiri"],
    refleksi: "Hal tanpa tenggat apa yang sedang kamu tunda bertahun-tahun?" },
  { id: "qzR62JJCMBQ", judul: "All it takes is 10 mindful minutes | Andy Puddicombe | TED", kanal: "TED", detik: 564, bahasa: "Inggris", topik: "Mindfulness", bab: ["mindfulness"],
    kenapa: "Sepuluh menit mindfulness tanpa dupa dan tanpa posisi aneh.",
    poin: ["Kita hampir tidak pernah benar-benar diam 10 menit", "Hadir di saat ini menyegarkan pikiran", "Tidak perlu mistis untuk memulainya"],
    refleksi: "Kapan terakhir kamu diam 10 menit tanpa HP?" },
  { id: "wxX8RdpN5M8", judul: "How to Build Self-Control | Stoic Exercises", kanal: "Einzelgänger", detik: 350, bahasa: "Inggris", topik: "Stoik", bab: ["kontrol", "nafsu"],
    kenapa: "Latihan kontrol diri stoik yang tenang dan pendek, dari kanal stoik paling rapi.",
    poin: ["Epictetus dan Marcus soal batas kenyamanan", "Kontrol diri dilatih lewat latihan kecil", "Sederhana itu kekuatan"],
    refleksi: "Kenyamanan apa yang perlu kamu beri batas?" },
  { id: "02o-gxQy130", judul: "Why You Lack Discipline (And How to Fix It) | Stoicism", kanal: "Einzelgänger", detik: 839, bahasa: "Inggris", topik: "Stoik", bab: ["prokrastinasi", "stoik2"],
    kenapa: "Disiplin sebagai kebajikan stoik, bukan hukuman diri.",
    poin: ["Disiplin, ketekunan, dan kontrol diri satu keluarga", "Hari yang dipakai dengan bijak", "Bintang penunjuk: arah yang kamu pegang"],
    refleksi: "Bintang penunjuk hidupmu apa?" },
  { id: "bgL9z3Sexz8", judul: "Nothing Can Hurt You Without Your Permission | Stoic Philosophy", kanal: "Einzelgänger", detik: 921, bahasa: "Inggris", topik: "Stoik", bab: ["stoik2", "marah"],
    kenapa: "Marcus Aurelius soal penilaian: yang menyakiti sering tafsirnya, bukan kejadiannya.",
    poin: ["Selalu ada pilihan cara menilai keadaan", "Nyeri dari penilaian sendiri", "Melihat keindahan di tengah sulit"],
    refleksi: "Kejadian apa yang menyakitimu terutama lewat tafsirmu?" },
  { id: "KDsdLKDHIWI", judul: "The Problem Isn’t Life, It’s Your Expectations | Stoicism", kanal: "Einzelgänger", detik: 932, bahasa: "Inggris", topik: "Stoik", bab: ["stoik2"],
    kenapa: "Menerima orang, perubahan, dan kemalangan — amor fati yang membumi.",
    poin: ["Menerima orang lain apa adanya", "Menerima yang sementara dan yang berubah", "Ketat ke diri, lentur ke dunia"],
    refleksi: "Ekspektasi apa yang paling sering menyiksamu?" },
  // Ditambah 2026-12-21 supaya langkah video tidak Saka semua: kuliah
  // CrashCourse Psychology yang memang membahas mata kuliahnya, judul dan
  // kanal diverifikasi lewat oEmbed resmi YouTube hari itu. Durasi 0 =
  // halaman YouTube tidak memberikannya saat dicek, jadi tidak ditampilkan
  // daripada dikarang. Mata kuliah yang tidak ada video benarnya (CBT
  // praktis, komunikasi, psikologi positif, karakter, sistem hidup) tetap
  // memakai rangkuman Saka, tidak dipaksakan video yang meleset.
  { id: "vHrmiy4W9C0", judul: "Meet Your Master - Getting to Know Your Brain: Crash Course Psychology #4", kanal: "CrashCourse", detik: 754, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["otak"],
    kenapa: "Kuliah otak sungguhan: bagian-bagian otak dan tugasnya, persis mata kuliah Otak dan Tubuh.",
    poin: ["Otak bukan satu gumpalan, tiap bagian ada tugasnya", "Cedera otak mengajarkan fungsi tiap daerah", "Badan dan pikiran satu sistem"],
    refleksi: "Bagian otak mana yang paling sering mengambil alih harimu?" },
  { id: "jReX7qKU2yc", judul: "Consciousness: Crash Course Psychology #8", kanal: "CrashCourse", detik: 574, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kesadaran"],
    kenapa: "Apa itu kesadaran dan perhatian, dari kuliah psikologi aslinya.",
    poin: ["Kesadaran itu bertingkat, bukan saklar", "Perhatian memilih apa yang masuk", "Banyak yang berjalan otomatis tanpa sadar"],
    refleksi: "Kapan kamu paling sering berjalan otomatis?" },
  { id: "R-sVnmmw6WY", judul: "Cognition - How Your Mind Can Amaze and Betray You: Crash Course Psychology #15", kanal: "CrashCourse", detik: 642, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kognitif"],
    kenapa: "Pikiran yang menakjubkan sekaligus menipu: jalan pintas dan bias berpikir.",
    poin: ["Otak suka jalan pintas", "Jalan pintas itu kadang menyesatkan", "Berpikir pelan bisa dilatih"],
    refleksi: "Jalan pintas pikiran apa yang paling sering menipumu?" },
  { id: "75g4d5sF3xI", judul: "Brains vs. Bias: Crash Course Psychology #24", kanal: "CrashCourse", detik: 0, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kognitif", "sosial"],
    kenapa: "Bias dalam menilai diri dan orang lain, teman bab tafsir.",
    poin: ["Kita menilai diri dan orang dengan ukuran beda", "Bias bekerja tanpa terasa", "Menyadari bias adalah langkah pertama"],
    refleksi: "Penilaian apa yang perlu kamu periksa ulang?" },
  { id: "sUrV6oZ3zsk", judul: "Measuring Personality: Crash Course Psychology #22", kanal: "CrashCourse", detik: 667, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kepribadian"],
    kenapa: "Bagaimana kepribadian diukur secara ilmiah, bukan tes kepribadian medsos.",
    poin: ["Sifat kepribadian bisa diukur", "Tes yang baik harus teruji", "Kepribadian bukan vonis seumur hidup"],
    refleksi: "Sifatmu yang mana yang mau kamu latih, bukan jadikan alasan?" },
  { id: "mUELAiHbCxc", judul: "Rorschach and Freudians: Crash Course Psychology #21", kanal: "CrashCourse", detik: 744, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["freud"],
    kenapa: "Freud dan para pengikutnya dibahas kritis, persis sikap mata kuliah ini.",
    poin: ["Id, ego, superego adalah teori Freud", "Banyak bagiannya sulit diuji", "Pengaruhnya ke budaya tetap besar"],
    refleksi: "Mana dari Freud yang masih berguna buatmu, mana yang tidak?" },
  { id: "8nz2dtv--ok", judul: "The Growth of Knowledge: Crash Course Psychology #18", kanal: "CrashCourse", detik: 0, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["perkembangan"],
    kenapa: "Bagaimana anak membangun pengetahuan tahap demi tahap (Piaget dan kritiknya).",
    poin: ["Anak bukan orang dewasa kecil", "Tahap berpikir berubah dengan umur", "Teori tahap pun punya batas"],
    refleksi: "Tahap hidupmu sekarang sedang belajar apa?" },
  { id: "hFV71QPvX2I", judul: "Psychological Research: Crash Course Psychology #2", kanal: "CrashCourse", detik: 0, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["riset"],
    kenapa: "Cara psikolog meneliti dengan benar — bekal melawan pseudosains.",
    poin: ["Korelasi bukan sebab-akibat", "Eksperimen butuh pembanding", "Klaim besar butuh bukti besar"],
    refleksi: "Klaim psikologi apa yang terakhir kamu telan mentah-mentah?" },
  { id: "6nEL44QkL9w", judul: "Getting Help - Psychotherapy: Crash Course Psychology #35", kanal: "CrashCourse", detik: 0, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["konseling"],
    kenapa: "Terapi psikologi itu apa saja jenisnya, dijelaskan tanpa mistis.",
    poin: ["Terapi punya banyak aliran", "Hubungan dengan terapis itu penting", "Minta bantuan itu langkah kuat"],
    refleksi: "Apa yang selama ini kamu kira tentang terapi?" },
  { id: "343ORgL3kIc", judul: "Trauma and Addiction: Crash Course Psychology #31", kanal: "CrashCourse", detik: 0, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["trauma"],
    kenapa: "Kuliah trauma dan adiksi yang hati-hati. Boleh dilewati kalau berat — rangkuman Saka tetap ada.",
    poin: ["Trauma mengubah alarm tubuh", "Adiksi bukan sekadar kurang niat", "Pemulihan butuh bantuan dan waktu"],
    refleksi: "Apa yang membuatmu merasa aman lagi?" },
  { id: "UGxGDdQnC1Y", judul: "Social Influence: Crash Course Psychology #38", kanal: "CrashCourse", detik: 0, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["relasi", "sosial"],
    kenapa: "Bagaimana orang lain memengaruhi keputusan kita — bekal memasang batasan.",
    poin: ["Kita ikut kelompok lebih sering dari yang kita kira", "Tekanan sosial bekerja halus", "Batasan menjaga keputusanmu tetap milikmu"],
    refleksi: "Keputusan apa yang terakhir diambilkan orang lain untukmu?" },
  // Ditambah 2026-12-22 (pengguna: "video terlalu sedikit, banyak kurang
  // relevan. Cari lagi sesuai jurusan mata kuliah psikologi"): 24 video
  // baru, tiap mata kuliah sekarang punya video yang memang membahasnya —
  // termasuk yang dulu kosong (CBT, komunikasi, positif, karakter,
  // sistem). Kompilasi stoik 2 jam dibuang karena kurang relevan sebagai
  // kuliah satu mata kuliah, diganti video Marcus Aurelius dan latihan
  // stoik yang spesifik. Semua diverifikasi hari itu lewat oEmbed resmi
  // YouTube (judul persis, kanal persis, playableInEmbed=true) dan durasi
  // dari halaman videonya. Video Inggris semuanya punya Video Saka yang
  // diperdalam setara isi aslinya (rangkuman-video.ts).
  { id: "uzzj-LFNByk", judul: "Cara Menghilangkan Pikiran Negatif", kanal: SP, detik: 712, bahasa: "Indonesia", topik: "CBT dan pikiran", bab: ["cbt", "kognitif"],
    kenapa: "Pikiran negatif dan distorsi kognitif bahasa Indonesia — persis bahan mata kuliah CBT Praktis.",
    poin: ["Pikiran negatif itu pola, bukan fakta", "Distorsi kognitif membuat kita salah menilai", "Pikiran bisa diperiksa dan diluruskan"],
    refleksi: "Pikiran negatif apa yang paling sering berputar di kepalamu?" },
  { id: "M5vu9vs0olc", judul: "Ini Langkah Pertama Menjadi Sehat Mental (Cara Menjaga Mental)", kanal: SP, detik: 637, bahasa: "Indonesia", topik: "Kesehatan mental", bab: ["abnormal", "pengantar"],
    kenapa: "Sehat mental itu apa sebenarnya, bahasa Indonesia — pintu mata kuliah Kesehatan Mental Dasar.",
    poin: ["Sehat mental bukan berarti selalu senang", "Ada langkah pertama yang bisa dimulai", "Menjaga mental itu perawatan, bukan kemewahan"],
    refleksi: "Langkah menjaga mental apa yang paling mungkin kamu mulai?" },
  { id: "hnB8nwhdD1Q", judul: "Komunikasi Efektif Supaya Pendapat Lo Didengar (Komunikasi Asertif Kunci Menyatakan Perasaan)", kanal: SP, detik: 542, bahasa: "Indonesia", topik: "Komunikasi", bab: ["komunikasi", "relasi"],
    kenapa: "Komunikasi asertif bahasa Indonesia: tegas menyatakan perasaan tanpa menyerang.",
    poin: ["Asertif itu jelas dan tetap menghormati", "Menyatakan perasaan itu keterampilan, bukan bakat", "Didengar mulai dari cara menyampaikan"],
    refleksi: "Perasaan apa yang selama ini kamu pendam karena takut bicara?" },
  { id: "-Z2gIXkOd2s", judul: "Mengetahui Tujuan Hidup dan Merencanakan Masa Depan", kanal: SP, detik: 920, bahasa: "Indonesia", topik: "Makna dan sistem hidup", bab: ["makna", "sistem"],
    kenapa: "Tujuan hidup dan rencana masa depan — jembatan bab Makna ke Sistem Hidupmu.",
    poin: ["Tujuan hidup dicari lewat mencoba, bukan menunggu", "Rencana membuat arah jadi langkah", "Masa depan dibangun dari keputusan hari ini"],
    refleksi: "Arah hidup apa yang mau kamu rencanakan tahun ini?" },
  { id: "fBkLkMJhfps", judul: "Tips Mengatur Waktu Dalam 24 Jam agar Lebih Produktif (Mengatur dan Merencanakan Produktivitas)", kanal: SP, detik: 560, bahasa: "Indonesia", topik: "Sistem hidup", bab: ["sistem", "kontrol"],
    kenapa: "Mengatur 24 jam secara nyata, teman mata kuliah Sistem Hidupmu dan kontrol diri harian.",
    poin: ["Waktu semua orang sama, susunannya yang beda", "Checklist mengalahkan mengandalkan ingatan", "Istirahat dan hadiah bagian dari sistem"],
    refleksi: "Satu jam harimu yang paling bocor itu jam berapa?" },
  { id: "W4N-7AlzK7s", judul: "The Chemical Mind: Crash Course Psychology #3", kanal: "CrashCourse", detik: 614, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["otak"],
    kenapa: "Neuron dan neurotransmiter: kimia di balik pikiran dan perasaanmu.",
    poin: ["Neuron bicara lewat sinyal listrik dan kimia", "Neurotransmiter mengatur mood, tidur, dan fokus", "Hormon bekerja lebih lambat tapi lebih lama"],
    refleksi: "Kapan badanmu paling terasa mengendalikan pikiranmu?" },
  { id: "rMHus-0wFSo", judul: "To Sleep, Perchance to Dream: Crash Course Psychology #9", kanal: "CrashCourse", detik: 640, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kesadaran"],
    kenapa: "Kenapa kita tidur dan bermimpi — kesadaran tidak berhenti saat mata terpejam.",
    poin: ["Tidur punya tahap-tahap yang aktif", "Mimpi terjadi di tahap tertentu", "Kurang tidur merusak ingatan dan kontrol diri"],
    refleksi: "Tidurmu semalam cukup untuk rem otakmu hari ini?" },
  { id: "qG2SwE_6uVM", judul: "How to Train a Brain: Crash Course Psychology #11", kanal: "CrashCourse", detik: 709, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kebiasaan", "dopamin"],
    kenapa: "Pavlov dan Skinner: cara otak belajar dari kaitan dan hadiah — mesin kebiasaan dan HP-mu.",
    poin: ["Pengkondisian klasik: isyarat jadi pemicu", "Pengkondisian operan: hadiah menguatkan perilaku", "Hadiah acak paling sulit dilepas"],
    refleksi: "Isyarat apa yang paling otomatis membuatmu membuka HP?" },
  { id: "HVWbrNls-Kw", judul: "Remembering and Forgetting: Crash Course Psychology #14", kanal: "CrashCourse", detik: 617, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["kognitif", "riset"],
    kenapa: "Ingatan itu rekonstruksi, bukan rekaman — dan itu mengubah cara kita percaya ingatan sendiri.",
    poin: ["Mengingat itu menyusun ulang, bisa berubah", "Lupa punya sebab yang masuk akal", "Saksi mata pun bisa sangat yakin dan sangat salah"],
    refleksi: "Ingatan apa yang kamu pegang padahal mungkin sudah berubah?" },
  { id: "YcQg1EshfIE", judul: "Monkeys and Morality: Crash Course Psychology #19", kanal: "CrashCourse", detik: 697, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["perkembangan"],
    kenapa: "Kelekatan, gaya pengasuhan, dan perkembangan moral — kuliah perkembangan yang sesungguhnya.",
    poin: ["Bayi butuh kenyamanan sentuhan, bukan cuma makanan", "Gaya kelekatan terbentuk dari pola pengasuhan", "Moral berkembang bertahap seiring umur"],
    refleksi: "Pola dari masa kecil apa yang masih kamu bawa sampai sekarang?" },
  { id: "wuhJ-GkRRQc", judul: "Psychological Disorders: Crash Course Psychology #28", kanal: "CrashCourse", detik: 609, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["abnormal"],
    kenapa: "Apa yang membuat sesuatu disebut gangguan psikologis, dan bagaimana DSM bekerja.",
    poin: ["Gangguan dinilai dari menyimpang, menyiksa, dan mengganggu fungsi", "Model medis dan biopsikososial", "Diagnosis itu alat bantu, bukan label orang"],
    refleksi: "Apa beda sedih biasa dan yang perlu bantuan profesional?" },
  { id: "aX7jnVXXG5o", judul: "OCD and Anxiety Disorders: Crash Course Psychology #29", kanal: "CrashCourse", detik: 691, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["cemas", "abnormal"],
    kenapa: "Gangguan cemas dan OCD yang sebenarnya, supaya kita berhenti memakai istilahnya asal-asalan.",
    poin: ["Cemas biasa beda dengan gangguan cemas", "OCD itu siksaan, bukan sekadar rapi", "Menghindar membuat takut makin kuat"],
    refleksi: "Ketakutan apa yang makin kuat karena selalu kamu hindari?" },
  { id: "ZwMlHkWKDwM", judul: "Depressive and Bipolar Disorders: Crash Course Psychology #30", kanal: "CrashCourse", detik: 600, bahasa: "Inggris", topik: "Kuliah psikologi", bab: ["sedih", "abnormal"],
    kenapa: "Depresi dan bipolar dijelaskan hati-hati dari kuliah aslinya.",
    poin: ["Depresi lebih dari sekadar sedih", "Bipolar berganti antara naik dan turun ekstrem", "Sebabnya campuran gen, otak, dan hidup"],
    refleksi: "Kalau sedihmu berhari-hari mengganggu hidup, siapa yang akan kamu hubungi?" },
  { id: "kv6HkipQcfA", judul: "The Happiness Trap: Evolution of the Human Mind", kanal: "Dr. Russ Harris - Acceptance Commitment Therapy", detik: 217, bahasa: "Inggris", topik: "ACT", bab: ["act", "mindfulness"],
    kenapa: "Russ Harris sendiri, pendiri ACT populer: kenapa pikiran yang berevolusi untuk bertahan membuat kita menderita.",
    poin: ["Pikiran berevolusi untuk keselamatan, bukan kebahagiaan", "Melawan pikiran sering memperbesarnya", "ACT: terima, pilih nilai, bertindak"],
    refleksi: "Pikiran apa yang makin besar karena terus kamu lawan?" },
  { id: "8KkKuTCFvzI", judul: "What Makes a Good Life? Lessons from the Longest Study on Happiness | Robert Waldinger | TED", kanal: "TED", detik: 767, bahasa: "Inggris", topik: "Psikologi positif", bab: ["positif", "relasi"],
    kenapa: "Studi Harvard 75 tahun: jawaban paling kuat soal hidup baik ternyata hubungan yang baik.",
    poin: ["Hubungan baik membuat lebih bahagia dan sehat", "Kesepian itu beracun bagi badan", "Kualitas hubungan mengalahkan jumlah teman"],
    refleksi: "Hubungan mana yang mau kamu rawat minggu ini?" },
  { id: "fLJsdqxnZb0", judul: "The happy secret to better work | Shawn Achor | TED", kanal: "TED", detik: 741, bahasa: "Inggris", topik: "Psikologi positif", bab: ["positif"],
    kenapa: "Psikologi positif yang lucu dan cepat: bahagia dulu, baru kerja membaik — bukan sebaliknya.",
    poin: ["Rumus sukses lalu bahagia itu terbalik", "Otak positif bekerja lebih baik", "Syukur kecil harian melatih lensa pikiran"],
    refleksi: "Tiga hal baik apa yang terjadi hari ini?" },
  { id: "H14bBuluwB8", judul: "Grit: The Power of Passion and Perseverance | Angela Lee Duckworth | TED", kanal: "TED", detik: 373, bahasa: "Inggris", topik: "Karakter", bab: ["karakter", "prokrastinasi"],
    kenapa: "Grit: ketekunan bertahun-tahun mengalahkan bakat — bahan mata kuliah karakter.",
    poin: ["Grit itu semangat plus ketekunan jangka panjang", "IQ bukan penentu utama keberhasilan", "Pola pikir bertumbuh menumbuhkan grit"],
    refleksi: "Tujuan jangka panjang apa yang mau kamu tekuni bertahun-tahun?" },
  { id: "_X0mgOOSpLU", judul: "The power of believing that you can improve | Carol Dweck | TED", kanal: "TED", detik: 625, bahasa: "Inggris", topik: "Karakter dan identitas", bab: ["identitas", "karakter"],
    kenapa: "Carol Dweck sendiri: kekuatan kata 'belum' dan pola pikir bertumbuh.",
    poin: ["'Belum bisa' beda total dengan 'tidak bisa'", "Memuji usaha mengalahkan memuji bakat", "Otak bertumbuh saat menghadapi tantangan"],
    refleksi: "Di hal apa kamu mau menambahkan kata 'belum'?" },
  { id: "iCvmsMzlF7o", judul: "The Power of Vulnerability | Brené Brown | TED", kanal: "TED", detik: 1250, bahasa: "Inggris", topik: "Malu dan ego", bab: ["sedih", "ego"],
    kenapa: "Malu dan kerentanan dibedah peneliti aslinya — salah satu TED paling ditonton di dunia.",
    poin: ["Malu adalah takut terputus dari orang lain", "Yang merasa layak dicintai berani terlihat apa adanya", "Mematikan rasa juga mematikan bahagia"],
    refleksi: "Bagian dirimu apa yang paling kamu sembunyikan?" },
  { id: "RcGyVTAoXEU", judul: "How to Make Stress Your Friend | Kelly McGonigal | TED", kanal: "TED", detik: 869, bahasa: "Inggris", topik: "Stres dan regulasi", bab: ["regulasi", "cemas"],
    kenapa: "Cara memandang stres mengubah respons badanmu — regulasi emosi dari sisi tafsir.",
    poin: ["Stres paling berbahaya bagi yang percaya ia berbahaya", "Jantung berdebar bisa dibaca sebagai kesiapan", "Stres juga mendorong kita mencari orang lain"],
    refleksi: "Tanda stres apa yang bisa kamu baca ulang sebagai kesiapan?" },
  { id: "saXfavo1OQo", judul: "The power of listening | William Ury | TEDxSanDiego", kanal: "TEDx Talks", detik: 941, bahasa: "Inggris", topik: "Komunikasi", bab: ["komunikasi", "relasi"],
    kenapa: "Mendengarkan adalah keterampilan komunikasi yang paling jarang dilatih.",
    poin: ["Mendengarkan membuat orang merasa dipahami", "Kita lebih sering menyiapkan balasan daripada mendengar", "Dengar dulu mengubah konflik jadi percakapan"],
    refleksi: "Siapa yang perlu kamu dengarkan tanpa menyela minggu ini?" },
  { id: "LGXRpbDuDGE", judul: "When Life Hurts, Care Less About It | The Philosophy of Marcus Aurelius", kanal: "Einzelgänger", detik: 847, bahasa: "Inggris", topik: "Stoik", bab: ["tokohstoik", "stoik"],
    kenapa: "Marcus Aurelius si kaisar: peduli sungguh pada tugasmu, lepas yang bukan urusanmu.",
    poin: ["Dikotomi kendali dari hidup seorang kaisar", "Masa lalu dan masa depan bukan tempat tinggal", "Kesulitan adalah bahan latihan kebajikan"],
    refleksi: "Hal di luar kendalimu apa yang masih kamu pedulikan berlebihan?" },
  { id: "OOBTNw2nsa8", judul: "7 Stoic Exercises to Calm Your Mind", kanal: "Einzelgänger", detik: 477, bahasa: "Inggris", topik: "Stoik", bab: ["stoik2", "kontrol"],
    kenapa: "Tujuh latihan stoik lengkap dalam satu video pendek: visualisasi negatif sampai amor fati.",
    poin: ["Visualisasi negatif melatih syukur", "Jurnal malam ala Seneca", "Memento mori dan pandangan dari atas"],
    refleksi: "Latihan mana yang mau kamu coba malam ini?" },
  { id: "HU_6rEydvWs", judul: "Memento Mori: The Stoic Practice That Changes Everything", kanal: "Einzelgänger", detik: 325, bahasa: "Inggris", topik: "Stoik", bab: ["stoik2", "makna"],
    kenapa: "Mengingat kematian supaya hari ini tidak dibuang — pendek dan menusuk.",
    poin: ["Memento mori: ingat kamu akan mati", "Waktu terbatas membunuh penundaan", "Bukan untuk takut, untuk menghargai"],
    refleksi: "Kalau hari ini hari terakhirmu, apa yang berubah?" },
];

const durasi = (d: number) => d >= 3600 ? `${Math.floor(d / 3600)} jam ${Math.round((d % 3600) / 60)} menit` : `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")} menit`;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function KartuVideo({ v, aktif, onPutar, onTutup, ringkas }: { v: VideoYT; aktif: boolean; onPutar: () => void; onTutup: () => void; ringkas?: boolean }) {
  const qc = useQueryClient();
  const catat = useMutation({
    mutationFn: () => api.addRecord({ kind: "video", refId: `yt-${v.id}`, title: `YouTube: ${v.judul}`.slice(0, 160), detail: v.kanal, score: 0, total: 0, localDate: today() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {},
  });
  const babJudul = v.bab.map((id) => CHAPTERS.find((c) => c.id === id)?.title).filter(Boolean).join(" · ");
  // Diputar di tempat: autoplay supaya satu ketukan langsung jalan,
  // playsinline supaya tidak dilempar ke aplikasi/layar lain di HP,
  // subtitle dinyalakan untuk video Inggris, enablejsapi supaya pemutar
  // bisa mengabari kita bahwa ia benar-benar hidup (atau error).
  const sumber = `https://www.youtube.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&hl=id&enablejsapi=1${v.bahasa === "Inggris" ? "&cc_load_policy=1&cc_lang_pref=id" : ""}`;
  const bingkai = useRef<HTMLIFrameElement>(null);
  const [jalan, setJalan] = useState(false);
  const [macet, setMacet] = useState(false);
  const [coba, setCoba] = useState(0); // naik = pemutar dimuat ulang dari nol
  const [rangkuman, setRangkuman] = useState(false); // video Saka Bahasa Indonesia
  const isiSaka = v.bahasa === "Inggris" ? RANGKUMAN_SAKA[v.id] : undefined;
  useEffect(() => {
    if (!aktif) { setJalan(false); setMacet(false); return; }
    setJalan(false); setMacet(false);
    let hidup = false;
    const dengar = (e: MessageEvent) => {
      if (e.origin !== "https://www.youtube.com") return;
      let pesan: { event?: string } = {};
      try { pesan = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (pesan.event === "onError") { setMacet(true); return; }
      hidup = true; setJalan(true); setMacet(false); // kabar apa pun = pemutar sungguhan jalan
    };
    window.addEventListener("message", dengar);
    // Jabat tangan resmi pemutar YouTube, diulang sampai ia menjawab.
    const sapa = window.setInterval(() => {
      if (hidup) return;
      bingkai.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: v.id, channel: "widget" }), "https://www.youtube.com");
    }, 500);
    const batas = window.setTimeout(() => { if (!hidup) setMacet(true); }, 12000);
    return () => { window.removeEventListener("message", dengar); window.clearInterval(sapa); window.clearTimeout(batas); };
  }, [aktif, coba, v.id]);
  return (
    <article className="card overflow-hidden">
      <div className="relative w-full" style={{ aspectRatio: "16/9", background: "#191427" }}>
        {aktif ? (
          <>
            <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-extrabold text-white/80">Memuat pemutar YouTube… butuh internet ya.</p>
            <iframe key={coba} ref={bingkai} className="absolute inset-0 h-full w-full" title={v.judul}
              src={sumber}
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
          </>
        ) : (
          <button className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-2.5 px-5 text-center"
            aria-label={`Tonton di sini: ${v.judul} dari ${v.kanal}`}
            onClick={() => { pop(); if (musicOn) void setMusic(false); onPutar(); catat.mutate(); }}
            style={{ background: "linear-gradient(135deg,#2b2148 0%,#6d4bc4 68%,#9069e0 100%)" }}>
            <span className="text-[11px] font-black uppercase tracking-widest text-white/85">{v.kanal} · {v.topik}</span>
            <span aria-hidden className="flex h-16 w-16 items-center justify-center rounded-full bg-white pl-1 font-display text-2xl shadow-lg" style={{ color: "#c24454" }}>▶</span>
            <span className="btn btn-green px-4 py-1.5 text-sm">Tonton di sini</span>
            {v.detik > 0 && <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/70 px-2 py-0.5 text-xs font-black text-white">{durasi(v.detik)}</span>}
            <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/70 px-2 py-0.5 text-xs font-black text-white">{v.bahasa}</span>
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1.5 px-4 py-3">
        <h3 className={`font-display text-[17px] font-extrabold leading-tight ${ringkas ? "line-clamp-2 text-[15.5px]" : ""}`}>{v.judul}</h3>
        {isiSaka && (
          <button className="btn flex items-center gap-2.5 px-3 py-1.5 text-left text-white"
            style={{ background: "var(--accent)", boxShadow: "0 3px 0 var(--accent-dark)" }}
            aria-label={`Video Saka, rangkuman Bahasa Indonesia: ${isiSaka.judul}`}
            onClick={() => { pop(); if (musicOn) void setMusic(false); onTutup(); setRangkuman(true); }}>
            <img src={saka} alt="" className="h-8 w-8 shrink-0 object-contain" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-display text-[13.5px] font-extrabold">▶ Video Saka · Bahasa Indonesia</span>
              <span className="block text-[11.5px] font-bold text-white/85">Aslinya Inggris, kujelaskan ±2 menit</span>
            </span>
          </button>
        )}
        {!ringkas && <p className="text-xs font-black uppercase tracking-wide" style={{ color: "var(--accent-dark)" }}>{v.topik}{babJudul ? ` · Tonton sesudah bab: ${babJudul}` : ""}</p>}
        {aktif && (
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn btn-soft px-3.5 py-1.5 text-sm" onClick={() => { pop(); onTutup(); }}>
              ✕ Tutup pemutar
            </button>
            {jalan && !macet && <span className="text-xs font-black" style={{ color: "var(--green-dark)" }}>▶ Pemutar jalan di sini</span>}
          </div>
        )}
        {aktif && macet && (
          <div className="flex flex-col gap-2 rounded-2xl px-3.5 py-3" style={{ background: "var(--info-bg)", color: "var(--info-text)" }}>
            <p className="text-sm font-bold leading-snug">
              Pemutarnya belum mengabari apa-apa. Biasanya sambungan internetnya lagi lambat, atau tempat kamu membuka aplikasi ini memblokir pemutar dari luar. Videonya sendiri boleh diputar di luar YouTube — sudah kucek. Tunggu sebentar, atau:
            </p>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-main px-3.5 py-1.5 text-sm" onClick={() => { pop(); setCoba((c) => c + 1); }}>Coba putar lagi</button>
              <a className="btn btn-soft px-3.5 py-1.5 text-sm" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">Buka videonya (cadangan)</a>
            </div>
          </div>
        )}
        <p className={`text-sm font-semibold leading-snug ${ringkas ? "line-clamp-2 [@media(max-height:600px)]:hidden" : ""}`}><b>Kenapa ini:</b> {v.kenapa}</p>
        {!ringkas && <ul className="flex flex-col gap-0.5">
          {v.poin.map((p) => <li key={p} className="flex gap-2 text-sm font-semibold"><span aria-hidden style={{ color: "var(--green-dark)" }}>●</span>{p}</li>)}
        </ul>}
        {!ringkas && <p className="text-sm font-semibold" style={{ color: "var(--dim)" }}><b>Refleksi:</b> {v.refleksi}</p>}
        <p className={`text-xs font-bold ${ringkas ? "hidden" : ""}`} style={{ color: "var(--dim)" }}>
          Video milik {v.kanal}, diputar di sini lewat pemutar resmi YouTube — kamu tidak perlu pindah aplikasi.{" "}
          <a className="underline" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
            Sumbernya
          </a>{" "}hanya cadangan bila pemutar tidak jalan.
        </p>
      </div>
      {rangkuman && isiSaka && <VideoSaka v={v} isi={isiSaka} onTutup={() => setRangkuman(false)} />}
    </article>
  );
}

/** Video buatan Saka sendiri untuk satu video Inggris: papan bertahap,
 *  narasi suara perangkat Bahasa Indonesia, subtitle besar. Satu layar HP.
 *  Video aslinya tetap ada di belakangnya, tidak diganti. */
function VideoSaka({ v, isi, onTutup }: { v: VideoYT; isi: NonNullable<(typeof RANGKUMAN_SAKA)[string]>; onTutup: () => void }) {
  const qc = useQueryClient();
  const [i, setI] = useState(0);
  const [main, setMain] = useState(true); // dibuka dengan ketukan, langsung jalan
  const [suara, setSuara] = useState(true);
  const adegan = isi.adegan;
  const a = adegan[Math.min(i, adegan.length - 1)] ?? adegan[0];
  const adaSuara = typeof window !== "undefined" && "speechSynthesis" in window;
  const berhenti = () => { try { window.speechSynthesis?.cancel(); } catch { /* tidak ada suara */ } };
  const catat = useMutation({
    mutationFn: () => api.addRecord({ kind: "video", refId: `saka-yt-${v.id}`, title: `Video Saka: ${isi.judul}`.slice(0, 160), detail: `Rangkuman Bahasa Indonesia dari ${v.judul} (${v.kanal})`.slice(0, 400), score: 1, total: 1, localDate: today() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["state"] }), onError: () => {},
  });
  const tercatat = useRef(false);
  const iRef = useRef(i); iRef.current = i;
  useEffect(() => () => berhenti(), []);
  useEffect(() => {
    if (i === adegan.length - 1 && !tercatat.current) { tercatat.current = true; catat.mutate(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, adegan.length]);
  useEffect(() => {
    if (!main) return;
    const ini = adegan[i]; if (!ini) return;
    let hidup = true;
    const next = () => {
      if (!hidup) return; hidup = false;
      if (iRef.current + 1 < adegan.length) setI(iRef.current + 1); else setMain(false);
    };
    const detik = Math.max(4, ini.t.split(/\s+/).filter(Boolean).length / 2.5 + 1);
    const timer = window.setTimeout(next, (suara && adaSuara ? detik * 1.5 + 4 : detik) * 1000);
    if (suara && adaSuara) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(ini.t);
        u.lang = "id-ID";
        const s = window.speechSynthesis.getVoices().find((x) => /^id/i.test(x.lang));
        if (s) u.voice = s;
        u.onend = next;
        window.speechSynthesis.speak(u);
      } catch { /* subtitle tetap jalan */ }
    }
    return () => { hidup = false; window.clearTimeout(timer); };
  }, [main, i, suara, adegan, adaSuara]);
  const ke = (n: number) => { berhenti(); setMain(false); setI(Math.max(0, Math.min(adegan.length - 1, n))); };
  const tutup = () => { berhenti(); onTutup(); };
  if (!a) return null;
  return (
    <div className="fixed inset-0 z-50" style={{ background: "var(--bg)" }} role="dialog" aria-label={`Video Saka: ${isi.judul}`}>
      <div className="pt-safe pb-safe mx-auto flex h-full w-full max-w-xl flex-col gap-2 px-4 py-2 md:max-w-2xl">
        <div className="flex items-center gap-2.5">
          <button aria-label="Kembali ke videonya" className="btn btn-soft flex h-9 w-9 shrink-0 items-center justify-center font-display text-lg" onClick={tutup}>‹</button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-wide" style={{ color: "var(--accent-dark)" }}>Video Saka · Rangkuman Bahasa Indonesia</p>
            <h2 className="font-display text-[19px] font-extrabold leading-tight">{isi.judul}</h2>
          </div>
        </div>
        <p className="text-[12px] font-bold leading-snug" style={{ color: "var(--dim)" }}>
          Video aslinya dari {v.kanal} tetap ada dan tetap bisa ditonton. Ini isinya dengan kata-kataku sendiri, bukan terjemahan kata per kata — tonton ini dulu, sesudahnya, atau ini saja.
        </p>
        <div className="flex min-h-0 flex-1 flex-col justify-center">
          <section aria-label={`Rangkuman Saka ${isi.judul}`} className="overflow-hidden rounded-3xl text-white" style={{ background: "linear-gradient(165deg,#332a4d,#191427)" }}>
            <div key={i} className="px-3.5 pt-3">
              <div className="rounded-2xl border-4 px-3.5 py-2.5" style={{ background: "#22382f", borderColor: "#8a6a45" }}>
                <p className="video-muncul font-display text-[16px] font-extrabold leading-tight text-[#ffe9a8]">{a.j}</p>
                {a.p && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {a.p.map((x, n) => (
                      <span key={x} className="video-muncul flex items-center gap-1.5" style={{ animationDelay: `${n * 0.4}s` }}>
                        <span className="rounded-lg bg-white/12 px-2 py-0.5 font-display text-[13px] font-extrabold leading-tight">{x}</span>
                        {n < (a.p?.length ?? 0) - 1 && <span aria-hidden className="panah-jalan font-extrabold text-[#ffe9a8]">→</span>}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-start gap-2">
                <img src={i === adegan.length - 1 ? sakaTenang : saka} alt="Saka"
                  className={`h-14 w-14 shrink-0 object-contain ${main ? "saka-bicara" : ""}`} draggable={false} />
                <p aria-live="polite" className="video-muncul min-h-[92px] min-w-0 flex-1 rounded-2xl bg-black/70 px-3.5 py-2.5 text-[15px] font-bold leading-snug">
                  {a.t}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-1.5 px-3 pt-2" aria-hidden>
              {adegan.map((x, n) => (
                <span key={x.j} className="h-1.5 rounded-full" style={{ width: n === i ? 22 : 10, background: n <= i ? "#ffc800" : "rgba(255,255,255,.25)" }} />
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 px-3 pb-3 pt-2">
              <button aria-label="Adegan sebelumnya" className="btn flex h-10 w-10 items-center justify-center bg-white/12 font-display" onClick={() => ke(i - 1)}>⏮</button>
              <button aria-label={main ? "Jeda video Saka" : "Putar video Saka"}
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
        </div>
        <p className="text-[11.5px] font-bold leading-snug" style={{ color: "var(--dim)" }}>
          Mau nonton aslinya juga? Subtitle kunyalakan sendiri; bila masih Inggris, ketuk CC di pemutar lalu pilih Indonesia bila tersedia. Narasi Saka suara perangkatmu, bisa dimatikan.
        </p>
        <button className="btn btn-main w-full py-3 text-[15px]" onClick={tutup}>KEMBALI KE VIDEONYA</button>
      </div>
    </div>
  );
}

export function VideoYoutube({ onBack, babAwal }: { onBack: () => void; babAwal?: string }) {
  const topik = [...new Set(VIDEO_YT.map((v) => v.topik))];
  const [pilih, setPilih] = useState<string>(babAwal ? `bab:${babAwal}` : "semua");
  const [diputar, setDiputar] = useState<string | null>(null); // satu pemutar saja, HP tetap ringan
  const daftar = pilih === "semua" ? VIDEO_YT
    : pilih.startsWith("bab:") ? VIDEO_YT.filter((v) => v.bab.includes(pilih.slice(4)))
    : VIDEO_YT.filter((v) => v.topik === pilih);
  const babJudul = babAwal ? CHAPTERS.find((c) => c.id === babAwal)?.title : null;
  return (
    <div className="flex flex-col gap-3 py-2">
      <div className="flex items-center gap-2.5">
        <button aria-label="Kembali" className="btn btn-soft flex h-10 w-10 shrink-0 items-center justify-center font-display text-lg" onClick={onBack}>‹</button>
        <h2 className="font-display text-2xl font-extrabold leading-tight">Video YouTube Pilihan</h2>
      </div>
      <div className="flex items-start gap-2">
        <img src={saka} alt="Saka" className="h-16 w-16 shrink-0 object-contain" />
        <div className="bubble card mt-1 min-w-0 flex-1 px-4 py-3 text-[15px] font-semibold leading-snug">
          {VIDEO_YT.length} video kupilihkan dari guru-guru sungguhan di YouTube: <b>Satu Persen, TED, CrashCourse, Einzelgänger</b>.
          Ini <b>video milik mereka</b>, tapi <b>diputar langsung di sini</b> lewat pemutar resmi YouTube — kamu <b>tidak perlu pindah ke aplikasi YouTube</b>. Ketuk <b>Tonton di sini</b>, videonya jalan di tempat itu juga. Baru dimuat saat diketuk, jadi tetap ringan. Butuh internet ya. Yang <b>berbahasa Inggris</b> semuanya kubuatkan <b>video rangkumanku sendiri dalam Bahasa Indonesia</b> — tombol ungu di kartunya, jadi tidak bisa Inggris pun tetap bisa belajar.
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {[...(babAwal && babJudul ? [[`bab:${babAwal}`, `Bab ${babJudul}`]] : []), ["semua", "Semua"], ...topik.map((t) => [t, t])].map(([id, label]) => (
          <button key={id} aria-pressed={pilih === id} onClick={() => { pop(); setDiputar(null); setPilih(id ?? "semua"); }}
            className="btn px-3.5 py-1.5 text-sm"
            style={pilih === id ? { background: "var(--accent)", color: "#fff", boxShadow: "0 3px 0 var(--accent-dark)" }
              : { background: "var(--surface)", border: "2px solid var(--border)", boxShadow: "0 3px 0 var(--border)" }}>{label}</button>
        ))}
      </div>
      {daftar.length === 0
        ? <p className="card px-4 py-3 text-sm font-bold" style={{ color: "var(--dim)" }}>Belum ada video YouTube untuk bab ini. Rangkuman papan Saka-nya tetap ada, dan ketuk Semua untuk perpustakaannya.</p>
        : <div className="grid items-start gap-3 md:grid-cols-2">{daftar.map((v) => <KartuVideo key={v.id} v={v} aktif={diputar === v.id} onPutar={() => setDiputar(v.id)} onTutup={() => setDiputar(null)} />)}</div>}
    </div>
  );
}
