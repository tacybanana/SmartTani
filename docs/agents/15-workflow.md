# Alur kontribusi SmartTani

Pola PR mengikuti praktik ImajiLearn. Setiap orang boleh mendorong branch pekerjaan sendiri atau mengusulkan perbaikan lintas PIC. Koordinasikan pekerjaan lintas PIC agar tanggung jawab dan perubahan tidak bertabrakan.

## Branch dan review

1. Ambil basis terbaru dengan `git fetch origin`. Buat satu branch dari `origin/dev` ketika lingkup fitur sudah disepakati.
2. Ikuti [aturan penamaan di AGENTS.md](../../AGENTS.md#penamaan-branch-commit-dan-pr) untuk nama branch, commit, dan judul PR.
3. Push branch pekerjaan dan buka **satu PR per fitur** dengan base `dev`. Pisahkan perubahan lintas fitur jika dapat direview sendiri. Cantumkan dependensi PR jika ada.
4. Review rekan sangat disarankan, terutama untuk perubahan fitur, perhitungan keuangan, hak akses, dan kontrak yang dipakai lintas fitur. Jika ada review, tindak lanjuti temuannya sebelum merge.
5. Penulis boleh membuka dan merge PR sendiri ke `dev` setelah memeriksa perubahan dan menjalankan cek yang relevan. Approval rekan opsional untuk semua PR ke `dev`, termasuk PRD, SRS, OpenAPI, dan dokumentasi lain.
6. Push langsung ke `dev` atau `main` dan force-push ke branch bersama dilarang.

## Rilis ke main

1. Buka PR rilis dengan head `dev` dan base `main`. Semua fitur, perbaikan, dan dokumentasi masuk melalui `dev` terlebih dahulu.
2. Minta review dari semua anggota tim selain penulis, lalu tindak lanjuti temuan review sebelum merge. Aturan merge sendiri untuk PR ke `dev` hanya berlaku pada cabang integrasi.

## Sebelum handoff

- Saat mulai, baca [indeks](../00-index.md), task, spec, plan, handoff dan status Git. Hubungkan perubahan bisnis, alasan, dan acceptance ke ID yang sudah ada.
- Di PR, tulis bukti cek utama, failure, izin, dan mobile sesuai scope. Jika ada risiko uang atau status ganda, sertakan bukti validasi dan retry.
- Perbarui spec jika kontrak berubah, plan jika PIC atau dependensi berubah, tracker setelah verifikasi, dan memori untuk keputusan yang perlu dibawa ke sesi berikutnya.
- Cek Graphify lokal pada pekerjaan lintas modul, lalu konfirmasi ke source. Saat source, spec, atau kontrak berubah signifikan, refresh code graph dengan `graphify update . --no-cluster` dan clustering lokal. Refresh indeks dokumen dari corpus yang diizinkan dan cek query. Pasang integrasi worktree dengan `graphify install --project --platform agents` jika belum ada. Ikuti `.graphifyignore`, catat blocker indeks, dan simpan `graphify-out/` lokal.
- Simpan handoff berisi branch, perubahan, status bukti, blocker, dan langkah berikutnya. Lanjutkan dari basis `dev` terbaru setelah PR terkait masuk.
