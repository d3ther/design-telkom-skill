# LKPP Design Harness

Harness untuk kerja UI INAPROC dengan agent: token Foundation, inventory komponen, aturan
pemakaian, plus 10 skill UI/UX yang dipakai app saat membuat atau mereview interface.

Tidak ada dependency npm; cukup Node 20+.

## Panduan interaktif (HTML)

Buka `docs/index.html` langsung di browser, atau jalankan `npm run docs:dev` dan buka
`http://127.0.0.1:4173`. Panduan mencakup instalasi per tool, Figma MCP, pembuat prompt,
aturan desain, daftar skill, dan FAQ. Detail ada di `docs/README.md`.

Prototype ini tidak mengeksekusi perintah atau menghubungkan akun secara otomatis.

## OpenCode: pasang `/desain` sekali

Butuh Git, Node.js 20+, dan [OpenCode V2](https://opencode.ai/docs/). Clone harness di
folder khusus, terpisah dari proyek tempat kamu bekerja:

```sh
git clone --branch master https://github.com/d3ther/design-telkom-skill.git
cd design-telkom-skill
node opencode/install-desain.mjs
```

Installer ini memasang `/desain`, `/copywriting`, dan `/buat-spec`. Jika sudah pernah
memasang command harness, jalankan installer lagi dari clone terbaru untuk menambahkan
command baru.

Buka **folder proyekmu** di OpenCode. Jalankan `/desain` **tanpa argumen**. Setelah
agent melaporkan versi harness dan meminta brief, kirim pesan chat biasa:

```text
Playground: <tautan frame kerja Figma>. PRD/AC: <tautan atau isi kebutuhan>.
```

Kirim brief terpisah agar OpenCode tidak memproses isinya sebagai sintaks shell pada
slash command. Tambahkan `Mode review. Jangan edit apa pun.` untuk review. Hubungkan Figma MCP dan login
ke Figma terlebih dahulu untuk pekerjaan Figma. Setujui permintaan izin terminal jika
OpenCode menanyakannya. `/desain` tidak perlu dipasang ulang per proyek.

Command mengecek `master` setiap kali dipanggil dan memperbarui **clone harness** secara
fast-forward (`fetch` lalu `merge --ff-only`). Setiap tugas memakai aturan, skill, dan
token dari satu commit yang ditampilkan oleh agent. Apabila jaringan gagal, command
melaporkan bahwa versi lokal dipakai. Jika clone punya perubahan lokal, bukan di `master`,
atau riwayatnya tidak bisa di-fast-forward, command berhenti. Simpan pekerjaan di folder
proyek agar clone sumber tetap bersih.

Installer hanya menambah command Markdown dan updater lokal di konfigurasi user
OpenCode (default `~/.config/opencode/`, atau `$XDG_CONFIG_HOME/opencode/`). Ia menjaga
command yang sudah dikustomisasi dan konfigurasi Midas. Jika memakai
lokasi khusus, cek `opencode debug paths config`, lalu gunakan
`node opencode/install-desain.mjs --config-dir "<path absolut>"`. Jika proyek sudah
punya `/desain` sendiri, command proyek bisa mengalahkan command global.

### Menulis atau review microcopy dengan `/copywriting`

Jalankan `/copywriting` **tanpa argumen**. Setelah agent meminta brief, kirim konteks
dan kebutuhan sebagai pesan biasa, misalnya:

```text
Layar: Unggah Dokumen Penawaran. Situasi: PDF melebihi batas 10 MB.
Buat pesan error yang meminta pengguna memperkecil PDF lalu mengunggahnya lagi.
```

Tambahkan `Mode review` untuk audit copy yang sudah ada. Hasil default diberikan di chat.
Command memakai `skills/copywriting.md` dari commit harness yang sama dengan aturan
INAPROC. Figma tidak diperlukan untuk brief berbasis teks.

Untuk SPSE, command memakai panduan nada, istilah dan contoh per situasi yang
tertanam di bundle. Sumber editorialnya `spse-tone-of-voice.md`, ringkasan
spreadsheet SPSE dengan ID rujukan ke tab **Copy asli**. Tidak perlu akses Drive
saat menjalankan command. Perubahan spreadsheet tidak tersinkron otomatis:
perbarui sumber editorial beserta tanggal dan status tinjauan, jalankan
`npm run skills:sync`, lalu `npm run check`. Jangan edit bundle hasil generator.

### Menyusun spesifikasi UI dengan `/buat-spec`

Jalankan `/buat-spec` **tanpa argumen** dari folder proyek. Kirim ide, riset, atau PRD
di pesan berikutnya. Contoh:

```text
Proyek: Evaluasi SKP Buyer. Pakai PRD terlampir untuk menyusun spesifikasi UI.
Tampilkan brief dulu untuk saya konfirmasi.
```

Command membaca [`prompts/UI-DESIGN-SPEC-WORKFLOW.md`](prompts/UI-DESIGN-SPEC-WORKFLOW.md)
beserta skill `design-brief` dan `wireframe-spec` dari versi harness yang sama.
Kedua skill sudah disertakan; tidak perlu menjalankan `npx` atau memasang skill terpisah.
Jika sudah memakai `/buat-spec` versi lama, jalankan kembali
`node opencode/install-desain.mjs` sekali dari clone terbaru.

Minta **draft lengkap tanpa checkpoint** jika ingin kedua tahap dikerjakan sekaligus.
Hasilnya satu file `<nama-proyek>-ui-design-spec.md` di folder proyek; tidak perlu
akses Figma.

ZIP masih bisa dipakai untuk [instalasi manual](design-system/INSTALL.md); ZIP tidak
mendukung pembaruan Git. Untuk command OpenCode, tidak perlu menyalin `prompts/` atau
skill ke setiap proyek.

## Struktur

```
design-system\              paket design system + adapter agent
  raw\                      export mentah dua library Figma
  generated\                manifest.json, meta.json, skill.md, token sheet
  adapters\                 file siap pasang (AGENTS.md, CLAUDE.md, Cursor, dll.)
  exporter\                 plugin Figma untuk re-sync
skills\                     skill UI/UX (vendored, MIT)
  build-design\             Figma/gambar -> UI
  better-interface\         review lintas disiplin
  better-accessibility\     aksesibilitas
  better-layout\            layout
  better-writing\           copy
  better-typography\        tipografi
  better-colors\            warna
  better-ui\                polish visual
  better-motion\            motion
  interface-review\         review branch/perubahan
  design-brief\             menyusun brief untuk /buat-spec
  wireframe-spec\           merinci struktur dan perilaku layar untuk /buat-spec
  ui-design.md              semua skill UI Design dalam satu file
  copywriting.md            semua skill copywriting dalam satu file
prompts\
  ui-build-from-prd.md      playbook PRD/AC -> layar Figma di playground
  UI-DESIGN-SPEC-WORKFLOW.md riset/ide/PRD -> spesifikasi UI
opencode\                   installer global, template command, serta updater
sync-skills.mjs             unduh ulang skill dari commit yang di-pin
```

## Mulai

Dari folder ini:

```powershell
npm run ds:build      # raw -> generated -> adapters
npm run skills:sync   # unduh skill + buat bundle
npm run check         # cek design system, skill, dan alur update /desain
```

Pasang ke repo kerja tim:

```powershell
node design-system/install.mjs ..\repo-tujuan
```

Perintah itu menyalin:

1. adapter ke root repo tujuan (`AGENTS.md`, `CLAUDE.md`, aturan Cursor/Copilot, MCP config),
2. paket ke `<repo-tujuan>\design-system\`,
3. skill ke `<repo-tujuan>\skills\` dan `<repo-tujuan>\.claude\skills\`.

Opsi: `--no-data` (hanya adapter), `--no-skills` (tanpa skill), `--no-claude-skills`
(skill hanya ke `skills\`), `--force` (timpa file yang berbeda).

Kalau mau memakai folder harness ini sendiri sebagai workspace agent, jalankan sekali:

```powershell
node design-system/install.mjs .
```

Adapter akan muncul di root folder ini, dan skill disalin ke `.claude\skills\`.

## Cara agent memakainya

Aturan desain ada di `design-system\generated\skill.md` dan otomatis ikut di setiap adapter.
Untuk pekerjaan UI, agent diarahkan membaca:

- `skills\build-design\SKILL.md` saat mengubah Figma/gambar menjadi UI,
- `skills\better-interface\SKILL.md` untuk review menyeluruh,
- skill `better-*` lain sesuai kebutuhan,
- `skills\interface-review\SKILL.md` saat mereview branch/perubahan.

Skill memandu metode dan kualitas. Token, komponen, dan varian tetap diputuskan oleh design
system INAPROC; agent tidak boleh mengarang nilai atau komponen.

## Playbook untuk desainer

`prompts\ui-build-from-prd.md` sudah memuat semua aturan (design system, skill, batas edit,
format laporan). Jadi prompt yang dikirim cukup menyebut file itu plus inputnya:

```text
Baca dan jalankan `prompts/ui-build-from-prd.md`. Playground: <link Figma>. PRD/AC: <link atau isi>.
Referensi: <link frame contoh, opsional>.
```

Tidak perlu menempel ulang daftar aturan. File itu juga menangani mode review
(`Mode review` tidak mengedit), iterasi frame yang sudah ada, dan referensi frame existing
sebagai contoh pola — bukan sumber copy atau komponen.

## Sumber

- Components: https://www.figma.com/design/6n8NW5YqAgaE4rKDQrq4Kx/INAPROC---Master---Component
- Foundation: https://www.figma.com/design/kkQ5CjAPFeE3u2SSEc6m4g/INAPROC---Master---Foundation
- Skills: https://github.com/jakubkrehel/skills (MIT, commit ter-pin di `skills\SOURCE.json`)

Sambungkan Figma MCP (`https://mcp.figma.com/mcp`) dan scope setiap pencarian dengan kedua
`libraryKey` di `design-system\generated\meta.json`.

## Catatan

- App di `C:\Users\Laku6\.codex\.chatgpt-projects\g-p-6b07ed03725c81919995547d3bf7104f`
  masih mengimpor `design-system/` lewat `lib/skills.ts`. Setelah pemindahan ini, import
  tersebut putus dan perlu diarahkan ulang kalau app mau dipakai lagi.
- `variants.json` (key per varian komponen) belum ada; key instance harus dibaca dari Figma.
