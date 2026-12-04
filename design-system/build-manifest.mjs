#!/usr/bin/env node
/**
 * Compiles the raw Figma export in design-system/raw into the portable design system package:
 *
 *   design-system/generated/manifest.json         full, machine-readable design system
 *   design-system/generated/meta.json             library keys, counts, schema version
 *   design-system/generated/foundation-sheet.md   full token sheet for reference
 *   design-system/generated/foundation-core.md    compact token sheet
 *   design-system/generated/core-sheet.ts         typed string for the app
 *   design-system/generated/skill.md              universal skill body (all tools)
 *   design-system/generated/skill-body.ts         the same body as a TS constant
 *
 * Usage:
 *   node design-system/build-manifest.mjs           # write artifacts
 *   node design-system/build-manifest.mjs --check   # verify artifacts are up to date
 *
 * Raw files are produced either by the exporter plugin (design-system/exporter) or by
 * design-system/raw/*.json committed alongside this script. The script never calls Figma,
 * so it runs offline and is safe in CI.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_ROOT = dirname(fileURLToPath(import.meta.url));
const RAW = join(PACKAGE_ROOT, "raw");
const OUT_DIR = join(PACKAGE_ROOT, "generated");
const CONTENT_PATH = join(PACKAGE_ROOT, "content.md");
const CHECK_ONLY = process.argv.includes("--check");

const SCHEMA_VERSION = 1;

/** foundation-core.md must stay well inside the per-request context budget. */
const CORE_BUDGET = 8000;
/** The portable skill is inlined by agents with no file access, so keep it compact. */
const SKILL_BUDGET = 12000;

const errors = [];
const warnings = [];

const KEY_PATTERN = /^[0-9a-f]{40}$/i;

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

/** Tokens the component library actually uses as the semantic surface layer. */
const SEMANTIC_COLORS = new Set([
  "Base/Primary",
  "Base/Grey",
  "Base/Black",
  "Base/White",
  "Base/Card",
  "Base/Border",
  "Base/Divider",
  "Base/BG Disabled",
  "Base/Placeholder & Disabled",
  "Base/Popup BG",
]);

