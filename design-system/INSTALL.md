# Memasang skill INAPROC

Semua file di `adapters/` berasal dari satu sumber: `generated/skill.md` (11649 karakter).
Pakai **satu** file yang cocok dengan tool tim, atau salin semuanya kalau tidak yakin.

| Tool | Ambil file |
| --- | --- |
| Codex CLI | `AGENTS.md` |
| Claude Code | `CLAUDE.md` dan/atau `.claude/skills/inaproc-design-system/SKILL.md` |
| Cursor | `.cursor/rules/inaproc-design-system.mdc` |
| GitHub Copilot | `.github/copilot-instructions.md` (VS Code juga membaca `.vscode/mcp.json`) |
| Gemini CLI | `GEMINI.md` |
| Windsurf | `.windsurfrules` |
| Cline | `.clinerules` |
| Lainnya | `design-system.md`, lampirkan dengan `@` |

## Cara pasang

Dari root repo ini:

```bash
node design-system/install.mjs ../repo-tujuan
```

Perintah ini menyalin adapter ke root repo tujuan, paket ini ke `<repo-tujuan>/design-system/`,
dan skill pendamping ke `<repo-tujuan>/skills/` serta `<repo-tujuan>/.claude/skills/`.
Tambahkan `--no-data` kalau hanya ingin adapter, atau `--no-skills` kalau tidak ingin
skill pendamping.

Tanpa `--force`, file yang sudah ada dan isinya berbeda akan dilewati supaya `AGENTS.md`
atau `CLAUDE.md` milik repo tujuan tidak tertimpa. Dalam kasus itu, salin isi
`INAPROC-design-system.md` ke file instruksi yang sudah ada lalu hapus file bantuan tersebut.

Atau manual: copy file di atas ke root repo tujuan, pertahankan path relatifnya.
Jangan pernah edit hasil generate; ubah `content.md` lalu jalankan `npm run ds:build`.

## Skill pendamping

Folder `skills/` berisi 10 skill UI/UX dari `jakubkrehel/skills` (MIT) yang dipakai app:
`build-design`, `better-interface`, `better-accessibility`, `better-layout`,
`better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion`,
dan `interface-review`.

- Untuk membuat UI dari Figma/gambar, mulai dari `skills/build-design/SKILL.md`.
- Untuk review menyeluruh, mulai dari `skills/better-interface/SKILL.md`.
- Semua teks UI Design dalam satu file: `skills/ui-design.md`.
- Copywriting: `skills/copywriting.md`.

Aturan token dan komponen INAPROC tetap yang utama; skill hanya memandu metode dan kualitas.

## Figma

- Components: https://www.figma.com/design/6n8NW5YqAgaE4rKDQrq4Kx/INAPROC---Master---Component (`6n8NW5YqAgaE4rKDQrq4Kx`)
- Foundation: https://www.figma.com/design/kkQ5CjAPFeE3u2SSEc6m4g/INAPROC---Master---Foundation (`kkQ5CjAPFeE3u2SSEc6m4g`)

Kedua file adalah published team library. Kalau akun Figma tim belum bisa melihatnya, minta
tim desain mengaktifkan kedua library di file tujuan.

Adapter `.mcp.json`, `.cursor/mcp.json` dan `.vscode/mcp.json` menambahkan Figma MCP resmi
(`https://mcp.figma.com/mcp`). Sambungkan akun Figma setelah file dipasang. Kalau tidak ada MCP,
agent tetap bisa memakai token dan aturan dari skill ini, tetapi key instance harus diminta ke
tim desain atau dibaca dari Figma.

## Versi

Dibuat 2026-12-02, schema 1.
