# Jobdesk Tim SmartTani

ITC Dinus Fest 2027 · Web Development · Kategori Mahasiswa · Empat anggota

Tim membangun alur musim tanam dari penyusunan anggaran dan mitigasi risiko gagal bayar, penjualan offline atau melalui katalog, sampai realisasi kas dan penutupan musim. Petani dan pembeli menggunakan satu aplikasi dengan akses yang berbeda. Rujukan bersama ada di [PRD](../specs/PRD.md), [aturan sistem](../specs/SYSTEM.md), [OpenAPI](../api/openapi.yaml), dan [tracker tim](../tasks/TASKS.md).

## Ringkasan tanggung jawab

| Anggota | Fitur yang dibangun |
| --- | --- |
| **Ilyas** | AI untuk penilaian risiko cuaca dan tanaman, tool serta validasi perhitungan keuangan, dan workflow analisis skenario serta penyusunan rencana cadangan. |
| **Zaki** | Sesi dan akses petani/pembeli, alur web rencana tanam, serta mesin anggaran dan simulasi kas. Mockup adalah tanggung jawab tambahan di luar pembagian implementasi. |
| **Farell** | Katalog dan minat pembeli, layanan kesepakatan dan kontrol kapasitas penjualan, serta pencatatan realisasi dan penutupan musim. |
| **Bagas** | Profil kawasan pilot, template anggaran komoditas, integrasi data cuaca musiman, dan fixture serta verifikasi sumber data. |

## Ilyas · Workflow AI

Ilyas membangun tiga bagian yang bisa dimulai dengan fixture bersama. Workflow memakai fakta cuaca dari modul risiko dan perhitungan kas dari engine Zaki. Model memilih fakta yang relevan serta langkah yang memenuhi aturan. Angka dan kategori risiko resmi berasal dari modul deterministik.

### Penilaian risiko cuaca dan tanaman

- **Adapter konteks.** Baca profil komoditas terversi, jendela tanam, kategori risiko, faktor basah atau kering per bulan, cakupan dan usia data dari snapshot yang dipakai revisi simulasi. Validasi kelengkapan, satuan, periode duplikat dan versi sebelum menyusun konteks. Pakai keluaran resmi dari modul risiko. Pemeriksaan cakupan dan ambang pada fixture dipakai untuk menguji integrasi, tanpa membuat skor kedua.
- **Inferensi berbasis fakta.** Beri model kode fakta, bulan terdampak, status sumber dan tindakan yang diizinkan. Untuk data usang, pertahankan tanggal dan penanda usia. Untuk horizon kurang atau data kosong, tampilkan keterbatasannya. AI tidak menyimpulkan risiko dari bulan tanpa data atau membuat persentase peluang panen.
- **Bukti selesai.** Fixture basah, kering, usang, parsial, dan kosong menghasilkan konteks dan keluaran yang bisa dilacak ke snapshot. Uji tanpa panggilan API cuaca.

### Tool dan validasi perhitungan keuangan

- **Tool server baca/hitung.** Resolusi rencana dan revisi dilakukan dalam akun dan dataset yang berwenang. Tool membaca snapshot atau memanggil fungsi resmi Zaki untuk mengembalikan fakta bertipe: saldo IDR per tanggal, angsuran, kekurangan, dan cadangan. Model memilih fakta yang dibutuhkan; tanggal, nominal, dan identitas sumber disediakan server.
- **Verifikasi.** Cocokkan referensi fakta dengan revisi yang dipilih, format dan satuan dengan kontrak, serta hasil engine dengan expected result independen saat pengujian. Jika hasil atau referensi tidak cocok, gunakan keluaran deterministik. Tool tidak menulis transaksi atau mengubah asumsi tersimpan.
- **Bukti selesai.** Uji arus pada hari yang sama, hasil nol, modal sendiri, angsuran sebelum penerimaan jual, dan pembayaran parsial. Pastikan akun lain ditolak sebelum data privat atau provider dipanggil.

### Analisis skenario dan penyusunan rencana cadangan

