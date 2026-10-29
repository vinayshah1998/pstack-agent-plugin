#!/usr/bin/env node

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmdirSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { collectStatus } from "./status.mjs";

const script = fileURLToPath(import.meta.url);
const decisions = new Set(["port", "adapt", "skip", "block"]);
const ownerPattern = /^[a-f0-9]{32}$/;
const shaPattern = /^[a-f0-9]{64}$/;

function argsOf(argv) {
  const [command, ...rest] = argv;
  const options = {};
  for (let index = 0; index < rest.length; index += 1) {
    const key = rest[index];
    if (key === "--apply") {
      options.apply = true;
    } else {
      if (!key.startsWith("--") || !rest[index + 1] || rest[index + 1].startsWith("--")) {
        throw new Error(`Expected --option value, received ${key}.`);
      }
      if (Object.hasOwn(options, key.slice(2))) throw new Error(`Duplicate option ${key}.`);
      options[key.slice(2)] = rest[++index];
    }
  }
  return { command, options };
}

function required(options, name) {
  const value = options[name];
  if (typeof value !== "string" || value === "") throw new Error(`--${name} is required.`);
  return value;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function git(repository, ...args) {
  return execFileSync("git", ["-C", repository, ...args], { encoding: "utf8", timeout: 60000 }).trim();
}

function normalizedRemote(remote) {
  return remote.replace(/^git@github\.com:/, "https://github.com/").replace(/\.git$/, "").replace(/\/$/, "");
}

function sourceStatus(options) {
  return collectStatus({ fork: required(options, "fork"), upstream: required(options, "upstream"), refresh: false });
}

function mappedPath(path) {
  return path.replace(/^skills\/tdd\//, "skills/pstack-tdd/").replace(/^skills\/teach\//, "skills/pstack-teach/");
}

function pathRecord(change, sourcePath) {
  const fixture = /^skills\/statechart\/scripts\/test\/(corpus|charts|grid)\//.test(sourcePath) || /\/(fixtures|corpus)\//.test(sourcePath);
  const generated = /^harness\//.test(sourcePath);
  const executable = /\.(ts|mjs|js|sh|py|java)$/.test(sourcePath) || /\/(statechart|package\.json)$/.test(sourcePath);
  const contentClass = fixture ? "corpus-fixture" : generated ? "generated-adapter" : executable ? "authored-executable" : sourcePath.endsWith(".md") ? "authored-instructions" : "support";
  return {
    sourcePath,
    targetPath: mappedPath(sourcePath),
    change: change.status,
    contentClass,
    reviewUnit: fixture ? sourcePath.split("/").slice(0, 2).join("/") + "/corpus" : generated ? "generated-adapters" : sourcePath.startsWith("skills/") ? sourcePath.split("/").slice(0, 2).join("/") : sourcePath.split("/")[0],
    executable,
  };
}

function inventory(options) {
  const status = sourceStatus(options);
  const paths = status.changes.flatMap(change => change.paths.map(path => pathRecord(change, path)));
  return { schemaVersion: 1, source: status.source, fork: status.fork, fingerprint: status.fingerprint, paths };
}

function checkDispositions(options) {
  const input = readJson(required(options, "inventory"));
  const ledger = readJson(required(options, "dispositions"));
  if (input.schemaVersion !== 1 || !Array.isArray(input.paths) || !input.source || !shaPattern.test(input.fingerprint)) {
    throw new Error("Invalid inventory record.");
  }
  const observed = inventory(options);
  if (JSON.stringify(input.source) !== JSON.stringify(observed.source) || JSON.stringify(input.paths) !== JSON.stringify(observed.paths)) {
    throw new Error("Inventory drifted from the actual upstream delta; regenerate before acceptance.");
  }
  if (ledger.inventoryFingerprint !== input.fingerprint || ledger.sourceCommit !== input.source.latestCommit || !Array.isArray(ledger.paths)) {
    throw new Error("Dispositions do not match the pinned inventory.");
  }
  const expected = new Map();
  for (const path of input.paths) {
    if (typeof path.sourcePath !== "string" || expected.has(path.sourcePath)) throw new Error("Duplicate or invalid inventory path.");
    expected.set(path.sourcePath, path.targetPath);
  }
  const seen = new Set();
  const counts = { port: 0, adapt: 0, skip: 0, block: 0 };
  for (const path of ledger.paths) {
    if (!expected.has(path.sourcePath)) throw new Error(`Unexpected disposition path ${path.sourcePath}.`);
    if (seen.has(path.sourcePath)) throw new Error(`Duplicate disposition path ${path.sourcePath}.`);
    if (!decisions.has(path.disposition) || typeof path.reason !== "string" || path.reason.trim() === "") {
      throw new Error(`Incomplete disposition for ${path.sourcePath}.`);
    }
    if (path.targetPath !== expected.get(path.sourcePath)) throw new Error(`Wrong mapped target for ${path.sourcePath}.`);
    seen.add(path.sourcePath);
    counts[path.disposition] += 1;
  }
  const missing = [...expected.keys()].filter(path => !seen.has(path));
  if (missing.length) throw new Error(`Missing dispositions: ${missing.join(", ")}.`);
  if (counts.block) throw new Error(`${counts.block} blocked disposition(s).`);
  return { state: "complete", count: seen.size, dispositions: counts, sourceCommit: ledger.sourceCommit };
}

function directoryBoundary(value, label) {
  if (!isAbsolute(value)) throw new Error(`${label} must be absolute.`);
  const normalized = resolve(value);
  try {
    const metadata = lstatSync(normalized);
    if (!metadata.isDirectory() || metadata.isSymbolicLink()) {
      throw new Error(`${label} must be a real directory, not a link.`);
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  return normalized;
}

function leasePaths(options) {
  const owner = required(options, "owner");
  if (!ownerPattern.test(owner)) throw new Error("Lease requires a 32-hex owner ID.");
  const stateDir = directoryBoundary(required(options, "state-dir"), "State directory");
  const lock = join(stateDir, "writer-lease");
  return { stateDir, owner, lock, record: join(lock, "owner.json") };
}

function assertLease(options) {
  const paths = leasePaths(options);
  if (lstatSync(paths.lock).isSymbolicLink() || lstatSync(paths.record).isSymbolicLink()) throw new Error("Lease links are refused.");
  const record = readJson(paths.record);
  if (record.schemaVersion !== 1 || record.owner !== paths.owner) throw new Error("Lease is owned by another run; leave it intact.");
  return paths;
}

function acquireLease(options) {
  const paths = leasePaths(options);
  mkdirSync(paths.stateDir, { recursive: true, mode: 0o700 });
  directoryBoundary(paths.stateDir, "State directory");
  try {
    mkdirSync(paths.lock, { mode: 0o700 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    assertLease(options);
    return { state: "resumed", owner: paths.owner, lease: paths.lock };
  }
  writeFileSync(paths.record, JSON.stringify({ schemaVersion: 1, owner: paths.owner }) + "\n", { flag: "wx", mode: 0o600 });
  return { state: "acquired", owner: paths.owner, lease: paths.lock };
}

function releaseLease(options) {
  const expected = leasePaths(options);
  try {
    lstatSync(expected.lock);
  } catch (error) {
    if (error.code === "ENOENT") return { state: "already-released", owner: expected.owner };
    throw error;
  }
  const paths = assertLease(options);
  unlinkSync(paths.record);
  rmdirSync(paths.lock);
  return { state: "released", owner: paths.owner };
}

function assertModel(options) {
  const modelHash = required(options, "expected-model-hash");
  if (!shaPattern.test(modelHash)) throw new Error("Expected model hash must be SHA-256.");
  if (createHash("sha256").update(readFileSync(required(options, "model-map"))).digest("hex") !== modelHash) {
    throw new Error("Model mapping drifted; leave it unchanged.");
  }
  return modelHash;
}

function preflight(options) {
  const fork = realpathSync(required(options, "fork"));
  const installed = realpathSync(required(options, "installed-fork"));
  const expectedOrigin = normalizedRemote(required(options, "expected-origin"));
  const modelHash = assertModel(options);
  for (const repository of [fork, installed]) {
    if (normalizedRemote(git(repository, "remote", "get-url", "origin")) !== expectedOrigin) throw new Error(`Unexpected origin in ${repository}.`);
    if (git(repository, "status", "--porcelain=v1", "--untracked-files=all") !== "") throw new Error(`Dirty checkout ${repository}; preserve its work.`);
  }
  if (fork === installed || git(fork, "branch", "--show-current") !== "sync/upstream") throw new Error("Use a separate sync/upstream maintenance worktree.");
  if (git(installed, "branch", "--show-current") !== "main") throw new Error("The installed source checkout is not on main.");
  const remote = new Map(git(fork, "ls-remote", "origin", "refs/heads/main", "refs/heads/sync/upstream").split("\n").filter(Boolean).map(line => {
    const [sha, ref] = line.split(/\s+/);
    return [ref, sha];
  }));
  const main = remote.get("refs/heads/main");
  if (!main || main !== remote.get("refs/heads/sync/upstream")) throw new Error("Remote promotion is incomplete or refs disagree; reconcile before editing.");
  if (git(installed, "rev-parse", "HEAD") !== main) throw new Error("Installed source differs from accepted remote main; reconcile with a clean fast-forward first.");
  if (!ancestor(fork, main, "HEAD")) throw new Error("Maintenance history does not extend accepted remote main; preserve it and reconcile before editing.");
  const status = sourceStatus(options);
  return { state: status.state, remoteMain: main, modelMapSha256: modelHash, source: status.source, forkHead: status.fork.headCommit };
}

function linkPlan(options) {
  const fork = realpathSync(required(options, "fork"));
  const destination = directoryBoundary(required(options, "destination"), "The installation destination");
  const skillsRoot = join(fork, "skills");
  const paths = [];
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const target = join(skillsRoot, entry.name);
    let skill;
    try {
      skill = readFileSync(join(target, "SKILL.md"), "utf8");
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    if (entry.name === "tdd" || entry.name === "teach" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name)) throw new Error(`Unsafe skill name ${entry.name}.`);
    const name = /^name:\s*["']?([^\s"']+)["']?\s*$/m.exec(skill)?.[1];
    if (name !== entry.name) throw new Error(`Skill name does not match ${entry.name}.`);
    const link = join(destination, entry.name);
    let action = "create";
    try {
      const metadata = lstatSync(link);
      action = "collision";
      if (metadata.isSymbolicLink()) {
        try {
          if (realpathSync(link) === realpathSync(target)) action = "keep";
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
      }
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    paths.push({ name: entry.name, link, target, action });
  }
  const collisions = paths.filter(path => path.action === "collision");
  if (collisions.length) throw new Error(`Installation collisions: ${collisions.map(path => path.link).join(", ")}. Nothing was replaced.`);
  return { fork, destination, paths };
}

function links(options) {
  if (options.apply) assertLease(options);
  const plan = linkPlan(options);
  if (options.apply) {
    mkdirSync(plan.destination, { recursive: true });
    directoryBoundary(plan.destination, "The installation destination");
    for (const path of plan.paths) {
      if (path.action === "create") symlinkSync(path.target, path.link, "dir");
    }
  }
  return { state: options.apply ? "applied" : "planned", ...plan };
}

function repositoryIdentity(options) {
  const fork = realpathSync(required(options, "fork"));
  const installed = realpathSync(required(options, "installed-fork"));
  const origin = normalizedRemote(required(options, "expected-origin"));
  if (fork === installed || git(fork, "branch", "--show-current") !== "sync/upstream" || git(installed, "branch", "--show-current") !== "main") {
    throw new Error("Expected separate sync/upstream maintenance and main installation worktrees.");
  }
  for (const repository of [fork, installed]) {
    if (normalizedRemote(git(repository, "remote", "get-url", "origin")) !== origin) throw new Error(`Unexpected origin in ${repository}.`);
  }
  return { fork, installed };
}

function remoteHeads(fork) {
  const refs = new Map(git(fork, "ls-remote", "origin", "refs/heads/main", "refs/heads/sync/upstream").split("\n").filter(Boolean).map(line => {
    const [sha, ref] = line.split(/\s+/);
    return [ref, sha];
  }));
  const main = refs.get("refs/heads/main");
  const sync = refs.get("refs/heads/sync/upstream");
  if (!main || !sync) throw new Error("The expected remote main and sync/upstream refs must both exist.");
  return { main, sync };
}

function containsCommit(repository, sha) {
  try {
    git(repository, "cat-file", "-e", `${sha}^{commit}`);
    return true;
  } catch {
    return false;
  }
}

function ancestor(repository, before, after) {
  try {
    git(repository, "merge-base", "--is-ancestor", before, after);
    return true;
  } catch (error) {
    if (error.status === 1) return false;
    throw error;
  }
}

function inspectDelivery(options) {
  const { fork, installed } = repositoryIdentity(options);
  const remote = remoteHeads(fork);
  const delivered = git(installed, "rev-parse", "HEAD");
  const localSource = git(fork, "rev-parse", "HEAD");
  const source = sourceStatus(options);
  const dirt = {
    maintenance: git(fork, "status", "--porcelain=v1", "--untracked-files=all"),
    installed: git(installed, "status", "--porcelain=v1", "--untracked-files=all"),
  };
  const plan = linkPlan({ fork: installed, destination: required(options, "destination") });
  let state;
  if (!containsCommit(fork, remote.main) || !containsCommit(fork, remote.sync)) {
    state = "fetch-required";
  } else if (remote.main !== remote.sync) {
    state = ancestor(fork, remote.main, remote.sync) ? "promotion-pending" : "remote-drift";
  } else if (!ancestor(fork, remote.main, localSource)) {
    state = "maintenance-drift";
  } else if (delivered !== remote.main) {
    state = ancestor(fork, delivered, remote.main) ? "delivery-pending" : "installed-drift";
  } else if (plan.paths.some(path => path.action === "create")) {
    state = "links-pending";
  } else if (source.state !== "up-to-date" || localSource !== remote.main) {
    state = "source-pending";
  } else {
    state = "converged";
  }
  return { state, remote, delivered, localSource, source: source.source, sourceState: source.state, dirt, links: plan.paths };
}

function reconcileDelivery(options) {
  if (!options.apply) return inspectDelivery(options);
  assertLease(options);
  assertModel(options);
  const before = inspectDelivery(options);
  if (before.dirt.maintenance || before.dirt.installed) throw new Error("Dirty checkout; preserve work before delivery reconciliation.");
  if (["fetch-required", "promotion-pending", "remote-drift", "maintenance-drift", "installed-drift"].includes(before.state)) return { ...before, applied: false };
  const { fork, installed } = repositoryIdentity(options);
  const current = remoteHeads(fork);
  if (current.main !== before.remote.main || current.sync !== before.remote.sync) throw new Error("Remote refs drifted before delivery; retry inspection.");
  if (before.delivered !== current.main) git(installed, "merge", "--ff-only", current.main);
  const afterCheckout = remoteHeads(fork);
  if (afterCheckout.main !== current.main || afterCheckout.sync !== current.sync) throw new Error("Remote refs moved during delivery; keep the lease and re-inspect.");
  links({ ...options, fork: installed, apply: true });
  return { ...inspectDelivery(options), applied: true };
}

function main(argv) {
  const { command, options } = argsOf(argv);
  switch (command) {
    case "inventory": return inventory(options);
    case "check-dispositions": return checkDispositions(options);
    case "lease-acquire": return acquireLease(options);
    case "lease-release": return releaseLease(options);
    case "preflight": return preflight(options);
    case "links": return links(options);
    case "inspect-delivery": return inspectDelivery(options);
    case "reconcile-delivery": return reconcileDelivery(options);
    default: throw new Error("Expected inventory, check-dispositions, lease-acquire, lease-release, preflight, links, inspect-delivery or reconcile-delivery.");
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(script)) {
  try {
    process.stdout.write(JSON.stringify(main(process.argv.slice(2)), null, 2) + "\n");
  } catch (error) {
    process.stderr.write(`ERROR ${error.message}\n`);
    process.exitCode = 2;
  }
}
