# Spesifikasi MVP SmartTani

Spesifikasi implementasi MVP. [PRD](PRD.md) menetapkan cakupan. [Sistem](SYSTEM.md) menetapkan aturan dan [OpenAPI](../api/openapi.yaml) menetapkan payload. Parameter pilot masih perlu validasi.

## Peran dan data

| Aktor | Akses server |
| --- | --- |
| Petani | Baca dan ubah rencana sendiri. Tinjau data yang dipilih sebelum cetak atau berbagi. |
| Pembeli | Baca katalog dan kelola minat miliknya. Kontak hanya jika diizinkan setelah kesepakatan. |
| Juri | Coba alur pada dataset sintetis yang terisolasi. Akses ke dataset pilot ditolak. |

Pemeriksaan sesi, peran, dan kepemilikan wajib di server untuk halaman dan API privat. `GET /api/v1/pilot` dan `GET /api/v1/seasonal-risk` bersifat publik karena hanya mengembalikan referensi kawasan dan cuaca umum, tanpa data pengguna atau koordinat sawah. Gunakan 401 untuk sesi API privat yang tidak ada, serta 403 atau 404 sesuai kontrak resource agar ID pribadi tidak bocor. Simpan hanya data yang dibutuhkan alur. Gunakan lokasi referensi kawasan desa untuk request cuaca. Jangan kirim koordinat lahan, identitas, kontak, atau secret ke penyedia cuaca maupun AI.

## Kontrak dan penerimaan

| ID | Bagian dan jalur rencana | Aturan yang wajib terlihat saat diuji |
| --- | --- | --- |
| MVP-01 | Profil pilot dan komoditas. `src/features/pilot` | `GET /api/v1/pilot` menyajikan profil publik berversi. Template bawang merah memisahkan item/sumber dari input rencana; biaya, jumlah dan tanggal lokal yang belum terverifikasi tetap kosong. Fixture terisi diberi label sintetis. Rencana menyimpan salinan serta versi sumber sehingga perubahan template tidak menimpa asumsi rencana lama. |
| MVP-02 | Form dan draf. `src/features/plans` | Input satuan eksplisit dan bisa dikoreksi. Validasi di server. Pengguna bisa kembali ke langkah sebelumnya tanpa kehilangan input selama sesi. Jika simpan gagal, tampilkan status dan izinkan retry tanpa membuat draf ganda. Konflik versi meminta pengguna memuat revisi baru sebelum menimpa. |
| MVP-03 | Cuaca dan rekomendasi. `src/features/seasonal-risk` | `GET /api/v1/seasonal-risk` memvalidasi input dan data bulanan, unit, area, cakupan/resolusi dan horizon sebelum agregasi. Snapshot immutable menyimpan sumber/atribusi, waktu model bila tersedia, waktu ambil, masa berlaku, versi profil/ambang/normalisasi, serta nilai per bulan. Status fresh/stale/unavailable terpisah dari kategori; ambang yang belum tervalidasi tetap unknown. Cache memori proses memakai snapshot sampai expiry dan fallback stale maksimal 35 hari. Cache belum persisten/dibagi antar replika. Jika data tidak layak, izinkan simulasi manual; jangan artikan data hilang sebagai risiko rendah. |
| MVP-04 | Simulasi. `src/features/finance` | Input nominal IDR, hasil kg, luas ha, dan kewajiban bayar per tanggal. Mesin deterministik menghasilkan tiga skenario, penerimaan, laba usaha, arus kas setelah cicilan, cadangan, serta selisih terhadap target kas. Tampilkan asumsi dan versi. Uji hasil nol, biaya nol, biaya di luar rentang, pembulatan, tanpa pinjaman, dan jadwal angsuran. |
| MVP-05 | Rencana cadangan dan ekspor. `src/features/plan-output` | Tampilkan jadwal bayar, langkah saat defisit, pengingat di aplikasi, draf surat, dan tampilan cetak satu lembar untuk contoh demo. Pengguna memilih data sebelum membuka menu berbagi/WhatsApp. Tanpa browser share, sediakan salin ringkasan yang telah ditinjau. Pembatalan tidak mengirim data. Draf surat diperiksa pengguna sebelum dikirim dari luar aplikasi. |
| MVP-06 | Akses dan demo. `src/features/access` | Uji URL/API lintas petani dan pembeli. Mode juri memakai persona dengan data sintetis terisolasi. |
| MVP-07 | Penjelasan AI opsional. `src/features/plan-explanation` | Gunakan ringkasan minimum hasil mesin dan asumsi yang diperlukan. Otorisasi sebelum membangun input model, validasi bentuk respons, dan jangan eksekusi output model. Jika timeout, dinonaktifkan, atau hasil gagal validasi, tampilkan penjelasan deterministik. Angka rencana tetap dari mesin. |
| MVP-08 | Aksesibilitas dan alur mobile. `src/app` | Uji form dan hasil di mobile sempit serta desktop, termasuk keyboard, label/satuan, error per isian, loading, kosong, dan sesi berakhir. Halaman hasil masih bisa dipakai ketika AI dan API cuaca gagal sesuai fallback di atas. |
| MVP-09 | Penjualan online dan offline. `src/features/harvest-sales` | Petani bisa mencatat dua jalur, memilih kesepakatan, menerima minat sesuai sisa volume, dan melihat dampak tanggal bayar terhadap kas. Uji race, expiry, pembatalan, kontak dan ownership. |
| MVP-10 | Realisasi dan tutup musim. `src/features/finance` | Catat panen aktual dan arus kas; hubungkan pengeluaran ke item anggaran jika berlaku, tampilkan sisa sampai item selesai, dan terima pembayaran parsial; bandingkan dengan simulasi, dan tutup musim meski masih ada kewajiban. Pemilik dapat membetulkan nominal setelah tutup dengan alasan dan riwayat yang tetap terlihat. Uji replay, konflik koreksi, akses lintas akun, dan penerimaan setelah tutup. |

