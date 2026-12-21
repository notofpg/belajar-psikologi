
// Diagram papan Video Kuliah, isian singkat, istilah cocokkan, tujuan
// silabus, dan glosarium untuk 22 bab lanjutan. Digabungkan di
// video-latihan-data.ts dan kuliah-data.ts supaya semua menu ikut lengkap.
import type { Diagram, Isian } from "./video-latihan-data";

export const DIAGRAM2: Record<string, Diagram> = {
  kesadaran: { judul: "Pengamat di dalam kepala", simpul: ["Autopilot", "Sadar: aku sedang apa?", "Nama emosinya", "Jeda", "Pilihan sadar"], keterangan: "Sadar di tengah adalah awal semua perubahan." },
  cbt: { judul: "Catatan pikiran", simpul: ["Kejadian", "Pikiran otomatis", "Bukti dua arah", "Pikiran yang adil", "Tindakan lagi"], keterangan: "Di kertas pikiran terlihat sebagai kalimat, bukan fakta." },
  regulasi: { judul: "Lima titik kendali Gross", simpul: ["Pilih situasi", "Ubah situasi", "Arahkan perhatian", "Ubah tafsir", "Atur respons"], keterangan: "Makin awal titiknya, makin ringan kerjanya." },
  marah: { judul: "Anatomi marah", simpul: ["Tujuan terhalang", "Cerita: disengaja!", "Badan panas", "Jeda Seneca", "Kata yang bersih"], keterangan: "Ubah satu bahan, marahnya berubah." },
  cemas: { judul: "Alarm dan tangga", simpul: ["Alarm menyala", "Hindari = alarm menguat", "Anak tangga kecil", "Selamat, ulangi", "Alarm menurunkan volume"], keterangan: "Berani itu takut di tangga yang tepat, dan tetap melangkah." },
  sedih: { judul: "Malu, iri, duka", simpul: ["Emosi datang", "Baca sinyalnya", "Perilaku, bukan identitas", "Satu langkah kecil", "Gelombang lewat"], keterangan: "Emosi yang disembunyikan membesar. Yang dibaca menolong." },
  ego: { judul: "Ego rapuh vs kokoh", simpul: ["Kritik datang", "Rapuh: meledak / hancur", "Kokoh: data", "Bagian mana yang benar?", "Tumbuh"], keterangan: "Kokoh tidak butuh panggung." },
  freud: { judul: "Tiga penghuni kepala", simpul: ["Id: mau sekarang", "Superego: aturan dan bersalah", "Penengah", "Diuji bukti", "Yang berguna dipakai"], keterangan: "Metafora yang berguna, bukan peta otak." },
  relasi: { judul: "Batasan yang sehat", simpul: ["Kebutuhanmu", "Batasan: tindakanku", "Ucapkan jelas", "Tepati dengan tenang", "Hubungan awet"], keterangan: "Pagar kecil mencegah ledakan besar." },
  komunikasi: { judul: "Kalimat aku", simpul: ["Perasaanku", "Kejadian spesifik", "Kebutuhanku", "Didengar", "Berubah"], keterangan: "Otak yang diserang berhenti mendengar isi." },
  trauma: { judul: "Alarm dan rasa aman", simpul: ["Pemicu", "Badan bereaksi", "Grounding 5-4-3-2-1", "Sekarang aman", "Bantuan bila perlu"], keterangan: "Di sini memahami dan menenangkan. Membongkar itu kerja terapis." },
  act: { judul: "Bus dan penumpang", simpul: ["Pikiran berisik", "Sadari: cuma kata", "Kamu pegang setir", "Arah nilai", "Jalan sambil membawa"], keterangan: "Penumpang boleh ikut, kamu yang menyetir." },
  mindfulness: { judul: "Gym perhatian", simpul: ["Perhatikan napas", "Pikiran melayang", "Sadari", "Kembali", "Satu repetisi"], keterangan: "Kembalinya itu latihannya." },
  karakter: { judul: "Kebajikan yang dilatih", simpul: ["Dosis kecil", "Terasa menantang", "Selesai", "Batas naik sedikit", "Ulangi"], keterangan: "Berani, sabar, syukur: otot, bukan bakat." },
  nafsu: { judul: "Gelombang keinginan", simpul: ["Pemicu", "Keinginan naik", "Puncak", "Berselancar 15 menit", "Turun sendiri"], keterangan: "Gelombang tidak pernah naik selamanya." },
  dopamin: { judul: "Mesin hadiah acak", simpul: ["Geser", "Mungkin emas", "Dopamin: mau lagi", "Toleransi naik", "Keluar dari arena"], keterangan: "Jangan bertarung di arena mereka." },
  prokrastinasi: { judul: "Menunda itu emosi", simpul: ["Tugas", "Rasa tidak enak", "Menunda = lega", "Kecilkan 2 menit", "Mesin jalan"], keterangan: "Yang dihindari rasanya, bukan tugasnya." },
  identitas: { judul: "Pemilihan jati diri", simpul: ["Tindakan kecil", "Satu suara", "Mayoritas sebulan", "Cerita berubah", "Orang baru"], keterangan: "Tidak perlu menang telak. Menang suara." },
  stoik2: { judul: "Latihan stoik lengkap", simpul: ["Bayangkan yang buruk", "Pandangan dari atas", "Jangan tandatangani kesan pertama", "Empat kebajikan", "Tenang"], keterangan: "Hasil bisa dirampas dunia. Caramu menjalani tidak." },
  tokohstoik: { judul: "Tiga hidup, satu latihan", simpul: ["Kaisar Marcus", "Budak Epictetus", "Penasihat Seneca", "Pagi siap, malam periksa", "Latihanmu juga"], keterangan: "Soal manusia, bukan soal keadaan." },
  makna: { judul: "Tiga jalan makna", simpul: ["Karya", "Cinta dan pengalaman", "Sikap pada penderitaan", "Arah yang jelas", "Bangun dengan alasan"], keterangan: "Makna dibangun kecil-kecil, bukan ditunggu." },
  kontrol: { judul: "Satu hari yang kamu pegang", simpul: ["Pagi: niat", "Siang: jeda 3 detik", "Malam: HP berhenti", "Pemeriksaan Seneca", "Tidur, rem terisi"], keterangan: "Semua ilmu jadi satu hari yang bisa diulang." },
};

