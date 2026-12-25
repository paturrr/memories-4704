import { GALLERY_FILES } from "virtual:gallery-media";
import { buildArchiveItems } from "./media-meta.js";

const fileByName = new Map(GALLERY_FILES.map((f) => [f.filename, f]));

const resolveMediaUrl = (filename, fallback = "./assets/photos/arch-01.svg") =>
  fileByName.get(filename)?.url || fallback;

const archive = buildArchiveItems(GALLERY_FILES);

const MEMBER_TINTS = [
  "#D7E6F4",
  "#D4EAEF",
  "#EADCE9",
  "#F5E2E9",
  "#DCE8DF",
  "#F3EADB"
];

/* Opsional per anggota: island: "Jawa", province: "DKI Jakarta", city: "Jakarta Barat", interest: "...", handle: "...", photo: "./assets/..." */
const MEMBER_ROSTER = [
  { nim: "102022300004", name: "Muhammad Viyendra" },
  { nim: "102022300012", name: "Athiyah Naurah Syifa" },
  { nim: "102022300019", name: "Langgeng Yongi Surya" },
  { nim: "102022300030", name: "Muhammad Byan Burika" },
  { nim: "102022300046", name: "Pindwa Pradana Nayottama" },
  { nim: "102022300054", name: "Callista Eliana" },
  { nim: "102022300062", name: "Muhammad Azka As-Sidqi" },
  { nim: "102022300078", name: "Reza Dwi Saputro" },
  { nim: "102022300090", name: "Hamzah Zhafar Ramadhan" },
  { nim: "102022300099", name: "Deidanisa Aulia Pradina K" },
  { nim: "102022300110", name: "Hafidz Ahmad Mujadid" },
  { nim: "102022300139", name: "Aufar Akyas Aflaha" },
  { nim: "102022300155", name: "Naufal Yuha Noor Faza" },
  { nim: "102022300169", name: "Bayudanta Yafi Setyawan" },
  { nim: "102022300172", name: "Mas Ayu Sakinah Rizki Fab" },
  { nim: "102022300180", name: "Salman Alfarisy" },
  { nim: "102022300197", name: "Aska Putra Supriyadi" },
  { nim: "102022300204", name: "Aimee Clarissa Adyanugrah" },
  { nim: "102022300218", name: "Ahmad Fathurrohman" },
  { nim: "102022300229", name: "Ariel Putra Alfisyah" },
  { nim: "102022300233", name: "Diva Gemellia Putri" },
  { nim: "102022300259", name: "Wisnu Cakra Putra Pamung" },
  { nim: "102022300268", name: "Miftha Huljannah Sarvita" },
  { nim: "102022300282", name: "Riehand Muhammad" },
  { nim: "102022300290", name: "Renasya Cahya Handayani" },
  { nim: "102022300296", name: "M. Yudhistira" },
  { nim: "102022300311", name: "Muhammad Husna Kafa" },
  { nim: "102022300323", name: "Fakhri Muhammad Habibi" },
  { nim: "102022300334", name: "Nayla Aulia Rusyda" },
  { nim: "102022300339", name: "Made Aryasatya Cahya Nugr" },
  { nim: "102022300393", name: "Fauzan Arrafi" },
  { nim: "102022300430", name: "Muhammad Fairuz Dzaki" },
  { nim: "102022300457", name: "Mariorie Queency Melanesi" },
  { nim: "102022330123", name: "Aisyah Amaliah Sumidra" },
  { nim: "102022330128", name: "Yoas R Christian Jati" },
  { nim: "102022330247", name: "Muh Irfan Ubaidillah" },
  { nim: "102022330354", name: "Muhammad Fazly Radithya" },
  { nim: "102022330365", name: "Moehammad Mifthahuz Dzaki" },
  { nim: "102022330396", name: "Dara Saifa Mahiroh" },
  { nim: "102022330410", name: "Adlyesa Jauza Nabeldy" }
];

