# SmartTani

Baseline 27 Desember 2026. Blueprint **Lean** untuk MVP kampus empat orang. Arah produk masih draf untuk review tim. Setup ini menyiapkan scaffold, spesifikasi, dan cara kerja tim.

## Mulai dari sini

- [PRD MVP](specs/PRD.md) untuk masalah, alur petani, batas pilot, dan hasil demo.
- [SRS MVP](specs/SRS.md) untuk kebutuhan yang bisa diuji, akses, dan penanganan gagal.
- [Spesifikasi sistem](specs/SYSTEM.md) untuk akses, transisi, dan model data.
- [Spesifikasi engine](engine/ENGINE.md) untuk rumus, risiko, alokasi, rekonsiliasi, dan fixture.
- [Panduan kontrak API](api/API-CONTRACT.md) untuk urutan request, payload contoh, dan error.
- [OpenAPI](api/openapi.yaml) untuk route, skema, dan error. [Swagger UI](api/swagger.html) menampilkan kontrak yang sama.
- [Sumber profil pilot dan cuaca](data/PILOT-DATA-SOURCES.md) untuk fakta Nawungan, batas data template, provider, lisensi, dan atribusi.
- [Rencana implementasi](plans/MVP.md) untuk urutan dan dependensi tim.
- [Jobdesk Tim](jobdesk/JOBDESK-TIM.md) untuk tanggung jawab, branch fitur, dan handoff.
- [Tracker](tasks/TASKS.md) untuk status, penanggung jawab, dan bukti.
- [Aturan proyek](agents/00-project-rules.md), [alur kontribusi](agents/15-workflow.md), dan [memori proyek](agents/14-project-memory.md).
- [Entry point agent](../AGENTS.md) dan [template PR](../.github/pull_request_template.md).

## Source dan data

Scaffold di `dev` memakai Next.js App Router 16.5.3, TypeScript, Tailwind, ESLint, dan pnpm. Scaffold menempatkan layout dan halaman awal di `src/app/` serta panduan instalasi di `README.md`. Lihat [peta arsitektur dan source](specs/SYSTEM.md#arsitektur-dan-peta-source) serta [SRS dan acceptance](specs/SRS.md). Auth, database, dan deployment akan diputuskan di PR fitur yang memerlukannya.

Data pilot dan fixture belum tersedia. Jaga catatan/rekaman mentah di penyimpanan privat atau `docs/local/` yang diabaikan Git setelah scaffold masuk. Fixture publik harus sintetis dan diberi penanda demo. Graphify lokal menggunakan `.graphifyignore`; lihat [handoff](agents/14-project-memory.md) untuk bukti build.
