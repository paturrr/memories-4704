# DESIGN.md: Sistem Desain & Gerak SI-47-04 Memories

- **Surface Mode:** `Experience` (pengunjung masuk ke dalam kenangan; foto, video, tipografi, dan gerak memimpin, sementara elemen UI menepi).
- **Dial Liveliness:** `ENERGY 3 / RHYTHM 3 / MOTION 3`
- **Design Read:** Website kenangan perpisahan kelas SI-47-04 S1 Sistem Informasi bergaya editorial-atmosferik bebas lepas terinspirasi alur sinematik Memories.com, dengan koreografi scroll penuh di setiap section.

---

## 1. Filosofi Visual: "Bebas Lepas" (Anti-Kaku)

### Yang Kita Kejar
- **Kanvas Terbuka Tanpa Sangkar:** Foto, kutipan, dan potret anggota mengambang bebas di atas ruang bernapas lega. Pemisahan antar bagian dilakukan lewat **pergeseran warna latar (color wash)** dan **skala tipografi**, bukan border `1px` di sekeliling setiap kotak.
- **Mainstream Berkelas:** Halus, hangat, sinematik, langsung terasa akrab dan emosional bagi mahasiswa yang membuka dari HP maupun laptop.
- **Gerak yang Punya Bobot:** Setiap foto yang masuk ke layar terasa muncul perlahan dari kejauhan (kecil ke besar, lembut, melayang organik), bukan sekadar pop-in kaku.

### Anti-Referensi (Dilarang Muncul)
- Garis kotak-kotak wireframe, kartu seragam 3 kolom identik, atau tabel spreadsheet untuk daftar anggota dan pesan.
- Gradien neon biru-ungu AI, glow berlebihan, badge kapsul dekoratif di atas judul, emoji di judul/tombol, dan tanda pisah panjang (em dash).
- Kotak di dalam kotak (nested cards) atau sticky header tebal yang memakan layar ponsel.

---

## 2. Palet Atmosfer (Terverifikasi WCAG AA)

Konsep warna berupa **3 warna inti + 1 aksen utama** ditambah 3 warna atmosfer section yang saling melebur saat di-scroll. Semua rasio kontras di bawah diuji dengan `contrast-check.py`.

### Mode Terang (Default: Awan & Senja)

| Peran Token | Hex | Kegunaan | Kontras Terverifikasi |
|---|---|---|---|
| `--bg-cloud` | `#FAFBFD` | Kanvas Hero & Arsip terbuka | Basis terang |
| `--bg-mist` | `#EAF2F8` | Wash lembut Linimasa | `#181D59` di atasnya: `13.65:1` (PASS) |
| `--bg-blush` | `#F7EEF2` | Wash hangat Pesan & Penutup | `#181D59` di atasnya: `13.59:1` (PASS) |
| `--stage-teal` | `#1D697E` | Atmosfer tengah panggung Kenangan | `#FFFFFF` di atasnya: `6.22:1` (PASS) |
| `--stage-plum` | `#5C3C5E` | Atmosfer akhir Kenangan / Sorotan | `#FFFFFF` di atasnya: `9.28:1` (PASS) |
| `--ink` | `#181D59` | Teks utama & judul serif (Indigo dalam) | Di atas `#FAFBFD`: `14.93:1` (PASS) |
| `--ink-soft` | `#464D73` | Subteks, caption, deskripsi | Di atas `#FAFBFD`: `7.89:1` (PASS) |
| `--accent` | `#C4365D` | Aksen tunggal (CTA utama, penanda aktif) | `#FFFFFF` di atasnya: `5.21:1` (PASS) |
| `--accent-hover` | `#9E2547` | Hover/active CTA | `#FFFFFF` di atasnya: `7.47:1` (PASS) |

### Mode Gelap (Opsional: Langit Malam)

| Peran Token | Hex | Kegunaan | Kontras Terverifikasi |
|---|---|---|---|
| `--bg-night` | `#0F1221` | Kanvas gelap utama | Basis gelap |
| `--ink-night` | `#F2F4FA` | Teks utama | Di atas `#0F1221`: `16.92:1` (PASS) |
| `--ink-night-soft` | `#B4BCD9` | Subteks | Di atas `#0F1221`: `9.87:1` (PASS) |
| `--accent-night` | `#EB819E` | Aksen CTA mode gelap | `#0F1221` di atasnya: `7.23:1` (PASS) |

