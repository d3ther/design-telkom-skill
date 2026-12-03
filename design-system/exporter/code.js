/**
 * INAPROC design system exporter.
 *
 * Run this plugin once in each master file:
 *   - INAPROC - Master - Foundation  -> produces design-system/raw/foundation.json
 *   - INAPROC - Master - Component   -> produces design-system/raw/components.json
 *
 * The plugin detects which file it is open in from figma.fileKey, so there is nothing
 * to switch. After downloading, replace the matching file under design-system/raw/ and run:
 *   npm run ds:build
 */

const FOUNDATION_FILE_KEY = "kkQ5CjAPFeE3u2SSEc6m4g";
const COMPONENT_FILE_KEY = "6n8NW5YqAgaE4rKDQrq4Kx";

/** Pages that hold tooling, not product components. */
const EXCLUDED_PAGES = ["Annotation", "Misc", "Template", "Introduction", "Cover", "Chat"];

/**
 * Spacing and radius are documented on the Foundation "Spacer & Radius" page, not stored
 * as styles, so they cannot be read reliably from the plugin API. Keep them in sync here
 * when that page changes.
 */
const SPACING = [
  [0, "1px", 1], [1, "0.25rem", 4], [2, "0.5rem", 8], [3, "0.75rem", 12], [4, "1rem", 16],
  [5, "1.25rem", 20], [6, "1.5rem", 24], [7, "1.75rem", 28], [8, "2rem", 32], [9, "2.25rem", 36],
  [10, "2.5rem", 40], [11, "3rem", 48], [12, "3.5rem", 56], [13, "4rem", 64], [14, "5rem", 80],
  [15, "6rem", 96], [16, "7rem", 112], [17, "8rem", 128], [18, "9rem", 144], [19, "10rem", 160],
  [20, "11rem", 176], [21, "12rem", 192], [22, "13rem", 208], [23, "14rem", 224], [24, "15rem", 240],
  [25, "16rem", 256], [26, "18rem", 288], [27, "20rem", 320], [28, "24rem", 384],
];

const RADIUS = [
  ["Radius - 0", "0rem", 0], ["Radius - 2", "0.125rem", 2], ["Radius - 3", "0.25rem", 4],
  ["Radius - 4", "0.375rem", 6], ["Radius - 5", "0.5rem", 8], ["Radius - 6", "0.75rem", 12],
  ["Radius - 7", "1rem", 16], ["Radius - 8", "1.5rem", 24], ["Radius - 9", "9999px", 9999],
];

