// Video Saka: rangkuman Bahasa Indonesia untuk SETIAP video YouTube yang
// berbahasa Inggris (permintaan pengguna 2026-12-21: "tugas dari masing
// masing avatar kaya saka qori dan bibo adalah membuat rangkuman agar yang
// ga bisa bahasa inggris bisa tetap belajar... jadi ada video tetap ada
// video sendiri yang di buat oleh kamu kaya video saka").
//
// Video aslinya TIDAK diganti dan tetap diputar di dalam aplikasi. Ini
// video buatan Saka sendiri: papan yang muncul bertahap, narasi suara
// perangkat Bahasa Indonesia, subtitle besar — isinya dirangkum dengan
// kata-kata Saka sendiri, BUKAN terjemahan kata per kata dan bukan
// transkrip mereka. Tanpa statistik, kutipan, atau nama riset karangan;
// filsafat stoik disebut filsafat. Kuncinya id video YouTube di
// VideoYoutube.tsx; tes website mengunci bahwa semua video Inggris punya
// rangkuman ini.

export interface AdeganRangkuman { j: string; p?: string[]; t: string }
export interface RangkumanVideo { judul: string; adegan: AdeganRangkuman[] }

export const RANGKUMAN_SAKA: Record<string, RangkumanVideo> = {
  // ---- CrashCourse Psychology ----
  vo4pMVb0R6M: { judul: "Apa Itu Psikologi Sebenarnya", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "CrashCourse membuka kuliah psikologi dengan satu pertanyaan: bagaimana cara meneliti pikiran yang tidak bisa dilihat? Jawabannya mengubah tebakan soal manusia menjadi ilmu." },
    { j: "Dulu cuma filsafat", p: ["Bertanya soal jiwa", "Lalu diukur di lab"], t: "Berabad-abad orang berdebat soal pikiran dari kursi. Psikologi lahir saat Wilhelm Wundt membuka laboratorium pertama dan mulai mengukur reaksi manusia, bukan cuma memikirkannya." },
    { j: "Aliran-aliran besar", p: ["Struktur pikiran", "Perilaku", "Alam bawah sadar", "Manusia utuh"], t: "Lalu lahir aliran yang saling berdebat: yang membedah pikiran, yang hanya percaya perilaku terlihat, Freud dengan bawah sadar, dan yang melihat manusia sebagai pribadi utuh yang bisa bertumbuh." },
    { j: "Sekarang banyak kacamata", t: "Psikolog hari ini tidak memilih satu aliran. Satu perilaku dilihat dari otak, belajar, pikiran, keluarga, dan budaya sekaligus — karena manusia memang tidak punya satu sebab tunggal." },
    { j: "Kenapa sulit", t: "Manusia berubah saat tahu sedang diamati, ingatannya suka mengarang, dan tiap orang beda. Makanya psikologi butuh cara meneliti yang hati-hati, bukan kata motivasi yang terdengar benar." },
    { j: "Yang kamu bawa pulang", t: "Di aplikasi ini kita pakai sikap yang sama: bedakan fakta ilmiah, teori, filsafat, dan keterampilan. Kalau ada klaim psikologi terdengar terlalu bagus, tanya dulu buktinya." },
  ] },
  gAMbkJk6gnE: { judul: "Dari Mana Emosi Datang", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Kamu lari karena takut, atau takut karena badanmu sudah lari duluan? Kuliah ini membedah urutan emosi — dan urutannya penting buat mengontrolnya." },
    { j: "Teori pertama: badan duluan", p: ["Jantung berdebar", "Baru terasa takut"], t: "James dan Lange bilang emosi adalah bacaan otak atas badan: jantung berdebar, tangan gemetar, lalu otak menamainya takut. Badan bergerak dulu, rasa menyusul." },
    { j: "Teori kedua: bersamaan", t: "Cannon dan Bard membantah: badan terlalu lambat dan terlalu mirip untuk semua emosi. Menurut mereka otak mengirim rasa dan reaksi badan pada saat yang sama." },
    { j: "Teori ketiga: pikiran ikut menentukan", p: ["Badan naik", "Pikiran menamai", "Jadilah emosi"], t: "Schachter dan Singer menambahkan kuncinya: badan yang berdebar sama bisa jadi takut atau jatuh cinta, tergantung pikiranmu menamainya apa. Tafsir ikut membuat emosi." },
    { j: "Alarm tubuh", t: "Di baliknya ada sistem saraf: gas untuk siaga dan melawan, rem untuk tenang dan pulih. Emosi kuat artinya gasmu sedang ditekan penuh, bukan kamu orang rusak." },
    { j: "Yang kamu bawa pulang", t: "Karena pikiran ikut menamai emosi, emosi bisa diubah dari dua pintu: tenangkan badan, atau periksa tafsirnya. Dua-duanya kita latih di bab regulasi emosi." },
  ] },
  "4KbSRXP0wik": { judul: "Emosi, Stres, dan Badan", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Stres itu tidak selalu musuh. Kuliah ini menjelaskan kapan stres menolongmu, kapan ia mulai merusak badan, dan kenapa cara berpikirmu ikut menentukan." },
    { j: "Emosi dasar", p: ["Senang", "Marah", "Takut", "Sedih", "Jijik", "Kaget"], t: "Wajah manusia di mana-mana menunjukkan emosi dasar yang mirip. Emosi itu bawaan evolusi: sinyal cepat soal bahaya, kehilangan, dan siapa yang bisa dipercaya." },
    { j: "Stres singkat itu berguna", t: "Saat ada ancaman, badan menyalakan alarm: jantung cepat, fokus tajam, tenaga dikirim ke otot. Untuk ujian atau bahaya sesaat, itu memang yang kamu butuhkan." },
    { j: "Stres yang tidak mati-mati", t: "Masalahnya kalau alarmnya menyala berbulan-bulan. Tidur rusak, daya tahan turun, badan aus. Stres kronis bukan cuma perasaan — ia meninggalkan bekas di kesehatan." },
    { j: "Pikiran ikut menekan gas", t: "Orang yang menafsir semua hal sebagai ancaman menyalakan alarmnya lebih sering. Sebaliknya rasa punya kendali dan dukungan orang lain benar-benar menurunkan beban stres." },
    { j: "Yang kamu bawa pulang", t: "Targetnya bukan hidup tanpa stres, tapi alarm yang bisa mati lagi: tidur, gerak, jeda, orang yang dipercaya, dan tafsir yang lebih jujur." },
  ] },
  vHrmiy4W9C0: { judul: "Kenalan dengan Otakmu", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Otak bukan satu gumpalan yang berpikir. Ia kota dengan banyak daerah, tiap daerah ada tugasnya — dan kuliah ini jadi pemandu wisatanya." },
    { j: "Bagian tua: bertahan hidup", p: ["Napas dan jantung", "Alarm bahaya", "Lapar dan haus"], t: "Di dalam ada bagian-bagian tua yang mengatur napas, jantung, lapar, dan alarm bahaya. Bagian ini cepat dan keras, karena tugasnya membuatmu tetap hidup." },
    { j: "Bagian baru: berpikir", t: "Di luarnya kulit otak yang berlipat-lipat: melihat, mendengar, bahasa, ingatan. Di dahi ada bagian yang merencanakan dan menahan diri — yang paling lambat matang, dan paling gampang capek." },
    { j: "Belajar dari cedera", t: "Banyak yang kita tahu datang dari orang yang otaknya cedera di satu titik lalu kehilangan satu kemampuan. Begitu cara ilmuwan memetakan tugas tiap daerah." },
    { j: "Satu sistem", t: "Otak bicara dengan badan lewat saraf dan hormon. Kurang tidur, lapar, dan sakit benar-benar mengubah pikiranmu hari itu — bukan alasan, memang cara kerjanya." },
    { j: "Yang kamu bawa pulang", t: "Kontrol diri itu kerja bagian otak yang gampang capek melawan bagian tua yang cepat. Makanya tidur dan makan bukan hiasan — itu bahan bakar remmu." },
  ] },
  jReX7qKU2yc: { judul: "Kesadaran dan Perhatian", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Apa artinya sadar? Kuliah ini menunjukkan kesadaran itu bertingkat, perhatian itu sempit, dan sebagian besar harimu berjalan otomatis." },
    { j: "Bukan saklar", p: ["Tidur dalam", "Mimpi", "Mengantuk", "Sadar penuh"], t: "Kesadaran naik turun seperti dimmer lampu: tidur dalam, mimpi, setengah sadar, sampai fokus penuh. Di tiap tingkat, yang kamu alami berbeda." },
    { j: "Perhatian itu pintu sempit", t: "Di pesta yang ramai kamu tetap bisa mendengar namamu disebut. Otak menyaring hampir semuanya dan hanya meloloskan sedikit — perhatian adalah pilihan, mau tidak mau." },
    { j: "Otomatis itu normal", t: "Menyetir jalan yang hafal, membuka HP tanpa sadar: otak menghemat tenaga dengan otomatisasi. Berguna untuk keahlian, berbahaya untuk kebiasaan yang tidak kamu pilih." },
    { j: "Tidur bagian dari kesadaran", t: "Tidur bukan mati sementara. Otak bekerja membereskan ingatan dan emosi. Kurang tidur membuat perhatian dan kontrol diri besoknya jauh lebih buruk." },
    { j: "Yang kamu bawa pulang", t: "Yang tidak kamu perhatikan, tidak bisa kamu ubah. Langkah pertama mengontrol diri selalu sama: sadari dulu apa yang sedang berjalan otomatis." },
  ] },
  "R-sVnmmw6WY": { judul: "Pikiran yang Menakjubkan Sekaligus Menipu", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Pikiranmu bisa memecahkan soal sulit dan tertipu soal gampang di menit yang sama. Kuliah ini menjelaskan jalan pintas di baliknya." },
    { j: "Otak suka jalan pintas", t: "Untuk menghemat tenaga, otak memakai aturan cepat: yang gampang diingat terasa sering terjadi, yang mirip contoh terasa pasti begitu. Biasanya menolong, kadang menyesatkan." },
    { j: "Terpaku cara lama", p: ["Benda cuma satu guna", "Cara lama diulang"], t: "Kita terpaku pada guna biasa sebuah benda dan cara yang dulu berhasil, sampai tidak melihat jalan lain yang lebih sederhana di depan mata." },
    { j: "Terlalu percaya diri", t: "Manusia melebih-lebihkan seberapa benar ingatan dan tebakannya, dan lebih suka mencari bukti yang membenarkan dirinya daripada yang membantah." },
    { j: "Kata-kata mengubah pilihan", t: "Pilihan yang sama terasa beda tergantung dibingkai sebagai untung atau rugi. Iklan dan aplikasi tahu ini, dan memakainya setiap hari padamu." },
    { j: "Yang kamu bawa pulang", t: "Berpikir cepat untuk hal kecil, berhenti dan berpikir pelan untuk keputusan besar. Jeda singkat adalah obat paling murah untuk jalan pintas pikiran." },
  ] },
  "75g4d5sF3xI": { judul: "Bias dalam Menilai Diri dan Orang", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Kenapa kesalahan orang lain terasa karena sifatnya, sedangkan kesalahanmu karena keadaan? Kuliah ini membongkar bias yang bekerja tanpa terasa." },
    { j: "Ukuran yang beda", p: ["Orang telat: malas", "Aku telat: macet"], t: "Kita menjelaskan perilaku orang dengan wataknya, perilaku sendiri dengan situasi. Bias ini membuat kita cepat menghakimi dan lambat memahami." },
    { j: "Kelompokku dan kelompok mereka", t: "Otak membagi dunia jadi kami dan mereka dengan sangat mudah, lalu menilai kami lebih beragam dan lebih baik. Akar banyak prasangka ada di sini." },
    { j: "Yang terasa benar", t: "Stereotip terasa benar karena kita hanya mengingat contoh yang cocok dan melupakan yang tidak. Perasaan yakin bukan bukti." },
    { j: "Bias juga ke diri sendiri", t: "Kita mengambil pujian untuk keberhasilan dan menyalahkan keadaan untuk kegagalan — kadang melindungi harga diri, kadang menghalangi belajar dari salah." },
    { j: "Yang kamu bawa pulang", t: "Sebelum menghakimi orang, tanya: keadaan apa yang mungkin sedang dia hadapi? Satu pertanyaan itu melemahkan bias terbesar kita." },
  ] },
  sUrV6oZ3zsk: { judul: "Bagaimana Kepribadian Diukur", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Tes kepribadian di medsos itu hiburan. Kuliah ini menunjukkan cara ilmiahnya: sifat yang diukur, diuji, dan tetap bisa berubah." },
    { j: "Lima sifat besar", p: ["Terbuka", "Teliti", "Ramah bergaul", "Mudah akur", "Peka cemas"], t: "Riset bertahun-tahun mengerucut ke lima sifat besar. Semua orang punya kelimanya, bedanya cuma di takaran — bukan tipe hitam putih." },
    { j: "Tes yang baik itu teruji", t: "Kuesioner ilmiah diperiksa: hasilnya tetap dari waktu ke waktu, dan benar-benar mengukur yang katanya diukur. Tes asal-asalan gagal di dua-duanya." },
    { j: "Gen dan hidup", t: "Kepribadian sebagian bawaan lahir, sebagian dibentuk pengalaman. Anak kembar yang terpisah pun mirip, tapi tidak pernah sama persis." },
    { j: "Situasi ikut bicara", t: "Orang pendiam bisa ramai di antara teman dekatnya. Sifat itu kecenderungan, bukan naskah — keadaan tetap menggeser perilaku." },
    { j: "Yang kamu bawa pulang", t: "Sifatmu bukan vonis. Teliti dan tenang bisa dilatih pelan-pelan lewat kebiasaan, persis yang kita kerjakan di aplikasi ini." },
  ] },
  mUELAiHbCxc: { judul: "Freud, Dibahas dengan Kritis", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Freud paling terkenal dan paling diperdebatkan. Kuliah ini menceritakan teorinya dengan adil, lalu menunjukkan mana yang tidak tahan diuji." },
    { j: "Tiga penghuni kepala", p: ["Id: mau sekarang", "Ego: penengah", "Superego: suara aturan"], t: "Menurut Freud ada id yang menuntut kesenangan, superego yang membawa aturan dan rasa bersalah, dan ego yang menengahi keduanya di dunia nyata." },
    { j: "Bawah sadar dan pertahanan", t: "Keinginan yang tidak diterima ditekan ke bawah sadar, lalu bocor lewat mimpi, keceplosan, dan mekanisme pertahanan seperti menyangkal atau menyalahkan orang." },
    { j: "Masalahnya: sulit diuji", t: "Teori yang bisa menjelaskan semua hasil sekaligus tidak bisa dibuktikan salah. Tes bercak tinta pun hasilnya lebih banyak tergantung penafsirnya." },
    { j: "Yang tetap berguna", t: "Gagasan bahwa banyak proses pikiran berjalan di luar kesadaran, dan masa kecil ikut membentuk kita, tetap hidup — tapi dalam bentuk yang sudah diperbaiki riset." },
    { j: "Yang kamu bawa pulang", t: "Pakai id-ego-superego sebagai kiasan yang menolong melihat tarik-menarik di kepalamu, bukan sebagai peta otak sungguhan." },
  ] },
  "8nz2dtv--ok": { judul: "Bagaimana Anak Membangun Pengetahuan", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Anak bukan orang dewasa kecil. Kuliah ini mengikuti Piaget: cara berpikir anak berubah tahap demi tahap seiring umur." },
    { j: "Tahap-tahapnya", p: ["Indra dan gerak", "Simbol dan bahasa", "Logika nyata", "Logika abstrak"], t: "Bayi belajar lewat indra dan gerakan, lalu bahasa dan imajinasi, lalu logika untuk benda nyata, dan akhirnya berpikir abstrak soal kemungkinan." },
    { j: "Benda tetap ada", t: "Bayi kecil mengira benda yang tertutup itu hilang. Saat ia paham benda tetap ada walau tak terlihat, dunianya berubah total — begitulah pengetahuan dibangun." },
    { j: "Kritiknya", t: "Riset sesudahnya menunjukkan anak sering bisa lebih awal dari kata Piaget, dan tahapnya tidak seketat tangga. Teorinya diperbaiki, bukan dibuang." },
    { j: "Orang lain ikut mengajar", t: "Anak juga belajar dari dibimbing orang yang sedikit lebih bisa. Belajar itu kegiatan sosial, bukan cuma di dalam kepala sendiri." },
    { j: "Yang kamu bawa pulang", t: "Kamu pun sedang di satu tahap hidup, sedang belajar hal berikutnya. Pelan dan berurutan itu bukan lambat — memang begitu pengetahuan tumbuh." },
  ] },
  hFV71QPvX2I: { judul: "Cara Psikolog Meneliti dengan Benar", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Ini bekal melawan pseudosains: bagaimana psikolog membedakan yang benar-benar terbukti dari yang cuma terdengar meyakinkan." },
    { j: "Korelasi bukan sebab", p: ["Dua hal naik bersama", "Belum tentu sebab-akibat"], t: "Penjualan es krim dan orang tenggelam naik bersama, sebabnya musim panas. Dua hal yang bergerak bersama belum tentu yang satu menyebabkan yang lain." },
    { j: "Eksperimen butuh pembanding", t: "Untuk tahu sebab, orang dibagi acak jadi kelompok perlakuan dan pembanding. Tanpa pembanding, kamu tidak tahu apa yang akan terjadi dengan sendirinya." },
    { j: "Harapan bisa menipu", t: "Peserta dan peneliti sama-sama bisa terpengaruh harapan, makanya sering dua-duanya tidak diberi tahu siapa dapat apa sampai selesai." },
    { j: "Etika itu pagar", t: "Penelitian manusia punya aturan: izin, tidak menyakiti, boleh berhenti. Ilmu yang baik tidak mengorbankan orangnya." },
    { j: "Yang kamu bawa pulang", t: "Klaim besar butuh bukti besar. Sebelum percaya tips psikologi viral, tanya: dibanding apa, pada siapa, dan siapa yang untung kalau aku percaya?" },
  ] },
  "6nEL44QkL9w": { judul: "Terapi Psikologi Itu Apa", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Terapi bukan curhat berbayar dan bukan mistis. Kuliah ini memetakan aliran-alirannya dan apa yang membuatnya bekerja." },
    { j: "Banyak aliran", p: ["Mengubah pikiran", "Mengubah perilaku", "Menerima dan bertumbuh"], t: "Ada yang bekerja lewat pikiran, ada yang lewat latihan perilaku, ada yang lewat penerimaan dan pertumbuhan pribadi. Masalah beda, alatnya beda." },
    { j: "Yang paling teruji", t: "Terapi kognitif-perilaku, yang kita pelajari dasarnya di sini, termasuk yang paling banyak buktinya untuk cemas dan sedih berkepanjangan." },
    { j: "Hubungan itu obatnya juga", t: "Di semua aliran, rasa dipercaya dan dipahami terapis ikut menentukan hasil. Teknik penting, manusia di depannya juga penting." },
    { j: "Bukan tanda lemah", t: "Minta bantuan profesional sama wajarnya dengan ke dokter untuk badan. Aplikasi ini guru, bukan pengganti psikolog." },
    { j: "Yang kamu bawa pulang", t: "Kalau bebanmu sudah mengganggu tidur, kerja, dan hidup berhari-hari, langkah kuat berikutnya adalah manusia profesional — bukan aplikasi mana pun." },
  ] },
  "343ORgL3kIc": { judul: "Trauma dan Adiksi, dengan Hati-hati", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Topiknya berat dan kuliah ini membahasnya hati-hati. Boleh kamu lewati kapan saja — rangkumanku ini pun boleh berhenti di tengah." },
    { j: "Alarm yang tidak mati", t: "Sesudah kejadian yang sangat mengancam, alarm tubuh sebagian orang tetap menyala: mudah kaget, mimpi buruk, menghindari pengingat. Itu luka, bukan manja." },
    { j: "Adiksi bukan kurang niat", p: ["Otak belajar", "Pemicu kuat", "Rem melemah"], t: "Zat dan perilaku adiktif membajak sistem belajar otak: pemicunya jadi sangat kuat, remnya melemah. Makanya niat saja sering tidak cukup." },
    { j: "Dua-duanya sering bertemu", t: "Orang yang terluka kadang memakai sesuatu untuk mematikan rasa, lalu terjerat dua masalah sekaligus. Menghakimi tidak menolong satu pun." },
    { j: "Pemulihan itu nyata", t: "Dengan bantuan profesional, waktu, dan lingkungan yang berubah, otak dan hidup bisa pulih. Jalannya jarang lurus, kambuh bukan gagal total." },
    { j: "Yang kamu bawa pulang", t: "Kalau ini dekat dengan hidupmu, kamu tidak harus menanggungnya sendiri. Cerita ke orang yang dipercaya, atau SEJIWA Kemenkes 119 tekan 8, darurat 112." },
  ] },
  UGxGDdQnC1Y: { judul: "Bagaimana Orang Lain Menggerakkan Kita", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Kamu merasa keputusanmu milikmu sendiri. Kuliah ini menunjukkan seberapa sering kelompok dan otoritas ikut mengambilkannya." },
    { j: "Ikut kelompok", p: ["Takut beda", "Mengira mereka tahu"], t: "Orang menyesuaikan jawaban yang jelas-jelas salah demi tidak beda sendiri. Dua sebabnya: ingin diterima, dan mengira kelompok lebih tahu." },
    { j: "Patuh pada otoritas", t: "Eksperimen klasik menunjukkan orang biasa bisa terus menuruti perintah yang menyakiti, hanya karena yang menyuruh memakai jas lab. Otoritas itu kuat sekali." },
    { j: "Penonton yang diam", t: "Makin banyak saksi, makin tiap orang merasa bukan tugasnya menolong. Tanggung jawab yang dibagi ke semua orang sering tidak diambil siapa-siapa." },
    { j: "Satu suara beda", t: "Kabar baiknya: satu orang saja yang berani beda membuat orang lain jauh lebih berani. Keberanian juga menular." },
    { j: "Yang kamu bawa pulang", t: "Batasan dan keputusan yang ditulis sebelum masuk situasi adalah perisaimu. Di tengah tekanan kelompok, pikiran jarang menang sendirian." },
  ] },

  // ---- TED ----
  arj7oStGLkU: { judul: "Isi Kepala Orang yang Suka Menunda", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Tim Urban bercerita lucu soal menunda tugas sampai malam terakhir — lalu di akhir ia menusuk dengan satu kebenaran yang tidak lucu sama sekali." },
    { j: "Dua penghuni kepala", p: ["Pengambil keputusan rasional", "Monyet kesenangan seketika"], t: "Di kepala penunda ada pengambil keputusan yang tahu apa yang penting, dan monyet yang hanya peduli senang sekarang. Monyetnya jauh lebih kuat dari yang kita akui." },
    { j: "Monster panik", t: "Monyet itu hanya takut pada satu hal: monster panik yang bangun saat tenggat sudah di depan mata. Makanya tugas bertenggat akhirnya selesai juga, dengan cara menyiksa." },
    { j: "Yang benar-benar berbahaya", t: "Hal terpenting dalam hidup tidak punya tenggat: kesehatan, orang tua, cita-cita, belajar. Tidak ada monster panik yang akan membangunkanmu untuk itu." },
    { j: "Kalender hidup", t: "Ia menunjukkan hidup sebagai kotak-kotak minggu yang jumlahnya ternyata tidak sebanyak yang kita kira. Sebagian sudah terisi dan tidak bisa kembali." },
    { j: "Yang kamu bawa pulang", t: "Kita semua penunda untuk sesuatu. Pertanyaannya bukan bagaimana jadi sempurna, tapi hal tanpa tenggat apa yang mau kamu mulai minggu ini juga." },
  ] },
  qzR62JJCMBQ: { judul: "Sepuluh Menit yang Benar-Benar Diam", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Andy Puddicombe, mantan biksu, bertanya sederhana: kapan terakhir kamu diam sepuluh menit tanpa melakukan apa-apa?" },
    { j: "Pikiran yang tidak pernah diam", t: "Badan kita rawat tiap hari, pikiran dibiarkan berlari dari kenangan ke kekhawatiran. Kita hampir tidak pernah benar-benar berada di saat ini." },
    { j: "Bukan mengosongkan pikiran", p: ["Duduk", "Sadari napas", "Melayang itu wajar", "Kembali pelan"], t: "Mindfulness bukan memaksa pikiran kosong. Ia melatih melihat pikiran datang dan pergi tanpa terseret, seperti menonton mobil lewat dari pinggir jalan." },
    { j: "Tanpa dupa, tanpa posisi aneh", t: "Duduk biasa di kursi cukup. Sepuluh menit sehari, bukan untuk jadi orang lain, tapi untuk kenal pikiranmu sendiri." },
    { j: "Hasilnya di hidup nyata", t: "Pikiran yang lebih jernih membuatmu lebih hadir untuk orang dan pekerjaan di depanmu, dan tidak cepat meledak oleh hal kecil." },
    { j: "Yang kamu bawa pulang", t: "Mulai dari dua menit pun sah. Diam, napas, sadari, kembali. Itu latihan otot perhatian, bukan ujian ketenangan." },
  ] },

  // ---- Einzelgänger (filsafat stoik, disebut filsafat) ----
  wxX8RdpN5M8: { judul: "Latihan Stoik Membangun Kontrol Diri", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Ini filsafat stoik, bukan sains: latihan-latihan kecil dari Epictetus dan Marcus Aurelius untuk tidak diperbudak kenyamanan." },
    { j: "Kenyamanan perlu batas", t: "Stoik curiga pada kesenangan yang tidak dibatasi: yang awalnya nikmat pelan-pelan jadi kebutuhan, lalu jadi tuan yang memerintahmu." },
    { j: "Latihan kecil yang disengaja", p: ["Tunda yang enak", "Sederhana sebentar", "Buktikan sanggup"], t: "Mereka berlatih dengan sengaja: makan sederhana, menunda yang enak, menahan diri dalam hal kecil. Tujuannya membuktikan pada diri sendiri bahwa kamu sanggup." },
    { j: "Bukan menyiksa diri", t: "Latihannya terukur dan sementara, seperti atlet berlatih. Yang dibangun kebebasan, bukan penderitaan." },
    { j: "Sederhana itu kekuatan", t: "Makin sedikit yang kamu butuhkan untuk merasa cukup, makin sedikit yang bisa dipakai dunia untuk mengendalikanmu." },
    { j: "Yang kamu bawa pulang", t: "Pilih satu kenyamanan minggu ini dan beri batas kecil yang jelas. Kontrol diri tumbuh dari bukti-bukti kecil, bukan janji besar." },
  ] },
  "02o-gxQy130": { judul: "Kenapa Kamu Kurang Disiplin", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Filsafat stoik melihat disiplin bukan sebagai hukuman diri, tapi kebajikan: memakai harimu dengan bijak sebelum harinya habis." },
    { j: "Satu keluarga", p: ["Disiplin", "Ketekunan", "Kontrol diri"], t: "Disiplin, ketekunan, dan kontrol diri itu satu keluarga. Melatih yang satu menguatkan yang lain, dan semuanya kalah oleh hidup tanpa arah." },
    { j: "Bintang penunjuk", t: "Stoik menyarankan punya arah yang jelas, seperti pelaut memegang bintang. Tanpa arah, tiap godaan kecil terasa sama pentingnya dengan tujuanmu." },
    { j: "Hari ini bahannya", t: "Kamu tidak mengendalikan seberapa panjang hidupmu, tapi hari ini di tanganmu. Disiplin adalah cara menghormati waktu yang tidak bisa dibeli lagi." },
    { j: "Lembut tapi tegas", t: "Jatuh satu hari bukan alasan membuang semuanya. Stoik bangun lagi dan melanjutkan, tanpa drama dan tanpa menghina diri." },
    { j: "Yang kamu bawa pulang", t: "Tulis bintang penunjukmu satu kalimat, lalu satu tindakan kecil hari ini yang mengarah ke sana. Itu disiplin versi stoik." },
  ] },
  bgL9z3Sexz8: { judul: "Tidak Ada yang Menyakitimu Tanpa Izinmu", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Marcus Aurelius, kaisar yang menulis untuk dirinya sendiri: yang paling menyakiti sering bukan kejadiannya, tapi penilaianmu atasnya." },
    { j: "Kejadian dan tafsir itu dua", p: ["Kejadian", "Penilaianmu", "Rasa sakitnya"], t: "Orang berkata kasar, itu kejadian. Aku tidak berharga, itu penilaian. Rasa sakit terbesar biasanya lahir di langkah kedua." },
    { j: "Selalu ada pilihan menilai", t: "Kamu tidak selalu bisa memilih yang terjadi, tapi cara menilainya masih di tanganmu. Di situlah kebebasan stoik tinggal." },
    { j: "Bukan pura-pura tidak sakit", t: "Stoik bukan robot. Nyeri dan sedih itu nyata; yang dilatih adalah tidak menambahinya dengan cerita yang menyiksa diri berulang-ulang." },
    { j: "Melihat yang tetap indah", t: "Di tengah sulit pun Marcus melatih diri melihat yang masih baik dan yang masih bisa dikerjakan. Perhatian itu pilihan." },
    { j: "Yang kamu bawa pulang", t: "Saat tersinggung, pisahkan: apa kejadiannya persis, apa tafsirku? Sering bebannya langsung turun separuh." },
  ] },
  KDsdLKDHIWI: { judul: "Masalahnya Bukan Hidup, tapi Ekspektasimu", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Filsafat stoik yang membumi: banyak penderitaan lahir karena kita menuntut dunia berjalan menurut skenario kita." },
    { j: "Menerima orang apa adanya", t: "Orang lain akan tetap jadi dirinya: kadang egois, kadang mengecewakan. Mengharap mereka berubah demi tenangmu adalah resep marah tiap hari." },
    { j: "Menerima yang berubah", p: ["Orang berubah", "Keadaan berubah", "Semua sementara"], t: "Segala yang kamu sayangi bersifat sementara. Stoik mengingatnya bukan untuk sedih, tapi supaya menghargainya selagi ada." },
    { j: "Kemalangan bagian dari hidup", t: "Sakit, gagal, dan kehilangan bukan kesalahan sistem. Mengharap hidup tanpa itu membuat tiap kemalangan terasa seperti pengkhianatan." },
    { j: "Ketat ke diri, lentur ke dunia", t: "Balik kebiasaan kita: tuntut dirimu sendiri dengan jujur, dan beri dunia kelenturan. Di situ tenang mulai masuk." },
    { j: "Yang kamu bawa pulang", t: "Ekspektasi apa yang paling sering menyiksamu? Longgarkan satu saja minggu ini, dan lihat bedanya." },
  ] },
  "8b5M8Y1aOL4": { judul: "Dua Jam Kebijaksanaan Stoik, Intinya", adegan: [
    { j: "Video aslinya Inggris, isinya ini", t: "Ini kompilasi dua jam banyak video stoik. Tidak perlu ditonton sekaligus — ini peta isinya supaya kamu tahu sedang mendengar apa." },
    { j: "Melepaskan dan menerima", p: ["Yang di luar kendali", "Dilepas", "Yang di tanganmu", "Dikerjakan"], t: "Benang merahnya dikotomi kendali: lepaskan yang memang bukan urusanmu, kerjakan sungguh-sungguh yang di tanganmu." },
    { j: "Iri, tersinggung, panik", t: "Satu-satu dibahas: iri lahir dari membandingkan, tersinggung dari penilaian, panik dari membayangkan masa depan sebagai kepastian." },
    { j: "Pandangan dari atas", t: "Latihan Marcus membayangkan hidupmu dari ketinggian: masalah yang terasa raksasa mengecil ke ukuran sebenarnya." },
    { j: "Kontrol diri dan memento mori", t: "Bagian akhir soal menahan nafsu dan mengingat kematian — bukan untuk takut, tapi supaya hari ini tidak dibuang." },
    { j: "Yang kamu bawa pulang", t: "Dengarkan satu bagian saja tiap kali, atau cukup rangkuman ini. Stoik itu dilatih harian, bukan ditamatkan sekali duduk." },
  ] },
};