export const ISIAN2: Record<string, Isian[]> = {
  kesadaran: [
    { soal: "Memikirkan diri berputar-putar tanpa sampai ke langkah nyata disebut ______.", terima: ["ruminasi"], jawab: "ruminasi", kenapa: "Introspeksi menghasilkan langkah, ruminasi menghasilkan lelah." },
    { soal: "Menamai emosi dengan tepat membantu karena kamu tahu ______ apa yang cocok.", terima: ["langkah", "tindakan", "cara"], jawab: "langkah", kenapa: "Nama yang tepat adalah peta yang tepat." },
  ],
  cbt: [
    { soal: "Alat CBT yang menulis kejadian, pikiran, bukti dua arah, dan pikiran adil disebut catatan ______.", terima: ["pikiran"], jawab: "pikiran", kenapa: "Di kertas pikiran terlihat sebagai kalimat, bukan fakta." },
    { soal: "Kegiatan baik dijalankan menurut ______, bukan mood.", terima: ["jadwal"], jawab: "jadwal", kenapa: "Mood jarang memberi izin. Jadwal yang memberi." },
  ],
  regulasi: [
    { soal: "Menurut Gross, emosi paling ringan diatur di titik paling ______.", terima: ["awal", "dini"], jawab: "awal", kenapa: "Menahan ledakan penuh itu titik terberat." },
    { soal: "Memendam ekspresi terus-menerus disebut ______, dan harganya mahal.", terima: ["supresi", "memendam", "pendam"], jawab: "supresi", kenapa: "Beku bukan tenang." },
  ],
  marah: [
    { soal: "Obat pertama marah menurut Seneca adalah ______.", terima: ["penundaan", "tunda", "jeda", "menunda"], jawab: "penundaan", kenapa: "Jangan bertindak selagi kegilaan singkat itu." },
    { soal: "Memaafkan itu melepaskan ______, batas boleh tetap ada.", terima: ["dendam", "racun", "beban"], jawab: "dendam", kenapa: "Yang paling lama dihukum dendam adalah pembawanya." },
  ],
  cemas: [
    { soal: "Cemas adalah ______ tubuh yang terlalu rajin.", terima: ["alarm"], jawab: "alarm", kenapa: "Sistem penyelamat yang kebablasan." },
    { soal: "Menghindari yang ditakuti terus membuat alarm makin ______.", terima: ["kuat", "rajin", "sensitif", "besar"], jawab: "kuat", kenapa: "Otak menyimpulkan harimaunya nyata." },
  ],
  sedih: [
    { soal: "Bersalah soal perilaku, ______ soal diri.", terima: ["malu"], jawab: "malu", kenapa: "Perilaku bisa diperbaiki, identitas hanya bisa disembunyikan." },
    { soal: "Iri yang dibaca benar adalah peta ______mu sendiri.", terima: ["keinginan", "mau", "tujuan"], jawab: "keinginan", kenapa: "Data, bukan vonis." },
  ],
  ego: [
    { soal: "Ego gengsi paling takut terlihat ______ dan salah.", terima: ["pemula", "bodoh", "lemah", "tidak bisa"], jawab: "pemula", kenapa: "Padahal pemula satu-satunya pintu jadi bisa." },
    { soal: "Harga diri kokoh dibangun dari janji kecil yang ______ berulang.", terima: ["ditepati", "tepati", "ditunaikan"], jawab: "ditepati", kenapa: "Bukti, bukan penonton." },
  ],
  freud: [
    { soal: "Dalam teori Freud, dorongan yang mau senang sekarang juga disebut ______.", terima: ["id"], jawab: "id", kenapa: "Superego aturan, ego penengahnya." },
    { soal: "Bawah sadar modern lebih mirip ______ kebiasaan daripada gudang gelap.", terima: ["autopilot", "otomatis"], jawab: "autopilot", kenapa: "Cepat, otomatis, bisa dilatih ulang." },
  ],
  relasi: [
    { soal: "Batasan yang benar soal ______mu sendiri, bukan perintah ke orang.", terima: ["tindakan", "perilaku", "langkah"], jawab: "tindakan", kenapa: "Karena itu selalu dalam kendalimu." },
    { soal: "Menurut Gottman, yang paling merusak hubungan adalah ______.", terima: ["penghinaan", "menghina", "hina"], jawab: "penghinaan", kenapa: "Kesal boleh, menghina jangan." },
  ],
  komunikasi: [
    { soal: "Kalimat aku isinya perasaan, kejadian spesifik, dan ______.", terima: ["kebutuhan", "permintaan"], jawab: "kebutuhan", kenapa: "Bisa didengar, bisa diperbaiki." },
    { soal: "Di balik kata yang tajam biasanya ada ______ yang tidak terpenuhi.", terima: ["kebutuhan"], jawab: "kebutuhan", kenapa: "Dengar kebutuhannya, jawab kebutuhannya." },
  ],
  trauma: [
    { soal: "Teknik 5-4-3-2-1 untuk kembali ke sekarang disebut ______.", terima: ["grounding"], jawab: "grounding", kenapa: "Indra memberi tahu otak: sekarang aman." },
    { soal: "Membongkar trauma adalah kerja ______ terlatih, bukan aplikasi.", terima: ["terapis", "psikolog", "profesional"], jawab: "terapis", kenapa: "Di sini memahami dan menenangkan saja." },
  ],
  act: [
    { soal: "Melihat pikiran sebagai kata yang lewat, bukan perintah, disebut ______.", terima: ["defusi"], jawab: "defusi", kenapa: "Penumpang berisik boleh ikut, kamu yang menyetir." },
    { soal: "Nilai adalah ______ kompas, bukan garis finis.", terima: ["arah"], jawab: "arah", kenapa: "Bisa dijalani hari ini, sekecil apa pun." },
  ],
  mindfulness: [
    { soal: "Dalam mindfulness, yang jadi latihan adalah menyadari melayang lalu ______.", terima: ["kembali", "balik"], jawab: "kembali", kenapa: "Tiap kembali satu repetisi." },
    { soal: "Buang napas lebih panjang memberi sinyal ______ ke sistem saraf.", terima: ["aman", "tenang"], jawab: "aman", kenapa: "Fisiologi, bukan sugesti." },
  ],
  karakter: [
    { soal: "Keberanian tumbuh dari dosis ______ yang tepat, berulang.", terima: ["takut", "tantangan"], jawab: "takut", kenapa: "Otot, bukan bakat." },
    { soal: "Sabar yang aktif: kerjakan bagianmu, hormati ______ sisanya.", terima: ["waktu", "proses"], jawab: "waktu", kenapa: "Petani menyiram, tidak menarik tanaman." },
  ],
  nafsu: [
    { soal: "Keinginan kuat itu seperti ______: naik, memuncak, turun sendiri.", terima: ["gelombang", "ombak"], jawab: "gelombang", kenapa: "Tidak pernah naik selamanya." },
    { soal: "Rencana 'jika X, maka aku Y' disebut rencana ______.", terima: ["jika-maka", "jika maka", "jika"], jawab: "jika-maka", kenapa: "Keputusan sudah jadi sebelum pemicu datang." },
  ],
  dopamin: [
    { soal: "Video pendek adiktif karena hadiahnya ______.", terima: ["acak", "tidak bisa ditebak", "tidak menentu"], jawab: "acak", kenapa: "Jadwal mesin judi." },
    { soal: "Rangsangan kuat terus membuat kepekaan turun. Itu disebut ______.", terima: ["toleransi"], jawab: "toleransi", kenapa: "Dan kepekaan itu bisa kembali." },
  ],
  prokrastinasi: [
    { soal: "Prokrastinasi terutama masalah ______, bukan waktu.", terima: ["emosi", "rasa", "perasaan"], jawab: "emosi", kenapa: "Yang dihindari rasanya, bukan tugasnya." },
    { soal: "Aturan ______ menit: versi tugas yang selesai sangat cepat, boleh berhenti sesudahnya.", terima: ["dua", "2"], jawab: "dua", kenapa: "Bagian terberat itu memulai." },
  ],
  identitas: [
    { soal: "Tiap tindakan kecil adalah ______ untuk orang seperti apa kamu.", terima: ["suara"], jawab: "suara", kenapa: "Tidak perlu menang telak, menang suara." },
    { soal: "Kebiasaan baik dibuat mudah, yang buruk ditambah ______nya.", terima: ["gesekan", "langkah", "penghalang"], jawab: "gesekan", kenapa: "20 detik bisa menentukan malammu." },
  ],
  stoik2: [
    { soal: "Membayangkan hal buruk dengan tenang sebelum terjadi disebut premeditatio ______.", terima: ["malorum"], jawab: "malorum", kenapa: "Tidak kaget, dan menghargai yang masih ada." },
    { soal: "Empat kebajikan stoik: bijak, adil, berani, dan ______ diri.", terima: ["menahan", "mengendalikan", "mengontrol"], jawab: "menahan", kenapa: "Semuanya di tanganmu." },
  ],
  tokohstoik: [
    { soal: "Epictetus lahir sebagai ______ dan mengajarkan dikotomi kendali.", terima: ["budak"], jawab: "budak", kenapa: "Wilayah yang tidak bisa dirampas siapa pun." },
    { soal: "Menurut Seneca, kita tidak kekurangan waktu; kita ______nya.", terima: ["membuang", "menyia", "menghabiskan"], jawab: "membuang", kenapa: "Dijaga uangnya, dibuang hidupnya." },
  ],
  makna: [
    { soal: "Menurut Frankl, dorongan terdalam manusia adalah ______.", terima: ["makna"], jawab: "makna", kenapa: "Untuk apa, bukan cuma enak." },
    { soal: "Kebebasan terakhir manusia: memilih ______ dalam keadaan apa pun.", terima: ["sikap"], jawab: "sikap", kenapa: "Siapa kamu di dalam hal yang tidak kamu pilih." },
  ],
  kontrol: [
    { soal: "Orang yang berubah bukan yang tidak pernah kambuh, tapi yang punya ______ kambuh.", terima: ["rencana"], jawab: "rencana", kenapa: "Kembali cepat, tanpa drama." },
    { soal: "Pemeriksaan malam Seneca: yang baik, yang meleset, yang bisa lebih ______ besok.", terima: ["baik"], jawab: "baik", kenapa: "Tiga pertanyaan, lima menit, seumur hidup." },
  ],
};

