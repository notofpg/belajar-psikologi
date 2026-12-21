// Isi kuliah Belajar Psikologi: silabus, studi kasus, glosarium, tokoh,
// etika, tugas. Bahasa sederhana, konsep dijaga benar, tanpa statistik karangan.
import type { Quiz } from "./curriculum";
import { GLOSARIUM2, TUJUAN2 } from "./kurikulum-lanjutan-data";

const TUJUAN_DASAR: Record<string, string[]> = {
  pengantar: ["Menjelaskan psikologi sebagai ilmu yang diuji dengan bukti", "Membedakan pikiran, perasaan, dan tindakan", "Memberi jeda sebelum bereaksi"],
  otak: ["Mengenal peran otak, badan, tidur, dan dopamin", "Paham kenapa notifikasi terasa mendesak", "Merawat badan supaya pikiran lebih stabil"],
  kognitif: ["Mengenali tafsir dan pikiran otomatis", "Memeriksa pikiran: fakta atau dugaan?", "Mengganti tafsir yang menyiksa dengan yang adil"],
  emosi: ["Memberi nama emosi dengan tepat", "Paham gelombang emosi datang lalu lewat", "Menurunkan emosi kuat tanpa meledak atau memendam"],
  kepribadian: ["Paham sifat, kebiasaan, dan jati diri itu berbeda", "Melihat diri sebagai bisa berubah, bukan label tetap", "Membangun bukti kecil 'aku orang yang…'"],
  perkembangan: ["Paham manusia berubah sepanjang hidup", "Melihat masa lalu tanpa terjebak di sana", "Menyiapkan diri untuk tahap hidup berikutnya"],
  sosial: ["Paham pengaruh orang lain dan perbandingan", "Mengenali iri dan tekanan kelompok", "Bicara asertif tanpa menyerang"],
  abnormal: ["Mengenal tanda kesehatan mental perlu bantuan", "Bedakan sedih biasa dan yang perlu ditolong", "Tahu jalur bantuan yang nyata di Indonesia"],
  konseling: ["Mendengar orang lain dengan benar", "Memakai pertanyaan yang menolong, bukan menghakimi", "Tahu batas: teman bukan terapis"],
  positif: ["Membangun syukur, kekuatan, dan makna", "Menikmati yang ada tanpa berhenti berjuang", "Menjadikan hari biasa terasa berarti"],
  kebiasaan: ["Membongkar pemicu → keinginan → tindakan → hadiah", "Menunda keinginan dan mendesain lingkungan", "Mengalahkan doomscrolling dengan sistem, bukan niat saja"],
  stoik: ["Memisahkan yang bisa dikontrol dan yang tidak", "Memakai memento mori dan amor fati dengan sehat", "Tetap tenang saat hidup tidak sesuai rencana"],
  riset: ["Membaca klaim psikologi dengan kritis", "Bedakan bukti, pendapat, dan jualan", "Menguji diri sendiri seperti ilmuwan kecil"],
  sistem: ["Menyusun sistem harian yang realistis", "Bangkit setelah kambuh tanpa membenci diri", "Menjaga ilmu ini jadi cara hidup"],
};

const q = (q: string, o: string[], a: number, why: string): Quiz => ({ q, o, a, why });

