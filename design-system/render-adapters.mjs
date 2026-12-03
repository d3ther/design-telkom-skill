#!/usr/bin/env node
/**
 * Wraps design-system/generated/skill.md in the file format each agent reads.
 *
 * The body is identical everywhere; only the frontmatter and path differ. That keeps one
 * source of truth (design-system/content.md) and removes hand-maintained copies.
 *
 * Usage:
 *   node design-system/render-adapters.mjs           # write design-system/adapters
 *   node design-system/render-adapters.mjs --check   # verify adapters are up to date
 */
import { readFile, writeFile, mkdir, unlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_ROOT = dirname(fileURLToPath(import.meta.url));
const GENERATED = join(PACKAGE_ROOT, "generated");
const OUT_DIR = join(PACKAGE_ROOT, "adapters");
const INSTALL_PATH = join(PACKAGE_ROOT, "INSTALL.md");
const CHECK_ONLY = process.argv.includes("--check");

const errors = [];

/** Files written by older versions of this script. Remove them so installs stay clean. */
const LEGACY_ADAPTERS = ["install.md"];

const DESCRIPTION =
  "Use for every INAPROC interface task: screen, page, form, dashboard, component, Figma frame or UI copy. Supplies the authoritative INAPROC Foundation tokens, the usable component inventory, and the rules that forbid inventing components, variants or values.";

/** Remote Figma MCP server. Clients use different top-level keys, so both are generated. */
const MCP_SERVERS = {
  mcpServers: { figma: { type: "http", url: "https://mcp.figma.com/mcp" } },
};
const VSCODE_MCP = {
  servers: { figma: { type: "http", url: "https://mcp.figma.com/mcp" } },
};

/** Files each major agent reads. Edit this list when a tool changes its convention. */
const ADAPTERS = [
  { path: "AGENTS.md" },
  { path: "CLAUDE.md" },
  {
    path: ".claude/skills/inaproc-design-system/SKILL.md",
    frontmatter: { name: "inaproc-design-system", description: DESCRIPTION },
  },
  {
    path: ".cursor/rules/inaproc-design-system.mdc",
    frontmatter: { description: DESCRIPTION, alwaysApply: true },
  },
  { path: ".github/copilot-instructions.md" },
  { path: "GEMINI.md" },
  { path: ".windsurfrules" },
  { path: ".clinerules" },
  { path: "design-system.md" },
  { path: "INAPROC-design-system.md", content: mergeSection },
  { path: ".mcp.json", content: () => json(MCP_SERVERS) },
  { path: ".cursor/mcp.json", content: () => json(MCP_SERVERS) },
  { path: ".vscode/mcp.json", content: () => json(VSCODE_MCP) },
];

function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function yamlValue(value) {
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  return `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function withFrontmatter(body, frontmatter) {
  if (!frontmatter) return body;
  const lines = Object.entries(frontmatter).map(([key, value]) => `${key}: ${yamlValue(value)}`);
  return `---\n${lines.join("\n")}\n---\n\n${body}`;
}

/** Same rules, but framed for repos that already have their own AGENTS.md/CLAUDE.md. */
function mergeSection({ skill }) {
  return [
    "<!-- Append this file to an existing AGENTS.md or CLAUDE.md, then delete this file. -->",
    "",
    "# INAPROC design system section",
    "",
    "If your repository already has agent instructions, merge everything below this line into them.",
    "Do not keep two copies of the rules.",
    "",
    "---",
    "",
    skill,
  ].join("\n");
}

function installGuide(meta, skillLength) {
  const { components, foundation } = meta.libraries;
  return `# Memasang skill INAPROC

Semua file di \`adapters/\` berasal dari satu sumber: \`generated/skill.md\` (${skillLength} karakter).
Pakai **satu** file yang cocok dengan tool tim, atau salin semuanya kalau tidak yakin.

| Tool | Ambil file |
| --- | --- |
| Codex CLI | \`AGENTS.md\` |
| Claude Code | \`CLAUDE.md\` dan/atau \`.claude/skills/inaproc-design-system/SKILL.md\` |
| Cursor | \`.cursor/rules/inaproc-design-system.mdc\` |
| GitHub Copilot | \`.github/copilot-instructions.md\` (VS Code juga membaca \`.vscode/mcp.json\`) |
| Gemini CLI | \`GEMINI.md\` |
| Windsurf | \`.windsurfrules\` |
| Cline | \`.clinerules\` |
| Lainnya | \`design-system.md\`, lampirkan dengan \`@\` |

## Cara pasang

Dari root repo ini:

\`\`\`bash
node design-system/install.mjs ../repo-tujuan
\`\`\`

Perintah ini menyalin adapter ke root repo tujuan, paket ini ke \`<repo-tujuan>/design-system/\`,
dan skill pendamping ke \`<repo-tujuan>/skills/\` serta \`<repo-tujuan>/.claude/skills/\`.
Tambahkan \`--no-data\` kalau hanya ingin adapter, atau \`--no-skills\` kalau tidak ingin
skill pendamping.

Tanpa \`--force\`, file yang sudah ada dan isinya berbeda akan dilewati supaya \`AGENTS.md\`
atau \`CLAUDE.md\` milik repo tujuan tidak tertimpa. Dalam kasus itu, salin isi
\`INAPROC-design-system.md\` ke file instruksi yang sudah ada lalu hapus file bantuan tersebut.

Atau manual: copy file di atas ke root repo tujuan, pertahankan path relatifnya.
Jangan pernah edit hasil generate; ubah \`content.md\` lalu jalankan \`npm run ds:build\`.

## Skill pendamping

Folder \`skills/\` berisi 10 skill UI/UX dari \`jakubkrehel/skills\` (MIT) yang dipakai app:
\`build-design\`, \`better-interface\`, \`better-accessibility\`, \`better-layout\`,
\`better-writing\`, \`better-typography\`, \`better-colors\`, \`better-ui\`, \`better-motion\`,
dan \`interface-review\`.

- Untuk membuat UI dari Figma/gambar, mulai dari \`skills/build-design/SKILL.md\`.
- Untuk review menyeluruh, mulai dari \`skills/better-interface/SKILL.md\`.
- Semua teks UI Design dalam satu file: \`skills/ui-design.md\`.
- Copywriting: \`skills/copywriting.md\`.

Aturan token dan komponen INAPROC tetap yang utama; skill hanya memandu metode dan kualitas.

## Figma

- Components: ${components.url} (\`${components.fileKey}\`)
- Foundation: ${foundation.url} (\`${foundation.fileKey}\`)

Kedua file adalah published team library. Kalau akun Figma tim belum bisa melihatnya, minta
tim desain mengaktifkan kedua library di file tujuan.

Adapter \`.mcp.json\`, \`.cursor/mcp.json\` dan \`.vscode/mcp.json\` menambahkan Figma MCP resmi
(\`https://mcp.figma.com/mcp\`). Sambungkan akun Figma setelah file dipasang. Kalau tidak ada MCP,
agent tetap bisa memakai token dan aturan dari skill ini, tetapi key instance harus diminta ke
tim desain atau dibaca dari Figma.

## Versi

Dibuat ${meta.generatedAt}, schema ${meta.schemaVersion}.
`;
}

async function main() {
  let skill;
  let meta;
  try {
    skill = await readFile(join(GENERATED, "skill.md"), "utf8");
    meta = JSON.parse(await readFile(join(GENERATED, "meta.json"), "utf8"));
  } catch (error) {
    console.error(`error: run npm run ds:build first (${error.message})`);
    process.exitCode = 1;
    return;
  }

  const context = { skill, meta };
  const files = {};
  for (const adapter of ADAPTERS) {
    const body = adapter.content ? adapter.content(context) : withFrontmatter(skill, adapter.frontmatter);
    files[adapter.path] = { content: body };
  }
  files["install"] = { content: installGuide(meta, skill.length), path: INSTALL_PATH, absolute: true };

  if (CHECK_ONLY) {
    for (const legacy of LEGACY_ADAPTERS) {
      const exists = await readFile(join(OUT_DIR, legacy), "utf8").then(() => true, () => false);
      if (exists) errors.push(`${legacy} is a leftover file. Run: npm run ds:build`);
    }
    for (const [name, file] of Object.entries(files)) {
      const path = file.absolute ? file.path : join(OUT_DIR, name);
      const current = await readFile(path, "utf8").catch(() => "");
      if (current !== file.content) errors.push(`${file.absolute ? "INSTALL.md" : name} is stale. Run: npm run ds:build`);
    }
    report();
    return;
  }

  for (const legacy of LEGACY_ADAPTERS) {
    await unlink(join(OUT_DIR, legacy)).catch(() => {});
  }

  for (const [name, file] of Object.entries(files)) {
    const path = file.absolute ? file.path : join(OUT_DIR, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, file.content, "utf8");
  }

  const count = Object.keys(files).length;
  console.log(`adapters              ${count} files from ${skill.length} char body`);
  report();
}

function report() {
  if (errors.length) {
    for (const message of errors) console.error(`error: ${message}`);
    process.exitCode = 1;
    return;
  }
  console.log("agent adapters are up to date");
}

await main();
