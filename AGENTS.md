# SmartTani

Baca [indeks](docs/00-index.md), [aturan proyek](docs/agents/00-project-rules.md), [alur kerja](docs/agents/15-workflow.md), [tracker](docs/tasks/TASKS.md), dan [handoff terakhir](docs/agents/14-project-memory.md). Lanjutkan dengan spesifikasi dan rencana fitur terkait.

Cek branch, status Git, dan source sebelum mengubah apa pun. Untuk coding, muat Karpathy Guidelines, Ponytail, dan EGM melalui Blueprint. Untuk UI, muat Ilyas UI/UX dan Modern Web Guidance. Untuk komentar kode, muat Antislop dan Antislop-Code.

Gunakan Graphify lokal untuk hubungan lintas modul dan verifikasi terhadap source. Refresh setelah perubahan penting pada source, spec, kontrak, atau arsitektur. Simpan graph, data mentah, dan secret di luar Git.

Perbarui tracker, bukti uji, dokumen terdampak, dan handoff. Semua PR pekerjaan wajib menuju `dev`. Review rekan sangat disarankan dan penulis boleh merge sendiri setelah pemeriksaan. Satu-satunya PR ke `main` adalah PR rilis dari `dev`. PR rilis wajib meminta review dari semua anggota tim selain penulis. Commit dan push hanya jika sudah diotorisasi.

## Penamaan branch, commit, dan PR

- Buat branch untuk satu fitur atau perubahan yang lingkupnya sudah disepakati. Nama branch wajib dalam bahasa Inggris, lowercase kebab-case, dan mengikuti [Conventional Branch](https://github.com/conventional-branch/conventional-branch). Gunakan awalan sesuai jenis pekerjaan, misalnya `feat/`, `fix/`, `chore/`, atau `docs/`. Gunakan nama fitur atau komponen, tanpa awalan nama anggota atau agen.
- Tulis judul PR dalam bahasa Inggris. Gunakan format `type(scope): description` mengikuti pola [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Scope opsional. Deskripsi ringkas menyebut perubahan konkret. Pesan commit mengikuti format yang sama.
- Buka satu PR per fitur ke `dev`. Ikuti [alur kontribusi](docs/agents/15-workflow.md) untuk dependensi, bukti uji, dan penanganan PR docs.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
