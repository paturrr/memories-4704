# PRD: Website Memories Kelas SI-47-04

- **Nama Proyek:** SI-47-04 Memories (Kapsul Waktu Angkatan 47)
- **Jurusan / Angkatan:** S1 Sistem Informasi, Kelas SI-47-04, Angkatan 47
- **Lagu Latar Utama:** Rex Orange County, "Hannah Montana" (disediakan sendiri oleh pemilik proyek di `assets/audio/hannah-montana.mp3` atau dipilih lewat file lokal)
- **Status:** Draft v1 (Rombak penuh dari nol)

---

## 1. Tujuan & Inti Pengalaman

Website ini bukan portal informasi kampus, bukan pula galeri tabel kaku. Ini adalah **ruang kenangan visual (Experience Website)** untuk teman-teman kelas **SI-47-04** yang sedang berada di semester akhir menuju kelulusan.

**Tujuan utama:**
1. Mengubah perasaan galau jelang perpisahan menjadi satu tautan abadi yang bisa dibuka lagi 1, 5, atau 10 tahun ke depan.
2. Menyajikan perjalanan 4 tahun kuliah secara sinematik saat halaman digulir, diiringi lagu *"Hannah Montana"* yang dimulai sejak layar pembuka.
3. Menyimpan foto, klip video pendek, pesan yang belum sempat diucapkan, dan kontak terbaru anggota kelas tanpa memerlukan server berbayar atau perawatan rumit.

**Target audiens & konteks akses:**
- Teman sekelas SI-47-04 (mayoritas membuka dari HP lewat tautan grup WhatsApp atau Instagram Story/Reels).
- Pengunjung yang melihat konten perpisahan di TikTok/Reels lalu klik link di bio.

---

## 2. Ruang Lingkup & Anti-Goals (YAGNI)

### Masuk Ruang Lingkup (v1)
- Situs statis 1 halaman penuh (`single-page narrative scroll`), deploy gratis di GitHub Pages, Netlify, atau Vercel.
- Pemutar audio latar dengan tombol mulai di Hero + kontrol mengambang ringkas (Play/Pause, volume/bisu, progress, dan pilih file MP3 lokal saat pratinjau).
- 7 bagian cerita berurutan dengan transisi visual mengalir & animasi scroll di setiap section.
- Dukungan **Arsip Foto** dan **Arsip Video** (klip pendek `.mp4`/`.webm` + poster thumbnail + pemutar layar penuh).
- Fitur tulis pesan pratinjau (`localStorage`), hapus pesan lokal, dan **Ekspor JSON** agar pengelola kelas mudah memasukkan pesan ke file data utama.
- Pencarian cepat anggota kelas + filter kota tujuan.
- Semua konten dikelola dari 1 folder/file data terstruktur (`data.js` atau `content/*.json`).

### Di Luar Ruang Lingkup (Anti-Goals)
- Tidak ada login, register, database realtime, atau kolom komentar publik rawan spam.
- Tidak ada angka statistik buatan, testimoni fiktif, atau profil anggota karangan.
- Tidak ada tampilan kotak-kotak garis kaku ala dashboard atau template SaaS.

---

## 3. Arsitektur Halaman & Alur Section

Setiap section menyambung lewat pergeseran warna latar lembut (color wash), bukan garis pembatas kasar.

| Urutan | Section | Tujuan Emosional | Konten & Interaksi Utama |
|---|---|---|---|
| 1 | **Hero & Start Lagu** | Membuka suasana tenang & akrab | Judul besar di tengah ruang putih lapang, motif organik ringan di belakang teks, 1 tombol utama `"Putar lagu & mulai mengenang"` yang menyalakan audio lalu menggulir halus ke section berikutnya. Audio dock mini muncul halus di sudut layar setelah diputar. |
| 2 | **Kenangan (Scroll Stage)** | Klimaks nostalgia visual | Latar berubah perlahan (biru kabut ke teal dalam lalu plum senja). Teks singkat diam di tengah sementara foto-foto pilihan muncul bertumpuk dari kecil ke besar (depth-zoom) mengikuti posisi scroll. Klik foto membuka tampilan penuh. |
| 3 | **Linimasa (Sem 1 sampai 8)** | Alur perjalanan kuliah | Babak semester 01-02, 03-04, 05-06, 07 (sekarang), hingga 08 (slot wisuda). Setiap babak hadir bebas tanpa kotak border, foto membesar halus dari kecil saat masuk layar, disertai judul & cerita singkat. |
| 4 | **Arsip Foto & Video** | Koleksi momen acak & klip hidup | Tab/pill filter bebas: `Semua`, `Foto`, `Video`, `Kelas`, `Begadang`, `Main`, `Random`. Komposisi kolase asimetris bebas (variasi ukuran potret, lanskap, persegi). Item video menampilkan poster & tombol putar jelas; diklik membuka lightbox video native. |
| 5 | **Pesan (Belum Sempat Terucap)** | Sentuhan personal paling emosional | Kutipan pesan dari teman sekelas mengalir lapang kiri-kanan tanpa border tabel. Tombol `"Tulis Pesan"` membuka modal ringkas (Nama, Panggilan/Peran, Pesan, Janji setelah lulus), simpan lokal + tombol `"Hapus"` + `"Ekspor JSON"`. |
| 6 | **Anggota SI-47-04** | Menjaga silaturahmi pasca lulus | Deretan potret lingkaran / monogram lembut bergaya bebas (bukan tabel). Input pencarian halus + pill kota tujuan. Klik/tap anggota menampilkan info lengkap (nama, panggilan, kota tujuan, minat, Instagram/LinkedIn). |
| 7 | **Penutup & Kapsul Waktu** | Akhir hangat & janji bertemu | Pesan penutup, hitungan mundur menuju target wisuda/reuni (tanggal dapat diubah), tombol kembali ke atas, dan footer ringkas. |