/** Curated intent metadata. Keep this list short: it drives retrieval, it is not documentation. */
const COMPONENT_META = {
  Accordion: { category: "disclosure", keywords: ["accordion", "expand", "collapse", "faq", "detail"] },
  Alert: { category: "feedback", keywords: ["alert", "banner", "inline message", "notice", "peringatan"] },
  "Anchor Text": { category: "action", keywords: ["link", "anchor", "inline link", "tautan"] },
  Avatar: { category: "data-display", keywords: ["avatar", "profile photo", "user photo", "initials"] },
  "Avatar Group": { category: "data-display", keywords: ["avatar group", "participants", "collaborators"] },
  Badge: { category: "data-display", keywords: ["badge", "tag", "status label", "count"] },
  Button: { category: "action", keywords: ["button", "cta", "action", "submit", "tombol", "simpan", "kirim", "batal"] },
  "Breadcrumbs New": { category: "navigation", keywords: ["breadcrumb", "breadcrumbs", "hierarchy"] },
  Breadcrumbs: { category: "navigation", keywords: ["breadcrumb", "breadcrumbs", "hierarchy"] },
  Card: { category: "container", keywords: ["card", "product card", "tile", "kartu", "produk", "daftar produk", "item"] },
  "Card Dashboard": { category: "container", keywords: ["card", "dashboard card", "stat card", "metric"] },
  Carousel: { category: "content", keywords: ["carousel", "slider gallery", "banner rotator"] },
  Captcha: { category: "security", keywords: ["captcha", "challenge", "bot check"] },
  "Captcha/google": { category: "security", keywords: ["captcha", "recaptcha", "google captcha"] },
  "Captcha/cloudflare": { category: "security", keywords: ["captcha", "cloudflare", "turnstile"] },
  Checkbox: { category: "selection", keywords: ["checkbox", "check", "centang", "multi select"] },
  LgnCheckbox: { category: "selection", keywords: ["checkbox", "check", "centang"] },
  Chips: { category: "selection", keywords: ["chip", "filter chip", "tag input", "chips"] },
  "Date Picker": { category: "input", keywords: ["date picker", "calendar", "tanggal", "date input"] },
  "Range Picker": { category: "input", keywords: ["date range", "range picker", "periode"] },
  Divider: { category: "layout", keywords: ["divider", "separator", "line", "garis"] },
  Spacing: { category: "layout", keywords: ["spacer", "spacing", "gap", "jarak"] },
  Dropdown: { category: "navigation", keywords: ["dropdown", "menu", "popover", "select menu"] },
  "dropdown-items": { category: "navigation", keywords: ["dropdown item", "menu item"] },
  "Drop Down New": { category: "navigation", keywords: ["dropdown", "menu", "popover"] },
  Compose: { category: "content", keywords: ["email compose", "compose", "email"] },
  Email: { category: "content", keywords: ["email", "email template", "notification email"] },
  "input-code": { category: "input", keywords: ["pin", "otp", "verification code", "kode"] },
  "PIN-Outlined": { category: "input", keywords: ["pin", "otp", "verification code"] },
  "PIN-Underlined": { category: "input", keywords: ["pin", "otp", "verification code"] },
  Image: { category: "media", keywords: ["image", "photo", "gambar", "thumbnail", "aspect ratio"] },
  "Mega Menu": { category: "navigation", keywords: ["mega menu", "megamenu", "navigation panel"] },
  Modal: { category: "overlay", keywords: ["modal", "dialog", "popup", "pop up", "konfirmasi"] },
  "Modal-Content": { category: "overlay", keywords: ["modal content", "dialog body"] },
  Navbar: { category: "navigation", keywords: ["navbar", "navigation bar", "header", "top navigation"] },
  "Navbar Buyer": { category: "navigation", keywords: ["navbar buyer", "buyer navigation"] },
  "Navbar Seller": { category: "navigation", keywords: ["navbar seller", "seller navigation"] },
  Pagination: { category: "navigation", keywords: ["pagination", "paging", "page numbers", "halaman"] },
  "Progress bar": { category: "feedback", keywords: ["progress", "progress bar", "loading progress"] },
  "Radio Button": { category: "selection", keywords: ["radio", "radio button", "single choice"] },
  "Select Field": { category: "input", keywords: ["select", "select field", "combobox", "dropdown input"] },
  "Seller - Admin": { category: "navigation", keywords: ["sidebar", "side navigation", "admin menu"] },
  "Sidebar-Buyer": { category: "navigation", keywords: ["sidebar", "side navigation", "buyer menu"] },
  Slider: { category: "input", keywords: ["slider", "range input", "range slider"] },
  Snackbar: { category: "feedback", keywords: ["snackbar", "toast", "notification toast", "notifikasi", "pemberitahuan"] },
  Spinner: { category: "feedback", keywords: ["spinner", "loading indicator", "loader"] },
  "Switch Toggle": { category: "selection", keywords: ["switch", "toggle", "on off"] },
  "Tab Bar": { category: "navigation", keywords: ["tab", "tabs", "tab bar", "segmented control"] },
  column: { category: "data-display", keywords: ["table column", "column header", "cell", "tabel", "table"] },
  row: { category: "data-display", keywords: ["table row", "row header", "tabel", "table"] },
  "Sorting Table": { category: "data-display", keywords: ["sort", "sorting table", "table sort"] },
  "Text Area Outline": { category: "input", keywords: ["textarea", "text area", "multiline", "catatan"] },
  "Text Area Rich Text": { category: "input", keywords: ["textarea", "rich text", "editor"] },
  "Text Area Inline": { category: "input", keywords: ["textarea", "inline text area"] },
  "Text Field": { category: "input", keywords: ["text field", "input", "search field", "form field", "input text"] },
  "Tooltip default": { category: "overlay", keywords: ["tooltip", "hint", "tool tip"] },
  "Tooltip icon": { category: "overlay", keywords: ["tooltip", "info icon", "hint"] },
  "Tooltip stepper": { category: "overlay", keywords: ["tooltip", "onboarding", "walkthrough"] },
  Stepper: { category: "navigation", keywords: ["stepper", "wizard", "multi step", "progress steps"] },
  timeline: { category: "data-display", keywords: ["timeline", "stepper dot", "progress dot"] },
  Title: { category: "content", keywords: ["title", "page title", "heading"] },
  "Main Title": { category: "content", keywords: ["hero title", "main title", "page heading"] },
  "Footer/akun-ppn": { category: "navigation", keywords: ["footer", "footnote", "legal"] },
  "Sticky Bottom": { category: "action", keywords: ["sticky action", "fixed bottom bar", "floating bar"] },
  List: { category: "data-display", keywords: ["list", "list item", "rows"] },
  Upload: { category: "input", keywords: ["upload", "file upload", "uploader", "unggah", "drag drop", "berkas", "dokumen"] },
  "Time Picker": { category: "input", keywords: ["time picker", "time input", "jam"] },
  "Cookies Portal INAPROC": { category: "overlay", keywords: ["cookie banner", "consent", "privacy banner"] },
};