export const GLOSARIUM2: [string, string, string][] = [
  ["Ruminasi berat", "Fakta ilmiah", "Mengunyah 'kenapa aku' berputar tanpa langkah. Obatnya: tulis, gerak, kerjakan hal kecil."],
  ["Catatan pikiran", "Keterampilan", "Alat CBT: kejadian, pikiran, bukti dua arah, pikiran yang adil."],
  ["Keyakinan inti", "Teori", "Kacamata tua tentang diri yang menyaring bukti. Berubah oleh bukti kecil yang ditulis."],
  ["Regulasi emosi", "Fakta ilmiah", "Mengatur emosi di lima titik Gross, dari memilih situasi sampai respons."],
  ["Reappraisal", "Fakta ilmiah", "Mengubah tafsir kejadian jadi lebih adil. Strategi dengan bukti terkuat."],
  ["Supresi", "Fakta ilmiah", "Memendam ekspresi terus. Emosi tetap penuh di dalam."],
  ["Ego", "Teori", "Sehari-hari: gengsi yang mau terlihat benar. Freud: penengah akal."],
  ["Id dan superego", "Teori", "Freud: dorongan nafsu dan suara aturan. Metafora berguna, bukan peta otak."],
  ["Pertahanan diri", "Teori", "Menyangkal, menyalahkan, merasionalisasi saat ego terancam."],
  ["Batasan", "Keterampilan", "Keterangan tindakanmu sendiri, bukan perintah ke orang lain."],
  ["Grounding", "Keterampilan", "5-4-3-2-1 indra untuk kembali ke sekarang saat alarm menyala."],
  ["Defusi", "Teori", "ACT: melihat pikiran sebagai kata yang lewat, bukan perintah."],
  ["Urge surfing", "Keterampilan", "Berselancar di gelombang keinginan sampai turun sendiri."],
  ["Rencana jika-maka", "Keterampilan", "Jika pemicu X, maka aku Y. Keputusan jadi sebelum godaan."],
  ["Toleransi dopamin", "Fakta ilmiah", "Rangsangan kuat terus menurunkan kepekaan; hal biasa jadi hambar."],
  ["Prokrastinasi", "Fakta ilmiah", "Menunda untuk menghindar rasa tidak enak, bukan karena malas."],
  ["Premeditatio malorum", "Filsafat stoik", "Membayangkan yang buruk dengan tenang supaya tidak kaget."],
  ["Pandangan dari atas", "Filsafat stoik", "Melihat masalah dari jauh sampai ukurannya benar."],
  ["Makna (Frankl)", "Teori", "Karya, cinta, dan sikap pada penderitaan yang tidak bisa dihindari."],
  ["Pemeriksaan malam", "Filsafat stoik", "Seneca: yang baik, yang meleset, yang bisa lebih baik besok."],
];

