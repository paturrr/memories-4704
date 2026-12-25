# SI-47-04 Memories

Website kapsul waktu dan kenangan kelulusan kelas **SI-47-04, S1 Sistem Informasi Angkatan 47**, dibangun dengan **Vite + GSAP (ScrollTrigger) + Lenis**.

## Menjalankan Lokal
```bash
npm install
npm run dev
```

## Build untuk Deploy (GitHub Pages / Vercel / Netlify)
```bash
npm run build
```
Hasil statis siap unggah berada di folder `dist/`.

## Mengisi Lagu, Foto, Video, Pesan, dan Anggota
1. **Lagu Latar:** taruh file audio (misal `hannah-montana.mp3`) di `public/assets/audio/hannah-montana.mp3` (atau klik **Pilih MP3 lokal** di halaman Hero untuk mencoba langsung).
2. **Foto:** simpan di `public/assets/photos/` (disarankan `.webp`/`.jpg`, lebar maks `1600px`).
3. **Video:** simpan klip pendek `.mp4` (`5-15 detik`) beserta poster `.webp` di `public/assets/videos/`.
4. **Data & Teks:** semua isi kenangan, linimasa, arsip foto/video, pesan, dan daftar anggota cukup diubah di 1 file: `src/data/memories.js`.

## Ide Pertanyaan Google Form untuk Teman Kelas
1. Nama lengkap & panggilan akrab
2. 1 foto terbaik bersama kelas (landscape)
3. 1 foto random atau klip video pendek (`5-15 detik`)
4. Hal yang belum sempat diucapkan ke SI-47-04
5. 1 janji singkat setelah lulus
6. Kota tujuan setelah lulus, minat/role SI, dan Instagram/LinkedIn