const STATUS_OVERRIDES = {
  "✅ Dropdown (Not Implemented?)": "unverified",
  "✅ Stepper (Not Implemented)": "unverified",
  "✅Mega Menu (Testing)": "unverified",
};

/** Category fallback for families that share a prefix but are not worth naming one by one. */
function inferCategory(name, explicit) {
  if (explicit) return explicit;
  const lower = name.toLowerCase();
  if (lower.startsWith("chips/") || lower.includes("chip")) return "selection";
  if (lower.startsWith("image/") || lower === "image") return "media";
  if (lower.startsWith("navbar") || lower.startsWith("header")) return "navigation";
  if (lower.startsWith("title") || lower.startsWith("body ")) return "content";
  if (lower.startsWith("picker content")) return "input";
  return "other";
}

const COMPONENT_FILE_URL = "https://www.figma.com/design/6n8NW5YqAgaE4rKDQrq4Kx/INAPROC---Master---Component";
const FOUNDATION_FILE_URL = "https://www.figma.com/design/kkQ5CjAPFeE3u2SSEc6m4g/INAPROC---Master---Foundation";

/** Published library keys. The exporter cannot read these, so they are pinned here. */
const LIBRARY_KEYS = {
  "6n8NW5YqAgaE4rKDQrq4Kx":
    "lk-a4867f7738e7e893a882abcc9dd3df1635200f7d10dbefe7a3df0fb9533c831b941bce37081d1b15a5a510ed4087aa3145c7bb2f42cc780ca43079488e095e2f",
  kkQ5CjAPFeE3u2SSEc6m4g:
    "lk-e8f0325993c8f000be89486c0982c28219eaae8f95455e9b9c3f53e784e3a7ae1ac5b56698443914ebb6e27e77ae20a3de9518159faa5bd82b40483bb8c6c856",
};

