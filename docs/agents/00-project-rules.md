# Aturan proyek

- Gunakan satu [tracker](../tasks/TASKS.md) dan satu [memori proyek](14-project-memory.md). Catat draft, asumsi, hasil lokal dan uji live secara terpisah.
- Muat Karpathy Guidelines, Ponytail, dan EGM sebelum coding, desain logic, fix, atau review code. Untuk UI gunakan Ilyas UI/UX v0.3 dan Modern Web Guidance, serta mockup proyek yang sudah direview. Gunakan Antislop dan Antislop-Code untuk komentar kode. Gunakan Caveman untuk komunikasi singkat bila tersedia.
- Tulis kontrak dan acceptance sebelum mengubah uang, akses, aturan fitur, atau data lintas PIC. Uji jalur utama, penolakan akses di server, dan failure yang relevan. Jangan mengklaim observasi, angka pilot, atau kepatuhan tanpa bukti.
- Gunakan least privilege. Role ops tidak otomatis mendapat akses ke catatan uang, lokasi, kontak, dan riwayat. Jangan masukkan secret, identitas petani, koordinat pribadi, atau catatan survei mentah ke Git, log, atau prompt.
- Verifikasi sumber utama untuk data, API, autentikasi, tarif/kuota, lisensi, kesegaran, HTTPS/CORS dan privasi sebelum mengintegrasikan provider. Hindari perubahan produksi, pengeluaran, komunikasi di luar scope, dan tindakan destruktif tanpa izin.
- Ikuti [workflow Git](15-workflow.md) dan usahakan review rekan untuk PR implementasi. Penulis boleh merge PR sendiri setelah melakukan pemeriksaan. Push dan commit memerlukan otorisasi pemilik tugas.