export interface Kasus { id: string; judul: string; bab: string; cerita: string; soal: Quiz[]; pelajaran: string }
export const KASUS: Kasus[] = [
  { id: "scroll-malam", judul: "Jam 1 malam, HP masih di tangan", bab: "Kebiasaan dan Nafsu",
    cerita: "Rian janji tidur jam 10. Jam 10.05 ia buka HP 'sebentar saja'. Jam 1 malam ia masih scroll, mata perih, besoknya bangun lelah dan membenci dirinya. Ini terjadi hampir tiap malam. Niatnya kuat tiap pagi, tapi selalu kalah tiap malam.",
    soal: [q("Masalah utama Rian paling tepat disebut…", ["Dia orang lemah dan tidak punya niat", "Lingkungannya memudahkan kebiasaan buruk: HP di kasur, tanpa penghalang", "Dia kurang motivasi dari video"], 1, "Niatnya ada tiap pagi. Yang kalah adalah sistemnya: pemicu terlalu dekat, penghalang tidak ada."),
      q("Langkah pertama yang paling kuat?", ["Janji lebih keras besok pagi", "Cas HP di luar kamar dan pakai jam weker biasa", "Hapus semua aplikasi selamanya malam ini juga"], 1, "Menjauhkan pemicu lebih kuat dari menahan diri di depan pemicu.")],
    pelajaran: "Jangan uji tekadmu di depan godaan. Desain lingkungannya, tekadmu jadi jarang dibutuhkan." },
  { id: "marah-chat", judul: "Chat yang bikin panas", bab: "Ilmu Emosi",
    cerita: "Sinta menerima chat dari teman kerja: 'Kerjaanmu kok lama banget sih.' Dadanya panas, tangan gemetar. Ia ingin membalas dengan kata-kata kasar sekarang juga, supaya temannya tahu rasanya.",
    soal: [q("Apa yang terjadi di badan Sinta?", ["Gelombang emosi sedang memuncak; badan siap 'berkelahi'", "Tanda dia orang jahat", "Tidak ada apa-apa"], 0, "Emosi kuat itu reaksi badan. Puncaknya akan turun kalau tidak dipanasi terus."),
      q("Tindakan paling bijak sekarang?", ["Balas sekarang selagi berani", "Jeda: tarik napas, tulis balasan di catatan dulu, kirim versi tenangnya nanti", "Pendam selamanya dan diamkan temannya berminggu-minggu"], 1, "Jeda bukan kalah. Jeda membuatmu memilih kata, bukan dikendalikan gelombang.")],
    pelajaran: "Di antara pemicu dan balasan ada celah. Di celah itulah kendali diri tinggal." },
  { id: "iri-teman", judul: "Teman sukses, hati sesak", bab: "Psikologi Sosial",
    cerita: "Dedi melihat teman sekolahnya pamer motor baru dan usaha yang ramai. Dedi senang untuk temannya, tapi dadanya sesak: 'Aku kok gini-gini saja. Umur segini belum jadi apa-apa.' Malamnya ia scroll terus untuk lupa.",
    soal: [q("Perasaan Dedi paling tepat dinamai…", ["Iri campur malu — manusiawi, dan bisa dibaca sebagai sinyal keinginan", "Bukti Dedi orang buruk", "Tidak boleh dirasakan orang baik"], 0, "Iri memberi tahu apa yang sebenarnya kita inginkan. Itu data, bukan vonis."),
      q("Cara sehat memakai iri itu?", ["Unfollow semua orang dan membenci diri", "Tulis: 'Aku ingin apa persisnya?' lalu satu langkah kecil minggu ini", "Beli barang mahal supaya tidak kalah"], 1, "Iri yang diterjemahkan jadi tujuan dan langkah kecil berhenti menyiksa.")],
    pelajaran: "Kamu membandingkan belakang layar hidupmu dengan panggung orang lain. Bandingkan dengan dirimu kemarin." },
  { id: "gagal-ujian", judul: "'Aku memang bodoh'", bab: "Pikiran dan Tafsir",
    cerita: "Nara gagal tes masuk kerja untuk kedua kalinya. Pikirannya langsung: 'Aku memang bodoh. Orang lain bisa, aku tidak akan pernah bisa.' Ia berhenti belajar seminggu karena 'percuma'.",
    soal: [q("'Aku tidak akan pernah bisa' itu termasuk…", ["Fakta yang sudah terbukti", "Pikiran otomatis yang melompat terlalu jauh dari dua kejadian", "Ramalan masa depan"], 1, "Dua kegagalan adalah data tentang dua tes, bukan vonis seumur hidup."),
      q("Tafsir yang lebih adil?", ["'Aku pasti lulus besok tanpa usaha'", "'Dua kali belum lulus. Bagian mana yang lemah? Itu bisa dilatih.'", "'Semua orang memang membenciku'"], 1, "Adil bukan berarti manis. Adil berarti sesuai bukti dan bisa ditindaklanjuti.")],
    pelajaran: "Periksa pikiran seperti hakim memeriksa bukti, bukan seperti budak menuruti perintah." },
  { id: "belanja", judul: "Diskon tinggal 2 jam", bab: "Kebiasaan dan Nafsu",
    cerita: "Uang Rian pas-pasan sampai akhir bulan. Aplikasi belanja menampilkan 'DISKON 70% — berakhir 2 jam lagi!' untuk barang yang sebenarnya tidak ia butuhkan. Jantungnya berdebar, jarinya sudah di tombol beli.",
    soal: [q("Kenapa rasanya mendesak sekali?", ["Barangnya memang kebutuhan hidup", "Batas waktu dan diskon memang dirancang memicu takut ketinggalan", "Rian tidak punya otak"], 1, "Kamu melawan tim yang dibayar untuk membuatmu menekan tombol. Sadari permainannya."),
      q("Aturan yang menolong?", ["Beli dulu, sesal belakangan", "Tunda 24 jam: masukkan keranjang, putuskan besok dengan kepala dingin", "Pinjam uang teman"], 1, "Keinginan yang ditunda biasanya mengecil. Yang benar-benar perlu tetap perlu besok.")],
    pelajaran: "Nafsu berteriak 'sekarang'. Jawaban terkuat bukan 'tidak', tapi 'nanti'." },
  { id: "takut-bicara", judul: "Dada berdebar sebelum bicara", bab: "Keterampilan",
    cerita: "Sinta diminta menyampaikan laporan di depan 10 orang. Semalam ia tidak tidur. Ia ingin pura-pura sakit supaya tidak jadi bicara. Padahal ia tahu materinya.",
    soal: [q("Kalau ia menghindar terus, apa yang terjadi pada takutnya?", ["Hilang selamanya", "Makin kuat, karena otak belajar 'bahaya itu nyata dan menghindar menyelamatkanku'", "Tidak berubah"], 1, "Menghindar melegakan sebentar, tapi memberi makan takutnya."),
      q("Jalan yang benar?", ["Langsung pidato di depan 500 orang", "Paparan bertahap: latihan sendiri, ke satu teman, ke kelompok kecil, baru ke rapat", "Tunggu sampai tidak takut sama sekali"], 1, "Berani itu dibangun tangga demi tangga, bukan ditunggu.")],
    pelajaran: "Takut mengecil saat dihadapi sedikit-sedikit dengan aman, bukan saat dihindari." },
  { id: "orang-tua", judul: "Waktu yang terasa berlari", bab: "Stoik",
    cerita: "Dedi melihat ayahnya makin tua dan sering sakit. Tiap malam pikirannya sama: 'Kalau aku terlambat sukses bagaimana? Kalau waktunya habis duluan?' Kecemasan itu membuatnya justru lumpuh dan scroll sampai larut.",
    soal: [q("Menurut dikotomi kendali stoik, mana yang bisa Dedi kontrol?", ["Umur ayahnya", "Apa yang ia lakukan hari ini: hadir, membantu, belajar, bekerja", "Hasil akhir hidupnya"], 1, "Yang di tanganmu: tindakan hari ini. Sisanya bukan."),
      q("Memento mori yang sehat artinya…", ["Takut mati tiap hari sampai lumpuh", "Ingat waktu terbatas, jadi hari ini dipakai untuk yang penting", "Tidak usah berusaha, semua akan berakhir"], 1, "Ingat akhir supaya hari ini tidak dibuang. Itu bahan bakar, bukan rantai.")],
    pelajaran: "Cinta yang ditunjukkan hari ini lebih nyata dari sukses besar yang masih di angan. Keduanya bisa dikejar, satu hari sekali." },
  { id: "kambuh", judul: "Kambuh setelah 12 hari", bab: "Sistem Hidupmu",
    cerita: "Nara berhasil 12 hari tidur tepat waktu tanpa scroll. Hari ke-13 ia lelah, bertengkar dengan keluarga, lalu scroll sampai jam 2. Pagi ini pikirannya: 'Rusak semua. Aku memang tidak bisa berubah.'",
    soal: [q("Faktanya apa?", ["12 hari berhasil, 1 hari kambuh — itu kemajuan besar", "Semua usaha hangus", "Dia kembali ke titik nol"], 0, "Satu hari buruk tidak menghapus dua belas hari bukti."),
      q("Langkah berikutnya?", ["Berhenti total, percuma", "Tulis pemicunya (lelah + tengkar), siapkan rencana untuk hari seperti itu, lanjut malam ini", "Hukumi diri dengan tidak tidur"], 1, "Kambuh adalah data tentang pemicu, bukan vonis tentang dirimu.")],
    pelajaran: "Yang membedakan orang berubah bukan tidak pernah jatuh, tapi cepat bangkit tanpa drama." },
];

