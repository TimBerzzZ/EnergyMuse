import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const adapterConfig = "deploy/aiworks.next.config.mjs";
const frontendDirectories = ["src/", "public/", "scripts/", "tests/"];
const frontendFiles = new Set([
  "package.json", "package-lock.json", "next.config.mjs", "jsconfig.json",
  "tsconfig.json", "next-env.d.ts", ".nvmrc", ".node-version",
  "postcss.config.js", "postcss.config.cjs", "postcss.config.mjs", "postcss.config.ts",
  "tailwind.config.js", "tailwind.config.cjs", "tailwind.config.mjs", "tailwind.config.ts",
  adapterConfig, "docs/aiworks.md",
]);
const excludedDirectories = new Set([
  ".git", ".hg", ".svn", "node_modules", ".next", "out", "dist", "build",
  "coverage", ".cache", ".turbo", ".vite", ".nuxt", ".output", ".svelte-kit",
  ".venv", "venv", "__pycache__", "services", "models", "weights", "secrets",
  "_tmp", "tmp", "test-artifacts", "__macosx", ".appledouble", ".yarn",
]);
const excludedNames = new Set([
  ".npmrc", ".ds_store", "credentials.json", "service-account.json",
  "id_rsa", "id_dsa", "id_ecdsa", "id_ed25519",
  "pnpm-lock.yaml", "yarn.lock", ".yarnrc", ".yarnrc.yml",
]);
const excludedSuffix = /\.(?:py|pyc|pyo|pkl|pickle|pth|pt|ckpt|safetensors|onnx|h5|hdf5|pem|key|p12|pfx|zip|tar|tgz|gz|tsbuildinfo|log)$/i;
const privateKeyMarker = /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/;