- **Orkestrasi server.** Endpoint penjelasan melayani ringkasan dan draf komunikasi. Verifikasi sesi, pemilik, dan dataset, lalu gabungkan fakta cuaca dan kas dari revisi yang sama. Server menentukan tindakan yang tersedia berdasarkan bukti. Contohnya, opsi meninjau belanja fleksibel membutuhkan fakta defisit; peninjauan jendela tanam membutuhkan data cuaca yang layak.
- **Guardrail sebelum dan sesudah model.** Bentuk payload dari daftar field per tujuan. Identitas, nomor kontak, lokasi rinci, detail mentah pinjaman, serta catatan bebas tidak dikirim. Model mengembalikan referensi fakta, kode tindakan, dan struktur teks atau placeholder. Tolak referensi palsu, tindakan di luar daftar atau tanpa bukti, serta klaim kepastian panen atau persetujuan bank. Format nominal dan tanggal di server dari fakta asli. Draf untuk ditinjau petani, tanpa pengiriman otomatis.
- **Operasi dan evaluasi.** Terapkan timeout dan batas permintaan, validasi output, dan fallback deterministik. Uji prompt dan model dengan fixture yang sama; bandingkan ketepatan fakta, tindakan yang lolos, latensi serta fallback sebelum memilih model. Log metadata operasi saja. Uji juga AI dinonaktifkan, provider timeout, data kurang, masukan tidak tepercaya, dan output tidak valid. Zaki menerima respons melalui kontrak API yang sama untuk menampilkan hasil atau fallback.

## Zaki · Akses, rencana tanam, dan mesin perhitungan

- **Sesi dan akses.** Implementasikan sesi petani/pembeli, isolasi demo, serta pemeriksaan role, dataset, dan kepemilikan yang dipakai bersama oleh halaman server dan route API. Terapkan validasi origin/CSRF pada mutasi dan kebijakan tanpa cache pada respons privat.
- **Alur petani.** Sambungkan template Bagas ke form anggaran bertahap, simpan draf, hasil simulasi, rencana cadangan, cetak, dan keluaran AI atau fallback. Tangani validasi field, konflik versi, retry tanpa draf ganda, dan hasil historis setelah input berubah. Tautkan layar realisasi ke layanan Farell untuk pengeluaran per item, sisa proyeksi, tutup musim, dan koreksi nominal dengan alasan serta riwayat.
- **Mesin anggaran dan simulasi kas.** Miliki aturan hitung backend, dari kuantitas dan harga per tahap sampai saldo bertanggal, defisit sebelum jatuh tempo, harga impas, cadangan, dan tiga skenario. Gunakan aritmetika desimal atau integer berskala dan pembulatan pada spesifikasi engine. Kelompokkan arus pada hari yang sama. Pisahkan laba usaha dari kas dan kewajiban bayar. Simpan versi draf, realisasi, dan rumus agar hasil bisa direproduksi.
- **Input dari penjualan dan realisasi.** Konsumsi kesepakatan dan kejadian kas yang disimpan Farell. Di simulasi, alokasikan volume menurut tanggal ambil lalu ID stabil, jadwalkan penerimaan pada tanggal bayar, dan sisihkan volume yang sudah dialokasikan dari penjualan fallback. Engine menghitung rekonsiliasi aktual dan sisa proyeksi dari catatan yang berlaku. Serahkan hasil resmi ke layar petani dan tool AI Ilyas.
- **Bukti selesai.** Cocokkan hasil dengan fixture independen untuk modal sendiri, pinjaman, panen nol, penerimaan setelah angsuran, pembayaran parsial, serta perhitungan ulang setelah koreksi. Uji draf usang, akses akun lain, reload, mobile, dan keyboard.
- **Tugas tambahan: mockup.** Buat mockup mobile dan desktop untuk petani dan pembeli, termasuk keadaan kosong, cuaca hilang, konflik versi, pengajuan minat, dan status pembayaran. Mockup dicatat terpisah dari porsi implementasi.

## Farell · Katalog, kesepakatan penjualan, dan realisasi

- **Katalog dan minat beli.** Bangun tampilan penawaran, formulir volume, harga, tanggal ambil dan bayar, status pengajuan pembeli, serta keputusan terima atau tolak oleh petani. Gunakan pemeriksaan sesi dan izin yang disediakan Zaki. Batasi respons publik pada field katalog dan pisahkan dataset demo. Kontak hanya terbuka pada pihak terkait dengan izin yang berlaku.
- **Kesepakatan dua jalur.** Simpan penjualan offline dan penerimaan katalog dalam model kesepakatan yang sama. Dalam satu transaksi, cek kepemilikan, status minat, versi, dan sisa kapasitas. Tulis kesepakatan, perubahan status, dan hasil idempotensi bersama-sama. Jika dua pembeli berebut volume, hanya penerimaan yang memenuhi kapasitas yang tercatat. Serahkan volume, harga, biaya, tanggal ambil, dan tanggal bayar kepada engine Zaki.
- **Realisasi dan tutup musim.** Simpan kas masuk, pengeluaran, dan pembayaran angsuran dengan ID stabil. Hubungkan catatan ke item anggaran, kesepakatan, atau angsuran jika berlaku. Untuk koreksi nominal, cek versi dan kepemilikan, lalu tulis catatan pengganti tanpa menghapus riwayat atau membuka ulang musim. Teruskan catatan yang berlaku ke engine Zaki untuk menghitung saldo dan kewajiban tersisa. Kembalikan hasil tersebut ke layar petani.
- **Bukti selesai.** Uji kedua jalur jual, penawaran kedaluwarsa, status dan izin kontak, dua penerimaan yang berebut volume, rollback saat simpan gagal, retry, pembatalan, pembayaran parsial, dan koreksi setelah tutup musim. Hasil transaksi serta riwayat harus bertahan setelah reload.