---

## 4. Aturan Interaksi Penting

1. **Sinkronisasi Audio & Video (Wajib):**
   - Browser melarang autoplay bersuara; klik pertama pada `"Putar lagu & mulai mengenang"` atau tombol Play membuka kunci audio.
   - Jika pengguna memutar klip di **Arsip Video** yang bersuara, lagu latar otomatis di-jeda (`pause`) sementara, lalu bisa dilanjutkan kembali setelah lightbox video ditutup agar suara tidak bertabrakan.
   - Jika file `assets/audio/hannah-montana.mp3` belum dipasang, tampilkan pesan status jujur beserta tombol `"Pilih MP3"` agar tetap bisa diuji langsung.
2. **Lightbox Foto & Video:**
   - Menggunakan native `<dialog closedby="any">` (beserta fallback klik luar) yang bisa ditutup dengan `Escape` dan dinavigasi dengan panah kiri/kanan.
3. **Semua State Data Terjaga:**
   - **Loading:** indikator halus saat memuat media/video.
   - **Empty:** pesan jelas + tombol reset saat hasil filter/pencarian kosong.
   - **Error:** fallback gambar/poster jika path media salah, validasi form pesan dengan pesan teks jelas (bukan warna saja).
4. **Placeholder Jujur:**
   - Selama foto, video, dan biodata asli SI-47-04 belum dikumpulkan, seluruh slot memakai label jujur (`[Slot Foto ...]`, `[Nama Anggota 01]`) dan siap diganti tanpa menyentuh kode layout.

---

## 5. Kebutuhan Non-Fungsional

- **Performa Media:** Foto dioptimalkan ke `.webp`/`.jpg` dengan `width`/`height` eksplisit dan `loading="lazy"` di bawah layar pertama. Video memakai `preload="metadata"` + gambar `poster` agar halaman awal tetap cepat dibuka di jaringan seluler.
- **Animasi Mulus:** Hanya menganimasikan `transform`, `opacity`, dan `clip-path` (GPU compositor). Target 60fps di laptop & HP menengah.
- **Responsif Penuh:** Diuji dari layar ponsel sempit (`360px` sampai `430px`), tablet (`768px`), hingga desktop lebar (`1440px`), nol horizontal overflow, target sentuh minimal `44x44px`.
- **Aksesibilitas:** Kontras teks minimum WCAG AA (`4.5:1` teks normal, `3:1` teks besar), fokus keyboard terlihat jelas, dan menghormati `prefers-reduced-motion` (disertai tombol eksplisit untuk mengaktifkan animasi jika pengguna ingin mencobanya).

---

## 6. Kriteria Selesai (Definition of Done)

- [ ] Seluruh 7 section berjalan mulus dari Hero hingga Penutup dengan peralihan suasana yang mengalir (tanpa rasa kotak-kotak kaku).
- [ ] Gambar di setiap section merespons scroll (muncul, membesar dari kecil ke ukuran penuh, bergeser lembut) tanpa patah-patah.
- [ ] Audio latar & Arsip Video bekerja harmonis tanpa tabrakan suara.
- [ ] Semua fitur interaktif (filter foto/video, lightbox, tulis/hapus/ekspor pesan, cari anggota, countdown, menu mobile) lulus uji klik nyata dengan `0` error console.
- [ ] Lulus Delivery Gate `antislop` (Hard Gate, Purpose-Gate, Liveliness, Quality Locks).
