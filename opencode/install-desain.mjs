import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

async function existingText(file) {
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return null;
  }
}

function conflict(file) {
  return new Error(`File sudah ada dan isinya berbeda: ${file}\nSimpan atau pindahkan file tersebut terlebih dahulu, lalu jalankan installer lagi.`);
}

function isPreviousSpecCommand(previous, command) {
  // Match only the original /buat-spec template installed for this clone.
  const template = previous.replaceAll("\r\n", "\n").replace(command, "{{UPDATE_COMMAND}}");
  return createHash("sha256").update(template).digest("hex") ===
    "dfb0c4381461d547a10a7a865b4120ee260afa4eb5661f13726ce1b189567072";
}

async function upgradeSpecCommand(file, previous, content) {
  const temporary = await mkdtemp(join(dirname(file), ".harness-upgrade-"));
  try {
    const replacement = join(temporary, "replacement");
    await writeFile(replacement, content, { flag: "wx" });
    const current = await existingText(file);
    if (current === content) return;
    if (current !== previous) throw conflict(file);
    await rename(replacement, file);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

async function installOnce(file, text) {
  try {
    await writeFile(file, text, { flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    if ((await existingText(file))?.replaceAll("\r\n", "\n") !== text.replaceAll("\r\n", "\n")) {
      throw conflict(file);
    }
  }
}

async function main() {
  const root = await realpath(fileURLToPath(new URL("../", import.meta.url)));
  const result = spawnSync("git", ["-C", root, "rev-parse", "--show-toplevel"], { encoding: "utf8", timeout: 5000, windowsHide: true });
  if (result.status !== 0 || await realpath(result.stdout.trim()) !== root) {
    throw new Error("Pasang command Design Harness dari clone Git, bukan hasil ekstrak ZIP. Clone repo terlebih dahulu, dan pastikan Git tersedia.");
  }
  const [option, explicitDirectory, ...rest] = process.argv.slice(2);
  if (option !== undefined && (option !== "--config-dir" || !explicitDirectory || !isAbsolute(explicitDirectory) || rest.length)) {
    throw new Error("Penggunaan: node opencode/install-desain.mjs [--config-dir <path absolut>]");
  }
  const configDir = resolve(explicitDirectory ?? join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "opencode"));
  const commandDir = join(configDir, "commands");
  const updater = await readFile(new URL("./update-desain.mjs", import.meta.url), "utf8");
  const config = JSON.stringify({ harnessDir: root });
  const id = createHash("sha256").update(updater).update("\0").update(config).digest("hex").slice(0, 16);
  const runtime = join(configDir, "design-harness", id);
  // A path encoded as data keeps spaces, quotes and shell metacharacters out of the shell line.
  const url = Buffer.from(pathToFileURL(join(runtime, "update-desain.mjs")).href).toString("base64");
  const command = `node -e "import(Buffer.from('${url}','base64').toString())"`;
  const commands = [];
  for (const name of ["desain", "copywriting", "buat-spec"]) {
    const commandPath = join(commandDir, `${name}.md`);
    const legacyPath = join(configDir, "command", `${name}.md`);
    if (await existingText(legacyPath) !== null) {
      throw new Error(`Command /${name} sudah ada: ${legacyPath}. Simpan atau pindahkan file tersebut sebelum memasang.`);
    }
    const template = await readFile(new URL(`./${name}.md`, import.meta.url), "utf8");
    const content = template.replace("{{UPDATE_COMMAND}}", command);
    const previous = await existingText(commandPath);
    const upgrade = name === "buat-spec" && previous !== null && isPreviousSpecCommand(previous, command);
    if (!upgrade && previous !== null && previous.replaceAll("\r\n", "\n") !== content.replaceAll("\r\n", "\n")) {
      throw conflict(commandPath);
    }
    commands.push({ name, commandPath, content, previous, upgrade });
  }
  await mkdir(runtime, { recursive: true });
  await installOnce(join(runtime, "config.json"), config);
  await installOnce(join(runtime, "update-desain.mjs"), updater);
  await mkdir(commandDir, { recursive: true });
  for (const { name, commandPath, content, previous, upgrade } of commands) {
    if (upgrade) await upgradeSpecCommand(commandPath, previous, content);
    else await installOnce(commandPath, content);
    console.log(`/${name} siap. Command: ${commandPath}`);
  }
  console.log(`Sumber harness: ${root}\nBuka folder proyek di OpenCode dan pilih command yang dibutuhkan.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
