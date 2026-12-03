# INAPROC design system package

One source of truth for INAPROC interface work: the Foundation tokens and the usable
component inventory from two published Figma team libraries, compiled into files any agent
can read. The app and every generated agent adapter use the same text, so a teammate without
this platform gets the same rules.

## Libraries

| Role | File | fileKey | libraryKey |
| --- | --- | --- | --- |
| Components | INAPROC - Master - Component | `6n8NW5YqAgaE4rKDQrq4Kx` | `lk-a4867f77…095e2f` |
| Foundation | INAPROC - Master - Foundation | `kkQ5CjAPFeE3u2SSEc6m4g` | `lk-e8f03259…c6c856` |

Both are published team libraries and subscribe to each other. Full keys live in
`generated/meta.json`.

## Quick start for a teammate

Requirements: Node 20 or newer. There are no dependencies to install.

From a clone of this repo, install the adapters into the repo where the work happens:

```bash
node design-system/install.mjs ../my-repo
```

This copies the files each agent reads (`AGENTS.md`, `CLAUDE.md`, Cursor rules, Copilot
instructions, `GEMINI.md`, Windsurf/Cline rules, MCP config) into the target repo, the
package itself into `<target>/design-system/`, and the companion UI/UX skills into
`<target>/skills/` plus `<target>/.claude/skills/`. Existing files are never overwritten
unless you pass `--force`. Use `--no-data` to skip the package and `--no-skills` to skip the
companion skills. If `AGENTS.md` or `CLAUDE.md` already exists, merge
`INAPROC-design-system.md` into it and delete the helper file.

If you only want the package in another repo, copy the whole `design-system/` folder and run:

```bash
node design-system/install.mjs .
```

Then connect the Figma MCP server if your tool supports it. `adapters/.mcp.json`,
`adapters/.cursor/mcp.json` and `adapters/.vscode/mcp.json` already point at
`https://mcp.figma.com/mcp`. Without MCP, the token and component rules still work, but
instance keys must come from Figma or the design team.

See `INSTALL.md` for the per-tool table.

## What an agent receives

`generated/skill.md` (about 7.5 KB) contains, in this order:

- both Figma URLs, file keys and library keys,
- every semantic color token and the 50/500/900 anchors of each brand/status ramp,
- all desktop and mobile text styles,
- elevation, spacing, radius and breakpoint scales,
- the usable component inventory grouped by category,
- 11 rules that forbid invented tokens, components and variants,
- the known gaps.

The same body is wrapped with the frontmatter each tool expects in `adapters/`.

## Companion skills

The harness vendors the ten UI/UX skills the app uses for UI Design, from
`jakubkrehel/skills` at a pinned commit (MIT, see `../skills/LICENSE`):

- `build-design` for turning a Figma screen or image into UI,
- `better-interface`, `better-accessibility`, `better-layout`, `better-writing`,
  `better-typography`, `better-colors`, `better-ui`, `better-motion` for the domain checks,
- `interface-review` for reviewing a branch or change.

Individual skills live in `../skills/<name>/` with their reference files. Two bundles are
generated for agents that read one file: `../skills/ui-design.md` and
`../skills/copywriting.md`. Both start with a design-system contract that points back to
`generated/skill.md`, `generated/manifest.json` and `generated/foundation-sheet.md`, so the
skills cannot drift from the INAPROC tokens and components.

## Layout

| Path | Purpose |
| --- | --- |
| `raw/foundation.json` | Raw export of Foundation paint, text, effect and grid styles, plus spacing and radius. |
| `raw/components.json` | Raw export of usable component sets and loose components, plus excluded nodes and gaps. |
| `build-manifest.mjs` | Offline compiler. Validates keys, hex values and duplicates. Never calls Figma. |
| `content.md` | The only hand-edited rule/token template. |
| `generated/manifest.json` | Machine-readable tokens, components, keys, indexes and gaps. |
| `generated/meta.json` | Schema version, generation date, library keys and counts. |
| `generated/foundation-sheet.md` | Full token sheet, including every variant property. |
| `generated/foundation-core.md` | Compact token sheet for prompt injection (about 2.3 KB). |
| `generated/skill.md` | Portable skill text used by every adapter. |
| `generated/skill-body.ts` | The same text as a TypeScript constant. |
| `generated/core-sheet.ts` | Compact token sheet as a TypeScript constant. |
| `src/index.ts` | Typed lookups: `getColor`, `requireColor`, `describeColor`, `getTextStyle`, `describeTextStyle`, `describeElevation`, `getComponent`, `getComponentByKey`, `searchComponents`, `isDoNotUse`, `getComponentGaps`. |
| `render-adapters.mjs` | Wraps `skill.md` in the file format of each agent. |
| `install.mjs` | Copies `adapters/` into another repo without clobbering existing files. |
| `exporter/` | Figma development plugin that re-exports the two master files. |
| `../skills/` (harness root) | Vendored UI/UX skills and the `ui-design.md` / `copywriting.md` bundles. |
| `../sync-skills.mjs` (harness root) | Re-downloads the pinned skills and regenerates the bundles. |
| `lib/design-system/index.ts` (repo root) | Thin re-export shim so app imports keep working. |

