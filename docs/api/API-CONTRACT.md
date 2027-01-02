# Panduan kontrak API SmartTani

Sumber machine-readable ada di [OpenAPI](openapi.yaml). Base path `/api/v1`. Route publik `GET /pilot` dan `GET /seasonal-risk` menyediakan referensi kawasan. Route penjelasan sudah terdaftar, dengan akses ditutup sambil menunggu sesi, penyimpanan simulasi, dan pembatasan request. Cakupan dan aturan bisnis ada di [Sistem](../specs/SYSTEM.md).

## Buka Swagger UI

Dari root repo, jalankan server file lokal.

```bash
python -m http.server 8765 --bind 127.0.0.1 --directory docs/api
```

Buka [Swagger UI lokal](http://127.0.0.1:8765/swagger.html). Halaman [swagger.html](swagger.html) membaca OpenAPI di folder ini dan memuat aset Swagger UI versi tetap dari CDN. Tombol Try it out dan validator daring dinonaktifkan; gunakan contoh request lokal di bawah untuk route yang sudah tersedia. [Dokumentasi konfigurasi Swagger UI](https://swagger.io/docs/open-source-tools/swagger-ui/usage/configuration/).

## Route profil pilot dan cuaca

Kedua GET ini hanya mengembalikan referensi publik area pilot, tanpa data akun, rencana, atau koordinat sawah. Keduanya memakai `Cache-Control: no-store` pada respons HTTP. Snapshot provider disimpan di cache memori proses sampai `expiresAt`; jika refresh gagal, snapshot provider terakhir dipakai dengan status `stale` selama usianya tidak lebih dari 35 hari. Setelah batas itu, respons berstatus `unavailable`. Cache ini sementara dan per proses aplikasi, belum persisten atau dibagi antar replika.

```bash
curl http://localhost:3000/api/v1/pilot
curl "http://localhost:3000/api/v1/seasonal-risk?cropId=bawang-merah-demo&plantingDate=2027-01-08"
```

Parameter cuaca opsional `areaId` harus cocok dengan area pilot yang diizinkan. `waterSource` divalidasi untuk kontrak tetapi belum mengubah interpretasi risiko. Selama ambang hujan bawang merah Nawungan belum diverifikasi, kategori tetap `unknown` walaupun data provider segar.

## Urutan integrasi

| Alur | Request inti | Respons dan pemulihan |
| --- | --- | --- |
| Sesi dan demo | `GET /session`, `POST /demo/session` dengan persona petani atau pembeli | Role dan mode dari session cookie server. Mulai demo ulang dapat berpindah persona dalam dataset demo yang sama. Sesi pilot harus keluar sebelum mulai demo. |
| Profil dan cuaca | `GET /pilot`, `GET /seasonal-risk` dengan ID area publik, komoditas dan tanggal tanam | Profil memuat versi dan template terpisah beserta sumber per item. Input rencana mem-pin ID area, versi profil dan template. Snapshot cuaca memuat area referensi publik, nilai bulanan dan unit, cakupan/resolusi, sumber/atribusi, waktu fetch/expiry serta versi normalisasi/ambang. Kategori tetap unknown sebelum ambang lokal tervalidasi; form dan simulasi manual tetap dapat dipakai. |
| Anggaran | `POST /plans`, `GET /plans/{planId}`, `PUT /plans/{planId}/draft` | Pembuatan mengembalikan draf. Pembaruan mengirim versi sebelumnya dan seluruh input baru. Muat kembali setelah konflik versi. |
| Simulasi | `POST /plans/{planId}/simulations`, `GET /plans/{planId}/simulations/{simulationId}` | Simpan hasil dari draf dan snapshot saat itu. Kembalikan tiga skenario, posisi kas, kekurangan volume, risiko dan langkah cadangan. |
| Katalog | `GET /catalog`, `PUT /plans/{planId}/offer`, `PUT /plans/{planId}/offer/status` | Katalog terbit bagi tamu; draf privat. Publikasi gagal bila musim sudah ditutup atau penawaran tidak valid. |
| Minat dan kontak | `POST /catalog/{offerId}/interests`, `PUT /interests/{interestId}/status`, `GET/PUT /interests/{interestId}/contact` | Saat diterima server membuat ID kesepakatan. Kontak hanya untuk pihak terkait setelah persetujuan eksplisit. |
| Penjualan offline | `POST /plans/{planId}/sales`, `GET /plans/{planId}/sales` | Buat kesepakatan privat; daftar menyertakan hasil dari katalog. Tambahkan ID yang dipilih ke `draft.selectedSaleIds` dan jalankan simulasi ulang. |
| Realisasi | `PUT /plans/{planId}/actuals/harvest`, `POST /plans/{planId}/actuals`, `POST /plans/{planId}/close` | Catat hasil dan penerimaan/pembayaran aktual. Tutup musim setelah hasil dicatat. Kewajiban dan tagihan tersisa masih bisa diselesaikan. |
| AI | `POST /plans/{planId}/simulations/{simulationId}/explanation` | Teks asal AI atau template. Frontend tetap memegang hasil deterministik jika layanan gagal atau dibatasi. |

## Trial Gemini untuk penjelasan simulasi

Gunakan akun Google AI Studio dengan proyek Free Tier dan Cloud Billing nonaktif. Model awal `gemini-3.5-flash-lite` memakai endpoint Gemini Developer API, tanpa grounding, tool eksternal, atau retry otomatis. Cek kuota proyek sebelum trial. Google mencantumkan bahwa data pada Free Tier dapat digunakan untuk meningkatkan produknya. Untuk integrasi awal, panggilan model dibatasi pada dataset demo sintetis. Alur pilot menggunakan template standar. Untuk snapshot dengan waktu terbit kosong, ringkasan mencantumkan waktu ambil dan menyebut waktu terbit belum diketahui. Alasan cakupan, ambang yang belum tervalidasi, dan penyedia gagal tetap ditampilkan. Kategori unknown tidak membuka saran menggeser jadwal tanam. [Harga Gemini](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite) · [Kuota Gemini](https://ai.google.dev/gemini-api/docs/rate-limits)

Simpan key proyek Free Tier sebagai `GEMINI_API_KEY` di `.env.local` worktree atau env server. File itu diabaikan Git. Dari worktree, jalankan trial live dengan fixture sintetis:

```powershell
$env:SMARTTANI_GEMINI_LIVE = "1"
try {
  node --env-file-if-exists=.env.local --experimental-strip-types --test --test-name-pattern "Gemini live fixture trial" src/features/plan-explanation/explain-simulation.test.mjs
} finally {
  Remove-Item Env:SMARTTANI_GEMINI_LIVE
}
```

Trial mengukur latensi dan mengecek pilihan fakta serta tindakan pada ringkasan dan draf. Jalur HTTP memakai sesi server, validasi origin, scope dataset/revisi, dan rate limiter. Saat Gemini melewati batas tunggu 15 detik, kuota habis, atau keluaran model tidak valid, server mengembalikan template. Kuota route sendiri mengembalikan 429 dengan `Retry-After`.

## Contoh sintetis

Template bawang merah Nawungan menyimpan item budidaya dan satuan, sementara biaya dan kuantitas lokal belum terverifikasi. Fixture berisi angka hanya untuk pengujian dan diberi label `CONTOH SINTETIS`; jangan pakai angka itu sebagai praktek atau harga petani.

Isi satu baris anggaran pada draf. Perhitungan baris ini adalah 20 unit × Rp8.000. Tambahkan baris lain sesuai tahap serta data yang diperlukan ketika simulasi.

```json
{
  "expectedVersion": 1,
  "input": {
    "cropId": "bawang-merah-demo",
    "fundingMode": "self_funded",
    "areaHa": 0.15,
    "ownCashIdr": 1000000,
    "budget": [
      {
        "id": "7a42009a-e99d-43f9-9651-aea70818a440",
        "closed": false,
        "stage": "maintenance",
        "label": "Input perawatan contoh",
        "quantity": 20,
        "unit": "kg",
        "unitCostIdr": 8000,
        "date": "2027-01-12"
      }
    ]
  }
}
```

Contoh minat pedagang yang mengambil sebelum angsuran. Field harga dan tanggal tetap merupakan syarat usulan hingga petani menerima minat.

```json
{
  "quantityKg": 300,
  "pricePerKgIdr": 10000,
  "pickupDate": "2027-04-01",
  "paymentDate": "2027-04-10",
  "handover": "buyer_pickup"
}
```

Untuk merekam belanja terhadap anggaran, kirim `budgetItemId` pada kejadian `expense`. Jika ID tidak dikirim, belanja dihitung sebagai biaya tambahan. Item selesai diubah melalui pembaruan draf dengan ID yang sama dan `closed: true`. ID item yang sudah mempunyai pengeluaran aktual tidak boleh dihapus dari draf. Simulasi menyimpan `actualsVersion` yang dipakai. Riwayat simulasi tetap tersedia setelah aktual bertambah.

## Koreksi nominal setelah penutupan

Panggil `POST /plans/{planId}/actuals/corrections` memakai `Idempotency-Key`. Kirim `expectedVersion` dari ringkasan realisasi, `eventId` dari catatan yang masih berlaku, `correctedAmountIdr`, dan `reason`. Nilai nol membatalkan dampak kas. Respons berisi ringkasan terbaru dan riwayat catatan dengan ID, waktu pencatatan, dan `supersedesEventId` bila catatan itu merupakan koreksi. Catatan yang digantikan tetap terlihat. Koreksi atas versi atau catatan yang usang mendapat 409.

## Kesalahan dan retry

Gunakan `Idempotency-Key` UUID untuk mutasi state yang ditandai. Untuk replay setelah gangguan jaringan, kirim key dan body yang sama. Jika payload berubah, gunakan key baru. Pemeriksaan akses dilakukan sebelum mengulang respons. Kesalahan bisnis 422 memuat field yang dapat dibetulkan, sedangkan 409 memuat kode konflik versi, status, volume atau asumsi penjualan yang berubah. Respons privat memakai no-store. Daftar berpaginasi menggunakan cursor server dan tidak memindahkan akses antar dataset. Kode 404 sengaja menyamakan objek yang hilang dengan objek di luar scope pengguna.

Ketika fitur pertama dibangun, tambahkan uji kontrak untuk status, payload, batas akses, dan request replay. Jangan menganggap validasi skema sebagai uji aplikasi berjalan.