const getInitials = (name) => {
  const parts = name.replaceAll(".", "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] || "SI").slice(0, 2).toUpperCase();
};

const cleanRegion = (val) => {
  const v = String(val || "").trim();
  return !v || v.toLowerCase() === "belum diisi" ? "" : v;
};

const members = MEMBER_ROSTER.map((entry, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  const island = cleanRegion(entry.island);
  const province = cleanRegion(entry.province);
  const city = cleanRegion(entry.city);
  const cityDisplay =
    [city, province && province !== city ? province : ""].filter(Boolean).join(", ") ||
    island ||
    "Belum diisi";
  return {
    id: `mb-${num}`,
    no: num,
    nim: entry.nim,
    initials: getInitials(entry.name),
    tint: MEMBER_TINTS[idx % MEMBER_TINTS.length],
    name: entry.name,
    photo: entry.photo || "",
    island,
    province,
    city,
    cityDisplay,
    interest: entry.interest || "Belum diisi",
    handle: entry.handle || "Belum diisi",
    quote: entry.quote || "Cerita singkat akan segera hadir."
  };
});

export const MEMORIES_DATA = {
  meta: {
    classCode: "SI-47-04",
    batch: "Angkatan 47",
    major: "S1 Sistem Informasi",
    years: "2023 sampai 2027",
    targetGraduationDate: "2027-08-30",
    audioPath: "./assets/audio/hannah-montana.mp3",
    audioTitle: "Hannah Montana",
    audioArtist: "Rex Orange County",
    socials: {
      instagram: {
        label: "Instagram @sisfour.47",
        handle: "@sisfour.47",
        url: "https://www.instagram.com/sisfour.47/",
        qr: "./assets/qr-instagram.svg"
      },
      discord: {
        label: "Discord SI-47-04",
        handle: "Discord SI-47-04",
        url: "https://discord.gg/NSk77JUz9T",
        inviteCode: "NSk77JUz9T",
        serverId: "1158393165926117408",
        widgetJsonUrl: "https://discord.com/api/guilds/1158393165926117408/widget.json",
        qr: "./assets/qr-discord.svg"
      }
    }
  },

  /* 15 foto kegiatan seru & ramai untuk Kenangan (nol tumpang tindih dengan Linimasa & Arsip) */
  showcase: [
    {
      id: "sc-01",
      title: "Pose Santai Pakai Helm",
      caption: "Gaya kompak penuh tawa sebelum sesi main dimulai.",
      meta: "Makrab #1 · November 2023",
      image: resolveMediaUrl("makrab1-01.webp"),
      focus: "center 35%",
      width: 1600,
      height: 1067,
      alt: "Teman-teman SI-47-04 berfoto ceria memakai helm saat Makrab pertama"
    },
    {
      id: "sc-02",
      title: "Foto Bersama Ruang Kaca",
      caption: "Duduk lesehan bersama di bawah cahaya hangat ruang kaca vila.",
      meta: "Makrab #3 · November 2026",
      image: resolveMediaUrl("icloud-22.webp"),
      focus: "center 55%",
      width: 1280,
      height: 720,
      alt: "Foto bersama kelas SI-47-04 di ruang kaca vila"
    },
    {
      id: "sc-03",
      title: "Berenang Sore Hari",
      caption: "Sebagian di dalam kolam, sebagian santai memantau dari pinggir.",
      meta: "Makrab #2 · Januari 2025",
      image: resolveMediaUrl("makrab2-02.webp"),
      focus: "center 50%",
      width: 1600,
      height: 1067,
      alt: "Teman-teman SI-47-04 berenang di kolam vila saat Makrab kedua"
    },
    {
      id: "sc-04",
      title: "Games Bawah Pohon Pinus",
      caption: "Keseruan acara luar ruang di halaman berumput rindang.",
      meta: "Makrab #1 · November 2023",
      image: resolveMediaUrl("icloud-08.webp"),
      focus: "center 88%",
      width: 1050,
      height: 1400,
      alt: "Kegiatan games bersama di bawah pepohonan pinus"
    },
    {
      id: "sc-05",
      title: "Sesi Gitaran di Sofa",
      caption: "Melodi akustik menemani sore santai di ruang kumpul vila.",
      meta: "Makrab #3 · Desember 2026",
      image: resolveMediaUrl("icloud-29.webp"),
      focus: "center 40%",
      width: 1280,
      height: 960,
      alt: "Anggota kelas bermain gitar akustik di sofa vila"
    },
    {
      id: "sc-06",
      title: "Cipratan Air Pinggir Kolam",
      caption: "Satu detik penuh air dan ketawa bareng.",
      meta: "Makrab #1 · November 2023",
      image: resolveMediaUrl("makrab1-03.webp"),
      focus: "center 45%",
      width: 1600,
      height: 1067,
      alt: "Momen cipratan air di kolam bersama SI-47-04 saat Makrab pertama"
    },
    {
      id: "sc-07",
      title: "Main Bareng di Halaman",
      caption: "Semua ikut bergerak di lapangan depan vila.",
      meta: "Makrab #2 · Januari 2025",
      image: resolveMediaUrl("makrab2-06.webp"),
      focus: "center 72%",
      width: 1067,
      height: 1600,
      alt: "Permainan bersama di lapangan vila saat Makrab kedua"
    },
    {
      id: "sc-08",
      title: "Pertandingan Biliar Malam",
      caption: "Giliran membidik bola di meja biliar ruang permainan.",
      meta: "Makrab #3 · Desember 2026",
      image: resolveMediaUrl("icloud-35.webp"),
      focus: "center 58%",
      width: 960,
      height: 1280,
      alt: "Suasana bermain biliar di ruang permainan vila"
    },
    {
      id: "sc-09",
      title: "Aksi Permainan Lapangan Hijau",
      caption: "Momen seru saat semua tim berlomba di halaman.",
      meta: "Makrab #1 · November 2023",
      image: resolveMediaUrl("icloud-12.webp"),
      focus: "center 58%",
      width: 1400,
      height: 1050,
      alt: "Keseruan lomba luar ruang di lapangan hijau vila"
    },
    {
      id: "sc-10",
      title: "Nongkrong Teras Vila",
      caption: "Meja kayu teras jadi markas ngobrol dan main bareng.",
      meta: "Makrab #2 · Januari 2025",
      image: resolveMediaUrl("makrab2-01.webp"),
      focus: "center 45%",
      width: 1600,
      height: 1067,
      alt: "Lima teman SI-47-04 berfoto di teras vila saat Makrab kedua"
    },
    {
      id: "sc-11",
      title: "Lambaian Ceria dari Sofa",
      caption: "Lima teman perempuan kompak melambaikan tangan ke kamera.",
      meta: "Makrab #3 · Desember 2026",
      image: resolveMediaUrl("icloud-32.webp"),
      focus: "center 45%",
      width: 1280,
      height: 960,
      alt: "Lima teman perempuan SI-47-04 melambai di sofa"
    },
    {
      id: "sc-12",
      title: "Malam Lampu Hangat",
      caption: "Ngobrol panjang di bawah lampu kuning sampai malam.",
      meta: "Makrab #1 · November 2023",
      image: resolveMediaUrl("makrab1-04.webp"),
      focus: "center 45%",
      width: 1600,
      height: 1067,
      alt: "Empat teman SI-47-04 bersantai di bawah lampu malam Makrab pertama"
    },
    {
      id: "sc-13",
      title: "Aksi Terjun ke Kolam",
      caption: "Momen tepat saat salah satu teman nyebur penuh tawa.",
      meta: "Makrab #2 · Januari 2025",
      image: resolveMediaUrl("makrab2-04.webp"),
      focus: "center 76%",
      width: 1067,
      height: 1600,
      alt: "Aksi candid teman terjun ke kolam renang saat Makrab kedua"
    },
    {
      id: "sc-14",
      title: "Kumpul Meja Teras Malam",
      caption: "Obrolan panjang di meja kayu teras dikelilingi tanaman.",
      meta: "Makrab #3 · Desember 2026",
      image: resolveMediaUrl("icloud-37.webp"),
      focus: "center 50%",
      width: 1280,
      height: 960,
      alt: "Enam teman laki-laki SI-47-04 di meja teras malam"
    },
    {
      id: "sc-15",
      title: "Pose Kamar Tengah Malam",
      caption: "Tawa sebelum benar-benar tidur saat malam keakraban.",
      meta: "Makrab #1 · November 2023",
      image: resolveMediaUrl("makrab1-05.webp"),
      focus: "center 48%",
      width: 1067,
      height: 1600,
      alt: "Foto grup santai di dalam kamar saat Makrab pertama"
    }
  ],

  /* Babak perjalanan satu per satu dari semester 1 sampai 8 */
  timeline: [
    {
      id: "tl-1",
      term: "Semester 01",
      year: "2023 · Makrab #1",
      title: "Datang sebagai orang asing, pulang bawa cerita pertama.",
      story: "Makrab pertama di pinggir kolam jadi titik awal kelas SI-47-04 benar-benar saling kenal dan akrab satu sama lain.",
      place: "Makrab #1 SI-47-04",
      image: resolveMediaUrl("makrab1-02.webp"),
      focus: "center 52%",
      width: 1600,
      height: 1067,
      alt: "Foto bersama kelas SI-47-04 saat Makrab pertama"
    },
    {
      id: "tl-2",
      term: "Semester 02",
      year: "2024 · Bukber 1",
      title: "Meja panjang buka bersama yang makin mengakrabkan.",
      story: "Di sela jadwal kuliah tahun pertama, duduk makan bersama di satu meja panjang terasa sederhana tapi selalu dirindukan.",
      place: "Bukber 1 SI-47-04",
      image: resolveMediaUrl("icloud-20.webp"),
      focus: "center 50%",
      width: 787,
      height: 1400,
      alt: "Kolase kebersamaan buka bersama pertama kelas SI-47-04"
    },
    {
      id: "tl-3",
      term: "Semester 03",
      year: "2024 · Kelas SI-47-04",
      title: "Jadwal makin padat, tapi selalu sempat foto satu kelas.",
      story: "Tugas mulai menumpuk, namun ruang kelas tetap jadi tempat berkumpul dan tertawa sebelum pulang.",
      place: "Kampus · SI-47-04",
      image: resolveMediaUrl("icloud-18.webp"),
      focus: "center 58%",
      width: 787,
      height: 1400,
      alt: "Selfie ramai satu kelas SI-47-04"
    },
    {
      id: "tl-4",
      term: "Semester 04",
      year: "Jan 2025 · Makrab #2",
      title: "Kembali kumpul di vila, obrolan makin akrab dan lepas.",
      story: "Di tengah padatnya praktikum dan tugas besar, Makrab kedua jadi jeda paling seru bersama di depan vila biru.",
      place: "Makrab #2 · Vila Biru",
      image: resolveMediaUrl("icloud-13.webp"),
      focus: "center 78%",
      width: 1050,
      height: 1400,
      alt: "Foto lengkap kelas SI-47-04 di depan vila biru kembar saat Makrab kedua"
    },
    {
      id: "tl-5",
      term: "Semester 05",
      year: "2025 · Lab & Proyek",
      title: "Begadang proyek besar dan tawa kecil di ruang lab.",
      story: "Laptop terbuka berdampingan, revisi tanpa henti, dan candaan receh yang membuat tenggat terasa sedikit lebih ringan.",
      place: "Laboratorium Kampus",
      image: resolveMediaUrl("icloud-21.webp"),
      focus: "center 54%",
      width: 787,
      height: 1400,
      alt: "Kolase suasana kelas dan laboratorium SI-47-04"
    },
    {
      id: "tl-6",
      term: "Semester 06",
      year: "2026 · Menjelang Akhir",
      title: "Tertawa lepas sebelum magang mulai menyibukkan jadwal.",
      story: "Potret candid saat masih mudah berkumpul di satu lapangan tanpa memikirkan jadwal kantor dan proyek yang bentrok.",
      place: "Halaman Vila · Makrab #2",
      image: resolveMediaUrl("makrab2-05.webp"),
      focus: "center 42%",
      width: 1600,
      height: 1067,
      alt: "Teman-teman SI-47-04 tertawa di halaman rumput"
    },
    {
      id: "tl-7",
      term: "Semester 07",
      year: "Nov 2026 · Makrab #3",
      title: "Malam terakhir di ruang kaca sebelum benar-benar berpisah.",
      story: "Di Makrab ketiga, obrolan jadi terasa lebih lama. Kita sudah mulai rindu pada hari-hari ini bahkan sebelum wisuda tiba.",
      place: "Ruang Kaca Vila · Makrab #3",
      image: resolveMediaUrl("icloud-25.webp"),
      focus: "center 55%",
      width: 1280,
      height: 720,
      alt: "Formasi lengkap kelas SI-47-04 di ruang kaca vila saat Makrab ketiga"
    },
    {
      id: "tl-8",
      term: "Semester 08",
      year: "Menuju 2027",
      title: "Ruang kosong ini menunggu foto sidang dan pelukan hari wisuda.",
      story: "Satu bingkai terakhir sebelum semua melangkah ke babak hidup yang baru.",
      place: "Hari Wisuda",
      image: "./assets/photos/sem-08.svg",
      focus: "center center",
      width: 1200,
      height: 900,
      alt: "Slot foto wisuda semester 8 kelas SI-47-04"
    }
  ],

  archive,

  highlights: [
    {
      label: "Makrab #1",
      filter: "makrab-1",
      thumb: fileByName.get("makrab1-02.webp")?.thumb || resolveMediaUrl("makrab1-02.webp")
    },
    {
      label: "Makrab #2",
      filter: "makrab-2",
      thumb: fileByName.get("icloud-13.webp")?.thumb || resolveMediaUrl("icloud-13.webp")
    },
    {
      label: "Makrab #3",
      filter: "makrab-3",
      thumb: fileByName.get("icloud-25.webp")?.thumb || resolveMediaUrl("icloud-25.webp")
    },
    {
      label: "Bukber",
      filter: "bukber-1",
      thumb: fileByName.get("icloud-20.webp")?.thumb || resolveMediaUrl("icloud-20.webp")
    },
    {
      label: "Kelas",
      filter: "kelas",
      thumb: fileByName.get("icloud-18.webp")?.thumb || resolveMediaUrl("icloud-18.webp")
    }
  ],

  notes: [
    {
      id: "n-01",
      sender: "Anggota 01",
      role: "SI-47-04",
      message: "Terima kasih sudah bikin tahun-tahun kuliah terasa seperti rumah. Jangan sungkan menghubungi kalau suatu hari lelah.",
      promise: "Tetap angkat telepon walau sedang sibuk.",
      source: "initial"
    },
    {
      id: "n-02",
      sender: "Anggota 02",
      role: "SI-47-04",
      message: "Maaf kalau kemarin pernah telat balas pesan atau sibuk sendiri. Senang sekali pernah satu kelas bersama kalian.",
      promise: "Usahakan hadir saat reuni setahun lagi.",
      source: "initial"
    },
    {
      id: "n-03",
      sender: "Anggota 03",
      role: "SI-47-04",
      message: "Semoga kita semua sukses di jalan masing-masing, tanpa lupa pulang ke obrolan receh kelas ini.",
      promise: "Simpan tautan ini baik-baik.",
      source: "initial"
    }
  ],

  members
};