const GLOSARIUM_DASAR: [string, string, string][] = [
  ["Affect labeling", "Fakta ilmiah", "Menyebut nama emosi ('aku sedang cemas'). Membantu otak menenangkannya."],
  ["Amor fati", "Filsafat stoik", "Mencintai nasib: menerima yang terjadi sebagai bahan, bukan musuh."],
  ["Asertif", "Keterampilan", "Menyampaikan kebutuhan dengan jelas dan hormat, tanpa menyerang atau mengalah terus."],
  ["Bias konfirmasi", "Fakta ilmiah", "Kecenderungan hanya melihat bukti yang mendukung pendapat kita."],
  ["Dikotomi kendali", "Filsafat stoik", "Memisahkan yang bisa kita kontrol dari yang tidak. Inti stoik."],
  ["Dopamin", "Fakta ilmiah", "Zat otak yang terlibat dalam keinginan dan 'mau lagi', bukan sekadar rasa senang."],
  ["Doomscrolling", "Keterampilan", "Scroll tanpa henti walau membuat perasaan makin buruk."],
  ["Eksperimen", "Fakta ilmiah", "Menguji sebab-akibat dengan mengubah satu hal dan melihat hasilnya."],
  ["Emosi", "Fakta ilmiah", "Reaksi badan dan pikiran terhadap sesuatu yang penting. Datang, memuncak, lewat."],
  ["Empati", "Keterampilan", "Memahami perasaan orang lain dari sudut pandangnya."],
  ["Growth mindset", "Teori", "Keyakinan kemampuan bisa dilatih, bukan bakat tetap."],
  ["Hipotesis", "Fakta ilmiah", "Dugaan yang bisa diuji benar-salahnya."],
  ["Kebiasaan", "Fakta ilmiah", "Pemicu → keinginan → tindakan → hadiah, diulang sampai otomatis."],
  ["Kognitif", "Teori", "Kacamata pikiran: tafsir kita menentukan reaksi kita."],
  ["Korelasi", "Fakta ilmiah", "Dua hal bergerak bersama. Belum tentu satu menyebabkan yang lain."],
  ["Memento mori", "Filsafat stoik", "Ingat kamu akan mati — supaya hari ini tidak dibuang."],
  ["Memori kerja", "Fakta ilmiah", "Meja kecil di kepala tempat kita menahan beberapa hal sekaligus."],
  ["Mindfulness", "Keterampilan", "Memperhatikan saat ini dengan sadar, tanpa langsung menghakimi."],
  ["Paparan bertahap", "Keterampilan", "Menghadapi takut sedikit-sedikit dengan aman sampai mengecil."],
  ["Pavlov / pengondisian klasik", "Fakta ilmiah", "Belajar lewat kaitan: bunyi bel jadi memicu air liur. Notifikasi bekerja mirip."],
  ["Pengondisian operan", "Fakta ilmiah", "Perilaku yang diberi hadiah cenderung diulang."],
  ["Perhatian (atensi)", "Fakta ilmiah", "Sumber daya terbatas: yang kamu perhatikan membesar di hidupmu."],
  ["Pikiran otomatis", "Teori", "Kalimat cepat di kepala yang muncul sebelum kita sempat memeriksanya."],
  ["Plasebo", "Fakta ilmiah", "Perbaikan karena harapan, bukan karena zatnya. Alasan riset butuh kelompok pembanding."],
  ["Pseudosains", "Fakta ilmiah", "Klaim berbaju ilmiah tanpa bukti yang bisa diuji."],
  ["Reframing", "Keterampilan", "Melihat kejadian sama dari tafsir yang lebih adil."],
  ["Ruminasi", "Fakta ilmiah", "Mengunyah pikiran buruk berulang-ulang tanpa sampai ke tindakan."],
  ["Self-compassion", "Keterampilan", "Memperlakukan diri saat gagal seperti teman baik, bukan musuh."],
  ["Stroop", "Fakta ilmiah", "Tes perhatian: menyebut warna tinta saat katanya nama warna lain. Ada di Lab!"],
  ["Tafsir (appraisal)", "Teori", "Penilaian kita atas kejadian — sering lebih menentukan emosi daripada kejadiannya."],
  ["Tunda keinginan", "Keterampilan", "Bukan 'tidak', tapi 'nanti'. Keinginan biasanya mengecil saat ditunda."],
  ["Validitas", "Fakta ilmiah", "Apakah alat ukur benar-benar mengukur yang katanya diukur."],
  ["Variabel", "Fakta ilmiah", "Hal yang berubah-ubah dan diukur dalam riset."],
  ["Zona nyaman", "Teori", "Wilayah yang terasa aman. Tumbuh terjadi sedikit di luarnya, bukan jauh sekali."],
];

