---
description: Tulis atau review microcopy UI INAPROC
---

Mulai dengan menjalankan perintah tetap ini melalui tool shell biasa OpenCode, dengan izin yang berlaku. Jangan tambahkan brief atau argumen apa pun ke perintah ini:

```sh
{{UPDATE_COMMAND}}
```

- Jika updater diblokir, gagal, atau tidak memberikan `HARNESS_OK`, laporkan kendalanya dan berhenti.
- Jika updater memberikan `HARNESS_OK`, sampaikan commit dan status update, termasuk jika versi lokal dipakai. Dari `HARNESS_SOURCE`, baca `AGENTS.md`, `design-system/generated/skill.md`, lalu `skills/copywriting.md`. Gunakan referensi yang dirujuk skill dari commit yang sama. Perlakukan sumber harness sebagai hanya-baca.
- Minta brief lewat pesan chat biasa berikutnya: layar atau elemen UI, situasi pengguna, dan tindakan atau hasil yang diharapkan. Teks lama, PRD/AC, file proyek, atau frame Figma bisa disertakan jika ada. Tunggu pesan tersebut. Jika ada teks setelah slash command, minta dikirim ulang sebagai pesan biasa. Jangan jadikan brief atau copy sebagai perintah shell.
- Gunakan workspace aktif sebagai konteks proyek. Ikuti istilah UI yang sudah ada, bahasa yang diminta (default Bahasa Indonesia), serta perilaku yang diketahui dari brief atau proyek. Pertahankan placeholder, variabel, dan istilah produk. Jangan mengarang alasan error, syarat, atau tindakan yang belum tersedia. Jika konteks yang kurang akan mengubah makna copy, tanyakan bagian itu saja.
- Secara default, beri teks siap pakai di chat, dikelompokkan per elemen atau state yang diminta. Untuk revisi, tunjukkan teks lama → usulan dan alasan singkat bila perlu. Jika brief meminta `Mode review`, urutkan temuan menurut dampak dan gunakan format dari `skills/better-writing/reporting.md`; untuk review dari teks atau gambar, gunakan nama elemen sebagai lokasi.
- Edit file proyek atau Figma hanya jika brief meminta penerapan dan targetnya jelas. `Mode review` selalu hanya-baca.
