# Engine musim tanam SmartTani

Spesifikasi rancangan. Kebutuhan dan acceptance ada di [SRS](../specs/SRS.md). Lihat [spesifikasi sistem](../specs/SYSTEM.md) untuk status dan otorisasi, serta [kontrak API](../api/API-CONTRACT.md) untuk payload.

## Input, perhitungan, dan keluaran

- Satu rencana untuk satu petani, komoditas, lokasi acuan kawasan, luas dan musim. Template lokal terversi memberi baris awal untuk lahan, benih, pupuk, tenaga, air, pengendalian, panen dan pascapanen. Field baris mencakup tahap, nama, jumlah, satuan, biaya tunai per satuan dan tanggal dibayar. Persediaan sendiri boleh punya biaya tunai nol. Kategori cadangan adalah target saldo, sehingga tidak dihitung sebagai biaya sampai benar-benar dibelanjakan.
- Modal sendiri menjadi saldo awal. Pinjaman opsional memiliki tanggal pencairan, pokok, dan angsuran per tanggal. Mode pembiayaan berupa modal sendiri, pinjaman yang direncanakan, atau pinjaman berjalan. Uang pokok adalah pembiayaan, bukan laba. Bunga dan biaya pinjaman yang sudah tercakup dalam angsuran tidak ditambahkan lagi ke biaya tanam. Satu penjualan bisa dibayar sebagian. Simpan tanggal kalender zona pilot dan gunakan IDR bulat serta aritmetika desimal atau integer berskala.
- Kondisi berhasil, sebagian, dan gagal menggunakan hasil realistis yang dapat diubah petani dan harus berurutan dari tinggi ke rendah. Ambil harga dan tanggal perkiraan untuk sisa volume hanya jika petani memilih asumsi penjualan. Jika tidak ada pembeli atau asumsi, sisa volume bernilai nol untuk proyeksi kas. Penerimaan kotor = volume × harga. Laba usaha memakai penerimaan dikurangi biaya operasional. Saldo akhir per tanggal = saldo sebelumnya + pencairan dan penerimaan − pengeluaran dan angsuran. Kelompokkan arus yang terjadi pada hari yang sama. Hitung penerimaan per alokasi dan bulatkan ke rupiah terdekat dengan tie naik. Untuk hasil nol, harga impas tidak terdefinisi.
- Tampilkan tanggal defisit pertama, saldo setiap jatuh tempo, cadangan tambahan menurut saldo terendah negatif, dan sisa terhadap target cadangan. Tampilkan perbandingan opsi dari perubahan luas, biaya, modal sendiri, dan jadwal pinjaman yang dimasukkan user. Hindari label persetujuan bank dan plafon pinjaman aman yang belum dapat divalidasi.
- Tarik snapshot cuaca musiman kawasan dengan sumber, waktu terbit, waktu refresh, horizon, dan versi profil. Hitung kategori basah/kering dari ambang yang ditinjau dengan data komoditas lokal. Jika data kedaluwarsa tetapi masih dalam toleransi yang disetujui, tampilkan snapshot terakhir dan penanda usia. Jika tidak layak, tampilkan risiko tidak tersedia dan izinkan simulasi manual. Probabilitas hasil panen baru ditambahkan jika kelak terkalibrasi. AI menerima ringkasan minimal, tanpa kontak dan data pinjaman mentah. Timeout atau hasil tidak lolos validasi kembali ke teks deterministik.

## Alokasi penjualan per skenario

Alokasi dalam skenario dilakukan berdasarkan tanggal ambil, lalu ID stabil, hingga estimasi hasil habis. Tidak ada penjualan ganda atas volume yang sama. Biaya yang ditanggung petani dicatat pada tanggal ambil jika alokasi positif. Jumlah yang tidak dapat dipenuhi ditandai. Simulasi lama tetap menggunakan snapshot; pembatalan atau revisi syarat meminta pemilik meninjau ulang asumsi sebelum simulasi baru. Katalog dan proyeksi tidak mengklaim penjualan sudah dibayar.

## Rekonsiliasi realisasi

