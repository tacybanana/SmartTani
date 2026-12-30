# SmartTani · Panduan tampilan awal

Panduan untuk landing page dan dashboard perencanaan musim tanam. Gunakan permukaan netral agar komoditas, jadwal, proyeksi kas, dan tindakan utama mudah dipindai.

## Warna

Semua token tersedia di [`src/app/globals.css`](src/app/globals.css).

| Peran | Terang | Gelap |
| --- | --- | --- |
| Latar halaman `--canvas` | `#F5F6F8` | `#17191E` |
| Permukaan kartu `--card` | `#FFFFFF` | `#22252C` |
| Teks utama `--ink` | `#111111` | `#F5F6F8` |
| Teks pendukung `--muted` | `#575D68` | `#BEC3CE` |
| Garis pemisah `--line` | `#E6E8EE` | `#383D48` |
| Batang grafik netral `--bar` | `#EAEDF3` | `#343943` |

- Navbar memakai `--nav-black` (`#0B0B0B`) dan kontrol memakai `--nav-control` (`#1E1E1E`). Panel angsuran dan footer memakai `--black` (`#111111`).
- Lime `--lime` (`#B8E62E`) menandai logo, menu aktif, aksi utama, progress anggaran, dan tanggal aktif. Gunakan teks gelap pada permukaan lime.
- Biru elektrik `--electric` (`#1D4ED8`) menandai batang grafik aktif dan menjadi bagian dari gradasi. Pakai `--hero-fill` pada satu kartu utama per halaman, dengan biru tua `#101D50`, biru elektrik, dan semburat lime.
- Pakai latar pastel merah muda, kuning, hijau muda, dan biru muda untuk ikon daftar. Label status singkat tetap terlihat pada badge hijau untuk aman atau selesai, kuning untuk menunggu atau waspada, dan merah muda untuk risiko tinggi.

## Navbar dan lapisan halaman

- Pasang satu navbar bersama di layout akar. Bar hitam selebar viewport, bersudut lurus, dan tetap di atas saat scroll maupun saat berpindah antara landing page dan dashboard. Logo di kiri, menu pill di tengah baris, serta pencarian, notifikasi, dan profil atau tombol **Coba demo** di kanan.
- Menu landing berisi **Beranda**, **Fitur**, **Cara kerja**, dan **Demo**. Menu dashboard berisi **Ringkasan**, **Rencana**, **Petani**, dan **Pembeli**. Tandai satu item aktif dengan `aria-current="page"` dan pill lime. Gunakan pill abu gelap untuk item lainnya.
- Gunakan `.site-nav-region` untuk area sticky dan `.site-page-layer` untuk lapisan konten. Warna halaman melengkung di depan latar hitam navbar. Radius lapisan konten, kartu, dan kartu utama berasal dari token yang sama, 30 px pada desktop dan 21 px pada layar hingga 800 px.
- Gunakan `.site-content` untuk inset horizontal 32 px pada desktop dan 16 px pada layar hingga 800 px. Jarak atas isi memakai `--content-top` agar kartu pertama seimbang dengan lengkungan. Terapkan `scroll-margin-top: var(--nav-clearance)` pada target anchor agar judul bagian terlihat saat dituju.

## Landing page

- Letakkan kartu utama di kiri dengan judul serif dua baris **Rencanakan tanam. Siapkan kas hingga panen.** dan aksi **Mulai demo**. Pada layar lebar, sejajarkan kartu ringkasan tiga skenario dan kalender musim di kanan kartu utama. Pada lebar 801–1099 px, kalender tetap di samping kartu utama dan ringkasan skenario pindah ke baris berikutnya.
- Tampilkan fitur dalam grid kartu dengan ikon pastel. Susun **Cara kerja** sebagai daftar langkah dengan ikon, judul, keterangan, dan badge. Gunakan footer hitam dengan logo lime dan tautan abu terang.

## Dashboard

- Kartu musim aktif memuat komoditas, periode tanam, dan batas pinjaman aman bila tersedia dari perhitungan. Letakkan aksi cepat, cakupan anggaran, panel angsuran pertama, dan rencana terakhir di bawahnya.
- Tampilkan proyeksi kas bulanan dengan batang netral, satu batang aktif biru, dan label nominal. Gunakan kalender tujuh hari serta agenda bertanggal di sisi kanan. Susun riwayat rencana dalam baris berisi ikon, nama, tanggal, nominal, dan badge status.
- Pertahankan posisi kartu saat memuat atau ketika data kosong. Tampilkan keterangan di dalam kartu dan ambil nominal, tanggal, serta status dari data SmartTani.

## Integrasi dan responsivitas

- Layout akar Next.js sudah mengimpor stylesheet global. Gunakan `.fin-card`, `.fin-hero`, `.fin-primary`, `.fin-outline`, `.fin-icon`, `.fin-badge`, dan `.fin-week` pada komponen yang sesuai. Grid spesifik halaman dan logika interaksi mengikuti implementasi tiap halaman.
- Untuk mode gelap, set `data-theme="dark"` pada elemen `<html>`. Kontrol tema dapat menyimpan preferensi di `localStorage` dengan kunci `smarttani-theme` dan menerapkannya saat halaman dibuka.
- Gunakan Segoe UI dengan fallback sans-serif sistem. Utamakan judul tegas, nominal yang mudah dibaca, dan label singkat. Kontrol ikon perlu nama aksesibel dan fokus keyboard yang terlihat. Tandai tanggal aktif dengan `aria-current="date"`.
- Pada layar hingga 800 px, susun grid menjadi satu kolom dengan kartu utama di atas. Ringkas merek menjadi ikon, pertahankan kontrol di kanan, dan izinkan scroll horizontal di dalam menu pill.