export const TOKOH: { nama: string; tahun: string; label: string; isi: string; pakai: string }[] = [
  { nama: "Marcus Aurelius", tahun: "121–180 · Kaisar Roma", label: "Filsafat stoik", isi: "Kaisar paling berkuasa di zamannya, tapi menulis buku harian untuk menasihati dirinya sendiri (Meditations): tetap adil, jangan dikuasai marah, ingat hidup singkat. Ia tidak menulis untuk diterbitkan — itu jurnal emosinya.", pakai: "Tulis jurnal 1 menitmu seperti dia: nasihat untuk diri sendiri, bukan untuk pamer." },
  { nama: "Epictetus", tahun: "±50–135 · Mantan budak", label: "Filsafat stoik", isi: "Lahir sebagai budak, kakinya pincang, lalu jadi guru filsafat. Ajaran intinya dikotomi kendali: sebagian hal di tangan kita, sebagian tidak. Orang yang badannya pernah dimiliki orang lain ini mengajarkan kemerdekaan batin.", pakai: "Saat cemas: gambar dua kolom, 'di tanganku' dan 'bukan di tanganku'. Kerjakan kolom pertama." },
  { nama: "Seneca", tahun: "4 SM–65 · Penasihat kaisar", label: "Filsafat stoik", isi: "Menulis surat-surat praktis tentang marah, waktu, dan kematian. Katanya kita tidak kekurangan waktu, kita membuangnya. Hidupnya sendiri tidak sempurna — kaya raya dan dekat kekuasaan — pengingat guru pun manusia.", pakai: "Hitung jujur: berapa jam minggumu habis untuk scroll? Itu 'uang' yang bisa dipindah." },
  { nama: "Wilhelm Wundt", tahun: "1832–1920", label: "Fakta ilmiah", isi: "Mendirikan laboratorium psikologi pertama di Leipzig, 1879. Sejak itu psikologi berpisah dari filsafat dan mulai mengukur: waktu reaksi, sensasi, perhatian. Tes reaksimu di Lab adalah cucu langsung pekerjaannya.", pakai: "Ukur, jangan cuma merasa. Catatan kecil mengalahkan kesan besar." },
  { nama: "Ivan Pavlov", tahun: "1849–1936", label: "Fakta ilmiah", isi: "Anjingnya berliur hanya karena bunyi yang dikaitkan dengan makanan. Pengondisian klasik: otak belajar kaitan. Bunyi notifikasi HP-mu bekerja dengan cara yang sama pada manusia.", pakai: "Putus kaitannya: matikan bunyi notifikasi yang tidak penting." },
  { nama: "B. F. Skinner", tahun: "1904–1990", label: "Teori", isi: "Menunjukkan perilaku dibentuk hadiah dan akibatnya. Hadiah yang tidak menentu (kadang dapat, kadang tidak) paling kuat membuat ketagihan — persis cara feed dan judi dirancang.", pakai: "Beri hadiah kecil dan segera untuk kebiasaan baikmu. Otak belajar dari yang segera." },
  { nama: "Aaron Beck", tahun: "1921–2021", label: "Teori", isi: "Bapak terapi kognitif: penderitaan sering datang bukan dari kejadian, tapi dari tafsir otomatis yang miring. Pikiran bisa diperiksa buktinya seperti ilmuwan memeriksa dugaan.", pakai: "Tulis pikiran burukmu, lalu tanya: bukti untuk? bukti melawan? tafsir adilnya apa?" },
  { nama: "Viktor Frankl", tahun: "1905–1997", label: "Teori", isi: "Psikiater yang selamat dari kamp konsentrasi Nazi dan menulis Man's Search for Meaning. Menurutnya manusia bisa menahan hampir apa pun kalau punya 'mengapa'. Makna ditemukan lewat kerja, cinta, dan sikap terhadap penderitaan.", pakai: "Tulis 'mengapa'-mu dalam satu kalimat. Baca saat ingin menyerah." },
  { nama: "Jean Piaget", tahun: "1896–1980", label: "Teori", isi: "Mengamati anak-anak dan menunjukkan cara berpikir berkembang bertahap. Anak bukan orang dewasa kecil. Sebagian tahapnya kini diperbaiki riset baru, tapi gagasan besarnya bertahan.", pakai: "Belajar pun bertahap. Jangan menuntut dirimu loncat tahap." },
  { nama: "Carol Dweck", tahun: "1946–sekarang", label: "Teori", isi: "Risetnya tentang mindset: orang yang percaya kemampuan bisa dilatih lebih tahan menghadapi kegagalan daripada yang percaya bakat itu tetap. Efeknya nyata tapi tidak ajaib — tetap butuh latihan dan strategi.", pakai: "Ganti 'aku tidak bisa' jadi 'aku belum bisa, dan ini langkah latihannya'." },
];