function git(repositoryRoot, args, encoding) {
  return execFileSync("git", ["-C", repositoryRoot, ...args], {
    encoding,
    maxBuffer: 128 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function exists(file) {
  try {
    fs.lstatSync(file);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

function isWithin(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === "" || (!path.isAbsolute(relative) && relative !== ".." && !relative.startsWith(`..${path.sep}`));
}

function resolveThroughExistingParent(destination) {
  let current = destination;
  const suffix = [];
  while (!exists(current)) {
    suffix.unshift(path.basename(current));
    const parent = path.dirname(current);
    if (parent === current) throw new Error(`Cannot resolve output parent: ${destination}`);
    current = parent;
  }
  return path.join(fs.realpathSync(current), ...suffix);
}

function validateOutput(output, repositoryRoot) {
  if (!path.isAbsolute(output)) throw new Error("--output must be an absolute directory path.");
  const destination = path.resolve(output);
  if (path.basename(destination) !== "EnergyMuse") throw new Error("--output must name an EnergyMuse directory.");
  if (exists(destination)) throw new Error(`Refusing to overwrite existing output: ${destination}`);
  if (isWithin(fs.realpathSync(repositoryRoot), resolveThroughExistingParent(destination))) {
    throw new Error("Output must be outside the source Git worktree.");
  }
  return destination;
}

export function isFrontendPath(file) {
  if (!frontendFiles.has(file) && !frontendDirectories.some(directory => file.startsWith(directory))) return false;
  if (file.includes("\\") || /[\x00-\x1f\x7f]/.test(file) || path.posix.normalize(file) !== file) {
    throw new Error(`Unsafe tracked frontend path: ${JSON.stringify(file)}`);
  }
  const parts = file.split("/");
  const name = parts.at(-1).toLowerCase();
  return !parts.slice(0, -1).some(part => excludedDirectories.has(part.toLowerCase()))
    && !name.startsWith(".env")
    && !name.startsWith("._")
    && !excludedNames.has(name)
    && !excludedSuffix.test(name);
}

function readSnapshot(repositoryRoot, ref) {
  const commit = git(repositoryRoot, ["rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`], "utf8").trim();
  const tree = git(repositoryRoot, ["rev-parse", "--verify", `${commit}^{tree}`], "utf8").trim();
  const entries = new Map();
  for (const record of git(repositoryRoot, ["ls-tree", "-r", "-z", "--full-tree", commit], "utf8").split("\0")) {
    if (!record) continue;
    const separator = record.indexOf("\t");
    const [mode, type, object] = record.slice(0, separator).split(" ");
    const file = record.slice(separator + 1);
    if (!isFrontendPath(file)) continue;
    if (type !== "blob" || !["100644", "100755"].includes(mode)) {
      throw new Error(`Tracked frontend path must be a regular file, not a symlink or submodule: ${file}`);
    }
    entries.set(file, { sourcePath: file, object, mode });
  }
  for (const required of ["package.json", "package-lock.json", adapterConfig]) {
    if (!entries.has(required)) {
      throw new Error(`Selected commit ${commit} is missing ${required}. Commit the AI Works adapter before preparing that revision.`);
    }
  }
  if (![...entries.keys()].some(file => file.startsWith("src/"))) {
    throw new Error(`Selected commit ${commit} has no tracked frontend source under src/.`);
  }
  // Replace only the isolated copy's configuration, using the selected commit's blob.
  entries.set("next.config.mjs", entries.get(adapterConfig));
  const files = [...entries].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0).map(([file, entry]) => {
    const content = git(repositoryRoot, ["cat-file", "blob", entry.object]);
    if (privateKeyMarker.test(content.toString("utf8"))) throw new Error(`Private key content found in tracked frontend file: ${file}`);
    return { file, ...entry, content };
  });
  return { commit, tree, files };
}

export function prepareAiWorks({ repositoryRoot, ref = "HEAD", output } = {}) {
  const sourceRoot = repositoryRoot || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const root = git(sourceRoot, ["rev-parse", "--show-toplevel"], "utf8").trim();
  let destination = output === undefined ? undefined : validateOutput(output, root);
  const snapshot = readSnapshot(root, ref);
  if (destination === undefined) {
    const temporaryParent = fs.mkdtempSync(path.join(os.tmpdir(), "energymuse-aiworks-"));
    destination = path.join(temporaryParent, "EnergyMuse");
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  // Non-recursive creation is the final no-overwrite check, including a concurrent creator.
  fs.mkdirSync(destination, { mode: 0o755 });
  try {
    for (const entry of snapshot.files) {
      const file = path.join(destination, entry.file);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, entry.content, { flag: "wx", mode: entry.mode === "100755" ? 0o755 : 0o644 });
    }
    const provenance = {
      schemaVersion: 1,
      sourceCommit: snapshot.commit,
      sourceTree: snapshot.tree,
      sourceRef: ref,
      preparedBy: "scripts/prepare-aiworks.mjs",
      configurationSource: adapterConfig,
      files: snapshot.files.map(({ file, sourcePath, object }) => ({ path: file, sourcePath, gitBlob: object })),
    };
    fs.mkdirSync(path.join(destination, "_tmp"), { recursive: true });
    fs.writeFileSync(path.join(destination, "_tmp", "source-provenance.json"), `${JSON.stringify(provenance, null, 2)}\n`, { flag: "wx" });
    return { directory: destination, sourceCommit: snapshot.commit, fileCount: snapshot.files.length };
  } catch (error) {
    // This directory was created exclusively by this invocation; existing output is never removed.
    fs.rmSync(destination, { recursive: true, force: true });
    throw error;
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      ref: { type: "string", default: "HEAD" },
      output: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
    strict: true,
    allowPositionals: false,
  });
  if (values.help) {
    console.log("Usage: npm run aiworks:prepare -- [--ref <commit-ish>] [--output <absolute-new-directory>]");
    console.log("Exports committed frontend source only. Default output: a new temporary EnergyMuse directory. Does not create a ZIP.");
    return;
  }
  console.log(JSON.stringify(prepareAiWorks(values), null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`AI Works prepare failed: ${error.message}`);
    process.exitCode = 1;
  }
}
