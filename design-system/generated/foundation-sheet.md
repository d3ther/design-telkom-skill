# INAPROC Foundation tokens

Every value here is an existing Figma style. Use the exact name. Do not invent values.
Spacing and radius are documented in the Foundation file but are not styles, so they cannot be imported by key.

## Color styles

**Primary**
25 #FFFFFF | 50 #FBEAEE | 100 #F6D5DC | 200 #EDAAB9 | 300 #E48096 | 400 #DB5573 | 500 #D22B50 | 600 #A82240 | 700 #7E1A30 | 800 #541120 | 900 #2A0910

**Secondary**
25 #FFFFFF | 50 #EAEDF9 | 100 #D5DCF4 | 200 #AAB9E9 | 300 #8096DE | 400 #5573D3 | 500 #2B50C8 | 600 #2240A0 | 700 #1A3078 | 800 #112050 | 900 #091028

**Tertiary**
25 #F5F6F9 | 50 #E2E4E8 | 100 #CED2D8 | 200 #A8ADB7 | 300 #818996 | 400 #5B6475 | 500 #344054 | 600 #2A3343 | 700 #1F2632 | 800 #151A22 | 900 #0A0D11

**Error**
25 #FFFAFA | 50 #FEF3F2 | 100 #FEE4E2 | 200 #FECDCA | 300 #FDA29B | 400 #F97066 | 500 #F04438 | 600 #D92D20 | 700 #B32318 | 800 #912018 | 900 #7A271A

**Warning**
25 #FFFCF5 | 50 #FFFAEB | 100 #FEEFC7 | 200 #FEDF89 | 300 #FEC84B | 400 #FDB022 | 500 #F79009 | 600 #DC6803 | 700 #B54708 | 800 #93370D | 900 #792E0D

**Success**
25 #F6FEF9 | 50 #ECFDF3 | 100 #D1FADF | 200 #A6F4C5 | 300 #6CE9A6 | 400 #32D583 | 500 #12B76A | 600 #039855 | 700 #027948 | 800 #05603A | 900 #054F31

**Information**
25 #F5FAFF | 50 #EFF8FF | 100 #D1E9FF | 200 #B2DDFF | 300 #84CAFF | 400 #53B1FD | 500 #2E90FA | 600 #1570EF | 700 #175CD3 | 800 #1849A9 | 900 #194185

**Base**
Primary #344054 | Grey #667085 | Black #000000 | White #FFFFFF | Popup BG rgb(68 75 85 / 40%) | Placeholder & Disabled #ADB2C7 | Border #DEE3ED | Divider #EEF0F7 | BG Disabled #F1F3F7 | Card #F6F9FC

**Section**
Lv 1 #444444 | Lv 2 #2D2D2D | Lv 3 #1A1919 | In Progress #1A3078 | In Review #4A0C8C | Ready to Dev #045131 | Edge Case rgb(247 144 9 / 20%) | Error Case rgb(240 68 56 / 20%)