export const TUGAS: { judul: string; isi: string }[] = [
  { judul: "Peta pemicumu", isi: "Tiga hari ini, tiap kali keinginan kuat muncul (scroll, jajan, marah), catat: jam berapa, di mana, perasaan apa sebelumnya. Di akhir, lingkari pola yang paling sering muncul." },
  { judul: "Satu penghalang", isi: "Pasang satu penghalang fisik untuk kebiasaan burukmu (HP di luar kamar, aplikasi dihapus dari layar depan, camilan tidak dibeli). Laporkan: apa penghalangnya, apa yang terasa beda?" },
  { judul: "Surat untuk dirimu setahun lagi", isi: "Tulis surat pendek: kamu sekarang di mana, kamu berharap dia sudah jadi orang seperti apa, dan satu hal yang kamu janjikan mulai minggu ini." },
  { judul: "Wawancara orang tua", isi: "Tanya satu hal ke ayah atau ibumu yang belum pernah kamu tanya: masa mudanya, hal yang ia sesali, atau yang membuatnya bangga. Tulis yang kamu pelajari." },
  { judul: "Minggu tanpa keluhan lisan", isi: "Bukan memendam — tiap keluhan yang mau keluar, ubah jadi satu kalimat: 'Yang bisa kulakukan soal ini adalah…'. Catat berapa kali berhasil." },
  { judul: "Ajari satu orang", isi: "Jelaskan dikotomi kendali ke satu orang dengan contoh hidupnya. Mengajar adalah cara belajar paling kuat. Tulis bagaimana rasanya." },
  { judul: "Audit waktumu", isi: "Lihat laporan waktu layar HP-mu minggu ini. Tulis angkanya dengan jujur, lalu putuskan satu jamnya mau dipindah ke mana." },
  { judul: "Hari yang disengaja", isi: "Rencanakan satu hari penuh malam sebelumnya: bangun, kerja, belajar, keluarga, tidur. Jalani, lalu laporkan bagian mana yang meleset dan kenapa." },
];