Pengguna mencatat hasil panen aktual dan kejadian uang sebagai pengeluaran, penerimaan jual, atau pembayaran angsuran. Penerimaan dan pembayaran boleh bertahap. Kaitkan pembayaran pada ID angsuran yang stabil dan penerimaan jual pada ID kesepakatan. Pertahankan ID serta riwayat angsuran yang sudah memiliki realisasi saat jadwal direvisi. Jangan kurangi proyeksi dan saldo aktual dua kali. Laporan aktual menghitung dari kejadian nyata, proyeksi terbaru menggabungkan kejadian nyata sebagai pengganti bagian prakiraan yang terpenuhi plus prakiraan yang masih tersisa.

### Sisa anggaran per item

Setiap item anggaran memiliki ID stabil. Pengeluaran aktual ditautkan ke ID item apabila membayar kebutuhan tersebut. Biaya tanpa tautan masuk sebagai pengeluaran tambahan. Selama item terbuka, sisa proyeksi = maksimum dari anggaran item dikurangi total aktual terkait atau nol. Saat pemilik menandai item selesai, proyeksi sisa menjadi nol, sementara anggaran awal dan seluruh pengeluaran aktual tetap terlihat. Kelebihan belanja muncul terpisah dan tidak menghasilkan biaya negatif. Aktual masuk pada tanggal kas keluar. Sisa yang belum dibayar dijadwalkan pada tanggal rencana, atau tanggal proyeksi bila jadwal telah lewat. Simulasi menyimpan versi draf dan realisasi; perubahan keduanya membutuhkan hasil baru.

Fixture sintetis: anggaran pupuk Rp1.000.000, realisasi Rp400.000. Item terbuka menyisakan Rp600.000 pada proyeksi. Menutup item menghapus proyeksi Rp600.000 dan mempertahankan realisasi Rp400.000. Jika belanja melebihi anggaran, tampilkan selisih sebagai kelebihan belanja dengan sisa proyeksi nol.

### Koreksi nominal realisasi

- Hanya pemilik rencana dapat mengoreksi nominal catatan kas miliknya, baik sebelum maupun setelah musim ditutup. Wajib ada alasan. Koreksi menambah catatan baru dengan rujukan ke catatan yang sedang berlaku. Jenis kejadian, tanggal kas efektif, dan referensi biaya, penjualan, atau angsuran tetap mengikuti catatan awal. Waktu pencatatan koreksi disimpan terpisah.
- Untuk saldo aktual, gunakan nominal terakhir yang berlaku pada setiap rangkaian koreksi dan abaikan nominal yang telah digantikan. Nol berarti catatan tersebut dibatalkan secara finansial tetapi masih terlihat di riwayat. Hitung ulang sisa angsuran, tagihan, dan anggaran yang terdampak. Riwayat simulasi tidak diubah dan status musim tetap.
- Periksa kepemilikan, versi realisasi, catatan yang saat ini berlaku, dan batas nominal domain. Simpan koreksi dan perubahan versi dengan idempotensi dalam satu transaksi. Koreksi atas catatan yang sudah digantikan mendapat 409. Retry dengan key dan payload yang sama mendapat hasil awal tanpa catatan tambahan.
- Contoh sintetis: penerimaan Rp400.000 salah catat, lalu dikoreksi menjadi Rp350.000. Riwayat menampilkan dua catatan, saldo hanya memakai Rp350.000, dan tagihan tersisa bertambah Rp50.000. Uji koreksi ketika musim ditutup, koreksi ke nol, replay, konflik versi, dan penolakan akun lain.

## Fixture dan pemeriksaan

Fixture sintetis: tawarkan 1.000 kg. Pedagang mengambil 300 kg dengan pembayaran sebelum angsuran, pengepul offline 700 kg setelah angsuran. Dengan hasil sebagian 500 kg, alokasikan 300 lalu 200 kg sesuai tanggal ambil; beri tanda 500 kg belum terpenuhi. Uji bahwa pembayaran setelah jatuh tempo tidak menutupi defisit sebelumnya, pembatalan tidak mengubah riwayat, dan retry tidak menggandakan transaksi. Uji negatif mencakup akses lintas role, oversell bersamaan, cuaca usang, AI mati, serta penjualan dan angsuran yang belum lunas saat musim ditutup.
