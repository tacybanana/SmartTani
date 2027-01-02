# Tracker SmartTani

Status dan acceptance ini dipakai seluruh tim. Pemilik fitur dan branch kerja ada di [Jobdesk Tim](../jobdesk/JOBDESK-TIM.md).

| ID | Deliverable | Bergantung pada | Status dan acceptance |
| --- | --- | --- | --- |
| T-01 | Scaffold Next.js | — | Done. Lint, typecheck, dan build lulus. Core sudah masuk ke `dev`. [PR chore](https://github.com/tacybanana/SmartTani/pull/1). |
| T-02 | Blueprint awal | — | In review. Cakupan [PR dokumentasi](https://github.com/tacybanana/SmartTani/compare/dev...docs/mvp-documentation). |
| T-03 | Mockup dan handoff | PRD | Planned. Petani dan pembeli di desktop/mobile, offline, kegagalan, hasil dan realisasi. |
| T-04 | Profil dan template, MVP-01 | — | In review ([PR #5](https://github.com/tacybanana/SmartTani/pull/5); review rekan diminta). Profil area Nawungan berversi; item template bawang merah punya tahap, satuan dan sumber. Biaya/jumlah lokal tetap unknown; fixture biaya, hasil panen (Zaki), dan referensi komoditas katalog (Farell) bertanda sintetis. Salinan profil/template dapat di-pin ke rencana. Route `GET /api/v1/pilot` tersedia. |
| T-05 | Alur petani, MVP-02/05/08 | T-03, T-04, T-07, T-09 | Planned. Draf, form tahap, pemulihan, hasil dan cetak. |
| T-06 | Cuaca dan risiko, MVP-03 | T-04 | In review ([PR #5](https://github.com/tacybanana/SmartTani/pull/5); review rekan diminta). Adapter Open-Meteo menormalisasi curah hujan bulanan dengan timeout dan retry terbatas, unit, area acuan, cakupan 36 km, sumber, atribusi, fetch/expiry dan versi. Route `GET /api/v1/seasonal-risk` memvalidasi query, mengagregasi snapshot, memakai cache memori proses (`areaId:model:normalizationVersion`), fallback stale maksimal 35 hari, serta fallback sintetis khusus `datasetMode: "demo"`. Fixture fresh/wet/dry/parsial/stale/tidak tersedia tetap unknown tanpa ambang lokal. Cache persisten/bersama replika dan UI belum ada. |
| T-07 | [Anggaran dan simulasi, MVP-04](../jobdesk/JOBDESK-TIM.md#zaki--akses-rencana-tanam-dan-mesin-perhitungan) | T-04 atau fixture | Planned. Tanpa pinjaman, pinjaman, tiga skenario, laba vs kas, defisit, cadangan, idempotensi. |
| T-08 | Kesepakatan dan proyeksi, MVP-09 | T-07 | Planned. Dua jalur penjualan, volume tidak ganda, tanggal bayar, penolakan konflik. |
| T-09 | Akses dan demo, MVP-06 | — | Planned. Role, sesi juri terisolasi, denial via URL/API. |
| T-10 | Penjelasan AI, MVP-07 | T-06, T-07 | Planned. Payload minimal, timeout, fallback, angka sistem tetap. |
| T-11 | Demo ujung ke ujung, MVP-01–10 | Slice utama | Planned. Fixture offline + katalog, AI mati, izin negatif, mobile, tinjau kebutuhan hosting dan kelengkapan proposal. |
| T-12 | PRD, sistem, kontrak API, Mermaid | Diskusi produk | In review. Draft kontrak tervalidasi, tanpa endpoint runtime. |
| T-13 | [Katalog dan minat, MVP-09](../jobdesk/JOBDESK-TIM.md#farell--katalog-kesepakatan-penjualan-dan-realisasi) | T-03, T-08, T-09 | Planned. Publikasi, penerimaan sebagian panen, tutup, expiry, pembatalan, dan kontak berdasarkan izin. |
| T-14 | Realisasi dan tutup musim, MVP-10 | T-07, T-08 | Planned. Pembayaran sebagian, realisasi per item dan sisa anggaran, penutupan item, kelebihan belanja, tutup musim dengan sisa kewajiban, penerimaan setelah tutup, serta koreksi nominal dengan riwayat, konflik, dan retry yang aman. |

Gunakan status Planned, In progress, In review, Blocked dan Done. Cantumkan perintah atau skenario uji serta tautan PR pada task yang sedang dikerjakan.