export const ISTILAH2: Record<string, string[]> = {
  kesadaran: ["Affect labeling", "Ruminasi berat", "Mindfulness", "Emosi"],
  cbt: ["Catatan pikiran", "Keyakinan inti", "Pikiran otomatis", "Reframing"],
  regulasi: ["Regulasi emosi", "Reappraisal", "Supresi", "Tafsir (appraisal)"],
  marah: ["Emosi", "Reappraisal", "Asertif", "Pemeriksaan malam"],
  cemas: ["Paparan bertahap", "Zona nyaman", "Ruminasi berat", "Grounding"],
  sedih: ["Self-compassion", "Emosi", "Ruminasi berat", "Empati"],
  ego: ["Ego", "Pertahanan diri", "Self-compassion", "Growth mindset"],
  freud: ["Id dan superego", "Ego", "Pertahanan diri", "Pseudosains"],
  relasi: ["Batasan", "Asertif", "Empati", "Bias konfirmasi"],
  komunikasi: ["Asertif", "Empati", "Batasan", "Reframing"],
  trauma: ["Grounding", "Emosi", "Self-compassion", "Paparan bertahap"],
  act: ["Defusi", "Mindfulness", "Pikiran otomatis", "Makna (Frankl)"],
  mindfulness: ["Mindfulness", "Grounding", "Perhatian (atensi)", "Defusi"],
  karakter: ["Growth mindset", "Zona nyaman", "Self-compassion", "Kebiasaan"],
  nafsu: ["Urge surfing", "Rencana jika-maka", "Tunda keinginan", "Dopamin"],
  dopamin: ["Dopamin", "Toleransi dopamin", "Doomscrolling", "Pengondisian operan"],
  prokrastinasi: ["Prokrastinasi", "Kebiasaan", "Rencana jika-maka", "Growth mindset"],
  identitas: ["Kebiasaan", "Growth mindset", "Self-compassion", "Zona nyaman"],
  stoik2: ["Premeditatio malorum", "Pandangan dari atas", "Dikotomi kendali", "Amor fati"],
  tokohstoik: ["Dikotomi kendali", "Memento mori", "Pemeriksaan malam", "Pandangan dari atas"],
  makna: ["Makna (Frankl)", "Memento mori", "Amor fati", "Defusi"],
  kontrol: ["Pemeriksaan malam", "Rencana jika-maka", "Kebiasaan", "Dikotomi kendali"],
};