## Bagas · Profil pilot, template, dan cuaca

- **Profil dan template.** Siapkan kawasan acuan dan satu komoditas pilot beserta daftar kebutuhan, kategori tahap, satuan, jumlah, versi, dan asal data. Versi lama tetap dapat dirujuk oleh rencana yang sudah tersimpan. Pisahkan data sintetis, data pilot terverifikasi, dan nilai yang belum diketahui.
- **Integrasi cuaca.** Bangun pengambilan data dari server berdasarkan lokasi referensi kawasan. Verifikasi model, variabel, satuan hujan, horizon, dan atribusi. Normalisasikan data menjadi nilai per bulan. Simpan waktu terbit, waktu ambil, kedaluwarsa dan asal. Gunakan cache terakhir jika masih dalam toleransi; beri status tidak tersedia jika umur atau cakupan melampaui aturan.
- **Handoff dan verifikasi.** Beri Zaki template form dan fixture biaya serta hasil, Farell referensi komoditas untuk katalog uji, dan Ilyas snapshot, versi, cakupan, serta status sumber. Tetapkan kontrak snapshot dengan kategori risiko, faktor per bulan, cakupan, dan usia data. Ambang komoditas dicatat pada profil terversi. Tinjau aturan interpretasi bersama tim agar UI dan AI menerima kategori serta sumber yang sama. Sediakan contoh basah, kering, data parsial, usang, dan hilang. Buktikan agregasi sesuai sumber, cache dipakai kembali, dan demo tetap berjalan saat penyedia gagal.

