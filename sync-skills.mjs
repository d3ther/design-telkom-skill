#!/usr/bin/env node
/**
 * Vendors the upstream UI/UX skills used by the app into skills/.
 *
 * Source: https://github.com/jakubkrehel/skills (MIT)
 * Pinned commit keeps every teammate on the same text and makes the build reproducible.
 *
 * Usage:
 *   node sync-skills.mjs           # download and write skills/
 *   node sync-skills.mjs --check   # verify the local copy matches the pinned commit
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "skills");
const REPO = "jakubkrehel/skills";
const COMMIT = "672ae44ace6aaed65b86cbb1e2fd6fbea0e79578";
const CHECK_ONLY = process.argv.includes("--check");

/** Order matches the UI Design skill list in the app. */
const SKILLS = [
  "better-interface",
  "better-accessibility",
  "better-layout",
  "better-writing",
  "better-typography",
  "better-colors",
  "better-ui",
  "better-motion",
  "build-design",
  "interface-review",
];

/** Copywriting uses one upstream skill. */
const BUNDLES = [
  { file: "ui-design.md", title: "INAPROC UI Design skills", skills: SKILLS },
  {
    file: "copywriting.md",
    title: "INAPROC Copywriting skills",
    guide: "spse-tone-of-voice.md",
    skills: ["better-writing"],
  },
];

const API = `https://api.github.com/repos/${REPO}`;
const RAW = `https://raw.githubusercontent.com/${REPO}/${COMMIT}`;

/** Prepended to every bundle so the skills never float free of the generated design system. */
const DESIGN_SYSTEM_CONTRACT = [
  "## INAPROC design system (read first)",
  "",
  "These skills do not replace the design system. Before applying any skill below:",
  "",
  "1. Read `../design-system/generated/skill.md` (from the repo root: `design-system/generated/skill.md`). It holds the authoritative libraries, tokens, component inventory, variant guidance and rules.",
  "2. Use `../design-system/generated/manifest.json` for exact names and keys, and `../design-system/generated/foundation-sheet.md` for variant properties.",
  "3. Every color, type style, spacing value, radius and component instance must come from those files. If a skill recommends something they do not contain, report the gap instead of substituting.",
  "4. If the design-system files are absent, ask for them. Do not invent tokens, components or variants.",
  "",
  "Skills guide method and quality. The design system decides the values.",
].join("\n");
const errors = [];