export const TUJUAN2: Record<string, string[]> = {
  kesadaran: ["Menyadari pikiran dan perasaan selagi terjadi", "Menamai emosi dengan tepat", "Bedakan introspeksi dan ruminasi"],
  cbt: ["Membuat catatan pikiran sendiri", "Menguji ramalan pikiran dengan eksperimen kecil", "Menjadwalkan kegiatan mengalahkan mood"],
  regulasi: ["Mengenal lima titik kendali Gross", "Mengatur emosi lebih awal", "Mengubah tafsir, bukan memendam"],
  marah: ["Membongkar bahan marah", "Memakai jeda Seneca", "Menyampaikan marah dengan bersih dan memaafkan tanpa membenarkan"],
  cemas: ["Paham alarm tubuh", "Menahan ketidakpastian kecil", "Membangun tangga keberanian"],
  sedih: ["Bedakan malu dan bersalah", "Membaca iri sebagai peta keinginan", "Bergerak kecil saat sedih, tahu jalur bantuan"],
  ego: ["Mengenali ego gengsi", "Membangun harga diri kokoh", "Melatih ego kecil: berani jadi pemula"],
  freud: ["Paham id-ego-superego", "Tahu apa yang gugur oleh bukti", "Menguatkan penengah di kepala"],
  relasi: ["Membuat batasan yang jelas", "Berani bilang tidak", "Konflik tanpa penghinaan"],
  komunikasi: ["Kalimat aku yang bisa didengar", "Mendengar kebutuhan di balik kata", "Bicara dengan orang tua selagi sempat"],
  trauma: ["Paham trauma dan badan yang mengingat", "Grounding 5-4-3-2-1", "Tahu kapan harus bantuan profesional"],
  act: ["Defusi dari pikiran berisik", "Penerimaan tanpa menyerah", "Hidup menurut arah nilai"],
  mindfulness: ["Latihan perhatian yang jujur", "Napas sebagai jangkar", "Bukti dan batasnya"],
  karakter: ["Keberanian sebagai otot", "Sabar yang aktif", "Syukur dan rendah hati yang kuat"],
  nafsu: ["Paham celah panas-dingin", "Urge surfing 15 menit", "Rencana jika-maka"],
  dopamin: ["Paham mesin hadiah acak", "Toleransi dan rasa hambar", "Menurunkan dosis dengan waras"],
  prokrastinasi: ["Menunda itu emosi", "Aturan dua menit", "Disiplin sebagai sistem"],
  identitas: ["Menumpuk kebiasaan", "Mengatur gesekan", "Menang suara untuk jati diri"],
  stoik2: ["Premeditatio malorum dan pandangan dari atas", "Tiga disiplin Epictetus", "Empat kebajikan"],
  tokohstoik: ["Marcus, Epictetus, Seneca sebagai manusia", "Pemeriksaan malam", "Waktu sebagai hidup"],
  makna: ["Tiga jalan makna Frankl", "Sikap pada penderitaan", "Alasan bangun pagi yang punya wajah"],
  kontrol: ["Pagi, jeda, malam dalam satu sistem", "Rencana kambuh", "Kontrol diri yang bisa diulang besok"],
};
