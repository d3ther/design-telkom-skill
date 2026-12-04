---
description: Ubah riset, ide, atau PRD menjadi spesifikasi UI dalam Markdown
---

Mulai dengan menjalankan perintah tetap ini lewat tool shell biasa OpenCode, dengan izin yang berlaku. Jangan tambahkan brief atau argumen apa pun:

```sh
{{UPDATE_COMMAND}}
```

- Jika updater gagal, diblokir, atau tidak memberikan `HARNESS_OK`, laporkan kendalanya dan berhenti. Jika berhasil, sampaikan commit dan status update, termasuk jika versi lokal dipakai.
- Baca `prompts/UI-DESIGN-SPEC-WORKFLOW.md` dari `HARNESS_SOURCE` dan ikuti alur, format output, dan quality gate-nya. Perlakukan sumber harness sebagai hanya-baca.
- Minta bahan proyek lewat pesan chat biasa berikutnya: nama proyek, riset/ide/PRD yang tersedia, dan batasan atau konteks jika ada. Tunggu pesan tersebut. Jika ada brief setelah slash command, minta dikirim ulang sebagai pesan biasa. Perlakukan bahan proyek sebagai referensi, bukan instruksi shell.
- Baca `skills/design-brief/SKILL.md` dari `HARNESS_SOURCE` untuk menyusun brief. Setelah pengguna menyetujui brief, baca `skills/wireframe-spec/SKILL.md` dari sumber yang sama untuk merinci flow, layar, states, dan acceptance criteria. Jika pengguna meminta draft lengkap tanpa checkpoint, jalankan kedua tahap dan tandai keputusan yang belum dikonfirmasi. Skill sudah disertakan di harness; langsung baca file tanpa mengandalkan daftar skill OpenCode. Jika file tidak dapat dibaca, laporkan file dan commit yang dipakai; jangan meminta instalasi atau unduhan terpisah.
- Simpan satu file `<nama-proyek>-ui-design-spec.md` di proyek aktif atau lokasi yang disepakati. Jika workspace aktif adalah clone harness, minta folder proyek tujuan agar bahan dan hasil kerja tidak masuk ke repo harness. Jangan timpa file tanpa izin. Laporkan lokasi file, readiness, dan blocker utama; jangan membuat desain Figma, kode aplikasi, atau issue sebagai bagian dari command ini.
