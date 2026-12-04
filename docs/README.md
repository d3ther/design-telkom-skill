# Prototype panduan penggunaan

Panduan interaktif untuk repo `d3ther/design-telkom-skill`, dalam HTML/CSS/JavaScript tanpa framework atau dependency npm.

## Buka

- Langsung buka `docs/index.html` di browser (tetap simpan folder `assets/` di sebelahnya).
- Atau dari root repo: `npm run docs:dev`, lalu buka `http://127.0.0.1:4173`.
- Untuk port lain di PowerShell: `$env:PORT=4174; npm run docs:dev`.

## Yang bisa dicoba

- Navigasi tujuh bagian melalui sidebar, menu mobile, atau URL hash.
- Pilih delapan tool dan terminal Windows/macOS/Linux untuk melihat adapter serta perintah.
- Salin perintah, konfigurasi MCP, path skill, dan prompt.
- Bangun prompt untuk membuat layar, review tanpa edit, atau iterasi frame.
- Validasi tautan Figma; input tidak dieksekusi atau dikirim ke server.
- Filter sepuluh skill dan buka FAQ dengan keyboard.
- Checklist manual yang disimpan lokal. Input PRD tidak disimpan.
- Clipboard yang ditolak browser menampilkan dialog salin manual.

Halaman ini **tidak** menginstal file, mengeksekusi shell, mengautentikasi Figma, atau menjalankan AI. Checklist bukan hasil pemeriksaan otomatis.

## Sumber desain

- `skills/ui-design.md` untuk metode UI, aksesibilitas, copy, tipografi, warna, dan motion.
- `design-system/generated/manifest.json` untuk nilai Foundation dan nama komponen.
- Komponen INAPROC Button, Tab Bar, Select Field, Accordion sebagai referensi pola; kontrol web memakai elemen HTML native. Repo ini belum menyediakan paket komponen web, sehingga CSS ini tidak diklaim sebagai instance Figma atau library komponen produksi.
- `assets/tokens.css` dihasilkan oleh `npm run docs:tokens`, berisi nama/key Foundation asli. Warna komponen merujuk CSS variables; tipe teks merujuk shorthand dari text style.
- Font Open Sans Latin variable disertakan lokal dengan lisensi OFL. Cakupan font utama adalah Latin; karakter lain memakai fallback sistem.

## Periksa

```text
npm run docs:tokens
npm run docs:check
npm run check
```

Untuk memperbarui aturan atau data DS, gunakan alur sumber yang sudah ada, lalu generate ulang CSS token. Jangan edit `assets/tokens.css` manual.

## Publikasi opsional

Folder `docs/` bersifat statis dan memakai path relatif; bisa dipakai sebagai sumber GitHub Pages dari branch `master` / folder `/docs` setelah perubahan di-commit dan di-push. Pengaturan Pages **belum** diaktifkan oleh prototype ini. Tidak ada workflow deploy otomatis.
