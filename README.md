# LKPP Design Harness

Harness untuk kerja UI INAPROC dengan agent: token Foundation, inventory komponen, aturan
pemakaian, plus 10 skill UI/UX yang dipakai app saat membuat atau mereview interface.

Tidak ada dependency npm; cukup Node 20+.

## Struktur

```
design-system\              paket design system + adapter agent
  raw\                      export mentah dua library Figma
  generated\                manifest.json, meta.json, skill.md, token sheet
  adapters\                 file siap pasang (AGENTS.md, CLAUDE.md, Cursor, dll.)
  exporter\                 plugin Figma untuk re-sync
skills\                     10 skill UI/UX (vendored, MIT)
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
  ui-design.md              semua skill UI Design dalam satu file
  copywriting.md            semua skill copywriting dalam satu file
prompts\
  ui-build-from-prd.md      playbook PRD/AC -> layar Figma di playground
sync-skills.mjs             unduh ulang skill dari commit yang di-pin
```

## Mulai

Dari folder ini:

```powershell
npm run ds:build      # raw -> generated -> adapters
npm run skills:sync   # unduh skill + buat bundle
npm run check         # pastikan design system dan skills masih sinkron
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
- Repo ini belum di-`git init`.
