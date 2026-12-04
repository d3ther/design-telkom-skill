import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

test("OpenCode installer and master updates", async (t) => {
  const temp = await mkdtemp(join(tmpdir(), "desain-"));
  t.after(() => rm(temp, { force: true, recursive: true }));
  const upstream = "https://github.com/d3ther/design-telkom-skill.git";
  const origin = join(temp, "origin.git");
  const originUrl = pathToFileURL(origin).href;
  const publisher = join(temp, "publisher");
  const clone = join(temp, "Design Harness");
  const config = join(temp, "config's & $ local");
  const projectA = join(temp, "Project A");
  const projectB = join(temp, "Project B");
  const commandFile = join(config, "commands", "desain.md");
  const copywritingFile = join(config, "commands", "copywriting.md");
  const specCommandFile = join(config, "commands", "buat-spec.md");
  const specWorkflow = "prompts/UI-DESIGN-SPEC-WORKFLOW.md";
  const specSkills = ["skills/design-brief/SKILL.md", "skills/wireframe-spec/SKILL.md"];
  const gitEnv = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: join(temp, "no-global-config") };
  const run = (cmd, args, cwd = temp, env = gitEnv) =>
    spawnSync(cmd, args, { cwd, env, encoding: "utf8", timeout: 35000, windowsHide: true });
  function success(result) {
    assert.equal(result.status, 0, result.error?.message || result.stderr);
    return result.stdout.trim();
  }
  const git = (cwd, ...args) => success(run("git", args, cwd));
  async function file(root, path, content) {
    const dest = join(root, path);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, content);
  }
  async function publish(version) {
    await file(publisher, "prompts/ui-build-from-prd.md", `Playbook ${version}`);
    await file(publisher, specWorkflow, `Spec workflow ${version}`);
    await file(publisher, "skills/copywriting.md", `Copywriting ${version}`);
    await file(publisher, "design-system/generated/manifest.json", JSON.stringify({ version }));
    git(publisher, "add", ".");
    git(publisher, "commit", "-m", version);
    git(publisher, "push", "origin", "master");
    return git(publisher, "rev-parse", "HEAD");
  }
  function install(directory = config) {
    return run(process.execPath, [join(clone, "opencode", "install-desain.mjs"), "--config-dir", directory]);
  }
  let bootstrap;
  const invoke = (cwd, env = gitEnv) => run(process.execPath, ["-e", bootstrap], cwd, env);
  function resultInfo(result) {
    const output = success(result);
    assert.match(output, /^HARNESS_OK/m);
    return Object.fromEntries(output.split(/\r?\n/).slice(1).map(line => {
      const equal = line.indexOf("=");
      return [line.slice(0, equal), line.slice(equal + 1)];
    }));
  }

  for (const folder of [publisher, projectA, projectB]) await mkdir(folder);
  await file(projectA, "untouched.txt", "Project A");
  await file(projectB, "untouched.txt", "Project B");
  await file(config, "opencode.json", '{"model":"midas/example"}');
  git(temp, "init", "--bare", "--initial-branch=master", origin);
  git(publisher, "init", "--initial-branch=master");
  git(publisher, "config", "user.email", "test@example.invalid");
  git(publisher, "config", "user.name", "Design Harness Tests");
  git(publisher, "remote", "add", "origin", originUrl);
  for (const name of ["install-desain.mjs", "update-desain.mjs", "desain.md", "copywriting.md", "buat-spec.md"]) {
    await mkdir(join(publisher, "opencode"), { recursive: true });
    await copyFile(new URL(`./${name}`, import.meta.url), join(publisher, "opencode", name));
  }
  for (const path of ["AGENTS.md", "design-system/generated/skill.md", "design-system/generated/meta.json",
    "design-system/generated/foundation-sheet.md", "skills/ui-design.md", "skills/copywriting.md", ...specSkills]) {
    await file(publisher, path, `Fixture for ${path}`);
  }
  const first = await publish("v1");
  git(temp, "clone", "--branch", "master", originUrl, clone);
  git(clone, "config", `url.${originUrl}.insteadOf`, upstream);
  git(clone, "remote", "set-url", "origin", upstream);

  await t.test("global install is repeatable and preserves configuration and existing commands", async () => {
    success(install());
    const firstCopywriting = await readFile(copywritingFile, "utf8");
    await rm(copywritingFile); // Simulate a configuration with only /desain installed.
    const contents = await readFile(commandFile, "utf8");
    bootstrap = contents.match(/^node -e "([^"]+)"$/m)?.[1];
    assert.ok(bootstrap);
    assert.ok(!contents.includes("$ARGUMENTS"));
    assert.ok(!contents.includes("!`"));
    success(install());
    const copywriting = await readFile(copywritingFile, "utf8");
    assert.equal(copywriting, firstCopywriting);
    assert.equal(copywriting.match(/^node -e "([^"]+)"$/m)?.[1], bootstrap);
    assert.match(copywriting, /skills\/copywriting\.md/);
    assert.doesNotMatch(copywriting, /\$ARGUMENTS|!`/);
    success(install());
    assert.equal(await readFile(commandFile, "utf8"), contents);
    assert.equal(await readFile(copywritingFile, "utf8"), copywriting);
    const firstSpecCommand = await readFile(specCommandFile, "utf8");
    await rm(specCommandFile); // Simulate a configuration installed before /buat-spec.
    success(install());
    const specCommand = await readFile(specCommandFile, "utf8");
    assert.equal(specCommand, firstSpecCommand);
    assert.equal(specCommand.match(/^node -e "([^"]+)"$/m)?.[1], bootstrap);
    assert.ok(specCommand.includes(specWorkflow));
    for (const path of specSkills) assert.ok(specCommand.includes(path));
    assert.doesNotMatch(specCommand, /\$ARGUMENTS|!`/);
    assert.equal(await readFile(commandFile, "utf8"), contents);
    assert.equal(await readFile(copywritingFile, "utf8"), copywriting);
    assert.equal(await readFile(join(config, "opencode.json"), "utf8"), '{"model":"midas/example"}');
    const conflict = join(temp, "existing-config");
    await file(conflict, "commands/desain.md", "My old command");
    assert.equal(install(conflict).status, 1);
    assert.equal(await readFile(join(conflict, "commands/desain.md"), "utf8"), "My old command");
    const legacyConflict = join(temp, "legacy-config");
    await file(legacyConflict, "command/copywriting.md", "My copywriting command");
    assert.equal(install(legacyConflict).status, 1);
    assert.equal(await readFile(join(legacyConflict, "command/copywriting.md"), "utf8"), "My copywriting command");
    await assert.rejects(readFile(join(legacyConflict, "commands/desain.md")), { code: "ENOENT" });
    const customSpec = join(temp, "custom-spec");
    await file(customSpec, "commands/buat-spec.md", "My spec command");
    assert.equal(install(customSpec).status, 1);
    assert.equal(await readFile(join(customSpec, "commands/buat-spec.md"), "utf8"), "My spec command");
  });

  let originalSource;
  let second;
  await t.test("same command works in two projects; fast-forwards and pins both source versions", async () => {
    const v1 = resultInfo(invoke(projectA));
    assert.equal(v1.HARNESS_COMMIT, first);
    originalSource = v1.HARNESS_SOURCE;
    second = await publish("v2");
    const v2 = resultInfo(invoke(projectB));
    assert.equal(v2.HARNESS_COMMIT, second);
    assert.equal(git(clone, "rev-parse", "HEAD"), second);
    assert.equal(git(clone, "rev-parse", "@{upstream}"), second);
    assert.equal(await readFile(join(v2.HARNESS_SOURCE, "prompts/ui-build-from-prd.md"), "utf8"), "Playbook v2");
    assert.equal(JSON.parse(await readFile(join(v2.HARNESS_SOURCE, "design-system/generated/manifest.json"), "utf8")).version, "v2");
    assert.equal(await readFile(join(originalSource, "prompts/ui-build-from-prd.md"), "utf8"), "Playbook v1");
    assert.equal(await readFile(join(originalSource, "skills/copywriting.md"), "utf8"), "Copywriting v1");
    assert.equal(await readFile(join(v2.HARNESS_SOURCE, "skills/copywriting.md"), "utf8"), "Copywriting v2");
    assert.equal(await readFile(join(originalSource, specWorkflow), "utf8"), "Spec workflow v1");
    assert.equal(await readFile(join(v2.HARNESS_SOURCE, specWorkflow), "utf8"), "Spec workflow v2");
    for (const path of specSkills) {
      assert.equal(await readFile(join(v2.HARNESS_SOURCE, path), "utf8"), `Fixture for ${path}`);
    }
    assert.equal(await readFile(join(projectA, "untouched.txt"), "utf8"), "Project A");
    assert.equal(await readFile(join(projectB, "untouched.txt"), "utf8"), "Project B");
  });

  await t.test("network failure uses the existing commit", async () => {
    const server = createServer();
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const port = server.address().port;
    await new Promise(resolve => server.close(resolve));
    const unreachable = `http://127.0.0.1:${port}/offline.git`;
    git(clone, "config", "--unset", `url.${originUrl}.insteadOf`);
    git(clone, "config", `url.${unreachable}.insteadOf`, upstream);
    try {
      const result = resultInfo(invoke(projectA, { ...gitEnv, NO_PROXY: "127.0.0.1" }));
      assert.equal(result.HARNESS_COMMIT, second);
      assert.match(result.HARNESS_STATUS, /versi lokal/);
    } finally {
      git(clone, "config", "--unset", `url.${unreachable}.insteadOf`);
      git(clone, "config", `url.${originUrl}.insteadOf`, upstream);
    }
  });

  await t.test("dirty checkouts and divergent history are not overwritten", async () => {
    await file(clone, "scratch.md", "Keep me");
    const dirty = invoke(projectB);
    assert.equal(dirty.status, 1);
    assert.match(dirty.stderr, /perubahan lokal/);
    assert.equal(await readFile(join(clone, "scratch.md"), "utf8"), "Keep me");
    await rm(join(clone, "scratch.md"));
    git(clone, "config", "user.email", "designer@example.invalid");
    git(clone, "config", "user.name", "Designer Test");
    await file(clone, "prompts/ui-build-from-prd.md", "Designer version");
    git(clone, "commit", "-am", "Keep local commit");
    const local = git(clone, "rev-parse", "HEAD");
    await publish("v3");
    const divergent = invoke(projectB);
    assert.equal(divergent.status, 1);
    assert.match(divergent.stderr, /fast-forward/);
    assert.equal(git(clone, "rev-parse", "HEAD"), local);
  });
});
