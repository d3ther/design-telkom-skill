#!/usr/bin/env node
/**
 * Installs the INAPROC design system into another repository.
 *
 *   node design-system/install.mjs ../my-repo
 *   node design-system/install.mjs ../my-repo --no-data
 *   node design-system/install.mjs ../my-repo --no-skills
 *   node design-system/install.mjs ../my-repo --force
 *
 * Three things are copied:
 *   1. the agent adapters (AGENTS.md, CLAUDE.md, rules, MCP config) into the repo root;
 *   2. the package itself into <repo>/design-system, so the manifest paths in the skill work;
 *   3. the companion UI/UX skills into <repo>/skills and <repo>/.claude/skills.
 *
 * Existing files are left alone unless --force is passed. That way an AGENTS.md or CLAUDE.md
 * that already has project instructions is never overwritten.
 */
import { copyFile, mkdir, readFile, readdir, stat } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ADAPTERS = join(HERE, "adapters");
const SKILLS_SOURCE = resolve(HERE, "..", "skills");
/** Old generated docs that must never land in a consumer repo. */
const EXCLUDE = new Set(["install.md"]);
/** Only copied when an existing AGENTS.md/CLAUDE.md blocks the full adapter. */
const MERGE_HELPER = "INAPROC-design-system.md";
/** Package entries copied into <target>/design-system. */
const DATA_ENTRIES = [
  "generated",
  "raw",
  "src",
  "adapters",
  "content.md",
  "build-manifest.mjs",
  "render-adapters.mjs",
  "install.mjs",
  "package.json",
  "README.md",
  "INSTALL.md",
];

const args = process.argv.slice(2);
const force = args.includes("--force");
const withData = !args.includes("--no-data");
const withSkills = !args.includes("--no-skills");
const withClaudeSkills = withSkills && !args.includes("--no-claude-skills");
const target = args.find((arg) => !arg.startsWith("--"));

if (!target) {
  console.error("usage: node design-system/install.mjs <target-directory> [--no-data] [--no-skills] [--no-claude-skills] [--force]");
  process.exit(1);
}

const targetRoot = resolve(target);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function copyFileSafely(source, destination) {
  if (resolve(source) === resolve(destination)) return "same";
  if (await exists(destination)) {
    if (!force) {
      const [a, b] = await Promise.all([readFile(source), readFile(destination)]);
      if (a.equals(b)) return "same";
      return "skipped";
    }
  }
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
  return "copied";
}

async function copyTree(sourceRoot, destinationRoot, filter) {
  const result = { copied: [], skipped: [] };
  for (const source of await walk(sourceRoot)) {
    const relativePath = relative(sourceRoot, source);
    if (filter && !filter(relativePath)) continue;
    const destination = join(destinationRoot, relativePath);
    const status = await copyFileSafely(source, destination);
    if (status === "same") continue;
    result[status].push(relative(targetRoot, destination));
  }
  return result;
}

async function main() {
  const dirStat = await stat(targetRoot).catch(() => null);
  if (!dirStat || !dirStat.isDirectory()) {
    console.error(`error: ${targetRoot} is not a directory`);
    process.exit(1);
  }

  const adapters = await copyTree(ADAPTERS, targetRoot, (path) => !EXCLUDE.has(path) && path !== MERGE_HELPER);

  let data = { copied: [], skipped: [] };
  if (withData) {
    const packageRoot = join(targetRoot, "design-system");
    for (const entry of DATA_ENTRIES) {
      const source = join(HERE, entry);
      if (!(await exists(source))) continue;
      const entryStat = await stat(source);
      if (entryStat.isDirectory()) {
        const result = await copyTree(source, join(packageRoot, entry));
        data.copied.push(...result.copied);
        data.skipped.push(...result.skipped);
      } else {
        const destination = join(packageRoot, entry);
        const status = await copyFileSafely(source, destination);
        if (status !== "same") data[status].push(relative(targetRoot, destination));
      }
    }
  }

  let skills = { copied: [], skipped: [], dirs: 0 };
  let claudeSkills = { copied: [], skipped: [] };
  if (withSkills) {
    if (await exists(SKILLS_SOURCE)) {
      skills = await copyTree(SKILLS_SOURCE, join(targetRoot, "skills"));
      const entries = await readdir(SKILLS_SOURCE, { withFileTypes: true });
      const skillDirs = [];
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const source = join(SKILLS_SOURCE, entry.name);
        if (!(await exists(join(source, "SKILL.md")))) continue;
        skillDirs.push(entry.name);
        if (!withClaudeSkills) continue;
        const result = await copyTree(source, join(targetRoot, ".claude", "skills", entry.name));
        claudeSkills.copied.push(...result.copied);
        claudeSkills.skipped.push(...result.skipped);
      }
      skills.dirs = skillDirs.length;
    } else {
      console.log("note: skills/ was not found next to design-system; companion skills skipped.");
    }
  }

  const needsMerge = adapters.skipped.some((file) => /^(AGENTS|CLAUDE)\.md$/.test(file));
  if (needsMerge) {
    const source = join(ADAPTERS, MERGE_HELPER);
    const destination = join(targetRoot, MERGE_HELPER);
    const status = await copyFileSafely(source, destination);
    if (status !== "same") adapters[status].push(relative(targetRoot, destination));
  }

  const copied = adapters.copied.length + data.copied.length + skills.copied.length + claudeSkills.copied.length;
  const skipped = adapters.skipped.length + data.skipped.length + skills.skipped.length + claudeSkills.skipped.length;
  console.log(`installed ${copied} file(s) into ${targetRoot}`);
  for (const file of [...adapters.copied, ...data.copied]) console.log(`  + ${file}`);
  if (skills.copied.length) console.log(`  + skills/ (${skills.dirs} skills, ${skills.copied.length} files)`);
  if (claudeSkills.copied.length) console.log(`  + .claude/skills/ (${claudeSkills.copied.length} files)`);
  if (skipped) {
    console.log(`\nskipped ${skipped} existing file(s) that differ:`);
    for (const file of [...adapters.skipped, ...data.skipped]) console.log(`  = ${file}`);
    const skillSkipped = skills.skipped.length + claudeSkills.skipped.length;
    if (skillSkipped) console.log(`  = ${skillSkipped} skill file(s)`);
    console.log("\nRe-run with --force to overwrite them, or merge by hand.");
  }
  if (needsMerge) {
    console.log("Merge INAPROC-design-system.md into your existing AGENTS.md or CLAUDE.md, then delete it.");
  }
  if (!withData) console.log("Package data was skipped (--no-data); adapters only.");
  if (!withSkills) console.log("Companion skills were skipped (--no-skills).");
  console.log("\nNext: review the installed files, then commit them.");
}

await main();
