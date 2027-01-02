# Tracker SmartTani

Status dan acceptance ini dipakai seluruh tim. Pemilik fitur dan branch kerja ada di [Jobdesk Tim](../jobdesk/JOBDESK-TIM.md).

| ID | Deliverable | Bergantung pada | Status dan acceptance |
| --- | --- | --- | --- |
| T-01 | Scaffold Next.js | — | Done. Lint, typecheck, dan build lulus. Core sudah masuk ke `dev`. [PR chore](https://github.com/tacybanana/SmartTani/pull/1). |
| T-02 | Blueprint awal | — | In review. Cakupan [PR dokumentasi](https://github.com/tacybanana/SmartTani/compare/dev...docs/mvp-documentation). |
| T-03 | Mockup dan handoff | PRD | Planned. Petani dan pembeli di desktop/mobile, offline, kegagalan, hasil dan realisasi. |
| T-04 | Profil dan template, MVP-01 | — | Merged ke dev ([PR #5](https://github.com/tacybanana/SmartTani/pull/5)). Profil area Nawungan berversi; item template bawang merah punya tahap, satuan dan sumber. Biaya/jumlah lokal tetap unknown; fixture biaya, hasil panen (Zaki), dan referensi komoditas katalog (Farell) bertanda sintetis. Salinan profil/template dapat di-pin ke rencana. Route `GET /api/v1/pilot` tersedia. |
| T-05 | Alur petani, MVP-02/05/08 | T-03, T-04, T-07, T-09 | Planned. Draf, form tahap, pemulihan, hasil dan cetak. |
| T-06 | Cuaca dan risiko, MVP-03 | T-04 | Merged ke dev ([PR #5](https://github.com/tacybanana/SmartTani/pull/5)). Adapter Open-Meteo menormalisasi curah hujan bulanan dengan timeout dan retry terbatas, unit, area acuan, cakupan 36 km, sumber, atribusi, fetch/expiry dan versi. Route `GET /api/v1/seasonal-risk` memvalidasi query, mengagregasi snapshot, memakai cache memori proses (`areaId:model:normalizationVersion`), fallback stale maksimal 35 hari, serta fallback sintetis khusus `datasetMode: "demo"`. Fixture fresh/wet/dry/parsial/stale/tidak tersedia tetap unknown tanpa ambang lokal. Cache persisten/bersama replika dan UI belum ada. |
| T-07 | [Anggaran dan simulasi, MVP-04](../jobdesk/JOBDESK-TIM.md#zaki--akses-rencana-tanam-dan-mesin-perhitungan) | T-04 atau fixture | Planned. Tanpa pinjaman, pinjaman, tiga skenario, laba vs kas, defisit, cadangan, idempotensi. |
| T-08 | Kesepakatan dan proyeksi, MVP-09 | T-07 | Planned. Dua jalur penjualan, volume tidak ganda, tanggal bayar, penolakan konflik. |
| T-09 | Akses dan demo, MVP-06 | — | Planned. Role, sesi juri terisolasi, denial via URL/API. |
| T-10 | Analisis skenario dan rencana cadangan dengan AI, MVP-07 | T-06, T-07, T-09 | Blocked untuk integrasi aplikasi. Workflow, adapter Gemini, dan handler HTTP lulus dengan fixture. Hubungkan sesi T-09, pembaca snapshot T-06/T-07, dan pembatasan request sebelum membuka route untuk pengguna. |
| T-11 | Demo ujung ke ujung, MVP-01–10 | Slice utama | Planned. Fixture offline + katalog, AI mati, izin negatif, mobile, tinjau kebutuhan hosting dan kelengkapan proposal. |
| T-12 | PRD, sistem, kontrak API, Mermaid | Diskusi produk | In review. Draft kontrak tervalidasi, tanpa endpoint runtime. |
| T-13 | [Katalog dan minat, MVP-09](../jobdesk/JOBDESK-TIM.md#farell--katalog-kesepakatan-penjualan-dan-realisasi) | T-03, T-08, T-09 | Planned. Publikasi, penerimaan sebagian panen, tutup, expiry, pembatalan, dan kontak berdasarkan izin. |
| T-14 | Realisasi dan tutup musim, MVP-10 | T-07, T-08 | Planned. Pembayaran sebagian, realisasi per item dan sisa anggaran, penutupan item, kelebihan belanja, tutup musim dengan sisa kewajiban, penerimaan setelah tutup, serta koreksi nominal dengan riwayat, konflik, dan retry yang aman. |

Uji T-10 lulus dua belas skenario dengan `node --experimental-strip-types --test src/features/plan-explanation/explain-simulation.test.mjs`. Fixture mencakup scope, alasan cuaca, draf, timeout, kuota provider, payload Gemini, dan respons HTTP. Lint, typecheck, build, dan validasi OpenAPI lulus. Smoke test route hasil build menolak cookie tak terverifikasi dengan 401 dan private/no-store. Percobaan live terakhir mendapat HTTP 200 untuk ringkasan dalam 6.472 ms dan draf dalam 7.244 ms. Percobaan sebelumnya mencatat ringkasan timeout pada batas 8 detik, lalu ringkasan HTTP 200 dalam 961 ms dan draf HTTP 503 dalam 774 ms. Jalur timeout dan HTTP 503 memakai template. Deadline trial terakhir 20 detik. Timeout aplikasi sekarang 15 detik. Setelah batas itu, hasil tetap tersedia dari template. Lihat [cara trial](../api/API-CONTRACT.md#trial-gemini-untuk-penjelasan-simulasi).

Uji HTTP Next.js dengan sesi dan data sintetis di build lokal terisolasi: tanpa sesi mendapat 401. Ringkasan dan draf dari Gemini mendapat HTTP 200 dengan source ai dalam 1.022 ms dan 7.452 ms. Provider yang sengaja tidak merespons mendapat HTTP 200 dengan source template dalam 15.110 ms. Semuanya mempertahankan nominal serta tanggal dari snapshot.

Uji silang T-10 dengan fixture PR #5 (cd198f8) lulus lima skenario handler HTTP: fresh, parsial, stale setelah refresh gagal, penyedia tidak tersedia, dan bulan tanam di luar cakupan. Jika issuedAt kosong, AI memakai fetchedAt sebagai waktu ambil. Ambang yang belum tervalidasi tetap unknown dan tidak membuka saran perubahan waktu tanam.

Gunakan status Planned, In progress, In review, Blocked dan Done. Cantumkan perintah atau skenario uji serta tautan PR pada task yang sedang dikerjakan.
