# Sumber profil pilot dan cuaca musiman

Catatan ini memisahkan fakta administratif, contoh praktik, aturan provider, dan nilai sintetis. Belum ada survei biaya Nawungan yang dipakai sebagai angka anggaran.

## Profil Nawungan

| Fakta yang dipakai | Sumber | Batas penggunaan |
| --- | --- | --- |
| Kalurahan Selopamioro mencatat Nawungan 1 dan Nawungan 2 sebagai padukuhan. | [Data wilayah Kalurahan Selopamioro](https://selopamioro.bantulkab.go.id/first/wilayah) | Mendukung label administratif. Pengguna memilih label umum “Nawungan”; profil ini tidak mengunci dusun petani. |
| Bawang merah dibudidayakan oleh kelompok tani Lestari Mulyo di Nawungan I, dengan praktik semi-organik yang disebut memakai pupuk organik dan agensia hayati. | [Pemkab Bantul, 14 Oktober 2020](https://bantulkab.go.id/berita/detail/4373/pjs-bupati-bantul-kunker-ke-lahan-pertanian-bawang-merah--glowing-semi-organik.html) | Mendukung keberadaan komoditas dan jenis praktik. Tidak memberi biaya atau dosis yang berlaku untuk semua petani. |
| Tahap budidaya bawang merah untuk nama kelompok template. | [SOP Budidaya Bawang Merah, Direktorat Jenderal Hortikultura](https://hortikultura.pertanian.go.id/wp-content/uploads/2021/03/SOP-Budidaya-Bawang-Merah-Umbi.pdf) | Dokumen menyebut validasi setempat di Nganjuk. Dipakai untuk struktur tahap saja, bukan untuk mengklaim praktik atau biaya Nawungan. |
| Titik acuan wilayah Selopamioro, bukan lahan petani: `-7.951495, 110.392040`. | [IOP Conference Series, DOI 10.1088/1755-1315/355/1/012017](https://doi.org/10.1088/1755-1315/355/1/012017) | Sumber menyebut koordinat wilayah Kalurahan Selopamioro. Titik ini hanya untuk permintaan cuaca kawasan dan tidak dikirim ke AI atau ditampilkan sebagai pin lahan. |

Biaya, kuantitas, dan jadwal bayar lokal tetap kosong dengan provenance `unknown`. Fixture anggaran yang terisi memakai nominal kecil buatan untuk menguji bentuk data; semua label menandainya sebagai sintetis.

## Cuaca musiman

**Kandidat:** [Open-Meteo Seasonal Forecast API](https://open-meteo.com/en/docs/seasonal-forecast-api), model ECMWF SEAS5, variabel `precipitation_mean` per bulan (rata-rata ensemble curah hujan bulanan dalam `mm`; API bulanan Open-Meteo menolak `precipitation_sum` dengan HTTP 400). Dokumentasi provider menyebut resolusi global 36 km, horizon bulanan sampai tujuh bulan, dan pembaruan SEAS5 pada tanggal 5 tiap bulan. Data merupakan panduan kawasan dan tidak dikoreksi bias.

**Penggunaan:** API gratis Open-Meteo dibatasi untuk penggunaan non-komersial dan kuota harian; data perlu atribusi sesuai lisensi [CC BY 4.0](https://open-meteo.com/en/license). Sebelum pemakaian publik di luar demo non-komersial, tim harus meninjau ulang [ketentuan dan paket layanan](https://open-meteo.com/en/pricing). Kode menyimpan atribusi, metadata fetch, batas kedaluwarsa ke pembaruan model berikutnya, dan nilai bulanan. Waktu penerbitan model tidak disediakan oleh respons yang dipakai, jadi `issuedAt` tetap `null`.

BMKG tetap menjadi sumber nasional yang perlu ditinjau bila akses resmi tersedia. Halaman [BMKG Climate Variability Database](https://iklim.bmkg.go.id/id/clivardb/) menyatakan akses data numerik real-time memerlukan kerja sama dan API key; tidak ada key yang dipakai di draft ini.

Kategori risiko sengaja `unknown` sampai ambang hujan bawang merah untuk Nawungan divalidasi bersama sumber agronomi atau petani setempat. Data kosong, stale, atau gagal tidak diubah menjadi risiko rendah. Simulasi keuangan manual tetap dapat berjalan tanpa data cuaca.

## Batas draft

Repository saat ini hanya memiliki scaffold Next.js dan kontrak API; belum ada route runtime, autentikasi, database, atau cache snapshot. Adapter dan fungsi domain di `src/features` menjadi fondasi untuk pemilik route/storage berikutnya, bukan klaim bahwa endpoint sudah live.
