---
name: "inaproc-design-system"
description: "Use for every INAPROC interface task: screen, page, form, dashboard, component, Figma frame or UI copy. Supplies the authoritative INAPROC Foundation tokens, the usable component inventory, and the rules that forbid inventing components, variants or values."
---

# INAPROC design system

Build every interface from the INAPROC Figma libraries below. Do not invent components, variants, colors, type styles or spacing. When something is missing, report the gap instead of substituting a lookalike.

Using a token means the node is **linked to the published Foundation style**, not that the pixel value happens to match. A raw HEX fill or a manual `fontSize` is a defect even when it looks identical.

## Libraries

- Components: https://www.figma.com/design/6n8NW5YqAgaE4rKDQrq4Kx/INAPROC---Master---Component
  fileKey 6n8NW5YqAgaE4rKDQrq4Kx
  libraryKey lk-a4867f7738e7e893a882abcc9dd3df1635200f7d10dbefe7a3df0fb9533c831b941bce37081d1b15a5a510ed4087aa3145c7bb2f42cc780ca43079488e095e2f
- Foundation: https://www.figma.com/design/kkQ5CjAPFeE3u2SSEc6m4g/INAPROC---Master---Foundation
  fileKey kkQ5CjAPFeE3u2SSEc6m4g
  libraryKey lk-e8f0325993c8f000be89486c0982c28219eaae8f95455e9b9c3f53e784e3a7ae1ac5b56698443914ebb6e27e77ae20a3de9518159faa5bd82b40483bb8c6c856

Both are published team libraries. If your Figma account cannot see them, ask the design team to enable them in the target file.

## Tokens

### Surfaces and text (semantic)
- Base/Primary = #344054
- Base/Grey = #667085
- Base/Black = #000000
- Base/White = #FFFFFF
- Base/Popup BG = rgb(68 75 85 / 40%)
- Base/Placeholder & Disabled = #ADB2C7
- Base/Border = #DEE3ED
- Base/Divider = #EEF0F7
- Base/BG Disabled = #F1F3F7
- Base/Card = #F6F9FC

### Brand and status ramps
- Primary: 50 #FBEAEE, 500 #D22B50, 900 #2A0910
- Secondary: 50 #EAEDF9, 500 #2B50C8, 900 #091028
- Tertiary: 50 #E2E4E8, 500 #344054, 900 #0A0D11
- Error: 50 #FEF3F2, 500 #F04438, 900 #7A271A
- Warning: 50 #FFFAEB, 500 #F79009, 900 #792E0D
- Success: 50 #ECFDF3, 500 #12B76A, 900 #054F31
- Information: 50 #EFF8FF, 500 #2E90FA, 900 #194185

### Text styles (desktop)
- Body/Large/Regular = 18/28
- Body/Large/Semibold = 18/28
- Body/Large/Bold = 18/28
- Body/Small/Regular = 16/24
- Body/Small/Semibold = 16/24
- Body/Small/Bold = 16/24
- Caption/Large/Regular = 14/20
- Caption/Large/Semibold = 14/20
- Caption/Large/Bold = 14/20
- Caption/Small/Regular = 12/18
- Caption/Small/Semibold = 12/18
- Caption/Small/Bold = 12/18

### Mobile text styles
- Mobile/Body/Large/Regular = 16/24
- Mobile/Body/Large/Semibold = 16/24
- Mobile/Body/Large/Bold = 16/24
- Mobile/Body/Small/Regular = 14/20
- Mobile/Body/Small/Semibold = 14/20
- Mobile/Body/Small/Bold = 14/20
- Mobile/Caption/Large/Regular = 12/18
- Mobile/Caption/Large/Semibold = 12/18
- Mobile/Caption/Large/Bold = 12/18
- Mobile/Caption/Small/Regular = 10/18
- Mobile/Caption/Small/Semibold = 10/18
- Mobile/Caption/Small/Bold = 10/18

### Elevation
Elevation-0, Elevation-1, Elevation-2, Elevation-3, Elevation-4, Elevation-5

### Spacing steps (4px system)
0=1px, 1=4px, 2=8px, 3=12px, 4=16px, 5=20px, 6=24px, 7=28px, 8=32px, 9=36px, 10=40px, 11=48px, 12=56px, 13=64px, 14=80px, 15=96px, 16=112px, 17=128px, 18=144px, 19=160px, 20=176px, 21=192px, 22=208px, 23=224px, 24=240px, 25=256px, 26=288px, 27=320px, 28=384px

