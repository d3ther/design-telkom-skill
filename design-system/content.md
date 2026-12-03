# INAPROC design system

Build every interface from the INAPROC Figma libraries below. Do not invent components, variants, colors, type styles or spacing. When something is missing, report the gap instead of substituting a lookalike.

Using a token means the node is **linked to the published Foundation style**, not that the pixel value happens to match. A raw HEX fill or a manual `fontSize` is a defect even when it looks identical.

## Libraries

{{LIBRARIES}}

## Tokens

{{TOKENS}}

## Components

{{INVENTORY}}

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

{{GAPS}}

## Source of truth

Generated from `{{VERSION}}`. Do not edit generated files by hand; change `content.md` or `raw/*.json` and run `npm run ds:build`.
