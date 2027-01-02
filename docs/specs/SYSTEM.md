# Sistem dan logika bisnis SmartTani

Kontrak rancangan untuk [PRD](PRD.md), [SRS](SRS.md), dan [OpenAPI](../api/openapi.yaml). Web dan API memanggil service server yang sama. Next.js App Router menangani halaman dan route, database transaksional menyimpan keadaan. PostgreSQL diusulkan. Penyedia database, auth, dan hosting belum ditetapkan.

## Arsitektur dan peta source

MVP memakai **modular monolith**. Satu repository, satu aplikasi Next.js, dan satu unit deploy. Struktur ini memakai scaffold yang sudah ada. Bootstrap mengurus dependency, lockfile, konfigurasi, dan verifikasi build satu kali. PR dokumentasi membawa peta ini, SRS, engine, dan kontrak API. Folder serta route implementasi dibuat saat slice terkait dikerjakan.

```text
src/
  app/                  # ada: layout dan halaman awal
    api/v1/             # route pilot/cuaca tersedia; route bisnis lain direncanakan
  features/             # rencana, dibuat per fitur
    access/
    plans/
    plan-output/
    pilot/
    seasonal-risk/
    finance/
    harvest-sales/
    plan-explanation/
```

Halaman dan Route Handler mendelegasikan pekerjaan ke service fitur di server. Kebijakan akses dipakai bersama oleh halaman dan API. Modul database, kredensial, dan pemanggilan provider tinggal di sisi server. Mesin keuangan tetap menjadi sumber angka. Workflow AI menerima ringkasan cuaca dan snapshot simulasi yang diotorisasi melalui kontrak fitur. Finance dan alur petani tetap berjalan ketika AI gagal.

Satu fitur dapat menyentuh route, modul, UI, dan tes di satu PR. Pemilik fitur dan batas handoff ada di [jobdesk](../jobdesk/JOBDESK-TIM.md). [Plan](../plans/MVP.md) menjelaskan urutan integrasi dan bagaimana fixture bersama memungkinkan kerja paralel.

## Izin dan batas data

| Aktor | Akses |
| --- | --- |
| Tamu | Katalog panen yang diterbitkan dan belum kedaluwarsa. |
| Publik | Profil pilot dan cuaca kawasan dari titik referensi publik; tidak ada data akun, rencana, atau koordinat lahan. |
| Petani | Rencana, simulasi, realisasi, penawaran, dan minat atas penawarannya sendiri. |
| Pembeli | Minat sendiri dan detail kesepakatan yang melibatkannya. Tidak dapat membaca rencana, utang, atau data sumber petani. |
| Juri | Persona petani atau pembeli dalam dataset sintetis yang sama dalam satu sesi demo. Dataset juri terisolasi dari pilot dan sesi demo lain. |

Server menentukan identitas, role, namespace dataset, dan ownership. Katalog publik hanya menerima filter yang diizinkan. Detail privat di luar scope dan ID yang tidak ada mengembalikan 404. Role salah 403, sesi hilang 401. Semua data privat memakai cache private/no-store. Mutasi dari browser divalidasi origin/CSRF. Jangan log nomor kontak, nominal pinjaman, kredensial, atau data mentah survei. Record penjualan publik dan finansial dipisahkan pada proyeksi respons.

`GET /api/v1/pilot` dan `GET /api/v1/seasonal-risk` adalah pengecualian publik karena hanya menyajikan fakta referensi pilot. Respons tetap `no-store`. Cache server cuaca bersifat sementara per proses: snapshot segar disimpan sampai waktu kedaluwarsa, dan snapshot provider terakhir boleh dipakai maksimal 35 hari sejak diambil bila refresh gagal. Cache ini tidak menjanjikan persistensi lintas restart atau berbagi antar replika.

## Anggaran, risiko dan proyeksi