function toHexChannel(value) {
  return Math.round(value * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}

function elevationToCss(effects) {
  return effects
    .map(([, x, y, blur, spread, color, alpha]) => {
      const rgba =
        alpha === 1
          ? color
          : `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, ${alpha})`;
      return `${x}px ${y}px ${blur}px ${spread}px ${rgba}`;
    })
    .join(", ");
}

function slugKeywords(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter((word) => word.length > 2 && !["the", "and", "new", "updated"].includes(word));
}

function buildColors(rows) {
  const seen = new Map();
  return rows.map(([name, key, type, hex, alpha, description]) => {
    if (!KEY_PATTERN.test(key)) fail(`color "${name}" has an invalid style key: ${key}`);
    if (!/^#[0-9A-F]{6}$/.test(hex)) fail(`color "${name}" has an invalid hex: ${hex}`);
    if (seen.has(name)) fail(`duplicate color style name: ${name}`);
    seen.set(name, true);
    const family = name.includes("/") ? name.split("/")[0] : "Base";
    return {
      name,
      key,
      type,
      hex,
      alpha,
      family,
      description: description ?? null,
      semantic: SEMANTIC_COLORS.has(name),
      css: alpha === 1 ? hex : `rgb(${parseInt(hex.slice(1, 3), 16)} ${parseInt(hex.slice(3, 5), 16)} ${parseInt(hex.slice(5, 7), 16)} / ${Math.round(alpha * 100)}%)`,
    };
  });
}

function buildText(rows) {
  const seen = new Set();
  return rows.map(([name, key, family, style, fontSize, lineHeight, letterSpacing, textCase, textDecoration]) => {
    if (!KEY_PATTERN.test(key)) fail(`text style "${name}" has an invalid key: ${key}`);
    if (seen.has(name)) fail(`duplicate text style name: ${name}`);
    seen.add(name);
    const scope = name.startsWith("Mobile/") ? "mobile" : "desktop";
    return {
      name,
      key,
      family,
      style,
      fontSize,
      lineHeight,
      letterSpacing,
      textCase: textCase || null,
      textDecoration: textDecoration || null,
      scope,
      group: name.split("/")[name.startsWith("Mobile/") ? 1 : 0],
    };
  });
}

function buildComponents(raw) {
  const components = [];
  const doNotUse = [];
  const seenKeys = new Set();

  for (const [page, sets, loose, excluded] of raw.pages) {
    const status = STATUS_OVERRIDES[page] ?? "canonical";

    for (const [name, nodeId, key, variantCount, defaultVariant, properties] of sets) {
      if (!KEY_PATTERN.test(key)) fail(`component set "${name}" (${page}) has an invalid key: ${key}`);
      if (seenKeys.has(key)) warn(`duplicate component set key for "${name}" in ${page}`);
      seenKeys.add(key);
      const meta = COMPONENT_META[name] ?? {};
      components.push({
        name,
        kind: "set",
        page,
        nodeId,
        key,
        variantCount,
        defaultVariant: defaultVariant || null,
        properties: (properties ?? []).map(([property, options]) => ({ property, options })),
        category: inferCategory(name, meta.category),
        keywords: meta.keywords ?? slugKeywords(name),
        status,
        url: `${COMPONENT_FILE_URL}?node-id=${nodeId.replace(":", "-")}`,
      });
    }

    for (const [name, nodeId, key] of loose) {
      if (!KEY_PATTERN.test(key)) fail(`component "${name}" (${page}) has an invalid key: ${key}`);
      if (seenKeys.has(key)) warn(`duplicate component key for "${name}" in ${page}`);
      seenKeys.add(key);
      const meta = COMPONENT_META[name] ?? {};
      components.push({
        name,
        kind: "component",
        page,
        nodeId,
        key,
        variantCount: 1,
        defaultVariant: null,
        properties: [],
        category: inferCategory(name, meta.category),
        keywords: meta.keywords ?? slugKeywords(name),
        status,
        url: `${COMPONENT_FILE_URL}?node-id=${nodeId.replace(":", "-")}`,
      });
    }

    for (const [name, key] of excluded) {
      doNotUse.push({
        name,
        page,
        key,
        reason: name.startsWith(".") ? "internal anatomy set" : /-old|old$/i.test(name) ? "superseded copy" : "excluded by source",
      });
    }
  }

  const sorted = components.sort((a, b) => a.name.localeCompare(b.name));
  return { components: sorted, doNotUse };
}

function buildManifest(foundation, componentsRaw) {
  const EXPECTED = { foundation: "kkQ5CjAPFeE3u2SSEc6m4g", components: "6n8NW5YqAgaE4rKDQrq4Kx" };
  if (foundation.fileKey !== EXPECTED.foundation) fail(`foundation.json is from file ${foundation.fileKey}, expected ${EXPECTED.foundation}`);
  if (componentsRaw.fileKey !== EXPECTED.components) fail(`components.json is from file ${componentsRaw.fileKey}, expected ${EXPECTED.components}`);

  const colors = buildColors(foundation.paint);
  const text = buildText(foundation.text);
  const elevation = foundation.effect.map(([name, key, effects]) => {
    if (!KEY_PATTERN.test(key)) fail(`effect style "${name}" has an invalid key: ${key}`);
    return { name, key, effects: effects.map(([type, x, y, blur, spread, color, alpha]) => ({ type, x, y, blur, spread, color, alpha })), css: elevationToCss(effects) };
  });

  const grid = foundation.grid.map(([name, key, layouts]) => {
    if (!KEY_PATTERN.test(key)) fail(`grid style "${name}" has an invalid key: ${key}`);
    const breakpoint = name.match(/(\d{3,4})\s*[xX×]/);
    return {
      name,
      key,
      platform: name.split("/")[0],
      width: breakpoint ? Number(breakpoint[1]) : null,
      layouts: layouts.map(([pattern, sections, gutter, offset, sectionSize]) => ({ pattern, sections, gutter, offset, sectionSize })),
    };
  });

  const spacing = foundation.spacing.map(([step, rem, px]) => ({ step, rem, px }));
  const radius = foundation.radius.map(([name, rem, px]) => ({ name, rem, px }));

  for (let i = 1; i < spacing.length; i += 1) {
    if (spacing[i].px % 4 !== 0) warn(`spacing step ${spacing[i].step} (${spacing[i].px}px) is not a multiple of 4`);
  }

  const { components, doNotUse } = buildComponents(componentsRaw);

  const hexIndex = {};
  for (const color of colors) {
    const bucket = (hexIndex[color.hex] ??= []);
    bucket.push(color.name);
  }

  return {
    generatedAt: foundation.exportedAt ?? new Date().toISOString().slice(0, 10),
    source: {
      components: {
        fileKey: componentsRaw.fileKey,
        libraryKey: componentsRaw.libraryKey || LIBRARY_KEYS[componentsRaw.fileKey] || "",
        url: COMPONENT_FILE_URL,
      },
      foundation: {
        fileKey: foundation.fileKey,
        libraryKey: foundation.libraryKey || LIBRARY_KEYS[foundation.fileKey] || "",
        url: FOUNDATION_FILE_URL,
      },
    },
    tokens: {
      color: colors,
      text,
      elevation,
      grid,
      spacing,
      radius,
    },
    indexes: {
      colorNamesByHex: hexIndex,
    },
    components,
    doNotUse,
    gaps: componentsRaw.gaps ?? [],
    notes: foundation.notes ?? [],
  };
}

function renderTextColors(manifest, heading) {
  const textColors = [
    ["Primary text", "Base/Primary", "Tertiary/500"],
    ["Secondary text", "Base/Secondary", "Tertiary/300"],
  ];
  return [
    `${heading} Text color bindings`,
    ...textColors.map(([role, previous, name]) => {
      const style = manifest.tokens.color.find((entry) => entry.name === name);
      if (!style) throw new Error(`Missing Foundation text color: ${name}`);
      return `- ${role} (\`${previous}\`) → \`${name}\` (${style.css}).`;
    }),
    "",
    "For new or recolored text, bind the exact paint style via `fillStyleId`. Keep `textStyleId` and link/status colors separate.",
    "",
  ].join("\n");
}

function renderTokenSections(manifest, level) {
  const { color, text, elevation, grid, spacing, radius } = manifest.tokens;
  const h = "#".repeat(level);
  const lines = [];

  lines.push(`${h} Other semantic colors`);
  for (const item of color.filter((entry) => entry.semantic && entry.name !== "Base/Primary")) {
    lines.push(`- ${item.name} = ${item.css}`);
  }
  lines.push("");

  lines.push(renderTextColors(manifest, h), "");

  lines.push(`${h} Brand and status ramps`);
  const families = new Map();
  for (const item of color) {
    if (item.semantic || item.family === "Section") continue;
    const step = item.name.split("/")[1];
    if (step !== "500" && step !== "50" && step !== "900") continue;
    if (!families.has(item.family)) families.set(item.family, []);
    families.get(item.family).push(`${step} ${item.css}`);
  }
  for (const [family, values] of families) lines.push(`- ${family}: ${values.join(", ")}`);
  lines.push("");

  lines.push(`${h} Text styles (desktop)`);
  for (const item of text) {
    if (item.scope !== "desktop") continue;
    if (item.textDecoration) continue;
    if (!/(Regular|Semibold|Bold)$/.test(item.name)) continue;
    lines.push(`- ${item.name} = ${item.fontSize}/${item.lineHeight}`);
  }
  lines.push("");

  lines.push(`${h} Mobile text styles`);
  for (const item of text) {
    if (item.scope !== "mobile") continue;
    if (item.textDecoration) continue;
    if (!/(Regular|Semibold|Bold)$/.test(item.name)) continue;
    lines.push(`- ${item.name} = ${item.fontSize}/${item.lineHeight}`);
  }
  lines.push("");

  lines.push(`${h} Elevation`);
  lines.push(elevation.map((item) => item.name).join(", "));
  lines.push("");

  lines.push(`${h} Spacing steps (4px system)`);
  lines.push(spacing.map((item) => `${item.step}=${item.px}px`).join(", "));
  lines.push("");

  lines.push(`${h} Radius`);
  lines.push(radius.map((item) => `${item.name.replace("Radius - ", "R")}=${item.px === 9999 ? "full" : `${item.px}px`}`).join(", "));
  lines.push("");

  lines.push(`${h} Breakpoints`);
  const breakpoints = new Map();
  for (const item of grid) {
    const family = item.name.split("/")[0].trim();
    const width = String(item.width ?? "?");
    if (!breakpoints.has(family)) breakpoints.set(family, new Set());
    breakpoints.get(family).add(width);
  }
  lines.push(
    [...breakpoints.entries()]
      .map(([family, widths]) => `${family}: ${[...widths].join("/")}`)
      .join(", "),
  );
  lines.push("");

  return lines.join("\n");
}

function renderFoundationCore(manifest) {
  return [
    "# INAPROC Foundation - core tokens",
    "",
    "Use these exact style names. Never invent a value or a variant.",
    "Font family is Open Sans for every style. Treat Semibold and Bold as bold: true in the design tree.",
    "",
    renderTokenSections(manifest, 2),
  ].join("\n");
}

/** Grouped component inventory used by every agent adapter. */
function renderInventory(manifest) {
  const groups = new Map();
  for (const component of manifest.components) {
    const label = component.status === "canonical" ? component.name : `${component.name} (unverified)`;
    if (!groups.has(component.category)) groups.set(component.category, []);
    groups.get(component.category).push(label);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, names]) => `- ${category}: ${names.join(", ")}`)
    .join("\n");
}

