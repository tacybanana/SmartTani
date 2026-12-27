# SmartTani

Pondasi Next.js App Router untuk aplikasi perencanaan modal tanam.

## Dokumen tim

- [PRD SmartTani](docs/specs/PRD.md) untuk pengguna, masalah, alur dan cakupan MVP.
- [Sistem dan logika bisnis](docs/specs/SYSTEM.md) untuk aturan, kepemilikan data dan fixture.
- [Dokumentasi API](docs/api/API-CONTRACT.md) untuk endpoint dan payload draf.
- [Jobdesk Tim](docs/jobdesk/JOBDESK-TIM.md) untuk tanggung jawab dan handoff.
- [Indeks Blueprint](docs/00-index.md) untuk SRS, rencana kerja, tracker, dan aturan PR.

## Jalankan lokal

Gunakan Node.js 22.17.1 atau versi 22 yang lebih baru, serta pnpm 10.33.2.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Pemeriksaan

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Buat branch dari `dev` dan buka satu PR per perubahan ke `dev`. Review rekan sangat disarankan dan penulis boleh merge sendiri setelah pemeriksaan, termasuk untuk dokumen dan kontrak API. Rilis ke `main` hanya melalui PR dari `dev` dan wajib meminta review dari semua anggota tim selain penulis.
