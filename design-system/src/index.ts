import manifestJson from "../generated/manifest.json";
import metaJson from "../generated/meta.json";
import { FOUNDATION_CORE_SHEET } from "../generated/core-sheet";
import { DESIGN_SYSTEM_SKILL } from "../generated/skill-body";

export type DesignSystemLibrary = {
  name?: string;
  url: string;
  fileKey: string;
  libraryKey: string;
};

export type DesignSystemMeta = {
  schemaVersion: number;
  generatedAt: string;
  libraries: { components: DesignSystemLibrary; foundation: DesignSystemLibrary };
  counts: {
    colors: number;
    textStyles: number;
    elevations: number;
    grids: number;
    components: number;
    excluded: number;
  };
};

export type ColorToken = {
  name: string;
  key: string;
  type: string;
  hex: string;
  alpha: number;
  family: string;
  description: string | null;
  semantic: boolean;
  css: string;
};

export type TextToken = {
  name: string;
  key: string;
  family: string;
  style: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textCase: string | null;
  textDecoration: string | null;
  scope: "desktop" | "mobile";
  group: string;
};

export type ElevationToken = {
  name: string;
  key: string;
  effects: { type: string; x: number; y: number; blur: number; spread: number; color: string; alpha: number }[];
  css: string;
};

export type GridToken = {
  name: string;
  key: string;
  platform: string;
  width: number | null;
  layouts: { pattern: string; sections: number | null; gutter: number | null; offset: number | null; sectionSize: number | null }[];
};

export type SpacingToken = { step: number; rem: string; px: number };
export type RadiusToken = { name: string; rem: string; px: number };

export type ComponentProperty = { property: string; options: string[] };

export type ComponentEntry = {
  name: string;
  kind: "set" | "component";
  page: string;
  nodeId: string;
  key: string;
  variantCount: number;
  defaultVariant: string | null;
  properties: ComponentProperty[];
  category: string;
  keywords: string[];
  status: "canonical" | "unverified";
  url: string;
};

export type DoNotUseEntry = { name: string; page: string; key: string; reason: string };

export type DesignSystemManifest = {
  generatedAt: string;
  source: {
    components: { fileKey: string; libraryKey: string; url: string };
    foundation: { fileKey: string; libraryKey: string; url: string };
  };
  tokens: {
    color: ColorToken[];
    text: TextToken[];
    elevation: ElevationToken[];
    grid: GridToken[];
    spacing: SpacingToken[];
    radius: RadiusToken[];
  };
  indexes: { colorNamesByHex: Record<string, string[]> };
  components: ComponentEntry[];
  doNotUse: DoNotUseEntry[];
  gaps: string[];
  notes: string[];
};

export const manifest = manifestJson as unknown as DesignSystemManifest;

/** Library file keys and published library keys, shared by every consumer. */
export const meta = metaJson as unknown as DesignSystemMeta;

export const libraries = meta.libraries;

export const schemaVersion = meta.schemaVersion;

/** Rules, tokens and inventory shared by the app and every generated agent adapter. */
export { DESIGN_SYSTEM_SKILL };