function renderLibraries(manifest) {
  const { components, foundation } = manifest.source;
  return [
    `- Components: ${components.url}`,
    `  fileKey ${components.fileKey}`,
    `  libraryKey ${components.libraryKey}`,
    `- Foundation: ${foundation.url}`,
    `  fileKey ${foundation.fileKey}`,
    `  libraryKey ${foundation.libraryKey}`,
    "",
    "Both are published team libraries. If your Figma account cannot see them, ask the design team to enable them in the target file.",
  ].join("\n");
}

/** Strip export checkmarks so the prompt reads as plain statements. */
function cleanGap(gap) {
  return String(gap)
    .replace(/[\u2705\u2714\u2713]\s*/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function renderSkill(template, manifest) {
  const version = `${manifest.generatedAt} (schema ${SCHEMA_VERSION})`;
  return template
    .replace("{{LIBRARIES}}", renderLibraries(manifest))
    .replace("{{TOKENS}}", renderTokenSections(manifest, 3))
    .replace("{{INVENTORY}}", renderInventory(manifest))
    .replace(
      "{{GAPS}}",
      manifest.gaps.length ? manifest.gaps.map((gap) => `- ${cleanGap(gap)}`).join("\n") : "- None recorded.",
    )
    .replace("{{VERSION}}", version);
}

function renderMeta(manifest) {
  return {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: manifest.generatedAt,
    libraries: {
      components: { name: "INAPROC - Master - Component", ...manifest.source.components },
      foundation: { name: "INAPROC - Master - Foundation", ...manifest.source.foundation },
    },
    counts: {
      colors: manifest.tokens.color.length,
      textStyles: manifest.tokens.text.length,
      elevations: manifest.tokens.elevation.length,
      grids: manifest.tokens.grid.length,
      components: manifest.components.length,
      excluded: manifest.doNotUse.length,
    },
  };
}

function renderSheet(manifest) {
  const { color, text, elevation, grid, spacing, radius } = manifest.tokens;
  const lines = [];
  lines.push("# INAPROC Foundation tokens", "");
  lines.push("Every value here is an existing Figma style. Use the exact name. Do not invent values.");
  lines.push("Spacing and radius are documented in the Foundation file but are not styles, so they cannot be imported by key.", "");

  lines.push("## Color styles", "");
  const families = new Map();
  for (const item of color) {
    if (!families.has(item.family)) families.set(item.family, []);
    families.get(item.family).push(item);
  }
  for (const [family, items] of families) {
    lines.push(`**${family}**`);
    lines.push(items.map((item) => `${item.name.split("/").slice(1).join("/")} ${item.css}`).join(" | "));
    lines.push("");
  }

  lines.push(renderTextColors(manifest, "##"), "");

  lines.push("## Text styles", "");
  const desktop = text.filter((item) => item.scope === "desktop");
  const mobile = text.filter((item) => item.scope === "mobile");
  lines.push("Desktop:");
  for (const item of desktop) {
    lines.push(`- ${item.name} - ${item.fontSize}/${item.lineHeight}${item.textDecoration === "UNDERLINE" ? " underline" : ""}`);
  }
  lines.push("");
  lines.push("Mobile:");
  for (const item of mobile) {
    lines.push(`- ${item.name} - ${item.fontSize}/${item.lineHeight}`);
  }
  lines.push("");

  lines.push("## Elevation", "");
  for (const item of elevation) lines.push(`- ${item.name} - ${item.css}`);
  lines.push("");

  lines.push("## Spacing (4px system)", "");
  lines.push(spacing.map((item) => `${item.step}:${item.px}px`).join(" | "));
  lines.push("");

  lines.push("## Radius", "");
  lines.push(radius.map((item) => `${item.name.replace("Radius - ", "R")}:${item.px === 9999 ? "full" : `${item.px}px`}`).join(" | "));
  lines.push("");

  lines.push("## Grids", "");
  for (const item of grid) {
    const layout = item.layouts[0] ?? {};
    lines.push(`- ${item.name} - gutter ${layout.gutter ?? "-"}${layout.sectionSize ? `, column ${layout.sectionSize}` : ""}${layout.offset ? `, margin ${layout.offset}` : ""}`);
  }
  lines.push("");

  lines.push("## Components", "");
  lines.push("Use an instance of one of these. If nothing matches, report the gap instead of drawing a replacement.", "");
  for (const item of manifest.components) {
    const variants = item.properties
      .map((property) => `${property.property}: ${property.options.join("|")}`)
      .join("; ");
    lines.push(`- ${item.name}${item.status !== "canonical" ? ` [${item.status}]` : ""}${variants ? ` - ${variants}` : ""}`);
  }
  lines.push("");

  if (manifest.gaps.length) {
    lines.push("## Known gaps", "");
    for (const gap of manifest.gaps) lines.push(`- ${cleanGap(gap)}`);
    lines.push("");
  }

  return lines.join("\n");
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    fail(`cannot read ${path}: ${error.message}`);
    return null;
  }
}

async function main() {
  const foundation = await readJson(join(RAW, "foundation.json"));
  const componentsRaw = await readJson(join(RAW, "components.json"));
  if (!foundation || !componentsRaw) return report();

  let template;
  try {
    template = await readFile(CONTENT_PATH, "utf8");
  } catch (error) {
    fail(`cannot read ${CONTENT_PATH}: ${error.message}`);
    return report();
  }

  const manifest = buildManifest(foundation, componentsRaw);
  const meta = renderMeta(manifest);
  const sheet = renderSheet(manifest);
  const core = renderFoundationCore(manifest);
  const skill = renderSkill(template, manifest);

  if (/\{\{[A-Z]+\}\}/.test(skill)) {
    fail("skill.md still contains unresolved {{PLACEHOLDER}} tokens. Check design-system/content.md.");
  }
  if (core.length > CORE_BUDGET) {
    warn(`foundation-core.md is ${core.length} chars, over the ${CORE_BUDGET} char prompt budget`);
  }
  if (skill.length > SKILL_BUDGET) {
    warn(`skill.md is ${skill.length} chars, over the ${SKILL_BUDGET} char inline budget`);
  }

  const generatedHeader = "// Generated by design-system/build-manifest.mjs. Do not edit by hand.\n";
  const files = {
    "manifest.json": `${JSON.stringify(manifest, null, 2)}\n`,
    "meta.json": `${JSON.stringify(meta, null, 2)}\n`,
    "foundation-sheet.md": sheet,
    "foundation-core.md": core,
    "core-sheet.ts": `${generatedHeader}export const FOUNDATION_CORE_SHEET = ${JSON.stringify(core)};\n`,
    "skill.md": skill,
    "skill-body.ts": `${generatedHeader}export const DESIGN_SYSTEM_SKILL = ${JSON.stringify(skill)};\n`,
  };

  if (CHECK_ONLY) {
    for (const [name, content] of Object.entries(files)) {
      const current = await readFile(join(OUT_DIR, name), "utf8").catch(() => "");
      if (current !== content) fail(`${name} is stale. Run: npm run ds:build`);
    }
    return report();
  }

  await mkdir(OUT_DIR, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    await writeFile(join(OUT_DIR, name), content, "utf8");
  }

  console.log(`manifest.json         ${manifest.tokens.color.length} colors, ${manifest.tokens.text.length} text styles, ${manifest.tokens.elevation.length} elevations, ${manifest.tokens.grid.length} grids`);
  console.log(`components            ${manifest.components.length} usable, ${manifest.doNotUse.length} excluded`);
  console.log(`foundation-sheet.md   ${sheet.length} chars`);
  console.log(`foundation-core.md    ${core.length} chars`);
  console.log(`skill.md              ${skill.length} chars`);
  report();
}

function report() {
  for (const message of warnings) console.warn(`warn: ${message}`);
  if (errors.length) {
    for (const message of errors) console.error(`error: ${message}`);
    process.exitCode = 1;
    return;
  }
  console.log("design system artifacts are valid");
}

await main();