### Radius
R0=0px, R2=2px, R3=4px, R4=6px, R5=8px, R6=12px, R7=16px, R8=24px, R9=full

### Breakpoints
Desktop: 1024/1440, iPad: 1024/768, Mobile: 360/320, Tablet Android: 600/960


## Components

- action: Anchor Text, Button, Sticky Bottom
- container: Card, Card Dashboard
- content: Body Desktop, Carousel, Compose, Email, Main Title, Title, Title Desktop, Title Mobile
- data-display: Avatar, Avatar Group, Badge, column, List, row, Sorting Table, timeline (unverified)
- disclosure: Accordion
- feedback: Alert, Progress bar, Snackbar, Spinner
- input: Date Picker, input-code, Picker Content, PIN-Outlined, PIN-Underlined, Range Picker, Select Field, Slider, Text Area Inline, Text Area Outline, Text Area Rich Text, Text Field, Time Picker, Upload
- layout: Divider, Spacing
- media: image, Image, Image/Barang, Image/Digital, Image/Jasa, Image/KoleksiDaerah, Image/Menu, Image/Obat, Image/Penyedia
- navigation: Breadcrumbs, Breadcrumbs New, Drop Down New (unverified), Dropdown (unverified), dropdown-items (unverified), Footer/akun-ppn, Header, Mega Menu (unverified), Navbar, Navbar - SPSE KUPPBJ, Navbar - SPSE Penyedia, Navbar - SPSE Pokja, Navbar - SPSE PP, Navbar - SPSE PPK, Navbar Buyer, Navbar Internal, Navbar Portal Inaproc, Navbar Pusat Bantuan, Navbar Pusat Kendali, Navbar Seller, Navbar SIKAP, Pagination, Seller - Admin, Sidebar-Buyer, Stepper (unverified), Tab Bar
- other: Footer/Email Akun PPN, Jenis Barang, Left Content, List Aplikasi Portal INAPROC, Mini Navbar, popup-bg-overlay, Stepper Vertical (unverified), Sticky button evaluasi, Text Mobile
- overlay: Cookies Portal INAPROC, Modal, Modal-Content, Tooltip default, Tooltip icon, Tooltip stepper
- security: Captcha, Captcha/cloudflare, Captcha/google
- selection: Checkbox, Chips, chips/kurir, chips/langsung tempo, chips/official-vendor, chips/status, chips/stok, chips/tkdnbmp, chips/ulasan, chips/UMKK, chips/UMKK/Chips/Lokasi-Zonasi, chips/verified-vendor, LgnCheckbox, Radio Button, Switch Toggle

## Token binding

A value counts as design-system compliant only when the node references the published style. Matching the same HEX or px by hand is not compliance.

- **Color**: assign the Foundation paint style through `fillStyleId` / `strokeStyleId` — for example `Secondary/500`, `Base/Primary`, `Base/Grey`, `Base/Border`, `Base/White`. Never type a HEX/RGB value, and never create a local style that duplicates a Foundation name.
- **Text**: assign the Foundation text style through `textStyleId` — for example `Caption/Large/Semibold`, `Caption/Large/Regular`, `Caption/Small/Regular`, `Body/Large/Bold`. Never override `fontName`, `fontSize`, `lineHeight`, `letterSpacing` or weight manually, even when the numbers match the style.
- **Figma API**: import the published style by key (`figma.importStyleByKeyAsync(key)`) and assign the returned `id` to the node property. Keys live in `design-system/generated/manifest.json` (`paintStyles[].key`, `textStyles[].key`); read them there, never guess. Do not `createPaintStyle()` / `createTextStyle()` copies of Foundation tokens.
- **Audit before reporting**: every text node must have `textStyleId`; every visible fill and stroke must have `fillStyleId` / `strokeStyleId`. Any node that fails is a defect to fix before delivery, and the audit result belongs in the final report.

## Auto layout

Every frame you create, including the outermost container, must be an auto-layout frame. Hand-placed `x`/`y` for flowing content is a defect.