**Aturan Dosis Warna:** Aksen `#C4365D` hanya dipakai di momen kunci (tombol utama Hero, tab/filter aktif, indikator pemutar lagu, tombol tulis pesan). Tidak disebar ke ikon, garis, dan judul sekaligus.

---

## 3. Tipografi & Hierarki

- **Display / Judul Utama (`Newsreader`, weight 400-500, italic opsional untuk penekanan emosional):** memberi nuansa buku kenangan modern dan hangat, bukan sans-serif generik.
- **Teks Tubuh & UI (`Plus Jakarta Sans`, weight 400-600):** keterbacaan optimal untuk kalimat Bahasa Indonesia di layar ponsel.
- **Penanda Waktu / Durasi Video (`IBM Plex Mono`, ukuran kecil 12-13px saja):** khusus untuk durasi audio (`01:42 / 03:18`), tahun semester, dan nomor arsip. Dilarang dipakai untuk judul besar.

**Skala Fluida (`clamp()`):**
- `H1 Hero`: `clamp(2.4rem, 6.2vw, 5rem)`, line-height `1.06`, tracking `-0.025em`.
- `H2 Section`: `clamp(2rem, 4.8vw, 3.8rem)`, line-height `1.08`, tracking `-0.02em`.
- `Pull-quote Pesan`: `clamp(1.35rem, 2.6vw, 2.15rem)`, `Newsreader`, line-height `1.3`.
- `Body`: `clamp(0.98rem, 1.2vw, 1.08rem)`, line-height `1.65`, lebar baca maksimal `54ch`.

---

## 4. Motif Identitas & Komposisi Bebas

1. **Motif Identitas Tunggal:** Gelombang garis organik tipis (ribbon contour SVG) + titik cahaya memori lembut di kanvas yang bereaksi terhadap scroll.
2. **Tanpa Kotak Kaku:**
   - Foto berdiri langsung tanpa bingkai border berat (sudut lembut `10px` sampai `18px` sesuai ukuran foto, atau lingkaran murni untuk potret anggota).
   - Header transparan menyatu dengan halaman (bukan bar kotak berat), hanya menampilkan wordmark `SI-47-04` di kiri dan navigasi tipis di kanan.
   - Audio player bukan banner besar yang memecah Hero; setelah lagu dimulai, ia mengambang sebagai **mini floating pill** rapi di bawah layar (satu-satunya elemen dengan `backdrop-filter: blur(12px)`, mematuhi batas dosis R-10).
3. **Variasi Ritme Antar Section (`RHYTHM 3`):**
   - Hero: terpusat lapang penuh 1 layar (`100dvh`).
   - Kenangan: panggung penuh sticky dengan foto tumpang-tindih di tengah.
   - Linimasa: aliran asimetris zig-zag terbuka dengan ruang kosong lebar.
   - Arsip Foto & Video: kolase bebas bergaya editorial (ukuran besar, sedang, kecil, vertikal & horizontal berselingan, tanpa grid seragam).
   - Pesan: alur tipografi terbuka bergantian kiri-kanan dengan jarak vertikal lapang.
   - Anggota: galeri potret lingkaran lapang dengan profil ringan muncul saat diklik.
   - Penutup: satu layar penuh tenang dengan countdown besar di tengah.

---

## 5. Koreografi Animasi Per Section (`MOTION 3`)

**Engine yang Direkomendasikan:** **GSAP + ScrollTrigger** dipadukan dengan **Lenis** smooth scrolling (ringan, mainstream di situs editorial/Awwwards, bekerja mulus lintas Chrome/Safari/Firefox). Fallback aman otomatis saat `prefers-reduced-motion: reduce`.