async function get(url, accept = "application/vnd.github+json") {
  const response = await fetch(url, {
    headers: { Accept: accept, "User-Agent": "lkpp-design-harness" },
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
  return response;
}

async function text(url) {
  return (await get(url, "text/plain")).text();
}

function frontmatterField(source, field) {
  const block = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const line = block.match(new RegExp(`^${field}:\\s*(.+)$`, "m"))?.[1] ?? "";
  return line.replace(/^["']|["']$/g, "").trim();
}

/** Keep sibling reference links working when a skill is inlined into one bundle. */
function rewriteLinks(source, skill) {
  return source.replace(/\]\(([A-Za-z0-9._-]+\.md)(#[^)]+)?\)/g, (_, file, hash = "") => `](${skill}/${file}${hash})`);
}

function compare(errorsList, path, content, label) {
  return readFile(path, "utf8").then(
    (current) => {
      if (current !== content) errorsList.push(`${label} is stale. Run: node sync-skills.mjs`);
    },
    () => errorsList.push(`${label} is missing. Run: node sync-skills.mjs`),
  );
}

async function main() {
  const tree = await (await get(`${API}/git/trees/${COMMIT}?recursive=1`)).json();
  if (tree.truncated) throw new Error("GitHub tree response was truncated");
  const commit = await (await get(`${API}/commits/${COMMIT}`)).json();
  const commitDate = commit.commit?.author?.date ?? "";

  const paths = tree.tree
    .filter((entry) => entry.type === "blob" && SKILLS.some((name) => entry.path.startsWith(`skills/${name}/`)))
    .map((entry) => entry.path);
  if (!paths.length) throw new Error("No skill files found at the pinned commit");

  const contents = new Map();
  for (let index = 0; index < paths.length; index += 8) {
    const batch = paths.slice(index, index + 8);
    const results = await Promise.all(
      batch.map(async (path) => ({ path, content: await text(`${RAW}/${path}`) })),
    );
    for (const result of results) contents.set(result.path, result.content);
  }

  for (const name of SKILLS) {
    if (!contents.has(`skills/${name}/SKILL.md`)) throw new Error(`Missing SKILL.md for ${name}`);
  }

  const license = await text(`${RAW}/LICENSE`);
  const manifest = {
    schemaVersion: 1,
    repository: `https://github.com/${REPO}`,
    commit: COMMIT,
    commitDate,
    license: "MIT",
    skills: SKILLS.map((name) => {
      const source = contents.get(`skills/${name}/SKILL.md`);
      const files = paths
        .filter((path) => path.startsWith(`skills/${name}/`))
        .map((path) => ({
          path: path.slice(`skills/${name}/`.length),
          bytes: Buffer.byteLength(contents.get(path), "utf8"),
        }));
      return {
        name,
        description: frontmatterField(source, "description"),
        bytes: files.reduce((total, file) => total + file.bytes, 0),
        files,
      };
    }),
  };

  const source = {
    schemaVersion: 1,
    repository: `https://github.com/${REPO}`,
    commit: COMMIT,
    commitDate,
    license: "MIT",
    copyright: "Copyright (c) 2026 Jakub Krehel",
    syncedBy: "sync-skills.mjs",
  };

  const bundles = {};
  for (const bundle of BUNDLES) {
    const guide = bundle.guide
      ? (await readFile(join(ROOT, bundle.guide), "utf8")).replace(/\r\n/g, "\n").trim()
      : "";
    if (bundle.guide && !guide) throw new Error(`Empty guide: ${bundle.guide}`);
    const parts = bundle.skills.map((name) => {
      const skillSource = contents.get(`skills/${name}/SKILL.md`);
      return [
        `# GitHub skill: ${name}`,
        `Source: https://github.com/${REPO}/blob/${COMMIT}/skills/${name}/SKILL.md`,
        "",
        rewriteLinks(skillSource, name).trim(),
      ].join("\n");
    });
    bundles[bundle.file] = [
      `<!-- Generated by sync-skills.mjs from ${REPO}@${COMMIT}. Do not edit. -->`,
      `# ${bundle.title}`,
      DESIGN_SYSTEM_CONTRACT,
      ...(guide ? [guide] : []),
      ...parts,
    ].join("\n\n");
  }

  const readme = `# Companion UI/UX skills

Vendored from [${REPO}](https://github.com/${REPO}) at commit \`${COMMIT}\` (${commitDate}).
Licensed MIT, copyright (c) 2026 Jakub Krehel. See \`LICENSE\` in this folder.

These are the skills the app loads for UI Design and Copywriting. Do not edit them by hand.
From the harness repository root, run \`node sync-skills.mjs\` to update, or change \`COMMIT\`
in that script to upgrade. \`node sync-skills.mjs --check\` verifies the local copy.

## Pakai

- UI baru dari Figma/gambar: baca \`build-design/SKILL.md\`.
- Review menyeluruh: \`better-interface/SKILL.md\`, lalu skill domain yang relevan.
- Review perubahan/branch: \`interface-review/SKILL.md\`.
- Copy INAPROC: \`copywriting.md\` memuat panduan SPSE dari \`../spse-tone-of-voice.md\` dan metode \`better-writing\`.
- Semua teks UI Design dalam satu file: \`ui-design.md\` (besar; baca hanya kalau perlu).
- Semua teks Copywriting dalam satu file: \`copywriting.md\`.

Aturan INAPROC (token, komponen, varian) tetap ada di \`../design-system/generated/skill.md\`.
`;

  const files = new Map();
  for (const [path, content] of contents) {
    files.set(path.replace(/^skills\//, ""), content);
  }
  files.set("LICENSE", license);
  files.set("SOURCE.json", `${JSON.stringify(source, null, 2)}\n`);
  files.set("manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
  files.set("README.md", readme);
  for (const [name, content] of Object.entries(bundles)) files.set(name, content);

  const total = [...files.values()].reduce((sum, content) => sum + Buffer.byteLength(content, "utf8"), 0);

  if (CHECK_ONLY) {
    for (const [path, content] of files) {
      await compare(errors, join(OUT, path), content, path);
    }
    if (errors.length) {
      for (const message of errors) console.error(`error: ${message}`);
      process.exitCode = 1;
      return;
    }
    console.log(`skills are up to date (${files.size} files, ${Math.round(total / 1024)} KB)`);
    return;
  }

  await mkdir(OUT, { recursive: true });
  for (const name of SKILLS) await rm(join(OUT, name), { recursive: true, force: true });
  for (const [path, content] of files) {
    const target = join(OUT, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, "utf8");
  }

  console.log(`skills                ${SKILLS.length} skills, ${files.size} files, ${Math.round(total / 1024)} KB`);
  console.log(`pinned commit         ${COMMIT}`);
}

await main();