/** Human-facing component names that do not match the Figma layer name. */
const COMPONENT_ALIASES: Record<string, string> = {
  buttons: "Button",
  "button group": "Button",
  tooltip: "Tooltip default",
  "tool tip": "Tooltip default",
  tooltips: "Tooltip default",
  toast: "Snackbar",
  notification: "Snackbar",
  notifications: "Snackbar",
  "text input": "Text Field",
  input: "Text Field",
  textfield: "Text Field",
  textbox: "Text Field",
  textarea: "Text Area Outline",
  "text area": "Text Area Outline",
  combobox: "Select Field",
  select: "Select Field",
  "date range picker": "Range Picker",
  avatar: "Avatar",
  breadcrumb: "Breadcrumbs New",
  breadcrumbs: "Breadcrumbs New",
  tabs: "Tab Bar",
  tab: "Tab Bar",
  toggle: "Switch Toggle",
  switch: "Switch Toggle",
  dialog: "Modal",
  popup: "Modal",
  "navigation bar": "Navbar",
  navbar: "Navbar",
  "side navigation": "Seller - Admin",
  table: "column",
  "data table": "column",
  uploader: "Upload",
  upload: "Upload",
  "file upload": "Upload",
  chip: "Chips",
  chips: "Chips",
  "progress bar": "Progress bar",
  "loading spinner": "Spinner",
  loader: "Spinner",
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function normalizeHex(value: string) {
  const trimmed = value.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

const colorByName = new Map(manifest.tokens.color.map((token) => [normalize(token.name), token]));
const textByName = new Map(manifest.tokens.text.map((token) => [normalize(token.name), token]));
const elevationByName = new Map(manifest.tokens.elevation.map((token) => [normalize(token.name), token]));
const componentByName = new Map(manifest.components.map((component) => [normalize(component.name), component]));
const componentByKey = new Map(manifest.components.map((component) => [component.key, component]));
const doNotUseByKey = new Map(manifest.doNotUse.map((entry) => [entry.key, entry]));

const searchIndex = manifest.components.map((component) => ({
  component,
  haystack: [component.name, component.page, ...component.keywords].join(" ").toLowerCase(),
}));

/** Resolve a Figma paint style by name, tolerating case, spaces and dashes. */
export function getColor(name: string): ColorToken | undefined {
  return colorByName.get(normalize(name));
}

/** Use when a spec names a color. Throws instead of silently inventing a value. */
export function requireColor(name: string): ColorToken {
  const token = getColor(name);
  if (token) return token;
  const suggestion = manifest.tokens.color.find((entry) => normalize(entry.name).includes(normalize(name)));
  throw new Error(
    `Unknown color token "${name}". ${suggestion ? `Did you mean "${suggestion.name}"?` : "No INAPROC Foundation paint style matches. Report the gap instead of inventing a color."}`,
  );
}

/** Reverse lookup: which Foundation styles use this hex value. */
export function getColorNamesForHex(hex: string): string[] {
  return manifest.indexes.colorNamesByHex[normalizeHex(hex)] ?? [];
}

/** True when a hex is an existing Foundation style value. */
export function isKnownHex(hex: string): boolean {
  return getColorNamesForHex(hex).length > 0;
}

export function getTextStyle(name: string): TextToken | undefined {
  return textByName.get(normalize(name));
}

export function requireTextStyle(name: string): TextToken {
  const token = getTextStyle(name);
  if (token) return token;
  throw new Error(`Unknown text style "${name}". Use a Body/*, Caption/* or Heading/* style from the manifest; do not invent one.`);
}

export function getElevation(name: string): ElevationToken | undefined {
  return elevationByName.get(normalize(name));
}

export function getComponent(name: string): ComponentEntry | undefined {
  const direct = componentByName.get(normalize(name));
  if (direct) return direct;
  const alias = COMPONENT_ALIASES[name.trim().toLowerCase()];
  return alias ? componentByName.get(normalize(alias)) : undefined;
}

export function getComponentByKey(key: string): ComponentEntry | undefined {
  return componentByKey.get(key);
}

/** True when a layer is an internal anatomy set or superseded copy. */
export function isDoNotUse(key: string): boolean {
  return doNotUseByKey.has(key);
}

export function getDoNotUse(key: string): DoNotUseEntry | undefined {
  return doNotUseByKey.get(key);
}

/** Ranked component lookup for a free-text request. */
export function searchComponents(query: string, limit = 8): ComponentEntry[] {
  const normalizedQuery = normalize(query);
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 2);
  if (!terms.length) return [];

  const scored = searchIndex
    .map(({ component, haystack }) => {
      let score = 0;
      if (normalize(component.name) === normalizedQuery) score += 10;
      for (const term of terms) {
        if (component.name.toLowerCase().includes(term)) score += 4;
        else if (component.keywords.some((keyword) => keyword.toLowerCase().includes(term))) score += 3;
        else if (haystack.includes(term)) score += 1;
      }
      if (component.status !== "canonical") score -= 1;
      return { component, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.component.name.localeCompare(b.component.name));

  return scored.slice(0, limit).map((entry) => entry.component);
}

/** Compact token sheet sized for prompt injection. */
export function getFoundationSheet(): string {
  return FOUNDATION_CORE_SHEET;
}

/**
 * Turn a raw hex into the Foundation style name a designer would use.
 * Returns `#RRGGBB (no Foundation token)` when the value is not a published style.
 */
export function describeColor(hex: string, alpha = 1): string {
  const names = getColorNamesForHex(hex);
  if (!names.length) return `${normalizeHex(hex)} (no Foundation token)`;

  const precise = names.filter((name) => Math.abs((getColor(name)?.alpha ?? 1) - alpha) <= 0.02);
  const pool = precise.length ? precise : names;
  const ranked = [...pool].sort((a, b) => {
    const baseA = a.startsWith("Base/") ? 0 : 1;
    const baseB = b.startsWith("Base/") ? 0 : 1;
    return baseA - baseB || a.length - b.length || a.localeCompare(b);
  });
  const name = ranked[0];
  const token = getColor(name);
  const suffix = alpha < 1 && token && Math.abs(token.alpha - alpha) > 0.02 ? ` at ${Math.round(alpha * 100)}% opacity` : "";
  return `${name} ${token?.css ?? normalizeHex(hex)}${suffix}`;
}

/** Match a rendered text style back to a Foundation text style name. */
export function describeTextStyle(input: {
  fontSize?: number;
  lineHeightPx?: number;
  fontWeight?: number;
  fontFamily?: string;
  textDecoration?: string;
}): string | null {
  const weightToStyle: Record<number, string> = { 400: "Regular", 600: "SemiBold", 700: "Bold", 300: "Light", 500: "Medium" };
  const weight = input.fontWeight ? weightToStyle[input.fontWeight] : undefined;
  const underline = input.textDecoration === "UNDERLINE";

  const candidates = manifest.tokens.text.filter((token) => {
    if (input.fontSize && token.fontSize !== Math.round(input.fontSize)) return false;
    if (input.lineHeightPx && Math.abs(token.lineHeight - input.lineHeightPx) > 0.6) return false;
    if (underline !== (token.textDecoration === "UNDERLINE")) return false;
    if (weight && !underline && token.style.toLowerCase() !== weight.toLowerCase()) return false;
    return true;
  });
  if (!candidates.length) return null;

  const preferred = candidates.find((token) => token.scope === "desktop") ?? candidates[0];
  return `${preferred.name} (${preferred.fontSize}/${preferred.lineHeight})`;
}

export type RawEffect = {
  type?: string;
  visible?: boolean;
  radius?: number;
  spread?: number;
  offset?: { x?: number; y?: number };
  color?: { r?: number; g?: number; b?: number; a?: number };
};

function effectSignature(effect: RawEffect) {
  const color = effect.color;
  if (!color || typeof color.r !== "number" || typeof color.g !== "number" || typeof color.b !== "number") return null;
  const hex = `#${[color.r, color.g, color.b].map((channel) => Math.round(channel * 255).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  return {
    type: effect.type ?? "DROP_SHADOW",
    x: Math.round(effect.offset?.x ?? 0),
    y: Math.round(effect.offset?.y ?? 0),
    blur: Math.round(effect.radius ?? 0),
    spread: Math.round(effect.spread ?? 0),
    hex,
    alpha: Math.round((color.a ?? 1) * 100) / 100,
  };
}

/** Match rendered shadows back to an Elevation style name. */
export function describeElevation(effects: RawEffect[]): string | null {
  const visible = effects.filter((effect) => effect.visible !== false && effect.type !== "BACKGROUND_BLUR");
  const signatures = visible.map(effectSignature).filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  if (!signatures.length) return null;

  for (const token of manifest.tokens.elevation) {
    if (token.effects.length !== signatures.length) continue;
    const matches = token.effects.every((expected, index) => {
      const actual = signatures[index];
      return (
        actual &&
        expected.type === actual.type &&
        expected.x === actual.x &&
        expected.y === actual.y &&
        expected.blur === actual.blur &&
        expected.spread === actual.spread &&
        expected.alpha === actual.alpha &&
        expected.color.toUpperCase() === actual.hex
      );
    });
    if (matches) return token.name;
  }
  return null;
}

/** Full token + component sheet, for reference and debugging. */
export function getFoundationSource() {
  return manifest.source;
}

export function getComponentGaps(): string[] {
  return manifest.gaps;
}