| Section | Pemicu Scroll | Gerakan Utama | Tujuan UX |
|---|---|---|---|
| **Hero** | Load awal + awal scroll keluar | Gelombang kontur bernapas perlahan mengikuti scroll & gerakan kursor ringan; teks judul terangkat & memudar saat keluar ke section Kenangan. | Menyambut pengunjung dengan rasa hangat dan langsung masuk ke aliran cerita. |
| **Kenangan** | Sticky scrub (`0% -> 100%`) | Warna latar berubah mulus (biru kabut -> teal -> plum). 6 sampai 8 foto muncul bergantian dari **kecil (`scale: 0.35`, `opacity: 0`) ke besar (`scale: 1.15`)**, sedikit melayang miring/diagonal, lalu memudar mundur saat foto berikutnya maju. | Inti rasa "memories bermunculan" sesuai referensi `memories.com`. |
| **Linimasa** | Scrub saat tiap babak masuk viewport | Setiap foto semester membesar organik (`scale: 0.78 -> 1.0`, `clip-path` terbuka halus), sedangkan teks judul & tahun bergerak sedikit lebih lambat (parallax ringan `y: 40 -> -20`). | Membuat perjalanan semester 1 sampai 8 terasa mengalir, bukan daftar bacaan datar. |
| **Arsip Foto & Video** | Masuk viewport (stagger organik) | Setiap foto/poster video membesar lembut dari `scale: 0.86` + `y: 36px` dengan ritme tidak serentak; saat hover, gambar zoom sangat halus (`1.04`) dan tombol putar video membesar ringan. | Memberi nyawa pada kolase tanpa mengganggu fokus mata. |
| **Pesan** | Masuk viewport | Tiap kutipan meluncur naik perlahan (`y: 28 -> 0`, `opacity: 0 -> 1`) bergantian kiri dan kanan agar terbaca seperti surat satu per satu. | Mengajak pengunjung melambat dan benar-benar membaca pesan teman. |
| **Anggota** | Masuk viewport + hover | Lingkaran potret muncul bertahap (`scale: 0.85 -> 1.0`) dengan gelombang lembut; hover mengangkat potret sedikit (`y: -6px`). | Terasa hidup dan bersahabat, bukan tabel direktori kaku. |
| **Penutup** | Masuk viewport | Angka countdown & kalimat penutup muncul tenang dari bawah ke tengah layar dengan pergeseran wash lembut. | Menutup perjalanan emosional dengan rasa tenang. |

**Aturan Disiplin Gerak:**
- Hanya properti GPU (`transform`, `opacity`, `clip-path`).
- Tidak ada animasi melompat-lompat (bounce) atau loop tak henti yang mengganggu bacaan.
- Jika `prefers-reduced-motion: reduce` aktif di OS, seluruh konten langsung tampil utuh pada posisi akhirnya, disertai tombol kecil opsional `"Aktifkan animasi scroll"` di awal panggung Kenangan.

---

## 6. Responsif & Aksesibilitas

- **3 State Layout Nyata:** Ponsel (`< 640px`), Tablet (`640px - 1023px`), Desktop (`>= 1024px`). Pada ponsel, kolase bebas melebur menjadi komposisi 1 dan 2 kolom bergantian tanpa overflow horizontal; jarak antar target sentuh dijaga dan tombol minimal `44x44px`.
- **Keyboard & Fokus:** Semua foto, video, filter, dan potret anggota adalah `<button>` atau `<a href>` native dengan ring fokus 2px kontras tinggi (`:focus-visible`). Modal lightbox memakai native `<dialog>`.
- **Anti-Tabrakan Audio:** Memutar video langsung menjeda lagu latar.

---

## 7. Keputusan Arsitektur (Minimalis & Siap Pakai)

- **Tanpa backend:** Semua isi foto, video, pesan, dan anggota berada di 1 file data (`data.js`).
- **Aset media bersih:**
  - `assets/audio/hannah-montana.mp3`
  - `assets/photos/` (format `.webp` / `.jpg`, lebar maks `1600px`)
  - `assets/videos/` (klip pendek `.mp4`, masing-masing dengan gambar `poster` `.webp`)
- **Zero-build atau Vite ringan:** Disarankan mulai dengan **HTML + CSS + ES Module JS + GSAP/ScrollTrigger + Lenis** (atau Vite bila ingin struktur komponen lebih rapi), agar mudah diedit dan di-deploy gratis oleh siapa saja di kelas SI-47-04.
