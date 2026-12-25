const CATEGORY_LABELS = {
  "makrab-1": "Makrab #1",
  "makrab-2": "Makrab #2",
  "makrab-3": "Makrab #3",
  "bukber-1": "Bukber 1",
  "bukber-2": "Bukber 2",
  kelas: "Kelas",
  motoran: "Motoran"
};

const AUTO_PLACE_SET = new Set([
  "Makrab #1",
  "Makrab #2",
  "Makrab #3",
  "Bukber 1",
  "Bukber 2",
  "Kelas",
  "Motoran"
]);

const humanizeStem = (stem) =>
  String(stem || "Momen SI-47-04")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

/* Metadata kurasi berdasarkan nama file.
 * Kategori selalu mengikuti folder di public/assets/gallery/<kategori>/.
 * group: true menandai momen ramai-ramai khusus section Arsip di Beranda
 * (dipisah total dari foto Kenangan dan Linimasa agar tidak ada duplikat).
 */
const MEDIA_META = {
  "makrab1-02.webp": { order: 0, title: "Foto Bersama Pinggir Kolam", caption: "Hampir seluruh kelas masuk dalam satu bingkai saat Makrab #1.", date: "Nov 2023", place: "Makrab #1", size: "large", width: 1600, height: 1067, alt: "Foto bersama kelas SI-47-04 di pinggir kolam Makrab pertama" },
  "makrab1-games.mp4": { order: 1, group: true, title: "Klip Games Halaman Vila", caption: "Cuplikan singkat keseruan permainan bareng di halaman vila.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1280, height: 720, duration: "00:05", alt: "Klip video games halaman vila saat Makrab pertama" },
  "makrab1-01.webp": { order: 2, title: "Pose Helm Kompak", caption: "Ekspresi ceria dan santai di sela kegiatan sore.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1600, height: 1067, alt: "Teman-teman SI-47-04 berfoto bersama memakai helm" },
  "makrab1-03.webp": { order: 3, title: "Cipratan Air Kolam", caption: "Momen spontan main air bersama satu angkatan.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1600, height: 1067, alt: "Momen cipratan air kolam bersama saat Makrab pertama" },
  "makrab1-04.webp": { order: 4, title: "Santai di Bawah Lampu Malam", caption: "Duduk santai ngobrol panjang sambil menikmati udara malam.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1600, height: 1067, alt: "Teman-teman SI-47-04 bersantai di bawah lampu malam" },
  "makrab1-05.webp": { order: 5, title: "Pose Kamar Tengah Malam", caption: "Tawa sebelum benar-benar tidur saat malam keakraban.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 1067, height: 1600, alt: "Foto grup santai di dalam kamar saat Makrab pertama" },
  "makrab2-08.webp": { order: 6, group: true, title: "Kumpul Halaman Vila", caption: "Halaman vila penuh obrolan santai dan foto bersama.", date: "Jan 2025", place: "Makrab #2", size: "large", width: 1600, height: 1067, alt: "Kebersamaan SI-47-04 di halaman vila Makrab kedua" },
  "makrab2-villa.mp4": { order: 7, group: true, title: "Klip Suasana Vila", caption: "Potongan pendek suasana ramai di halaman tengah dua bangunan vila.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 720, height: 1280, duration: "00:02", alt: "Klip video suasana vila saat Makrab kedua" },
  "makrab2-01.webp": { order: 8, title: "Nongkrong Teras Vila", caption: "Meja kayu teras jadi markas ngobrol dan main bareng.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Lima teman SI-47-04 berfoto di teras vila" },
  "makrab2-02.webp": { order: 9, title: "Berenang Sore Hari", caption: "Sebagian di dalam kolam, sebagian santai memantau dari pinggir.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Teman-teman SI-47-04 berenang di kolam vila" },
  "makrab2-03.webp": { order: 10, title: "Refleksi Layar HP", caption: "Bingkai kreatif dari pantulan layar kamera.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Selfie kreatif dua teman yang tertangkap di layar ponsel" },
  "makrab2-04.webp": { order: 11, title: "Aksi Terjun ke Kolam", caption: "Momen tepat saat salah satu teman nyebur penuh tawa.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1067, height: 1600, alt: "Aksi candid teman terjun ke kolam renang" },
  "makrab2-05.webp": { order: 12, title: "Bercanda di Lapangan Rumput", caption: "Tertawa lepas di sela permainan sore.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Teman-teman SI-47-04 tertawa dan bercanda di lapangan rumput" },
  "makrab2-06.webp": { order: 13, title: "Main Bareng di Halaman", caption: "Semua ikut bergerak di lapangan depan vila.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1067, height: 1600, alt: "Permainan bersama di lapangan vila saat Makrab kedua" },
  "makrab2-09.webp": { order: 14, title: "Obrolan Meja Malam", caption: "Duduk santai di dalam ruangan sambil istirahat.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1067, height: 1600, alt: "Tiga teman SI-47-04 mengobrol di meja kayu saat malam" },
  "makrab2-07.webp": { order: 15, title: "Senyum di Lapangan Vila", caption: "Potret candid ceria saat sesi main sore.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1067, height: 1600, alt: "Potret candid anggota kelas tersenyum di lapangan vila" },
  "makrab2-10.webp": { order: 16, title: "Santai Pakai Selimut Malam", caption: "Momen hangat di sofa ruang tengah malam hari.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1067, height: 1600, alt: "Potret candid anggota kelas bersantai memakai selimut saat malam" },
  "makrab2-11.webp": { order: 17, title: "Sesi Pegang Mic", caption: "Suasana karaoke santai di ruang kumpul malam.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Potret candid anggota kelas memegang mikrofon di dalam vila" },
  "makrab2-12.webp": { order: 18, title: "Rentang Tangan Pagi Hari", caption: "Menikmati udara segar halaman vila pagi-pagi.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Potret anggota kelas merentangkan tangan di halaman rumput vila" },
  "makrab2-13.webp": { order: 19, title: "Tawa Pagi di Dalam Vila", caption: "Senyum hangat sebelum berkemas pulang.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1067, height: 1600, alt: "Potret candid anggota kelas tersenyum di dalam vila" },
  "makrab1-06.webp": { order: 20, title: "Sore Santai Masak Bareng", caption: "Duo santai di dekat kompor sebelum acara malam dimulai.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 1067, height: 1600, alt: "Dua teman SI-47-04 memasak bersama saat Makrab pertama" },
  "makrab2-14.webp": { order: 21, group: true, title: "Santai di Rumput Vila", caption: "Berdiri dan duduk santai di lapangan depan dekat parkiran.", date: "Jan 2025", place: "Makrab #2", size: "wide", width: 1600, height: 1067, alt: "Empat teman SI-47-04 bersantai di halaman rumput saat Makrab kedua" },
  "icloud-01.webp": { order: 22, title: "Duo Santai Makrab Pertama", caption: "Dua teman berfoto santai di halaman pepohonan saat Makrab #1.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Dua teman SI-47-04 berfoto di dekat pepohonan saat Makrab pertama" },
  "icloud-02.webp": { order: 23, group: true, title: "Barisan Tawa Pinggir Kolam", caption: "Suasana kumpul bareng di tepi kolam renang Makrab pertama.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Foto bersama kelas SI-47-04 berbaris di tepi kolam Makrab pertama" },
  "icloud-03.webp": { order: 24, title: "Candid Duduk Pinggir Kolam", caption: "Ekspresi spontan teman-teman saat istirahat main air.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Candid teman-teman SI-47-04 duduk di pinggir kolam" },
  "icloud-04.webp": { order: 25, title: "Empat Teman Dekat Kolam", caption: "Momen santai duduk bersama di tepi kolam Makrab #1.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Empat teman SI-47-04 berfoto santai di pinggir kolam" },
  "icloud-05.webp": { order: 26, group: true, title: "Gaya Kompak Sore Kolam", caption: "Pose ceria rame-rame sebelum berganti pakaian kering.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Kelompok teman SI-47-04 berpose kompak di kolam" },
  "icloud-06.webp": { order: 27, group: true, title: "Kumpul Ramai Tepi Kolam", caption: "Satu angkatan memenuhi area kolam renang saat sore hari.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Foto ramai anggota SI-47-04 di area kolam vila" },
  "icloud-07.webp": { order: 28, title: "Sudut Kamar Makrab #1", caption: "Sesi foto santai di dalam kamar sebelum malam berakhir.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Kelompok teman SI-47-04 berpose di kamar saat Makrab pertama" },
  "icloud-08.webp": { order: 29, title: "Games Bawah Pohon Pinus", caption: "Keseruan acara luar ruang di halaman berumput rindang.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 1050, height: 1400, alt: "Kegiatan games bersama di bawah pepohonan pinus" },
  "icloud-09.webp": { order: 30, group: true, title: "Kumpul Lapangan Belakang Vila", caption: "Persiapan permainan bareng di area belakang penginapan.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 1050, height: 1400, alt: "Anggota kelas berkumpul di lapangan belakang vila" },
  "icloud-10.webp": { order: 31, group: true, title: "Lingkaran Games Halaman Vila", caption: "Berdiri melingkar di bawah untaian lampu taman vila.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 1050, alt: "Kegiatan games melingkar di halaman vila Makrab pertama" },
  "icloud-11.webp": { order: 32, group: true, title: "Foto Penuh Halaman Vila", caption: "Satu bingkai besar peserta Makrab #1 di depan bangunan putih.", date: "Nov 2023", place: "Makrab #1", size: "large", width: 1400, height: 1050, alt: "Foto bersama penuh SI-47-04 di halaman vila putih" },
  "icloud-12.webp": { order: 33, title: "Aksi Permainan Lapangan Hijau", caption: "Momen seru saat semua tim berlomba di halaman.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 1050, alt: "Keseruan lomba luar ruang di lapangan hijau vila" },
  "icloud-13.webp": { order: 34, title: "Foto Lengkap Vila Biru Kembar", caption: "Potret bersama kelas SI-47-04 di depan bangunan biru Makrab #2.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 1050, height: 1400, alt: "Foto bersama kelas SI-47-04 di depan vila biru kembar" },
  "icloud-14.webp": { order: 35, title: "Santai di Kolam Vila", caption: "Duduk melingkar sambil merendam kaki di tepi kolam.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 787, height: 1400, alt: "Teman-teman merendam kaki di kolam vila saat Makrab kedua" },
  "icloud-15.webp": { order: 36, title: "Kolase Foto Bersama Makrab", caption: "Rangkaian dua sudut foto kebersamaan kelas SI-47-04.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 787, height: 1400, alt: "Kolase dua foto bersama kelas SI-47-04" },
  "icloud-16.webp": { order: 37, title: "Kolase Seru Lapangan Vila", caption: "Tiga potongan momen permainan luar ruang Makrab pertama.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 787, height: 1400, alt: "Kolase tiga momen permainan luar ruang Makrab pertama" },
  "icloud-17.webp": { order: 38, title: "Layar Kamera Dokumentasi", caption: "Cuplikan balik layar saat melihat hasil jepretan di kamera.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 787, height: 1400, alt: "Foto layar kamera digital yang menampilkan potret kelas" },
  "icloud-18.webp": { order: 39, title: "Selfie Ramai Satu Kelas", caption: "Momen kumpul satu angkatan dalam satu frame selfie.", date: "2024", place: "Kelas SI-47-04", size: "tall", width: 787, height: 1400, alt: "Selfie ramai seluruh kelas SI-47-04" },
  "icloud-19.webp": { order: 40, title: "Kolase Hujan dan Tawa", caption: "Tiga kenangan berteduh dan berfoto bareng saat gerimis.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 787, height: 1400, alt: "Kolase tiga foto suasana gerimis saat Makrab" },
  "icloud-20.webp": { order: 41, title: "Kolase Bukber 4704", caption: "Kebersamaan buka puasa bersama kelas SI-47-04.", date: "2024", place: "Bukber 1", size: "tall", width: 787, height: 1400, alt: "Kolase tiga foto buka bersama kelas SI-47-04" },
  "icloud-21.webp": { order: 42, title: "Kolase Praktikum dan Kelas", caption: "Potongan suasana ruang kelas dan lab komputer saat kuliah.", date: "2024", place: "Kampus", size: "tall", width: 787, height: 1400, alt: "Kolase tiga foto kegiatan kelas dan lab SI-47-04" },
  "icloud-22.webp": { order: 43, title: "Foto Bersama Ruang Kaca", caption: "Kumpul ramai duduk lesehan di ruang kaca vila saat Makrab #3.", date: "Nov 2026", place: "Makrab #3", size: "wide", width: 1280, height: 720, alt: "Foto bersama kelas SI-47-04 di ruang kaca vila" },
  "icloud-23.webp": { order: 44, group: true, title: "Senyum Kompak Ruang Utama", caption: "Tawa hangat seluruh peserta di ruang kumpul utama.", date: "Nov 2026", place: "Makrab #3", size: "wide", width: 1280, height: 720, alt: "Teman-teman SI-47-04 berpose ceria di ruang utama vila" },
  "icloud-24.webp": { order: 45, title: "Potret Lampu Hangat Vila", caption: "Angle tinggi menampilkan suasana penuh ruang kumpul malam.", date: "Nov 2026", place: "Makrab #3", size: "tall", width: 720, height: 1280, alt: "Foto portrait suasana kumpul malam di bawah lampu vila" },
  "icloud-25.webp": { order: 46, title: "Formasi Lengkap Makrab #3", caption: "Semua berkumpul di depan jendela besar saat malam keakraban.", date: "Nov 2026", place: "Makrab #3", size: "large", width: 1280, height: 720, alt: "Formasi lengkap SI-47-04 di ruang tamu vila Makrab ketiga" },
  "icloud-26.webp": { order: 47, title: "Tetap Nugas di Kasur", caption: "Laptop tetap menyala bahkan saat suasana santai di kamar vila.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Anggota kelas membuka laptop di atas tempat tidur vila" },
  "icloud-27.webp": { order: 48, title: "Obrolan Sofa Malam Hari", caption: "Empat teman perempuan santai bercengkerama di sofa vila.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Empat teman SI-47-04 berfoto di sofa ruang tamu" },
  "icloud-28.webp": { order: 49, title: "Gaya Peace Tengah Malam", caption: "Candid santai penuh tawa di sela obrolan malam.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Potret candid anggota kelas berpose peace saat malam" },
  "icloud-29.webp": { order: 50, title: "Sesi Gitaran di Sofa", caption: "Melodi akustik menemani sore santai di ruang kumpul vila.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Anggota kelas bermain gitar akustik di sofa vila" },
  "icloud-30.webp": { order: 51, title: "Meja Makan Vila Malam", caption: "Suasana santai menikmati makanan di ruang makan.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Dua teman SI-47-04 di meja makan vila malam hari" },
  "icloud-31.webp": { order: 52, title: "Pose Hoodie di Ruang Vila", caption: "Momen santai di ruang kumpul kaca saat malam hari.", date: "Des 2026", place: "Makrab #3", size: "tall", width: 960, height: 1280, alt: "Anggota kelas berfoto santai memakai hoodie di ruang kaca vila" },
  "icloud-32.webp": { order: 53, title: "Lambaian Ceria dari Sofa", caption: "Lima teman perempuan kompak melambaikan tangan ke kamera.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Lima teman perempuan SI-47-04 melambai di sofa" },
  "icloud-33.webp": { order: 54, group: true, title: "Kumpul Ruang Tamu Malam", caption: "Menikmati camilan bersama di karpet ruang utama vila.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Suasana santai berkumpul makan camilan di ruang tamu" },
  "icloud-34.webp": { order: 55, title: "Pose Santai Pintu Kaca", caption: "Gaya ceria di depan pintu kaca ruang tengah vila.", date: "Des 2026", place: "Makrab #3", size: "tall", width: 960, height: 1280, alt: "Potret ceria anggota kelas di depan pintu kaca vila" },
  "icloud-35.webp": { order: 56, title: "Pertandingan Biliar Malam", caption: "Giliran membidik bola di meja biliar ruang permainan.", date: "Des 2026", place: "Makrab #3", size: "tall", width: 960, height: 1280, alt: "Suasana bermain biliar di ruang permainan vila" },
  "icloud-36.webp": { order: 57, title: "Fokus Layar dan Ponsel", caption: "Momen hening sebentar di sela keramaian vila.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Candid anggota kelas membuka ponsel dan laptop" },
  "icloud-37.webp": { order: 58, title: "Kumpul Meja Teras Malam", caption: "Obrolan panjang di meja kayu teras dikelilingi tanaman.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Enam teman laki-laki SI-47-04 di meja teras malam" },
  "icloud-38.webp": { order: 59, title: "Candid Main Ponsel Malam", caption: "Ekspresi seru sambil melihat layar ponsel di meja makan.", date: "Des 2026", place: "Makrab #3", size: "tall", width: 960, height: 1280, alt: "Potret candid teman SI-47-04 memegang ponsel di meja makan" },
  "icloud-39.webp": { order: 60, group: true, title: "Pose Peace di Sofa Vila", caption: "Kebersamaan hangat lima teman perempuan di ruang kaca.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Lima teman perempuan berpose peace di sofa ruang kaca" },
  "icloud-40.webp": { order: 61, group: true, title: "Kompak Duduk Depan Meja", caption: "Lima teman duduk rapi menghadap kamera di ruang tamu.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Lima teman perempuan berpose kompak di depan meja tamu" },
  "icloud-41.webp": { order: 62, group: true, title: "Suasana Santai Ruang Kaca", caption: "Foto tajam satu sudut ruang kumpul penuh tawa dan camilan.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1400, height: 1050, alt: "Suasana kumpul santai SI-47-04 di ruang kaca vila" },
  "icloud-42.webp": { order: 63, title: "Candid Ambil Air Minum", caption: "Momen spontan kocak di dekat dispenser dapur vila.", date: "Des 2026", place: "Makrab #3", size: "tall", width: 960, height: 1280, alt: "Candid kocak anggota kelas mengambil air minum di dapur" },
  "icloud-43.webp": { order: 64, title: "Duo Peace di Kamar", caption: "Foto berdua penuh senyum sebelum kembali ke ruang utama.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1280, height: 960, alt: "Dua teman perempuan berpose peace di kamar vila" },
  "icloud-44.webp": { order: 65, title: "Empat Teman Malam Vila", caption: "Potret hangat empat teman perempuan duduk berdekatan.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1400, height: 1050, alt: "Empat teman perempuan SI-47-04 berfoto di ruang gelap" },
  "icloud-45.webp": { order: 66, group: true, title: "Obrolan Teras Lampu Taman", caption: "Diskusi santai sambil makan malam di teras vila.", date: "Des 2026", place: "Makrab #3", size: "wide", width: 1400, height: 1050, alt: "Obrolan santai anggota kelas di teras berlampu taman" },
  "icloud-v01.mp4": { order: 67, title: "Klip Games Panci", caption: "Cuplikan kocak permainan luar ruang pakai panci.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 720, height: 1280, duration: "00:08", alt: "Klip video games panci saat Makrab pertama" },
  "icloud-v02.mp4": { order: 68, title: "Klip Games Lapangan Pinus", caption: "Keseruan lomba ramai di bawah pohon pinus.", date: "Des 2023", place: "Makrab #1", size: "tall", width: 720, height: 1280, duration: "00:05", alt: "Klip video games lapangan pohon pinus" },
  "icloud-v03.mp4": { order: 69, group: true, title: "Klip Main Air di Halaman", caption: "Semprotan air bikin seluruh halaman penuh tawa.", date: "Des 2023", place: "Makrab #1", size: "tall", width: 720, height: 1280, duration: "00:14", alt: "Klip video main air di halaman vila" },
  "icloud-v04.mp4": { order: 70, title: "Klip Games Balon Hijau", caption: "Lomba seru pakai balon di halaman rumput vila.", date: "Des 2023", place: "Makrab #1", size: "tall", width: 720, height: 1280, duration: "00:06", alt: "Klip video games balon hijau Makrab pertama" },
  "icloud-v05.mp4": { order: 71, title: "Klip Parkir Motor Vila", caption: "Deretan motor yang dipakai rombongan berangkat ke vila.", date: "Des 2023", place: "Perjalanan Vila", size: "tall", width: 720, height: 1280, duration: "00:06", alt: "Klip video deretan motor di halaman vila" },
  "icloud-v06.mp4": { order: 72, title: "Klip Santai Bangku Taman", caption: "Suasana tenang sore hari di bangku halaman penginapan.", date: "Des 2023", place: "Makrab #1", size: "tall", width: 720, height: 1280, duration: "00:08", alt: "Klip video suasana santai di bangku taman vila" },
  "icloud-v07.mp4": { order: 73, title: "Klip Aksi Pinggir Kolam", caption: "Cuplikan seru suasana bermain di tepi kolam renang.", date: "Des 2023", place: "Makrab #1", size: "tall", width: 720, height: 1280, duration: "00:15", alt: "Klip video bermain di pinggir kolam renang" },
  "icloud-v08.mp4": { order: 74, title: "Klip Rombongan Motor Masuk Vila", caption: "Tampilan dari balkon atas saat rombongan motor tiba.", date: "Jan 2025", place: "Perjalanan Vila", size: "tall", width: 720, height: 1280, duration: "00:07", alt: "Klip video rombongan motor memasuki area vila" },
  "icloud-v09.mp4": { order: 75, title: "Klip Main Basket Halaman", caption: "Aksi lempar bola santai bersama di lapangan Makrab #2.", date: "Jan 2025", place: "Makrab #2", size: "tall", width: 720, height: 1280, duration: "00:05", alt: "Klip video bermain basket di lapangan vila" },
  "icloud-v10.mp4": { order: 76, group: true, title: "Kilas Foto Studio Kelas", caption: "Montase foto studio resmi bersama keluarga SI-47-04.", date: "Jul 2025", place: "Studio Kelas", size: "tall", width: 718, height: 1280, duration: "00:15", alt: "Video montase foto studio kelas SI-47-04" },
  "icloud-v11.mp4": { order: 77, title: "Montase Kenangan SI-47-04", caption: "Kompilasi singkat berbagai momen kumpul kelas dari waktu ke waktu.", date: "Jul 2025", place: "SI-47-04", size: "tall", width: 718, height: 1280, duration: "00:15", alt: "Video kompilasi kenangan kelas SI-47-04" },
  "icloud-v12.mp4": { order: 78, title: "Klip Biliar Malam Vila", caption: "Suasana seru permainan biliar saat malam keakraban.", date: "Nov 2026", place: "Makrab #3", size: "tall", width: 720, height: 1280, duration: "00:11", alt: "Klip video bermain biliar di vila malam" },
  "icloud-v13.mp4": { order: 79, title: "Klip Bakar Sate Malam", caption: "Meja makan penuh hidangan bakaran saat kumpul malam.", date: "Nov 2026", place: "Makrab #3", size: "tall", width: 720, height: 1280, duration: "00:08", alt: "Klip video acara bakar sate malam di vila" },
  "icloud-v14.mp4": { order: 80, group: true, title: "Klip Games Seru Aula", caption: "Tawa lepas saat permainan tim di dalam ruangan kampus.", date: "2024", place: "Aula Kampus", size: "tall", width: 720, height: 1280, duration: "00:12", alt: "Klip video games seru di aula kampus" },
  "icloud-v15.mp4": { order: 81, title: "Klip Kumpul Makan Kelas", caption: "Momen makan dan ngobrol bareng satu kelas di ruangan.", date: "2024", place: "Ruang Kelas", size: "tall", width: 720, height: 1280, duration: "00:08", alt: "Klip video kumpul makan bareng di ruangan" },
  "icloud-v16.mp4": { order: 82, group: true, title: "Klip Ramai Ruang Kaca", caption: "Cuplikan singkat seluruh kelas berkumpul di ruang kaca vila.", date: "Nov 2026", place: "Makrab #3", size: "tall", width: 576, height: 1024, duration: "00:07", alt: "Klip video kumpul ramai di ruang kaca vila" },
  "makrab1-cam2-01.webp": { order: 83, title: "Candid Siang Menunggu Berangkat", caption: "Sudut kamera kedua saat awal perjalanan Makrab #1.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret candid anggota SI-47-04 siang hari saat Makrab pertama" },
  "makrab1-cam2-02.webp": { order: 84, title: "Tiga Teman di Teras", caption: "Foto santai bertiga sambil berteduh sebelum acara dimulai.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Tiga teman perempuan SI-47-04 berfoto di teras saat Makrab pertama" },
  "makrab1-cam2-03.webp": { order: 85, title: "Santai Sore di Balkon Vila", caption: "Menikmati angin sore di kursi teras atas vila.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Anggota kelas bersantai di balkon vila saat sore" },
  "makrab1-cam2-04.webp": { order: 86, title: "Senyum Kompak Sore Hari", caption: "Berdiri berdekatan menyambut sesi kegiatan sore di vila.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Tiga teman laki-laki SI-47-04 tersenyum di teras vila" },
  "makrab1-cam2-05.webp": { order: 87, title: "Potret Halaman Berpohon", caption: "Potret santai di bawah pepohonan halaman vila.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret anggota SI-47-04 di halaman vila berpohon" },
  "makrab1-cam2-06.webp": { order: 88, title: "Persiapan Games Sore", caption: "Keseruan semua anggota berkumpul di sela permainan.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Anggota SI-47-04 berkumpul saat persiapan games sore" },
  "makrab1-cam2-07.webp": { order: 89, title: "Pose Jempol di Halaman", caption: "Ekspresi ceria di tengah keramaian sore hari.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Anggota kelas berpose jempol sambil tersenyum di halaman vila" },
  "makrab1-cam2-08.webp": { order: 90, title: "Duduk Santai di Rumput", caption: "Mengobrol bareng di halaman berumput sebelum main air.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Teman-teman SI-47-04 duduk santai di rumput halaman vila" },
  "makrab1-cam2-09.webp": { order: 91, title: "Foto Kolam Sudut Kedua", caption: "Satu angkatan duduk rapi di pinggir kolam renang Makrab #1.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Foto bersama satu kelas di pinggir kolam dari sudut kamera kedua" },
  "makrab1-cam2-10.webp": { order: 92, title: "Tawa Pinggir Kolam Sore", caption: "Suasana santai di tepi kolam seusai bermain air bersama.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Kelompok teman duduk di pinggir kolam sambil tertawa" },
  "makrab1-cam2-11.webp": { order: 93, title: "Istirahat Habis Main Air", caption: "Momen lucu mengeringkan wajah di dalam ruang tamu vila.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Candid teman mengeringkan wajah memakai handuk di dalam vila" },
  "makrab1-cam2-12.webp": { order: 94, title: "Duo Tepi Kolam Senja", caption: "Berfoto berdua sambil merendam kaki saat senja turun.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Dua teman perempuan merendam kaki di tepi kolam renang" },
  "makrab1-cam2-13.webp": { order: 95, title: "Lampu Taman Awal Malam", caption: "Pose hangat di bawah untaian lampu taman vila.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret anggota kelas berdiri di bawah lampu taman malam" },
  "makrab1-cam2-14.webp": { order: 96, title: "Kumpul Meja Taman Malam", caption: "Duduk bersama di bawah cahaya kuning halaman belakang vila.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Sekelompok teman berkumpul di meja taman malam hari" },
  "makrab1-cam2-15.webp": { order: 97, title: "Obrolan Bawah Gazebo", caption: "Momen tenang menikmati suasana malam di area gazebo.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret candid anggota kelas di bawah atap gazebo malam" },
  "makrab1-cam2-16.webp": { order: 98, title: "Diskusi Hangat Malam Vila", caption: "Menyimak cerita santai di tengah udara dingin pegunungan.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Dua teman sedang berbincang hangat saat malam di vila" },
  "makrab1-cam2-17.webp": { order: 99, title: "Malam Santai Ruang Tengah", caption: "Duduk berdua memakai selimut sambil istirahat.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Dua teman duduk santai memakai selimut di ruang tengah vila" },
  "makrab1-cam2-18.webp": { order: 100, title: "Sesi Pegang Mic Malam", caption: "Tangan terangkat penuh semangat saat memandu acara malam.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Anggota kelas memegang mikrofon dengan semangat saat malam" },
  "makrab1-cam2-19.webp": { order: 101, title: "Candid Samping Ruang Kumpul", caption: "Ekspresi santai saat acara hiburan malam berlangsung.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret candid anggota kelas tersenyum di dalam ruangan" },
  "makrab1-cam2-20.webp": { order: 102, title: "Gaya Selimut Tengah Malam", caption: "Momen kocak berkeliling ruangan memakai selimut kotak.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Candid teman memakai selimut kotak di ruang vila" },
  "makrab1-cam2-21.webp": { order: 103, title: "Santai Sebelah Tirai Vila", caption: "Duduk berdua sambil melihat ponsel di sela sesi malam.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Dua teman duduk santai di dekat tirai ruang kumpul" },
  "makrab1-cam2-22.webp": { order: 104, title: "Meringkuk Selimut Putih", caption: "Menahan udara malam yang mulai dingin di ruang tamu.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret teman berselimut putih saat malam di vila" },
  "makrab1-cam2-23.webp": { order: 105, title: "Tawa di Depan Camilan", caption: "Meja penuh camilan menemani obrolan hingga larut malam.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Anggota kelas tersenyum di depan meja penuh camilan" },
  "makrab1-cam2-24.webp": { order: 106, title: "Bercerita Pakai Mikrofon", caption: "Momen sharing santai sambil duduk melingkar di karpet.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Teman-teman duduk di karpet saat sesi sharing malam" },
  "makrab1-cam2-25.webp": { order: 107, title: "Sesi Tawa Bersama Larut", caption: "Suasana penuh canda di ruang utama mendekati tengah malam.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Dua teman tertawa saat sesi kumpul larut malam" },
  "makrab1-cam2-26.webp": { order: 108, title: "Semangat di Halaman Malam", caption: "Pose kepal tangan di tengah udara dingin vila.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret teman berkacamata mengepalkan tangan di halaman malam" },
  "makrab1-cam2-27.webp": { order: 109, title: "Potret Malam Halaman Vila", caption: "Cahaya lampu hangat di tengah gelapnya malam Makrab #1.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Potret close-up teman berkacamata saat malam di vila" },
  "makrab1-cam2-28.webp": { order: 110, title: "Ekspresi Seru Acara Malam", caption: "Reaksi spontan seluruh peserta saat sesi hiburan larut.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Beberapa teman berekspresi seru di ruang kumpul vila" },
  "makrab1-cam2-29.webp": { order: 111, title: "Canda Kamera Tengah Malam", caption: "Aksi kocak di depan lensa saat masih terjaga.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Dua teman bercanda di depan kamera saat tengah malam" },
  "makrab1-cam2-30.webp": { order: 112, title: "Potret Hangat Lampu Taman", caption: "Bokeh lampu taman mengiringi akhir malam pertama.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret malam di depan bokeh lampu taman vila" },
  "makrab1-cam2-31.webp": { order: 113, title: "Langkah Tengah Malam", caption: "Berjalan santai menyusuri cahaya jalan sekitar vila.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Siluet teman berjaket putih berjalan di jalan malam" },
  "makrab1-cam2-32.webp": { order: 114, title: "Belanja Tengah Malam", caption: "Mampir minimarket mencari perbekalan bersama di dini hari.", date: "Nov 2023", place: "Makrab #1", size: "tall", width: 933, height: 1400, alt: "Potret tersenyum di lorong minimarket saat dini hari" },
  "makrab1-cam2-33.webp": { order: 115, title: "Ngobrol Depan Warung Malam", caption: "Penutup malam Makrab #1 di depan warung sekitar penginapan.", date: "Nov 2023", place: "Makrab #1", size: "wide", width: 1400, height: 933, alt: "Dua teman berbincang santai di depan warung saat dini hari" }
};

export function buildArchiveItems(galleryFiles) {
  return galleryFiles.map((file) => {
  const meta = MEDIA_META[file.filename];
  const cam2Match = !meta ? /^makrab1-cam2-(\d+)$/.exec(file.stem) : null;
  const catLabel = CATEGORY_LABELS[file.category] || file.category;
  const fallbackTitle = cam2Match
    ? `Makrab #1 · Kamera 2 #${cam2Match[1]}`
    : humanizeStem(file.stem);
  const place =
    meta?.place && !AUTO_PLACE_SET.has(meta.place) ? meta.place : catLabel;

  const base = {
    type: file.type,
    category: file.category,
    size: meta?.size || "wide",
    title: meta?.title || fallbackTitle,
    caption: meta?.caption || "",
    date: meta?.date || (cam2Match ? "Nov 2023" : ""),
    place,
    width: meta?.width || (file.type === "video" ? 720 : 1200),
    height: meta?.height || (file.type === "video" ? 1280 : 900),
    alt:
      meta?.alt ||
      (cam2Match
        ? `Dokumentasi Makrab #1 SI-47-04 kamera kedua #${cam2Match[1]}`
        : fallbackTitle),
    group: Boolean(meta?.group),
    _order: meta ? meta.order : cam2Match ? 200 + Number(cam2Match[1]) : 900
  };

  if (file.type === "video") {
    return {
      ...base,
      videoUrl: file.url,
      poster: file.poster || "",
      thumb: file.thumb || file.poster || "",
      duration: meta?.duration || ""
    };
  }
  return {
    ...base,
    image: file.url,
    thumb: file.thumb || file.url
  };
})
  .sort((a, b) => a._order - b._order || a.title.localeCompare(b.title))
  .map(({ _order, ...item }, idx) => ({
    id: `ar-${String(idx + 1).padStart(2, "0")}`,
    ...item
  }));
}
