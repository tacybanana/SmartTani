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

## Handoff kontrak MVP

PRD, SRS, sistem, panduan API, dan OpenAPI mencakup perencanaan kas, risiko pinjaman, penjualan offline/katalog, serta realisasi musim. Jobdesk Tim merangkum kepemilikan, handoff, dan branch per fitur. Mockup tercatat sebagai tanggung jawab tambahan pada jobdesk. Pada PR #5, route publik profil/cuaca tersedia; API rencana dan transaksi masih berupa kontrak. Data dan harga pilot menunggu validasi. Mulai dari [indeks](../00-index.md).