- Set `layoutMode` on the container itself (`VERTICAL` for sections and stacks, `HORIZONTAL` for rows). Never position flowing content with absolute coordinates.
- Express spacing with `paddingTop/Right/Bottom/Left` and `itemSpacing` from the spacing scale. Use `primaryAxisAlignItems = "SPACE_BETWEEN"` for groups pinned to both edges.
- Size with `layoutSizingHorizontal/Vertical` (`FILL` or `HUG`). Use `FIXED` only when the design needs a hard size, such as a 1440 screen frame.
- Set `strokesIncludedInLayout = false` on bordered containers, otherwise a 1px stroke adds 2px to a `HUG` height.
- A fixed-size device/screen frame is the only allowed exception; its content must still be auto layout.
- Audit before reporting: list every frame you created whose `layoutMode` is `"NONE"`. Fix it, or state why it is a fixed device frame.

## Rules

1. Every fill, stroke and text color must be bound to the matching Foundation paint style (`fillStyleId` / `strokeStyleId`), for example `Secondary/500`. A raw HEX/RGB value that merely matches is not compliance. Never approximate, blend or invent a color.
2. Buttons, inputs, tabs, modals, tables and other interactive elements must be instances of a listed component. Use plain frames and text only for layout and copy that has no component.
3. Only use variant properties and options documented in the design system. Never invent a variant; if an option is not listed, ask instead of guessing.
4. Spacing and radius must come from the documented scales above. They are not Figma styles, so apply the exact px values.
5. If a request needs an element with no matching component, stop and report the gap. Do not hand-build a substitute.
6. Never use internal anatomy sets (names starting with a dot) or deprecated copies (`*-old`, `*Testing`). They are excluded from the inventory above.
7. Every text node must use a Foundation text style (`textStyleId`), for example `Caption/Large/Semibold`. Never set family, size, line height or weight manually. Semibold and Bold both render as `bold: true`.
8. If a Figma design-system tool such as `search_design_system` is available, always scope it with both library keys above. If it is not available, use the data above and ask for component keys instead of guessing.
9. When creating instances, use only component keys returned by the Figma tool. This package does not ship per-variant keys yet, so read the key from Figma when a tool requires one. Never guess a key or reuse one from another file.
10. If a requested color, size or spacing value is not listed, pick the closest listed token only when the user accepts it. Otherwise report the value as missing.
11. Do not claim that a Figma or code change happened unless the action was requested, available and completed successfully.
12. An existing screen or reference frame is pattern guidance, not a specification. Copy its structure and component choices, never its content, and never treat it as approval to widen scope or to use components missing from this inventory.
13. Copying a component's values instead of its style is a defect: cloning a node and then hard-coding its color or font does not inherit the token. Re-bind the clone to the Foundation styles, or report it.
14. If Foundation provides the style, use it even when a local style or existing frame looks identical. Local duplicates of Foundation tokens are not allowed.
15. Every frame you create, including the outermost container, must use auto layout with padding, item spacing and `FILL`/`HUG` sizing. Absolute positioning of flowing content is a defect; fixed-size device frames are the only exception.

## Companion skills

If a `skills/` folder ships with this design system, read the relevant skill before working:

- `skills/build-design/SKILL.md` when turning a Figma screen or design image into UI.
- `skills/better-interface/SKILL.md` for a cross-discipline review.
- `skills/better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion` for the specific concern.
- `skills/interface-review/SKILL.md` when reviewing a branch, pull request or uncommitted change.

The skills guide method and quality. The rules and tokens above still decide every component, variant and value. If the folder is absent, continue with the rules above and do not invent skill content.

## Package files

Paths below are relative to this package folder.

- `generated/manifest.json` - machine-readable tokens, components, keys and gaps.
- `generated/foundation-sheet.md` - full token sheet with every variant property.
- `generated/skill.md` - this document, generated from `content.md`.
- `exporter/` - Figma plugin that re-exports the two libraries.

## Known gaps

- Chart has only an internal .Base set. There is no usable chart component, so charts cannot be built from this library without a new component.
- List *new and Chat contain no component sets in the library export; List exists only as a loose component inside Sticky Button *new.
- Dropdown is labelled 'Not Implemented?' and Stepper 'Not Implemented' in the source file. Treat both as unverified.
- Mega Menu is labelled 'Testing'.

## Source of truth

Generated from `2026-12-02 (schema 1)`. Do not edit generated files by hand; change `content.md` or `raw/*.json` and run `npm run ds:build`.