## Text color bindings
- Primary text (`Base/Primary`) → `Tertiary/500` (#344054).
- Secondary text (`Base/Secondary`) → `Tertiary/300` (#818996).

For new or recolored text, bind the exact paint style via `fillStyleId`. Keep `textStyleId` and link/status colors separate.


## Text styles

Desktop:
- Heading/Heading 1 - 60/72
- Heading/Heading 2 - 48/56
- Heading/Heading 3 - 36/44
- Heading/Heading 4 - 30/40
- Heading/Heading 5 - 24/36
- Heading/Heading 6 - 20/28
- Body/Large/Regular - 18/28
- Body/Large/Semibold - 18/28
- Body/Large/Bold - 18/28
- Body/Large/Italic - 18/28
- Body/Large/Underline - 18/28 underline
- Body/Large/Underline Semibold - 18/28 underline
- Body/Large/Underline Bold - 18/28 underline
- Body/Small/Regular - 16/24
- Body/Small/Semibold - 16/24
- Body/Small/Bold - 16/24
- Body/Small/Italic - 16/24
- Body/Small/Underline - 16/24 underline
- Body/Small/Underline Semibold - 16/24 underline
- Body/Small/Underline Bold - 16/24 underline
- Caption/Large/Regular - 14/20
- Caption/Large/Semibold - 14/20
- Caption/Large/Bold - 14/20
- Caption/Large/Italic - 14/20
- Caption/Large/Underline - 14/20 underline
- Caption/Large/Underline Semibold - 14/20 underline
- Caption/Large/Underline Bold - 14/20 underline
- Caption/Small/Regular - 12/18
- Caption/Small/Semibold - 12/18
- Caption/Small/Bold - 12/18
- Caption/Small/Italic - 12/18
- Caption/Small/Underline - 12/18 underline
- Caption/Small/Underline Semibold - 12/18 underline
- Caption/Small/Underline Bold - 12/18 underline

Mobile:
- Mobile/Heading/Heading 1 - 34/48
- Mobile/Heading/Heading 2 - 28/42
- Mobile/Heading/Heading 3 - 24/36
- Mobile/Heading/Heading 4 - 22/32
- Mobile/Heading/Heading 5 - 20/28
- Mobile/Heading/Heading - 18/28
- Mobile/Body/Large/Regular - 16/24
- Mobile/Body/Large/Semibold - 16/24
- Mobile/Body/Large/Bold - 16/24
- Mobile/Body/Large/Italic - 16/24
- Mobile/Body/Large/Underline - 16/24
- Mobile/Body/Large/Underline Semibold - 16/24
- Mobile/Body/Large/Underline Bold - 16/24
- Mobile/Body/Small/Regular - 14/20
- Mobile/Body/Small/Semibold - 14/20
- Mobile/Body/Small/Bold - 14/20
- Mobile/Body/Small/Italic - 14/20
- Mobile/Body/Small/Underline - 14/20
- Mobile/Body/Small/Underline Semibold - 14/20
- Mobile/Body/Small/Underline Bold - 14/20
- Mobile/Caption/Large/Regular - 12/18
- Mobile/Caption/Large/Semibold - 12/18
- Mobile/Caption/Large/Bold - 12/18
- Mobile/Caption/Large/Italic - 12/18
- Mobile/Caption/Large/Underline - 12/18
- Mobile/Caption/Large/Underline Semibold - 12/18
- Mobile/Caption/Large/Underline Bold - 12/18
- Mobile/Caption/Small/Regular - 10/18
- Mobile/Caption/Small/Semibold - 10/18
- Mobile/Caption/Small/Bold - 10/18
- Mobile/Caption/Small/Italic - 10/18
- Mobile/Caption/Small/Underline - 10/18
- Mobile/Caption/Small/Underline Semibold - 10/18
- Mobile/Caption/Small/Underline Bold - 10/18

## Elevation

- Elevation-0 - 0px 0px 0px 2px #EBF0FF
- Elevation-1 - 0px 1px 0px 0px rgba(0, 0, 0, 0.05)
- Elevation-2 - 0px 1px 1px 0px rgba(0, 0, 0, 0.05), 0px 0px 1px 0px rgba(0, 0, 0, 0.25)
- Elevation-3 - 0px 2px 10px 0px rgba(0, 0, 0, 0.1), 0px 0px 2px 0px rgba(0, 0, 0, 0.2)
- Elevation-4 - 0px 4px 20px 0px rgba(0, 0, 0, 0.15), 0px 0px 3px 0px rgba(0, 0, 0, 0.1)
- Elevation-5 - 0px 8px 40px 0px rgba(0, 0, 0, 0.2), 0px 0px 4px 0px rgba(0, 0, 0, 0.1)

## Spacing (4px system)

0:1px | 1:4px | 2:8px | 3:12px | 4:16px | 5:20px | 6:24px | 7:28px | 8:32px | 9:36px | 10:40px | 11:48px | 12:56px | 13:64px | 14:80px | 15:96px | 16:112px | 17:128px | 18:144px | 19:160px | 20:176px | 21:192px | 22:208px | 23:224px | 24:240px | 25:256px | 26:288px | 27:320px | 28:384px

## Radius

R0:0px | R2:2px | R3:4px | R4:6px | R5:8px | R6:12px | R7:16px | R8:24px | R9:full

## Grids

- Desktop/Desktop - 1024 x 1024 - gutter 30, column 50
- Desktop/Desktop HD - 1440 x 1024 - gutter 30, margin 135
- Desktop/Desktop Full - 1440 x 1024 - gutter 30, column 65
- Desktop/Desktop Dashboard - 1440 x 1024 - gutter 30, column 65, margin 280
- iPad/Landscape/12 Column - 1024x768 - gutter 12, margin 15
- iPad/Landscape/6 Column - 1024x768 - gutter 12, margin 15
- iPad/Potrait/12 Column - 768x1024 - gutter 12, margin 15
- iPad/Potrait/6 Potrait - 768x1024 - gutter 12, column 113
- Mobile/Android/2 Column - 360 x 640 - gutter 8, column 160
- Mobile/Android/3 Column - 360 x 640 - gutter 8, column 104
- Mobile/Android/4 Column - 360 x 640 - gutter 8, column 76
- Mobile/Android/6 Column - 360 x 640 - gutter 8, column 48
- Mobile/IOS/2 Column - 320 x 568 - gutter 10, column 140
- Mobile/IOS/3 Column - 320 x 568 - gutter 10, column 90
- Mobile/IOS/4 Column - 320 x 568 - gutter 10, column 65
- Mobile/IOS/6 Column - 320 x 568 - gutter 10, column 40
- Tablet Android/Landscape/12 Column - 600 X 960 - gutter 8, column 70
- Tablet Android/Landscape/6 Column - 600 X 960 - gutter 8, column 148
- Tablet Android/Portrait/12 Column - 960 x 600 - gutter 8, column 40
- Tablet Android/Portrait/6 Column - 960 x 600 - gutter 8, column 88

## Components

Use an instance of one of these. If nothing matches, report the gap instead of drawing a replacement.

- Accordion - Icon: True|False; Expand: On|Off; Line: On|Off
- Alert - Variant: Title + Text|Text
- Anchor Text - State: Default|Hover|Pressed|Focussed|Disable; Size: Large|Medium|Small; Variant: Primary|Secondary; Icon Left: On|Off; Icon Right: Off|On; Label: Off|On
- Avatar - Type: Image|Initials|Icon; Size: Large|Medium|Small; Badge: Off|On
- Avatar Group - Type: Image|Initials|Icon
- Badge - Size: Small|Medium|Large; Style: Primary|Secondary|Information|Warning|Error|Success; Icon Left: Off|On; Icon Right: Off|On; Label: Off|On; Image: Off
- Body Desktop - Language: ENG|ID
- Breadcrumbs
- Breadcrumbs New - Property 1: 1|2|3|N
- Button - State: Default|Hover|Pressed|Focussed|Disable|Loading; Size: Small|Medium|Large; Variant: Solid|Outline 1|Outline 2|Transparent|Soft Button|Transparent Accent; Icon Left: On|Off; Icon Right: Off|On; Label: Off|On; Fixed Size: On|Off
- Captcha - State: Default|Loading|Success|Expired|Error
- Captcha/cloudflare - Theme: Light|Dark; State: Verify you are human|Verifying...|Success!|Failure!; Size: Normal|Compact
- Captcha/google - Variant: check|default|expired|loading|popup|verify
- Card
- Card Dashboard
- Carousel
- Checkbox - Size: Default|Small; Check: On|Off; Disabled: On|Off; Mixed: On|Off; Description: On|Off
- Chips - Style: Outline|Soft; Color: Primary|Secondary|Tertiary|Error|Warning|Success|Default; State: Pressed|Hover|Default
- chips/kurir - Type: Instan|Reguler|Sameday|Kurir Penyedia
- chips/langsung tempo - Variant: Pembayaran Tempo|Pembayaran Langsung
- chips/official-vendor - Text: on|off|small
- chips/status - Variant: PDN|Inovasi|Rrama-lingkungan|Verified-product|Grosir|Zonasi|Import|PPN
- chips/stok - Variant: Habis|Pre Order|proses negosiasi|archived
- chips/tkdnbmp - Variant: TKDN
- chips/ulasan - Type: Belum Diulas
- chips/UMKK - Size: Product Card|Page
- chips/UMKK/Chips/Lokasi-Zonasi
- chips/verified-vendor - Text: on|off|small
- column - Type: Number|Text|Custom|Type4|Type5|Type6
- Compose - Variant: Compose|Text Format
- Cookies Portal INAPROC - Platform: Mobile|Desktop
- Date Picker - State: Default|Focused|Hover|Fill|Error|Disabled|Selected
- Divider - Type: Heading|Text|Line|Custom; Style: Single line|Dual line|Background fill|Thick Line|Vertical Single line|Vertical Thick Line
- Drop Down New [unverified]
- Dropdown [unverified] - Type: Normal Dropdown|Dropdown + Icon|Dropdown Avatar|Dropdown + Checkbox|Multiple Coloumn Dropdown + Checkbox|Dropdown + Icon + Description
- dropdown-items [unverified] - hover: off|on; active: off|on; variant: no Icon|chevdown-left|chevup right|chevdown right|badge|chevright; size: 29|40
- Email - Variant: Default|Text Format|Full|Image Body|Ubah Kata Sandi|Kata Sandi Sukses|sms kode verifikasi
- Footer/akun-ppn - Variant: bg-white|bg-disabled
- Footer/Email Akun PPN
- Header - Property 1: SiRUP|eKatalog|SPSE NonLogin|SPSE Login
- image - variant: blank|Cetak|Logistic|Retail|Service AC|Konstruksi|Service Laptop|Bangku|kertas|Laptop
- Image - Ratio: 10:13|16:9|1:1|4:3|7:3|8:5|Custom Size
- Image/Barang - Property 1: Pulpen|Kertas|Laptop|TV|Broken IMG|Meja|AC|Kursi|Semen
- Image/Digital - Variant: VPN|Antivirus|Windows|Adobe|Gdrive|broken img
- Image/Jasa - Property 1: 9|1|2|3|4|5|6|7|8|10
- Image/KoleksiDaerah - Property 1: 5|1|2|3|4
- Image/Menu - Property 1: 4|1|2|3
- Image/Obat - Property 1: 5|1|2|3|4
- Image/Penyedia - variant: toko jaya sekali|toko jaya dua kali
- input-code - Variant: cursor|dot default|dot disabled|number|empty; State: True|False
- Jenis Barang - Variant: Jasa|Produk Digital|Konstruksi|Barang
- Left Content - Property 1: Column|Text Information
- LgnCheckbox - Size: lg|md|sm; Checked: False|True; State: Default|Hover; Disable: False|True
- List
- List Aplikasi Portal INAPROC
- Main Title
- Mega Menu [unverified]
- Mini Navbar - Property 1: SiRUP|eKatalog Login|eKatalog|SPSE|Seller
- Modal - Property 1: Default with Text|ilustrasi|loading|Default with textfield|Default
- Modal-Content - Type: Custom|text|Ilusatrasi|loading|single text field
- Navbar - Style: Primary|Secondary
- Navbar - SPSE KUPPBJ
- Navbar - SPSE Penyedia - Varian: Default|Logo
- Navbar - SPSE Pokja
- Navbar - SPSE PP
- Navbar - SPSE PPK
- Navbar Buyer - Type: not logged in|verifikasi|blank|dokumen|Default
- Navbar Internal - Type: Navbar Internal|Navbar Internal w Pusat Bantuan
- Navbar Portal Inaproc - Type: Desktop|Mobile
- Navbar Pusat Bantuan - Type: default
- Navbar Pusat Kendali - Type: blank|Type2
- Navbar Seller - Property 1: Default|Blank|dokumen
- Navbar SIKAP
- Pagination - Property 1: 1 Page|5 Page|10 Page|Many Page
- Picker Content - Type: Active|Inactive|Today; Middle: No|Middle Center|Middle Left|Middle Right; State: Default|Hover|Disabled; Responsive: No|Yes
- PIN-Outlined - Type: Password|OTP; Amount: 4|6; State: Empty|Focused|Active|Filled|Succes|Error; Anchor Text: Yes|No
- PIN-Underlined - Type: Password|OTP; Amount: 4|6; State: Empty|Focused|Active|Filled|Succes|Error; Anchor Text: Yes|No
- popup-bg-overlay
- Progress bar - Progress: 0%|10%|20%|30%|40%|50%|60%|70%|80%|90%; Label: False|Right|Bottom|Top floating|Bottom floating
- Radio Button - Type: Outline (Horizontal)|Default (Vertical)|No Outline (Horizontal)
- Range Picker - State: Default|Focused|Hover|Fill|Error|Disabled|Selected
- row - Type: Header|Odd|Even|Active
- Select Field - State: Default|Fill|Error|Success|Disable|Focussed; Left Icon: On|Off; Label: On|Off; Caption: On|Off
- Seller - Admin - Menu: Dashboard|Kompetisi Publik|Kompetisi Saya|Negosiasi|Pesanan|Ulasan|Pengajuan Pemilik Master Produk|Penunjukan Reseller
- Sidebar-Buyer - Property 1: Daftar Pesanan|Chat|Negoisasi|Persetujuan PPK|Tambah Kompetisi|Kompetisi Saya|Draf Kompetisi
- Slider - Label: False|Bottom|Top floating; Right control: 25%|50%|75%|100%; Left control: 0%|25%|50%|75%
- Snackbar - Title: On|Off; Description: Off|On; Left Content: Avatar|Text Only|Icon; Right Content: Icon|Button|None; Variant: Default|Success|Error
- Sorting Table - State: Sorting Ascending|Default|Sorting Descending
- Spacing - Size: 8|16|24|32|40|48
- Spinner - Size: Small|Medium|Large; Variant: Red|Blue|Grey; Thickness: Thick|Thin
- Stepper [unverified] - Direction: Horizontal|Vertical; Title Position: Bottom|Right
- Stepper Vertical [unverified] - Property 1: .timeline|.timeline-lacak
- Sticky Bottom
- Sticky button evaluasi - Sticky button evaluasi: Landing Kompetisi|Daftar Pemenang|Detil Spesifik Pemenang|Selesai Evaluasi|Seller Konfirmasi
- Switch Toggle - Size: Default|Small; Check: On|Off; Disabled: On|Off; Description: On|off
- Tab Bar - Align: Vertical|Horizontal; Size: Medium|Small; Responsive: False|True
- Text Area Inline - State: Default|Focussed|Fill|Error|Success|Disable; Label: On|Off; Caption: On|Off
- Text Area Outline - State: Default|Focussed|Fill|Error|Success|Disable; Label: On|Off; Caption: On|Off
- Text Area Rich Text - State: Default|Focussed|Fill|Error|Success|Disable; Label: On|Off; Caption: On|Off
- Text Field - Prefix: No|Yes; Suffix: No|Yes; Variant: Field Outline|Field Inline
- Text Mobile - Language: ENG|ID
- Time Picker - State: Default|Hover|Focussed|Filled|Error|Success; Style: Inline|Outline; Disable: False|True; Size: lg|md|sm
- timeline [unverified] - Chip: Yes|No|Chip3
- Title
- Title Desktop - Languange: ID|ENG
- Title Mobile - Languange: ID|ENG
- Tooltip default - Arrow: None|Bottom left|Bottom right|Left|Right|Bottom center|Top center; Description: On|Off
- Tooltip icon - Open: False|True; Tooltip: Top no arrow|Top arrow|Left|Top left|Bottom|Right|Top right
- Tooltip stepper - Arrow: Top Left|Top Center|Top Right|Bottom Far Right|Bottom Left|Bottom Center|Bottom Far Left|Top Far Left|Top Far Right|Bottom Right; Direction: Top|Bottom; State: 1|2|3|4
- Upload - State: Default|Hover|Disabled|Error|Complete; File queue: Empty|Only 1|> 1; Label: Yes|No; Caption: No|Yes

## Known gaps

- Chart has only an internal .Base set. There is no usable chart component, so charts cannot be built from this library without a new component.
- List *new and Chat contain no component sets in the library export; List exists only as a loose component inside Sticky Button *new.
- Dropdown is labelled 'Not Implemented?' and Stepper 'Not Implemented' in the source file. Treat both as unverified.
- Mega Menu is labelled 'Testing'.