export const ETIKA: { judul: string; isi: string }[] = [
  { judul: "Psikologi bukan alat melabeli orang", isi: "Belajar istilah bukan izin mendiagnosis teman, keluarga, atau diri sendiri. Diagnosis hanya oleh profesional yang memeriksa langsung. Di sini kita belajar memahami, bukan memberi cap." },
  { judul: "Rahasia orang tetap rahasia", isi: "Kalau orang bercerita padamu, ceritanya bukan bahan obrolan. Kepercayaan adalah fondasi semua hubungan yang menolong." },
  { judul: "Tahu batas kemampuan", isi: "Teman yang baik mendengar dan menemani. Terapis menangani gangguan. Menolong melebihi kemampuan bisa melukai dua-duanya — mengantar ke bantuan yang tepat itu juga menolong." },
  { judul: "Persetujuan dan hormat", isi: "Tidak memanipulasi orang dengan ilmu psikologi — bukan untuk jualan licik, bukan untuk mengendalikan pasangan. Ilmu ini untuk membebaskan, mulai dari dirimu." },
  { judul: "Jujur soal bukti", isi: "Bedakan fakta, teori, filsafat, dan pendapat. Kalau belum tahu, bilang belum tahu. Itu sikap ilmiah yang sebenarnya." },
];

export const CHECKLIST_DOOM = [
  "HP dicas di luar kamar / jauh dari kasur",
  "Notifikasi tidak penting dimatikan",
  "Aplikasi scroll dihapus dari layar depan",
  "Layar hitam-putih atau mode malam jam tidur",
  "Jam tidur ditentukan, ada alarm pengingat",
  "Pengganti siap: buku, air minum, atau jurnal di dekat kasur",
];

export const TUJUAN: Record<string, string[]> = { ...TUJUAN_DASAR, ...TUJUAN2 };
export const GLOSARIUM: [string, string, string][] = [...GLOSARIUM_DASAR, ...GLOSARIUM2];