## Batas perhitungan

Simulasi harus mengembalikan saldo per tanggal, posisi saat angsuran, defisit pertama, cadangan, serta harga impas jika dapat dihitung. Lihat [rumus dan fixture engine](../engine/ENGINE.md) serta [aturan revisi, realisasi, dan retry](SYSTEM.md#realisasi-status-rencana-dan-konsistensi).

Ambang komoditas dan kalibrasi peluang menunggu data pilot. Cadangan dan defisit dihitung dari arus kas per tanggal. Jika peluang belum terkalibrasi, tampilkan skenario dan kategori risiko tanpa persentase yang menyerupai prediksi. Aplikasi membuat simulasi serta rencana pribadi. Keputusan pinjaman tetap pada petani dan lembaga pemberi pinjaman.

## Batas integrasi cuaca

Open-Meteo Seasonal adalah kandidat pertama untuk demo non-komersial setelah tinjauan source pass. Dokumentasi ECMWF SEAS5 menyebut cakupan global, resolusi 36 km, pembaruan bulanan tanggal 5, dan forecast bulanan sampai tujuh bulan. Gunakan `precipitation_mean` (rata-rata ensemble curah hujan bulanan dalam mm, bukan `precipitation_sum`) sebagai data kawasan, bukan prediksi petak lahan. API gratis membatasi penggunaan non-komersial; publikasi komersial perlu paket dan terms yang sesuai. Wajib tampilkan atribusi CC BY 4.0. Catat `issuedAt` hanya bila provider benar-benar menyediakan waktu model; kalau tidak, simpan null dan tampilkan waktu fetch serta batas berlaku. Gunakan fixture sintetis untuk tes offline. Detail sumber ada di [catatan verifikasi](../data/PILOT-DATA-SOURCES.md). [Dokumentasi Seasonal](https://open-meteo.com/en/docs/seasonal-forecast-api) · [Harga dan kuota](https://open-meteo.com/en/pricing) · [Lisensi](https://open-meteo.com/en/license).

Lihat [WBS dan urutan implementasi](../plans/MVP.md) serta [tracker pemeriksaan](../tasks/TASKS.md).