## Regenerate

```bash
npm run ds:build   # compile raw -> generated, then render adapters
npm run ds:check   # fail if either step is stale (use in CI)
npx tsc --noEmit   # app type check
```

`build-manifest.mjs` fails when a style or component key is not a 40-character hex string,
when a color hex is malformed, when a style name is duplicated, or when a raw file comes from
the wrong Figma file. It warns when the core sheet exceeds 8,000 chars or `skill.md` exceeds
12,000 chars, because both are injected into model context.

## Re-syncing from Figma

1. Run `exporter/` as a development plugin in **INAPROC - Master - Foundation** and download
   `foundation.json` to `raw/foundation.json`.
2. Run it in **INAPROC - Master - Component** and download `components.json` to
   `raw/components.json`.
3. Run `npm run ds:build`, then `npm run ds:check` and `npx tsc --noEmit`.

The plugin picks the export shape from `figma.fileKey`, so there is nothing to toggle. It
cannot read Variables (Foundation publishes none) and cannot derive the documented
spacing/radius scale, so those arrays are pinned in `exporter/code.js`. Update them there if
the "Spacer & Radius" page changes.

## Using the data from TypeScript

`src/index.ts` imports JSON, so a consuming project needs `resolveJsonModule: true` (this repo
already has it). From inside this repo:

```ts
import { DESIGN_SYSTEM_SKILL, describeColor, getComponent, searchComponents } from "./design-system/src";
```

From a repo where `design-system/` was copied in, adjust the relative path. If your toolchain
cannot import JSON, read `generated/manifest.json` directly instead of using `src/`.

## Design decisions

- **Compile once, inject per request.** Live-fetching Foundation every turn hits the 32k
  context ceiling, the 12-reference cap and Figma rate limits.
- **Store name and key.** Names drive reasoning; keys drive `importStyleByKeyAsync` and
  `importComponentSetByKeyAsync`.
- **Exclude tooling pages.** `Annotation`, `Misc`, `Template`, `Introduction`, `Cover` and
  `Chat` contain 200+ internal variants and break the 48 KB tool-result limit.
- **Keep deprecated nodes.** They are recorded in `doNotUse` so the app can explain why a
  layer must not be used (`Badge-old`, `Checkbox-old`, `anchor text-old`, `*Testing`, `*old`).
- **Mark unverified sets.** `Dropdown` ("Not Implemented?"), `Stepper` ("Not Implemented") and
  `Mega Menu` ("Testing") are exported with `status: "unverified"`.
- **Pointer first, inline fallback.** Adapters are short; agents with file access read
  `generated/manifest.json`, agents without it still get the full rules inline.

## Known gaps

- **Chart** has only an internal `.Base` set; there is no usable chart component.
- **List** exists only as a loose component inside `Sticky Button *new`; `List *new` and
  `Chat` export no component sets.
- **No per-variant keys.** Creating an instance requires a variant key, not a component-set
  key. Those keys are read live from Figma; `variants.json` is not shipped yet.
- **Spacing and radius are documentation, not Variables.** Foundation publishes 0 variable
  collections, so they cannot be imported by key. Publishing them as Variables would let the
  app bind them instead of hard-coding px.
- **Enable both libraries** in any target design file, otherwise instances cannot be placed.
- **Dropdown, Stepper and Mega Menu** need a status decision before production use.

## Sharing

The package contains internal component names, token values and library keys. Keep the repo
private, and confirm with the design team whether the token data may be redistributed before
publishing it. The code (`.mjs`, `.ts`) and the token data have different licensing needs.
