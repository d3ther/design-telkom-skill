import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const context = vm.createContext({ URL });
vm.runInContext(await readFile(new URL("./guide-core.js", import.meta.url), "utf8"), context);
const G = context.HarnessGuide;
let count = 0;
function test(name, fn) { fn(); count++; console.log(`✓ ${name}`); }
test("Default installer targets harness without --force", () => {
  const command = G.installationCommands();
  assert.ok(command.endsWith("install.mjs .")); assert.ok(!command.includes("--force"));
  assert.ok(command.includes("https://github.com/d3ther/design-telkom-skill.git"));
});
test("Team installation respects shell paths", () => {
  assert.ok(G.installationCommands({ target: "team", shell: "powershell" }).endsWith('"..\\repo-tujuan"'));
  assert.ok(G.installationCommands({ target: "team", shell: "posix" }).endsWith('"../repo-tujuan"'));
});
test("Each tool has an existing adapter path", () => {
  assert.equal(Object.keys(G.tools).length, 8);
  for (const tool of Object.values(G.tools)) assert.ok(tool.files.length);
});
test("VS Code configuration uses servers, not mcpServers", () => {
  assert.equal(JSON.parse(G.mcpConfig("copilot")).servers.figma.url, "https://mcp.figma.com/mcp");
  assert.equal(JSON.parse(G.mcpConfig("claude")).mcpServers.figma.type, "http");
});
test("Codex receives TOML instead of project .mcp.json", () => assert.ok(G.mcpConfig("codex").startsWith("[mcp_servers.figma]")));
test("Empty prompt fields produce clear placeholders", () => {
  const prompt = G.buildPrompt();
  assert.ok(prompt.includes("<tautan Figma ke frame kerja>")); assert.ok(prompt.includes("<tautan PRD"));
});
test("Review mode explicitly forbids mutation", () => {
  const prompt = G.buildPrompt({ mode: "review" });
  assert.ok(prompt.includes("Jangan edit apa pun")); assert.ok(!prompt.includes("Edit hanya di playground"));
});
test("Iteration mode includes frame and preserves scope", () => {
  const prompt = G.buildPrompt({ mode: "iterate", frame: "Detail penawaran", prd: "Tampilkan SKP." });
  assert.ok(prompt.includes('"Detail penawaran"')); assert.ok(prompt.includes("Tampilkan SKP."));
});
test("Host and node validation reject misleading Figma URLs", () => {
  assert.ok(G.isFigmaUrl("https://www.figma.com/design/abc/Test?node-id=1-2"));
  assert.ok(G.isFigmaUrl("https://figma.com/design/abc/Test?node-id=1%3A2"));
  assert.ok(G.isFigmaUrl(""));
  for (const url of ["javascript:alert(1)", "https://figma.com.evil.test/design/abc?node-id=1-2", "http://figma.com/design/abc?node-id=1-2", "https://figma.com/design/abc", "https://figma.com/design/abc?node-id=xyz"]) assert.ok(!G.isFigmaUrl(url));
});
test("Skill search handles case, empty state and all ten skills", () => {
  assert.equal(G.filterSkills().length, 10); assert.equal(G.filterSkills("LAYOUT")[0].id, "better-layout");
  assert.equal(G.filterSkills("this-does-not-exist").length, 0);
});
test("PRD input stays text and is never evaluated", () => {
  assert.ok(G.buildPrompt({ prd: "<script>alert(1)</script>" }).includes("<script>alert(1)</script>"));
});
const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
test("HTML views and internal navigation match", () => {
  const routes = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
  for (const [, hash] of html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)) assert.ok(hash === "main" || routes.includes(hash), `Unknown route ${hash}`);
  assert.equal(new Set(routes).size, 7);
});
test("No duplicate HTML ids", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
});
const adapterContents = [];
for (const tool of Object.values(G.tools)) {
  for (const path of tool.files) adapterContents.push(await readFile(new URL(`../${path}`, import.meta.url), "utf8"));
}
test("All adapter paths exist in the repository", () => assert.ok(adapterContents.every((content) => content.length > 0)));
test("Every static copy button references an existing element", () => {
  for (const [, id] of html.matchAll(/\bdata-copy="([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `Missing copy target: ${id}`);
});
const css = await readFile(new URL("./assets/styles.css", import.meta.url), "utf8");
const tokens = await readFile(new URL("./assets/tokens.css", import.meta.url), "utf8");
test("All CSS variable references resolve to named tokens or aliases", () => {
  const definitions = new Set([...`${tokens}\n${css}`.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  for (const [, reference] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(definitions.has(reference), `Missing token: ${reference}`);
});
test("Component stylesheet contains no raw color literals", () => {
  assert.ok(!/#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/i.test(css));
});
console.log(`${count} guide checks passed.`);
