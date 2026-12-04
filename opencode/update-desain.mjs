import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, realpath, rename, rm, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const upstream = "https://github.com/d3ther/design-telkom-skill.git";
const branch = "master";
const sourceFiles = ["AGENTS.md", "prompts", "design-system/generated", "skills"];
const requiredFiles = [
  "AGENTS.md", "prompts/ui-build-from-prd.md", "design-system/generated/skill.md",
  "design-system/generated/manifest.json", "design-system/generated/meta.json",
  "design-system/generated/foundation-sheet.md", "skills/ui-design.md", "skills/copywriting.md",
];
const installDir = dirname(fileURLToPath(import.meta.url));
const env = { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never", LC_ALL: "C" };
for (const key of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR", "GIT_PREFIX", "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES", "GIT_NAMESPACE"]) delete env[key];

function git(root, args, extraEnv = {}, timeout = 10000) {
  return spawnSync("git", ["-C", root, "-c", `core.hooksPath=${join(installDir, "disabled-hooks")}`, ...args], {
    env: { ...env, ...extraEnv }, timeout, encoding: "utf8", windowsHide: true,
  });
}

function run(root, args, message, extraEnv) {
  const result = git(root, args, extraEnv);
  if (result.status !== 0) throw new Error(message);
  return result.stdout.trim();
}

async function validateFiles(folder) {
  for (const path of requiredFiles) {
    if (!(await stat(join(folder, path))).isFile()) throw new Error(`File sumber tidak ditemukan: ${path}`);
  }
}

async function snapshot(root, commit) {
  const cache = resolve(installDir, "..", "snapshots");
  const target = join(cache, commit);
  try {
    await validateFiles(target);
    return target;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await mkdir(cache, { recursive: true });
  const staging = await mkdtemp(join(cache, "staging-"));
  try {
    const folder = join(staging, "source");
    await mkdir(folder);
    // Materialize the commit through a temporary index, independent of the live checkout.
    const index = { GIT_INDEX_FILE: join(staging, "index") };
    run(root, ["read-tree", commit, "--"], "Gagal menyiapkan versi sumber harness.", index);
    const files = git(root, ["ls-tree", "-r", "-z", "--name-only", commit, "--", ...sourceFiles]);
    if (files.status !== 0) throw new Error("Gagal membaca daftar file harness.");
    const result = spawnSync("git", [
      "-C", root, "checkout-index", "-z", "--stdin", `--prefix=${folder.replaceAll("\\", "/")}/`,
    ], { env: { ...env, ...index }, input: files.stdout, encoding: "utf8", timeout: 15000, windowsHide: true });
    if (result.status !== 0) throw new Error("Gagal menyiapkan salinan sumber dari commit.");
    await validateFiles(folder);
    try {
      await rename(folder, target);
    } catch (error) {
      // Another invocation may have published the same complete commit.
      if (!["EEXIST", "ENOTEMPTY", "EPERM"].includes(error.code)) throw error;
      await validateFiles(target);
    }
    return target;
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

function checkCheckout(root) {
  if (run(root, ["symbolic-ref", "--quiet", "--short", "HEAD"], "Clone harness tidak berada di branch master.") !== branch) {
    throw new Error("Clone harness tidak berada di branch master.");
  }
  if (run(root, ["status", "--porcelain", "--untracked-files=normal"], "Status clone harness tidak bisa dibaca.")) {
    throw new Error("Clone harness memiliki perubahan lokal. Simpan atau rapikan perubahan sebelum mencoba lagi; file tidak ditimpa.");
  }
}

function trackingRef(root) {
  const remote = git(root, ["config", "--get", `branch.${branch}.remote`]).stdout?.trim();
  const url = remote && git(root, ["config", "--get", `remote.${remote}.url`]).stdout?.trim();
  if (url === upstream) return `refs/remotes/${remote}/${branch}`;
  return `refs/remotes/design-harness-upstream/${branch}`;
}

async function main() {
  const { harnessDir } = JSON.parse(await readFile(join(installDir, "config.json"), "utf8"));
  const root = await realpath(harnessDir);
  const top = run(root, ["rev-parse", "--show-toplevel"], "Folder harness bukan clone Git. Pasang ulang dari hasil git clone.");
  if (await realpath(top) !== root) throw new Error("Lokasi yang terpasang bukan root clone harness.");
  checkCheckout(root);
  const local = run(root, ["rev-parse", "HEAD"], "Commit lokal tidak dapat dibaca.");
  // Use the clone's matching upstream ref so Git status also reflects the update.
  // Other remotes keep their own refs; FETCH_HEAD is never used.
  const remoteRef = trackingRef(root);
  const fetched = git(root, ["fetch", "--no-write-fetch-head", "--no-tags", "--no-recurse-submodules", upstream, `refs/heads/${branch}:${remoteRef}`], {}, 20000);
  let status;
  let commit = local;
  if (fetched.status !== 0) {
    const networkError = /could not resolve (?:host|proxy)|failed to connect|connection (?:timed out|reset|refused)|network is unreachable|couldn't connect|operation timed out|could not connect to server|unable to access.*(?:timeout|timed out)/i;
    if (fetched.error?.code !== "ETIMEDOUT" && !networkError.test(fetched.stderr ?? "")) {
      throw new Error("Git gagal membaca master (akses repo, konfigurasi Git, atau riwayat remote berubah). Periksa clone dan akses GitHub sebelum mencoba lagi.");
    }
    status = "GitHub tidak dapat dihubungi. Menggunakan versi lokal.";
  } else {
    checkCheckout(root);
    const head = run(root, ["rev-parse", "HEAD"], "Commit lokal tidak dapat dibaca.");
    const latest = run(root, ["rev-parse", remoteRef], "Commit master tidak dapat dibaca.");
    if (git(root, ["merge-base", "--is-ancestor", head, latest]).status !== 0) {
      throw new Error("Riwayat lokal tidak bisa diperbarui secara fast-forward dari master. Tidak ada commit lokal yang ditimpa.");
    }
    if (head !== latest) {
      run(root, ["merge", "--ff-only", "--no-autostash", latest], "Pembaruan fast-forward gagal. Periksa status clone harness.");
    }
    commit = latest;
    status = local === latest ? "Harness sudah terbaru." : "Harness diperbarui dari master.";
  }
  const folder = await snapshot(root, commit);
  console.log(`HARNESS_OK\nHARNESS_COMMIT=${commit}\nHARNESS_SOURCE=${folder}\nHARNESS_STATUS=${status}`);
}

main().catch((error) => {
  console.error(`HARNESS_BLOCKED: ${error.message}`);
  process.exitCode = 1;
});
