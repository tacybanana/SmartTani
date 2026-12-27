# PRD SmartTani

**Arah produk disepakati untuk MVP lomba.** Data pilot, harga, dosis, pola pinjaman, dan volume penyerapan pembeli masih perlu divalidasi. Status pengerjaan ada di [tracker](../tasks/TASKS.md).

## Masalah dan sasaran

Petani kecil ingin menanam tetapi modal kerja terbatas. Sebagian mengandalkan pinjaman dan berharap penjualan panen cukup untuk membayar saat jatuh tempo. Panen yang turun, biaya yang naik, atau pembeli yang membayar terlambat bisa menimbulkan kekurangan kas. Hipotesis tim adalah petani sasaran belum punya cara praktis untuk merencanakan dan meninjau kondisi ini sejak awal.

SmartTani membantu mengalokasikan modal per tahap, mendeteksi tanggal dan besar kekurangan kas, lalu menyusun langkah cadangan. Petani bermodal sendiri tetap dapat mengelola satu musim tanpa mengisi pinjaman. Bank berada di luar platform. Pembeli usaha adalah pengguna kedua. Pengurus dapat mendampingi petani secara langsung. Dashboard kelompok ditunda sampai ada kebutuhan yang terbukti. Akun demo juri memakai data terpisah.

## Alur produk

```mermaid
flowchart TD
    A["Petani pilih komoditas, luas, dan jadwal"] --> B{"Sumber modal"}
    B -->|Modal sendiri| C["Susun anggaran tiap tahap"]
    B -->|Ada rencana pinjaman atau dana sudah cair| D["Isi pencairan dan angsuran"]
    D --> C
    C --> E["Cek risiko musim dan buat tiga skenario"]
    E --> F["Lihat saldo pada tanggal penting dan siapkan Plan B"]
    F --> G["Pantau biaya dan kebutuhan berikutnya"]
    G --> H{"Pakai jalur penjualan apa?"}
    H -->|Relasi offline| I["Catat syarat jual yang disepakati"]
    H -->|Katalog| J["Terbitkan penawaran panen"]
    J --> K["Pembeli usaha mengajukan volume, harga, tanggal ambil dan bayar"]
    K --> L["Petani pilih penawaran yang sesuai"]
    I --> M["Hitung ulang kas dari penjualan terpilih"]
    L --> M
    G -->|Masih belum ada pembeli| N["Tinjau proyeksi tanpa mengandalkan penjualan yang belum pasti"]
    M --> O["Catat realisasi panen, biaya, pembayaran dan angsuran"]
    N --> O
    O --> P["Tutup musim dengan ringkasan rencana dan realisasi"]
```

Kedua jalur penjualan bisa digunakan pada panen yang sama. Petani tetap bisa mencatat penjualan ke pengepul langganan. Katalog memberi pedagang pasar, warung, UMKM pengolah, dan pengepul lain jalan untuk menemukan petani secara langsung. Penawaran memuat perkiraan waktu panen dan volume. Pengambilan dan pembayaran dikoordinasikan di luar aplikasi. Data pinjaman, biaya, dan arus kas selalu privat.

## Cakupan dan ukuran keberhasilan

| Bagian | MVP |
| --- | --- |
| Anggaran musim | Template satu komoditas pilot yang bisa disunting. Kelompokkan kebutuhan sejak persiapan lahan hingga penjualan, dengan volume, satuan, harga, dan tanggal bayar. |
| Mitigasi risiko | Cuaca kawasan sebagai sinyal terbarui. Simulasikan berhasil, sebagian, dan gagal, tampilkan defisit pada tanggal jatuh tempo, lalu simpan rencana cadangan dan pengingat. |
| Pemasaran dan kas | Catat penjualan offline atau ajukan minat melalui katalog. Petani dapat memilih beberapa pembeli dalam batas volume. Pembayaran terencana masuk proyeksi pada tanggalnya. |
| Penutupan musim | Catat hasil aktual, pengeluaran, penerimaan, dan angsuran yang benar-benar dibayar. Tampilkan selisih dan kewajiban tersisa untuk musim berikutnya. |
| AI opsional | Jelaskan perubahan risiko dan hasil simulasi. Form, perhitungan, cetak dan rencana cadangan tetap berfungsi saat AI dimatikan. |

Di luar MVP adalah pencairan pinjaman, keputusan kredit, pembayaran marketplace, escrow, pengiriman, stok gudang, dan prakiraan hama. Persentase peluang panen ditunda sampai ada data lokal dan model terkalibrasi.

Validasi pilot dimulai dengan petani dan pembeli usaha dari satu kawasan. Target kerja usulan adalah wawancara minimal tiga calon pengguna petani, lalu cek alur penawaran dengan calon pembeli. Tanyakan jadwal pencairan dan pembayaran yang lazim, biaya menurut tahap, kemampuan serap, biaya ambil atau antar, dan cara menangani musim yang gagal. Ukur apakah pengguna bisa menemukan tanggal defisit, memilih tindakan cadangan, dan membedakan penjualan terencana dari uang yang telah masuk. Demo memakai fixture sintetis.

## Kesesuaian lomba

Subtema **Entrepreneurial Digital Marketplace** menekankan pemasaran online untuk ekonomi lokal. Katalog memenuhi arah ini lewat penemuan komoditas dan pengajuan minat oleh pembeli usaha. Dampak ke kas petani diperlihatkan dalam aplikasi full-stack dengan backend, database, dan tampilan responsif. Acuan adalah juklak Web Development Dinus Fest 2027, hlm. 4–8. Kesesuaian tema bernilai 25% pada proposal dan fungsionalitas 20%.

Demo satu cerita selama 3–5 menit. Simulasikan musim yang kekurangan uang pada waktu angsuran, gabungkan satu penjualan offline dan satu kesepakatan dari katalog, lalu catat realisasi. Tunjukkan perbedaan uang yang sudah masuk dengan janji bayar. Proposal mencakup mockup, keunikan, batasan, teknologi, dan rencana pengembangan. Tenggat pada juklak adalah 10 Januari 2027 pukul 15.00 WIB. Sertakan hosting, repo dan akses akun demo sesuai formulir penyelenggara.

[SRS MVP](SRS.md) · [Sistem](SYSTEM.md) dan [spesifikasi engine](../engine/ENGINE.md) · [Panduan API](../api/API-CONTRACT.md) dan [OpenAPI](../api/openapi.yaml) · [Jobdesk tim](../jobdesk/JOBDESK-TIM.md) dan [rencana integrasi](../plans/MVP.md).
