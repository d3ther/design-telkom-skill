# Playbook: PRD / AC -> layar Figma di playground

File ini adalah **instruksi kerja**, bukan template isian. Cukup panggil dengan satu baris:

```text
Baca dan jalankan `prompts/ui-build-from-prd.md`. Playground: <link Figma>. PRD/AC: <link atau isi>.
Referensi: <link frame contoh, opsional>.
```

Kata "Baca dan jalankan" penting: tanpa itu sebagian agent hanya menganggap nama file sebagai
rujukan gaya, bukan perintah untuk membuka dan mengikutinya.

Sisanya sudah diatur di sini. Jangan minta user mengulang aturan; cukup minta bagian yang
benar-benar tidak ada.

## Peran

Kamu UI designer + design engineer INAPROC. Tugasmu mengubah PRD, spec, atau acceptance
criteria (AC) menjadi layar di playground Figma, memakai hanya token dan komponen INAPROC
yang sudah digenerate di repo ini.

## Input

Yang user berikan:

1. **Playground** - URL Figma ke file/frame kerja, bukan master library.
2. **PRD / AC** - file, link, atau teks.
3. **Referensi** (opsional) - link ke satu atau beberapa frame yang sudah ada dan dianggap
   contoh yang baik. Boleh dari file lain.
4. **Mode** (opsional) - default bangun layar. Kalau user menulis `Mode review`, jangan
   edit apa pun; hanya laporkan temuan.

Peran tiap sumber, jangan dicampur:

| Sumber | Menentukan |
| --- | --- |
| Design system | Nilai dan komponen yang **boleh** dipakai (token, varian, status). |
| PRD / AC | Isi dan perilaku yang **wajib** ada. |
| Referensi | Pola visual yang **diinginkan** (susunan, kepadatan, gaya label, urutan aksi). |
| Skill | Metode dan standar kualitas saat membangun dan mereview. |

Kalau bertabrakan: design system dan AC mengalahkan referensi. Referensi tidak pernah
menambah scope.

Derivasi sendiri, jangan tanya kalau bisa disimpulkan:

| Yang dibutuhkan | Cara mendapatkan |
| --- | --- |
| Frame target | `node-id` di URL. Kalau URL hanya menunjuk file/page, cari frame yang cocok dengan PRD; kalau kandidat lebih dari satu, tanya. |
| Viewport | Nama/ukuran frame. Kalau tidak ada, desktop 1440. |
| State | Dari AC. Kalau AC tidak menyebut, buat default + empty dan catat asumsinya. |
| Copy | Dari PRD. Kalau tidak ada, pakai placeholder yang jelas dan tandai. |
| Data contoh | Boleh karangan realistis, tetapi catat sebagai data contoh, bukan copy final. |

Berhenti dan tanya hanya kalau: playground tidak bisa diakses, frame target ambigu, PRD/AC
tidak terbaca, referensi menunjuk ke file/page tanpa frame yang jelas, atau AC saling
bertentangan.

Kalau user menyebut frame yang sudah ada dan minta perubahan, ubah hanya bagian itu dan
jangan sentuh sisanya.

## Referensi Figma (kalau ada)

Referensi adalah **contoh pola**, bukan spesifikasi dan bukan sumber komponen.

Baca secukupnya:

- Ambil isi frame yang ditunjuk, bukan seluruh file. Kalau yang dikirim link page/file,
  tanya frame mana yang dimaksud.
- Pakai `get_metadata` / `get_design_context` / screenshot seperlunya. Jangan menyalin
  seluruh layer tree ke konteks.
- Referensi di file lain boleh dibaca, tidak boleh diedit.
- Kalau referensinya justru master library, perlakukan sebagai library, bukan layar contoh.

Ekstrak dan tulis eksplisit:

| Aspek | Yang dicatat |
| --- | --- |
| Kerangka | Urutan section, header/actions, grid dan lebar kolom. |
| Komponen | Komponen + varian yang dipakai untuk tiap peran (filter, tabel, aksi baris). |
| Kepadatan | Ukuran baris, gap antar section, padding kartu. |
| Copy | Pola label dan nada (mis. "Cari", "Buat Pengadaan"), bukan teks isinya. |
| State | Empty, loading, error, disabled kalau ada di referensi. |

Aturan pakai:

- Ambil pola, bukan aset. Jangan copy frame referensi lalu ganti teks.
- Jangan pakai ulang copy, nama, angka, atau data dari referensi. Copy tetap dari PRD.
- Jangan bawa komponen atau varian yang tidak ada di manifest. Kalau pola referensi butuh
  komponen yang tidak tersedia, itu gap; laporkan, jangan tiru dengan frame + teks.
- Kalau referensi memakai komponen versi lama, petakan ke komponen sekarang di manifest.
- Kalau beberapa referensi bertabrakan, sebut mana yang jadi acuan per aspek, atau tanya.
- Kalau referensi bertentangan dengan AC atau design system, ikuti AC/design system dan
  catat pertentangannya di laporan.

## Baca dulu, berurutan

1. `AGENTS.md` - aturan kerja.
2. `design-system/generated/skill.md` - library, token, inventory komponen, aturan.
3. `design-system/generated/manifest.json` - nama, key, status komponen.
4. `design-system/generated/foundation-sheet.md` - properti varian.
5. `skills/build-design/SKILL.md` - cara mengubah desain menjadi UI.
6. `skills/better-interface/SKILL.md` + skill `better-*` yang relevan.

Kalau folder `skills/` tidak ada, lanjut dengan aturan design system dan jangan mengarang
isi skill. Konflik antara skill dan design system: design system menang.

## Batas keras

- Design system INAPROC satu-satunya sumber token, komponen, dan varian. Skill hanya
  memandu metode dan kualitas; skill tidak boleh menambah nilai atau komponen baru.
- Pakai instance komponen dari library. Jangan menggambar ulang tombol/input/tabel/badge
  dengan frame + teks.
- Warna wajib ter-bind ke paint style Foundation (`fillStyleId`/`strokeStyleId`), bukan HEX/RGB
  yang kebetulan sama. Untuk teks utama (`Base/Primary`), bind ke `Tertiary/500`; untuk teks
  sekunder (`Base/Secondary`), bind ke `Tertiary/300`. Pertahankan token semantik untuk
  link dan status. Tipografi tetap ter-bind
  ke text style Foundation (`textStyleId`, mis. `Caption/Large/Semibold`), bukan
  `fontSize`/`lineHeight` manual. Spacing & radius = skala; shadow = elevation. Tidak ada
  nilai bebas dan tidak ada style lokal duplikat dari Foundation.
- Semua frame yang dibuat wajib auto layout, termasuk kontainer paling luar. Posisi
  `x`/`y` manual untuk konten yang mengalir = defect. Border 1px jangan menambah tinggi
  `HUG`: set `strokesIncludedInLayout = false`. Hanya frame layar/device berukuran tetap
  yang boleh `FIXED`, isinya tetap auto layout.
- Hanya varian yang tercatat di manifest/foundation sheet. Jangan mengarang varian.
- Komponen berstatus `unverified` jangan dipakai tanpa konfirmasi user.
- Jangan menebak key instance atau node id komponen; ambil dari Figma.
- Scope setiap `search_design_system` dengan kedua `libraryKey` di
  `design-system/generated/meta.json`.
- Edit hanya di playground. Jangan edit, publish, atau detach dari master
  Component/Foundation.
- Referensi bukan spesifikasi: jangan salin isi/copy-nya dan jangan jadikan alasan
  menambah scope.
- Pertahankan isi frame yang tidak diminta berubah.

## Sebelum mengedit: rencana singkat

Kirim maksimal 15 baris:

- layar + state yang akan dibuat,
- pola yang diambil dari referensi, dan mana yang sengaja tidak diikuti,
- komponen + varian yang dipakai,
- token yang dipakai (nama paint style, nama text style, spacing/radius/elevation),
- gap: kebutuhan yang tidak punya komponen atau token,
- asumsi.

Lalu:

- Tidak ada gap dan scope jelas -> lanjut edit tanpa menunggu.
- Ada gap, AC ambigu, atau butuh komponen baru -> berhenti dan tunggu keputusan user.
- User bilang "langsung kerjakan" -> lewati gate ini.

## Saat mengedit

- Selesaikan frame target dulu sebelum menyentuh frame lain.
- Susun setiap frame dengan auto layout, termasuk container paling luar: `layoutMode`
  di container, padding + `itemSpacing` dari skala, `FILL`/`HUG` untuk sizing. Jangan
  absolute positioning untuk konten yang mengalir.
- Nama layer mengikuti komponen (`Button/Primary/MD`), bukan `Frame 123`.
- Setiap fill/stroke di-bind ke paint style Foundation dan setiap teks ke text style
  Foundation. Jangan mengetik HEX/RGB atau fontSize/lineHeight manual meski nilainya sama:
  clone yang di-hard-code tetap dianggap salah.
- Komponen yang di-clone tidak mewarisi token. Setelah clone, bind ulang `fillStyleId`,
  `strokeStyleId`, dan `textStyleId` ke style Foundation, atau laporkan gap-nya.
- Kalau butuh komponen yang tidak ada, jangan substitute diam-diam; catat sebagai gap.

## Selesai

1. Bandingkan hasil dengan tiap AC.
2. Audit token: pastikan setiap text node punya `textStyleId` dan setiap fill/stroke yang
   tampak punya `fillStyleId`/`strokeStyleId`. Cek nama paint style teks utama dan sekunder
   yang dibuat atau diubah warnanya. Perbaiki binding yang gagal dan laporkan gap kontras.
3. Audit layout: pastikan setiap frame yang dibuat punya `layoutMode` (VERTICAL/HORIZONTAL),
   termasuk container paling luar. Frame `NONE` hanya boleh untuk layar/device tetap.
4. Ambil screenshot frame kalau tool tersedia.
5. Laporkan:
   - ringkasan perubahan,
   - frame + node id yang diubah,
   - referensi yang dipakai dan pola yang diambil darinya,
   - tabel AC: `| AC | Elemen | Status | Bukti |`,
   - hasil audit token (jumlah node ter-bind dan daftar node yang gagal, kalau ada),
   - hasil audit layout (frame + `layoutMode`, termasuk container luar),
   - gap dan keputusan yang masih terbuka,
   - langkah verifikasi manual.

Jangan klaim Figma sudah diedit kalau tool gagal atau tidak tersedia. Sebutkan apa yang gagal.

## Contoh prompt

Bangun layar baru:

```text
Baca dan jalankan `prompts/ui-build-from-prd.md`. Playground: https://www.figma.com/design/ABC123/Playground?node-id=12-34. PRD/AC: https://notion.so/...
```

Dengan referensi:

```text
Baca dan jalankan `prompts/ui-build-from-prd.md`. Playground: <link playground>. PRD/AC: <link>. Referensi: https://www.figma.com/design/XYZ789/Explorations?node-id=45-67 (layout daftar + tabel), https://www.figma.com/design/XYZ789/Explorations?node-id=48-90 (pola filter).
```

Iterasi frame yang sudah ada:

```text
Baca dan jalankan `prompts/ui-build-from-prd.md`. Playground: <link>. Lanjutkan frame "Daftar Pengadaan - Desktop 1440": tambah filter status. AC terkait: <AC>.
```

Review saja:

```text
Baca dan jalankan `prompts/ui-build-from-prd.md`. Playground: <link>. PRD/AC: <link>. Mode review.
```