Rumus, sumber risiko dan kasus uji ada di [spesifikasi engine](../engine/ENGINE.md#input-perhitungan-dan-keluaran). Pembuatan atau pembaruan rencana tetap mengikuti batas akses di atas.

- Rencana cadangan terikat versi simulasi. Tampilkan defisit, tanggal angsuran yang terdampak dan langkah yang dipilih petani, misalnya meninjau biaya fleksibel, mencari alternatif penjualan, atau menyiapkan percakapan dengan bank. Cetak ringkasan privat. Bagikan hanya field yang dipilih lewat perangkat petani.

## Penawaran panen dan penjualan offline

Petani menerbitkan satu penawaran per rencana pada MVP, berisi komoditas dari rencana, kawasan, perkiraan volume, minimum pembelian, harga indikatif, jendela ambil dan kedaluwarsa. Pembeli login untuk mengirim minat dengan volume, harga per kg, metode serta tanggal ambil, dan tanggal bayar. Satu minat pending per pembeli per penawaran. Pembeli dapat menarik lalu mengajukan ulang. Petani dapat menerima atau menolak. Saat menerima, petani mengonfirmasi biaya penjualan yang menjadi tanggungannya.

Petani dapat mencatat beberapa kesepakatan offline dengan volume, harga, biaya, tanggal ambil dan bayar, tanpa akun pembeli. Kesepakatan dari kedua jalur punya ID yang bisa dipilih untuk simulasi. Minat pending tidak mengunci volume dan tidak masuk proyeksi. Penerimaan minat atau penambahan penjualan offline memeriksa atomik jumlah komitmen aktif pada rencana. Katalog menampilkan minimum dari sisa kuota penawaran dan kapasitas rencana yang belum dialokasikan. Pengurangan volume di bawah komitmen aktif mendapat konflik. Komoditas rencana terkunci selama penawaran terbit atau ada komitmen aktif. Petani perlu membatalkan kesepakatan terdampak terlebih dahulu ketika panen turun; pembatalan memperbarui ketersediaan secara atomik.

Penerimaan kesepakatan hanya memengaruhi prakiraan kas ketika petani memilihnya untuk simulasi. Lihat [alokasi volume, biaya, dan tanggal bayar](../engine/ENGINE.md#alokasi-penjualan-per-skenario).

Kontak, jika dipakai, dibagikan hanya setelah minat diterima. Masing-masing pihak mengizinkan nomor mereka sendiri untuk pihak lain pada kesepakatan itu selama maksimum tujuh hari. Izin bisa dicabut dan berakhir saat kesepakatan batal. Nomor tidak muncul di katalog, log, atau AI. Penjualan offline cukup diberi label privat yang tidak membutuhkan identitas atau nomor pembeli.

```mermaid
stateDiagram-v2
    [*] --> Draf
    Draf --> Terbit
    Draf --> Ditutup
    Terbit --> Ditutup
    Terbit --> Kedaluwarsa
    Ditutup --> [*]
    Kedaluwarsa --> [*]
```

Minat mengikuti pending → diterima, ditolak, ditarik, atau kedaluwarsa. Hanya pemilik penawaran dapat menerima atau menolak. Pembeli dapat menarik minatnya. Minat yang diterima dapat dibatalkan oleh pihak terkait. Menutup penawaran mencegah minat baru dan mengakhiri minat pending. Kesepakatan diterima tetap dapat diakses.

## Realisasi, status rencana dan konsistensi

Pengguna mencatat hasil panen dan kejadian kas yang benar-benar terjadi. Aturan pembayaran parsial, referensi dan pencegahan hitung ganda ada di [rekonsiliasi engine](../engine/ENGINE.md#rekonsiliasi-realisasi).

Rencana dimulai sebagai draf. Simulasi berhasil menyimpan snapshot draf, versi realisasi, pilihan kesepakatan, risiko, dan versi rumus. Perubahan kontrak bisnis atau input menjadikan hasil lama historis dan membutuhkan simulasi baru. Tutup musim dengan volume aktual termasuk nol, biaya dan penerimaan tercatat, serta saldo dan kewajiban tersisa. Status ditutup menghentikan penawaran baru. Penerimaan tagihan dan pembayaran angsuran yang masih terbuka bisa dicatat setelah penutupan; penutupan tidak berarti lunas. Risalah musim tetap menampilkan catatan tersebut. Pemilik dapat mengoreksi nominal transaksi yang sudah ada tanpa membuka ulang musim. Simpan alasan, catatan pengganti, dan riwayat lama secara atomik. Lihat [koreksi nominal realisasi](../engine/ENGINE.md#koreksi-nominal-realisasi).

Semua mutasi uang/status memakai ID operasi dan versi expected untuk pembaruan. Scope key mencakup dataset, aktor, operasi dan resource. Setelah otorisasi, key dan payload sama mendapat respons awal, key sama dengan payload berbeda atau versi usang mendapat 409. Validasi, perubahan, snapshot, dan catatan idempotensi harus atomik. Beri pesan pemulihan dan data tetap konsisten bila penyimpanan gagal atau request diulang.

## Model data logis

| Record | Kepemilikan dan hubungan |
| --- | --- |
| Akun, sesi, dataset | Role server. FK dan query membawa dataset untuk semua record bisnis. |
| Profil, template, snapshot cuaca | Versi immutable, wilayah acuan, provenance dan horizon. |
| Rencana, anggaran, pembiayaan | Pemilik petani, draft version, tahap pengeluaran, dan jadwal pencairan/pembayaran. |
| Simulasi dan rencana cadangan | Revisi immutable dengan input, hasil dan indikator kesegaran. |
| Penawaran, minat, kesepakatan dan izin kontak | Penawaran terikat satu rencana. Kesepakatan online terhubung minat, offline pribadi. Aturan unik/locking mencegah oversell. |
| Realisasi panen dan mutasi kas | ID unik operasi. Pembayaran dapat menunjuk kesepakatan atau angsuran; akses petani. |

Gunakan [fixture engine](../engine/ENGINE.md#fixture-dan-pemeriksaan) untuk uji lintas fitur.
