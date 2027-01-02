# Memori proyek

| ID | Tanggal | Status | Catatan dan dampak |
| --- | --- | --- | --- |
| ADR-001 | 2026-12-27 | Disetujui | Next.js App Router untuk satu aplikasi tim. Setup dan docs dipecah menjadi dua PR ke `dev`. |
| ADR-002 | 2026-12-27 | Disetujui | Ilyas memegang setup, dokumen dan AI. Dzaky memegang mockup. Rincian pembagian fitur ada di [jobdesk tim](../jobdesk/JOBDESK-TIM.md). |
| ADR-003 | 2026-12-27 | Digantikan ADR-005 | `dev` adalah cabang integrasi. Satu PR per fitur, minimal satu approval rekan. Pekerjaan lintas PIC boleh melalui PR dengan koordinasi. Penulis PR tidak melakukan merge sendiri. |
| ADR-004 | 2026-12-27 | Disetujui | Satu aplikasi memakai [modular monolith](../specs/SYSTEM.md#arsitektur-dan-peta-source). Folder implementasi berkembang bersama PR fitur. |
| ADR-005 | 2026-12-27 | Disetujui | Satu PR per fitur ke `dev`. Review rekan sangat disarankan dan approval opsional. Penulis boleh merge PR sendiri ke `dev` setelah pemeriksaan, termasuk untuk dokumentasi dan kontrak API. Rilis ke `main` hanya melalui PR dari `dev` dan wajib meminta review dari semua anggota tim selain penulis. |
| Q-001 | 2026-12-27 | Terbuka | Desa dan sumber data belum terverifikasi. Validasi survei diperlukan sebelum menganggap parameter komoditas atau biaya mencerminkan pilot. |
| Q-002 | 2026-12-27 | Terbuka | Tim masih harus mereview cara menghitung batas pinjaman, cadangan serta peluang, dan menentukan teknologi auth/persistensi sesuai kebutuhan. |

## Handoff

**2026-12-27, T-01/T-02.** Scaffold dan docs dikerjakan dari satu commit dasar kosong di `dev`. PR di-review terpisah agar tim bisa mengambil keputusan per perubahan. Uji dan status per fitur ada di [tracker](../tasks/TASKS.md). Langkah berikutnya review scaffold dan PRD, lalu Dzaky menyiapkan mockup dan tiap PIC mengerjakan slice dari basis `dev` yang telah diperbarui.

Graphify 0.9.131 membangun indeks lokal struktur dokumen pada docs/mvp-blueprint. Query Alur kontribusi SmartTani menemukan aturan branch dan review beserta tautan ke indeks dan tracker. Indeks menggunakan judul dan tautan Markdown tanpa ekstraksi semantik model. Output di graphify-out/graph.json dan diabaikan Git.

**Handoff 2026-12-30, T-04/T-06 PR review.** Draft dibuat dari `dev` commit `26ac447` pada branch `feat/pilot-seasonal-weather` untuk PR ke `dev`; review `tacybanana` diminta. Clone `dev` utama tidak diubah. Profil memakai nama area dari pengguna, sedangkan permintaan cuaca menggunakan titik acuan publik wilayah Selopamioro dan tidak menggunakan koordinat petani. Nominal lokal dan ambang hujan tetap unknown; fixture demo sintetis. PR #5 memuat `GET /api/v1/pilot`, `GET /api/v1/seasonal-risk`, adapter Open-Meteo, cache memori per proses, fallback provider snapshot maksimal 35 hari, dan tes pemakaian cache/fallback. Cache belum persisten/dibagi antar replika; auth rencana privat dan UI belum ada. Verifikasi pada Node 24.22.3/pnpm 11.25.0: 14 tes lulus, lint, typecheck, build, dan parse YAML OpenAPI lulus. Repo meminta Node 22.17.1/pnpm 10.33.2. Graphify belum dijalankan karena CLI dan `uv` tidak tersedia. Minta review teman atas area Nawungan umum vs Nawungan I/II, titik acuan publik, izin provider untuk demo, serta batas fixture dan data pilot.

**Handoff 2027-01-01, T-04/T-06 review fixes (P1 & P2).** Menindaklanjuti review `tacybanana` pada PR #5: (P1) adapter Open-Meteo diubah dari `monthly=precipitation_sum` (yang ditolak HTTP 400 oleh Open-Meteo) ke `monthly=precipitation_mean` dengan normalisasi tanggal `YYYY-MM-DD` → `YYYY-MM`, field `variable: "precipitation_mean"` pada `SeasonalSnapshot` (OpenAPI & tipe TS) agar perbedaan *mean* vs *sum* tetap eksplisit, serta fixture `openMeteoMonthlyProviderResponseFixture` yang diverifikasi terhadap respons live Open-Meteo; (P2) `assessSeasonalRisk` kini menandai `forecast_horizon_missing` saat `plantingMonth` berada sebelum bulan pertama forecast (`2026-10-08` vs `2027-01`). Selain itu, ditambahkan fixture handoff untuk Zaki (`syntheticShallotHarvestFixture`), Farell (`syntheticCatalogCommodityReferenceFixture`), dan Ilyas (`wet`/`dry`), batas retry Open-Meteo (`MAX_ATTEMPTS = 2`), kunci cache `areaId:model:normalizationVersion`, dan `datasetMode: "demo"` khusus demo. Unit test belum dijalankan di mesin ini karena Node.js/pnpm belum terpasang.

## Handoff implementasi AI

Mulai T-10 di branch feat/ai-scenario-guidance dari dev setelah fondasi UI. Service plan-explanation mengambil revisi lewat pembaca dengan scope, memilih fakta cuaca/kas yang relevan, dan hanya mengizinkan model mengembalikan pasangan kode fakta serta tindakan. Server merender tanggal dan nominal dari snapshot. Fixture mencakup penolakan role/revisi/dataset, respons model di luar kontrak, timeout, cuaca parsial/usang, dan draf terkait kekurangan angsuran. Graphify 0.9.131 membuat ulang graf AST lokal dan menemukan service serta tes. Status integrasi ada di [tracker](../tasks/TASKS.md).

### Trial provider dan route

Adapter Gemini 3.5 Flash-Lite memakai respons JSON kecil dengan daftar aksi yang diizinkan dari backend. Route Next.js sudah terdaftar dengan handler yang diuji memakai sesi dan penyimpanan fixture. Sesi nyata serta pembatasan request masih menunggu integrasi. Konfigurasi awal membatasi model ke mode demo sintetis. Trial langsung dengan fixture sintetis membuktikan kedua tujuan menerima pilihan valid dan mempertahankan nominal/tanggal dari snapshot. Latensi dan kegagalan sementara dicatat di tracker. Panduan ada di [kontrak API](../api/API-CONTRACT.md#trial-gemini-untuk-penjelasan-simulasi).

### Status satu fitur AI

Analisis skenario dan rencana cadangan lulus uji HTTP dengan fixture sintetis. Keluaran ringkasan dan draf mempertahankan angka snapshot dan fallback aktif setelah 15 detik. Bagian cuaca dan tool kas saat ini membaca proyeksi fixture untuk workflow tersebut. Integrasi menggunakan snapshot cuaca resmi, hasil mesin kas, sesi, penyimpanan, dan pembatasan request masih terbuka di T-10. PR #5 sudah masuk ke dev dan menyediakan route cuaca publik. Workflow AI masih perlu dihubungkan ke snapshot yang tersimpan pada revisi simulasi berwenang.

Adapter AI sudah menerima alasan cuaca dan waktu terbit nullable dari PR #5. Uji silang memakai hasil assessSeasonalRisk dari fixture asli PR itu. Snapshot nyata masih harus diambil dari revisi simulasi berwenang. Rincian uji ada di tracker.

## Handoff kontrak MVP

PRD, SRS, sistem, panduan API, dan OpenAPI mencakup perencanaan kas, risiko pinjaman, penjualan offline/katalog, serta realisasi musim. Jobdesk Tim merangkum kepemilikan, handoff, dan branch per fitur. Mockup tercatat sebagai tanggung jawab tambahan pada jobdesk. Pada PR #5, route publik profil/cuaca tersedia; API rencana dan transaksi masih berupa kontrak. Data dan harga pilot menunggu validasi. Mulai dari [indeks](../00-index.md).
