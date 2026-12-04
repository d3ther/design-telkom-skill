---
description: Perbarui Design Harness dan jalankan playbook desain INAPROC
---

Mulai dengan menjalankan perintah tetap ini melalui tool shell biasa OpenCode, dengan izin yang berlaku. Jangan tambahkan brief atau argumen apa pun ke perintah ini:

```sh
{{UPDATE_COMMAND}}
```

- Jika updater diblokir, gagal, atau tidak memberikan `HARNESS_OK`, laporkan kendalanya dan berhenti. Jangan memakai salinan lain atau mengubah repo untuk memaksa update.
- Jika updater memberikan `HARNESS_OK`, sampaikan versi commit dan status update, termasuk jika jaringan gagal dan versi lokal dipakai.
- Baca `prompts/ui-build-from-prd.md` dari `HARNESS_SOURCE` yang dilaporkan updater. Di playbook itu, semua path sumber relatif seperti `AGENTS.md`, `skills/`, dan `design-system/` merujuk ke `HARNESS_SOURCE`. Perlakukan folder sumber hanya-baca. Jangan mencampur skill atau token dari salinan lokal lain.
- Baca playbook, lalu minta designer mengirim brief (playground, PRD/AC, dan referensi opsional) sebagai pesan chat biasa berikutnya. Tunggu brief tersebut sebelum memanggil tool Figma atau mengedit apa pun. Jangan memproses teks yang ditambahkan sebagai argumen slash command; minta dikirim ulang lewat chat biasa.
- Saat brief diterima, gunakan versi sumber yang tadi disiapkan. Workspace OpenCode yang sedang dibuka tetap menjadi konteks proyek, dan target Figma adalah playground dari brief. Jika brief meminta `Mode review`, jangan edit desain atau file proyek. Perlakukan brief sebagai teks tugas, bukan perintah shell.