function toHex(color) {
  return `#${[color.r, color.g, color.b]
    .map((channel) => Math.round(channel * 255).toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
}

function firstSolid(paints) {
  const solid = (paints || []).find((paint) => paint.type === "SOLID" && paint.visible !== false);
  return solid || null;
}

async function exportFoundation() {
  const [paintStyles, textStyles, effectStyles, gridStyles] = await Promise.all([
    figma.getLocalPaintStylesAsync(),
    figma.getLocalTextStylesAsync(),
    figma.getLocalEffectStylesAsync(),
    figma.getLocalGridStylesAsync(),
  ]);

  const paint = paintStyles.map((style) => {
    const solid = firstSolid(style.paints);
    const row = [
      style.name,
      style.key,
      solid ? "SOLID" : "OTHER",
      solid ? toHex(solid.color) : "",
      solid ? Math.round((solid.opacity ?? 1) * 100) / 100 : 1,
    ];
    if (style.description) row.push(style.description);
    return row;
  });

  const text = textStyles.map((style) => [
    style.name,
    style.key,
    style.fontName.family,
    style.fontName.style,
    style.fontSize,
    style.lineHeight.unit === "PIXELS" ? style.lineHeight.value : null,
    style.letterSpacing.unit === "PIXELS" ? Math.round(style.letterSpacing.value * 100) / 100 : 0,
    style.textCase === "UPPER" || style.textCase === "LOWER" || style.textCase === "TITLE" ? style.textCase : "",
    style.textDecoration === "UNDERLINE" ? "UNDERLINE" : "",
  ]);

  const effect = effectStyles.map((style) => [
    style.name,
    style.key,
    style.effects
      .filter((effectItem) => effectItem.type === "DROP_SHADOW" || effectItem.type === "INNER_SHADOW")
      .map((effectItem) => [
        effectItem.type,
        effectItem.offset.x,
        effectItem.offset.y,
        effectItem.radius,
        effectItem.spread ?? 0,
        toHex(effectItem.color),
        Math.round((effectItem.color.a ?? 1) * 100) / 100,
      ]),
  ]);

  const grid = gridStyles.map((style) => [
    style.name,
    style.key,
    style.layoutGrids.map((layout) => [
      layout.pattern,
      layout.sectionSize ? null : layout.count ?? null,
      layout.gutterSize ?? null,
      layout.offset ?? null,
      layout.sectionSize ?? null,
    ]),
  ]);

  return {
    fileKey: figma.fileKey,
    exportedAt: new Date().toISOString().slice(0, 10),
    variables: {
      collections: [],
      note: "Filled by hand if the Foundation file ever publishes Variables.",
    },
    paint,
    text,
    effect,
    grid,
    spacing: SPACING,
    radius: RADIUS,
    notes: [
      "Radius step names do not match their pixel values in the source file (Radius - 3 is 4px). Keep the documented name and the pixel value together.",
      "Spacing is a strict 4px increment system above step 0.",
      "Base/* styles are the semantic layer components actually use for surfaces, borders, dividers and text.",
    ],
  };
}

async function exportComponents() {
  const pages = [];

  for (const page of figma.root.children) {
    if (EXCLUDED_PAGES.some((name) => page.name.includes(name))) continue;

    const sets = [];
    for (const node of page.findAll((item) => item.type === "COMPONENT_SET")) {
      if (node.name.startsWith(".")) continue;
      if (node.name.toLowerCase().includes("-old")) continue;

      const definitions = node.componentPropertyDefinitions || {};
      const properties = Object.keys(definitions)
        .filter((property) => definitions[property].type === "VARIANT")
        .map((property) => [property, definitions[property].variantOptions.slice(0, 10)]);

      let defaultVariant = "";
      try {
        if (node.defaultVariant) defaultVariant = node.defaultVariant.name;
      } catch {
        defaultVariant = "";
      }

      sets.push([node.name, node.id, node.key, node.children.length, defaultVariant, properties]);
    }

    const loose = [];
    for (const node of page.findAll((item) => item.type === "COMPONENT")) {
      if (node.name.startsWith(".")) continue;
      if (node.parent && node.parent.type === "COMPONENT_SET") continue;
      loose.push([node.name, node.id, node.key]);
    }

    const excluded = [];
    for (const node of page.findAll((item) => item.type === "COMPONENT_SET" || item.type === "COMPONENT")) {
      const isSet = node.type === "COMPONENT_SET";
      if (isSet ? !node.name.startsWith(".") : (node.parent && node.parent.type === "COMPONENT_SET")) continue;
      excluded.push([node.name, node.key]);
    }

    if (sets.length || loose.length || excluded.length) pages.push([page.name, sets, loose, excluded]);
  }

  return {
    fileKey: figma.fileKey,
    exportedAt: new Date().toISOString().slice(0, 10),
    pages,
    gaps: [],
  };
}

async function main() {
  try {
    let payload;
    if (figma.fileKey === FOUNDATION_FILE_KEY) payload = await exportFoundation();
    else if (figma.fileKey === COMPONENT_FILE_KEY) payload = await exportComponents();
    else {
      figma.closePlugin(`This file is not a known INAPROC master file (${figma.fileKey || "no file key"}).`);
      return;
    }
    figma.ui.postMessage({ type: "payload", payload });
  } catch (error) {
    figma.ui.postMessage({ type: "error", message: String(error && error.message ? error.message : error) });
  }
}

figma.showUI(__html__, { width: 460, height: 360 });
figma.ui.onmessage = (message) => {
  if (message && message.type === "close") figma.closePlugin();
};

main();