**Handoff implementasi pada [PR #5](https://github.com/tacybanana/SmartTani/pull/5):** `src/features/pilot/profile.ts` menyediakan profil, ID komoditas, dan template berversi; `src/features/pilot/fixtures.ts` menyediakan contoh anggaran sintetis untuk Zaki; `src/features/seasonal-risk/types.ts` dan `fixtures.ts` menetapkan bentuk snapshot serta contoh fresh/parsial/stale/hilang untuk Ilyas; endpoint runtime ada di `src/app/api/v1/pilot/route.ts` dan `src/app/api/v1/seasonal-risk/route.ts`. Farell dapat memakai ID/label komoditas dari profil untuk katalog. Cache runtime saat ini hanya memori per proses, dengan fallback stale maksimal 35 hari.

### Detail implementasi dan guardrail

1. **Kontrak profil.** Gunakan ID stabil dan template immutable per versi. Validasi kategori, jumlah, satuan, sumber, serta penanda data sintetis. Field yang belum terverifikasi tetap kosong atau ditandai sebagai asumsi. Sediakan fixture lintas komponen dengan versi yang diketahui.
2. **Adapter penyedia.** Query koordinat acuan dan model yang diizinkan dari backend. Validasi status HTTP, bentuk respons, unit, horizon, duplikasi/periode yang hilang, dan nilai yang tidak sah sebelum agregasi. Gunakan kunci cache berdasarkan wilayah acuan, model, dan periode; simpan metadata waktu, sumber, dan versi normalisasi.
3. **Refresh dan fallback.** Batasi timeout dan percobaan ulang. Pengambilan gagal tidak boleh menimpa snapshot valid. Beri status fresh, stale, atau unavailable sesuai kebijakan kesegaran. Kembalikan snapshot sintetis hanya pada dataset demo. Uji respons parsial, unit salah, penyedia gagal, cache berubah, dan batas pergantian bulan. Berikan payload yang sama ke fitur risiko tanpa data privat petani.

## Pengerjaan paralel dan integrasi

Keempat anggota bisa mulai bersamaan memakai fixture bawang merah sintetis. Zaki menyiapkan alur petani dan menguji mesin keuangan dengan fixture, Bagas membangun pipeline data, Farell menyiapkan katalog dan layanan transaksi dengan fixture, dan Ilyas mengerjakan ketiga fitur AI dengan input terstruktur serta expected result. Handoff terjadi ketika kontrak sumber dan keluaran sudah cocok. Tiap fitur memiliki hasil yang dapat diperiksa sebelum disambungkan ke alur penuh.

1. **Masukan terverifikasi.** Cocokkan template, satuan, dan periode cuaca. Latih alur dengan modal sendiri maupun pinjaman.
2. **Rencana dapat dibuka lagi.** Simpan draf dan revisi simulasi. Uji hasil tanpa AI dan tanpa layanan cuaca baru.
3. **Penjualan memengaruhi kas.** Jalankan satu kesepakatan offline dan satu dari katalog. Tunjukkan penerimaan yang jatuh setelah angsuran dan dampaknya pada rencana.
4. **Realisasi menutup siklus.** Catat pembayaran sebagian dan buka kembali sisa tagihan atau angsuran. Uji akses silang, batas volume, dan data setelah reload.
5. **Demo bersama.** Zaki memandu alur petani dan menunjukkan hitungan kas. Bagas menjelaskan data dan kesegarannya. Farell memandu katalog, penjualan, serta pencatatan realisasi. Ilyas menunjukkan aliran data ke AI, validasi perhitungan, rencana cadangan, dan fallback. Bukti uji ditautkan pada [tracker](../tasks/TASKS.md).

## Tujuan bersama dan bukti yang perlu dicek

Tujuan tim adalah membuktikan bahwa petani bisa mengetahui risiko kekurangan kas **sebelum angsuran jatuh tempo**, mengambil keputusan penjualan yang mempertimbangkan tanggal pembayaran, lalu membandingkan rencana dengan uang yang benar-benar masuk. Cerita yang sama harus bisa diselesaikan melalui demo tanpa memakai data petani sungguhan.

| Yang perlu dicek | Kondisi yang dijalankan | Bukti bahwa alur bekerja |
| --- | --- | --- |
| **Rencana dapat dipakai ulang** | Buat satu rencana dengan pinjaman dan satu dengan modal sendiri. Isi biaya per tahap, simpan, lalu muat ulang. | Draf, satuan, tanggal, dan pilihan pembiayaan tetap sama. Rencana modal sendiri berjalan tanpa jadwal angsuran. Zaki menunjukkan alur di UI; Bagas mengecek satuan dan versi template. |
| **Defisit terlihat pada tanggalnya** | Jalankan skenario berhasil, sebagian, dan gagal. Jadwalkan penerimaan penjualan sesudah angsuran. | Ketiga skenario dapat dihitung. Saldo pada tanggal angsuran dan besar kekurangannya cocok dengan fixture yang dihitung terpisah. Zaki menautkan hasil mesin dan fixture. |
| **Cuaca dan AI bisa diperiksa** | Bandingkan snapshot segar, kedaluwarsa, dan hilang. Ulangi dengan AI mati, respons tidak valid, atau timeout. | Sumber dan usia data terlihat. Data kosong tidak dianggap risiko rendah. AI mengacu pada fakta dari revisi yang dipilih; nominal tetap berasal dari mesin dan rencana cadangan tetap tampil. Bagas menautkan bukti snapshot, Ilyas menautkan bukti tool dan trial. |
| **Dua jalur penjualan masuk ke kas yang sama** | Catat satu kesepakatan offline dan terima satu minat katalog pada panen yang sama. Ulangi permintaan dan coba dua penerimaan yang melebihi sisa panen. | Volume tidak dihitung dua kali dan kelebihan volume ditolak. Minat yang belum diterima bukan pemasukan. Kas terencana muncul pada tanggal bayar. Farell menunjukkan katalog dan bukti transaksi; Zaki membuktikan dampak tanggal bayar ke simulasi. |
| **Realisasi dan kewajiban tersisa** | Catat penerimaan sebagian, tutup musim, lalu muat ulang. Catat pembayaran lanjutan dan koreksi satu nominal setelah musim selesai. | Uang yang sudah masuk terlihat terpisah dari tagihan. Status tutup musim tidak menghapus kewajiban. Koreksi menyimpan nominal awal, dan saldo diperbarui sekali dari nominal yang berlaku. |
| **Akses dan kesiapan demo** | Coba akses URL/API rencana petani lain dari akun pembeli atau sesi demo. Ulangi alur utama di ponsel dan buka demo dari browser baru. | Data privat tidak terbuka; form, hasil, dan demo bisa dijalankan ulang. Tim menautkan hasil uji di tracker dan memastikan video serta proposal memakai fitur yang sama. |

Catat bukti pada [tracker bersama](../tasks/TASKS.md) berupa skenario, hasil aktual, serta tautan ke pengujian, tangkapan layar, atau rekaman yang relevan. Pisahkan hasil fixture, integrasi layanan, dan validasi lapangan.

Aturan Git ada di [AGENTS.md](../../AGENTS.md#penamaan-branch-commit-dan-pr). Pola jobdesk merujuk [Jobdesk Tim Tech League](https://github.com/litelmurpi/techleague-apaya/blob/dev/docs/JOBDESK-TIM.md).
