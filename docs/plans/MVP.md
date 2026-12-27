# Rencana implementasi SmartTani

Rencana ini menyusun urutan integrasi untuk tim. [Peta arsitektur](../specs/SYSTEM.md#arsitektur-dan-peta-source) menetapkan satu aplikasi dengan modul per fitur. Buka [jobdesk](../jobdesk/JOBDESK-TIM.md) untuk pemilik fitur, branch kerja, dan handoff. Buka [tracker](../tasks/TASKS.md) untuk status dan acceptance.

1. **Persiapan paralel.** Siapkan mockup, sesi petani/pembeli, template dan fixture, serta model anggaran. Mesin finance memakai fixture dan tidak memerlukan jaringan.
2. **Alur utama petani.** Sambungkan form, anggaran per tahap, cuaca dan hasil tiga skenario. Buktikan modal sendiri, pinjaman dan fallback cuaca. Simpan draf serta riwayat hasil.
3. **Penjualan dan realisasi.** Sambungkan katalog dan minat, kesepakatan offline, kontrol volume, dan tanggal penerimaan. Buktikan satu model kesepakatan mendukung kedua jalur. Lanjutkan ke catat uang masuk dan tutup musim.
4. **AI dan demo.** Sambungkan penjelasan dari ringkasan yang telah disepakati. Uji alur lengkap dengan dan tanpa AI, akses langsung per peran, kegagalan jaringan, mobile, dan transaksi ganda. Siapkan demo serta proposal sesuai [PRD](../specs/PRD.md).

Gunakan [workflow PR](../agents/15-workflow.md) untuk branch dan review bersama.
