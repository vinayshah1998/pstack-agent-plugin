import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdtempSync, mkdirSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const script = resolve(dirname(fileURLToPath(import.meta.url)), "crew-gates.mjs");
const owner = "11111111111111111111111111111111";
const other = "22222222222222222222222222222222";

function command(...args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 30000 });
}

function okay(...args) {
  const result = command(...args);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

function rejected(pattern, ...args) {
  const result = command(...args);
  assert.equal(result.status, 2, result.stdout);
  assert.match(result.stderr, pattern);
}

function git(path, ...args) {
  return execFileSync("git", ["-C", path, ...args], {
    encoding: "utf8",
    env: { ...process.env, GIT_AUTHOR_NAME: "pstack test", GIT_AUTHOR_EMAIL: "pstack-test@example.com", GIT_COMMITTER_NAME: "pstack test", GIT_COMMITTER_EMAIL: "pstack-test@example.com" },
  }).trim();
}

function commit(path, message) {
  git(path, "add", "--all");
  git(path, "commit", "-m", message);
  return git(path, "rev-parse", "HEAD");
}

function skill(root, name) {
  const path = join(root, "skills", name);
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, "SKILL.md"), `---\nname: ${name}\ndescription: fixture\n---\nbody\n`);
  return path;
}

function fixture(root) {
  const upstream = join(root, "upstream");
  const installed = join(root, "installed");
  const fork = join(root, "maintenance");
  const remote = join(root, "remote.git");
  const destination = join(root, "native-skills");
  const state = join(root, "state");
  const model = join(root, "models.md");
  mkdirSync(upstream);
  git(upstream, "init", "-b", "main");
  mkdirSync(join(upstream, "pstack", ".cursor-plugin"), { recursive: true });
  writeFileSync(join(upstream, "pstack", ".cursor-plugin", "plugin.json"), '{"version":"1.0.0"}');
  skill(join(upstream, "pstack"), "example");
  const pinned = commit(upstream, "parent baseline");
  git(upstream, "remote", "add", "origin", "https://example.com/cursor/plugins.git");
  writeFileSync(join(upstream, "pstack", "skills", "example", "SKILL.md"), "changed source\n");
  const corpus = join(upstream, "pstack", "skills", "statechart", "scripts", "test", "corpus", "Login");
  mkdirSync(corpus, { recursive: true });
  writeFileSync(join(corpus, "view.mjs"), "export default {};\n");
  writeFileSync(join(upstream, "pstack", ".cursor-plugin", "plugin.json"), '{"version":"1.1.0"}');
  const latest = commit(upstream, "parent delta");
  git(upstream, "update-ref", "refs/remotes/origin/main", latest);
  git(upstream, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
  mkdirSync(installed);
  git(installed, "init", "-b", "main");
  mkdirSync(join(installed, "docs"));
  writeFileSync(join(installed, "docs", "upstream.md"), `- Source repository: \`https://example.com/cursor/plugins\`\n- Source directory: \`pstack/\`\n- Source commit: \`${pinned}\`\n- Source plugin version: \`1.0.0\`\n`);
  writeFileSync(join(installed, "plugin.json"), '{"version":"1.0.0"}');
  skill(installed, "pstack-tdd");
  const baseline = commit(installed, "fork baseline");
  git(root, "clone", "--bare", installed, remote);
  git(installed, "remote", "add", "origin", remote);
  git(remote, "update-ref", "refs/heads/sync/upstream", baseline);
  git(installed, "worktree", "add", "-b", "sync/upstream", fork);
  mkdirSync(destination);
  writeFileSync(model, "unchanged model mapping\n");
  const modelHash = createHash("sha256").update("unchanged model mapping\n").digest("hex");
  return { fork, installed, upstream, remote, destination, state, model, modelHash, baseline, latest };
}

function deliveryArgs(f) {
  return ["--fork", f.fork, "--installed-fork", f.installed, "--upstream", f.upstream, "--expected-origin", f.remote, "--destination", f.destination];
}

function applyArgs(f) {
  return [...deliveryArgs(f), "--apply", "--state-dir", f.state, "--owner", owner, "--model-map", f.model, "--expected-model-hash", f.modelHash];
}

function withRoot(work) {
  const root = mkdtempSync(join(tmpdir(), "pstack-crew-gates-"));
  try { work(root); } finally { rmSync(root, { recursive: true, force: true }); }
}

test("the writer lease survives commands, resumes only its owner, and never replaces an active or incomplete lease", () => withRoot(root => {
  const state = join(root, "state");
  assert.equal(okay("lease-acquire", "--state-dir", state, "--owner", owner).state, "acquired");
  const record = join(state, "writer-lease", "owner.json");
  const bytes = readFileSync(record, "utf8");
  assert.equal(okay("lease-acquire", "--state-dir", state, "--owner", owner).state, "resumed");
  rejected(/another run/, "lease-acquire", "--state-dir", state, "--owner", other);
  rejected(/another run/, "lease-release", "--state-dir", state, "--owner", other);
  assert.equal(readFileSync(record, "utf8"), bytes);
  assert.equal(okay("lease-release", "--state-dir", state, "--owner", owner).state, "released");
  assert.equal(okay("lease-release", "--state-dir", state, "--owner", owner).state, "already-released");
  mkdirSync(join(state, "writer-lease"));
  rejected(/ENOENT/, "lease-acquire", "--state-dir", state, "--owner", owner);
  assert.ok(existsSync(join(state, "writer-lease")));
}));

test("link reconciliation is collision-safe, preserves reserved names, and converges after a partial installation", () => withRoot(root => {
  const fork = join(root, "fork");
  const targetA = skill(fork, "pstack-tdd");
  const targetB = skill(fork, "correct");
  const destination = join(root, "native");
  const state = join(root, "state");
  mkdirSync(destination);
  writeFileSync(join(destination, "tdd"), "other skill\n");
  writeFileSync(join(destination, "correct"), "unrelated user work\n");
  okay("lease-acquire", "--state-dir", state, "--owner", owner);
  const args = ["links", "--fork", fork, "--destination", destination, "--apply", "--state-dir", state, "--owner", owner];
  rejected(/Installation collisions/, ...args);
  assert.equal(existsSync(join(destination, "pstack-tdd")), false);
  assert.equal(readFileSync(join(destination, "correct"), "utf8"), "unrelated user work\n");
  rmSync(join(destination, "correct"));
  symlinkSync(targetA, join(destination, "pstack-tdd"), "dir");
  const result = okay(...args);
  assert.equal(result.paths.find(p => p.name === "pstack-tdd").action, "keep");
  assert.equal(readlinkSync(join(destination, "correct")), targetB);
  assert.equal(readFileSync(join(destination, "tdd"), "utf8"), "other skill\n");
  assert.ok(okay(...args).paths.every(p => p.action === "keep"));
  const linkedDestination = join(root, "linked-native");
  symlinkSync(destination, linkedDestination, "dir");
  rejected(/real directory/, "links", "--fork", fork, "--destination", linkedDestination);
}));

test("existing links through a canonical source alias are kept without rewriting their bytes", () => withRoot(root => {
  const fork = join(root, "fork");
  const target = skill(fork, "poteto-mode");
  const alias = join(root, "fork-alias");
  const destination = join(root, "native");
  mkdirSync(destination);
  symlinkSync(fork, alias, "dir");
  const spelling = join(alias, "skills", "poteto-mode") + "/";
  const link = join(destination, "poteto-mode");
  symlinkSync(spelling, link, "dir");
  const plan = okay("links", "--fork", fork, "--destination", destination);
  assert.equal(plan.paths[0].action, "keep");
  assert.equal(readlinkSync(link), spelling);
  assert.equal(readFileSync(join(link, "SKILL.md"), "utf8"), readFileSync(join(target, "SKILL.md"), "utf8"));
}));

test("disposition acceptance recomputes the real source delta and rejects omissions, duplicates, blocks, and wrong source identity", () => withRoot(root => {
  const f = fixture(root);
  const inv = okay("inventory", "--fork", f.fork, "--upstream", f.upstream);
  const corpusPath = "skills/statechart/scripts/test/corpus/Login/view.mjs";
  const corpus = inv.paths.find(p => p.sourcePath === corpusPath);
  assert.equal(corpus.contentClass, "corpus-fixture");
  assert.equal(corpus.executable, true);
  assert.equal(corpus.reviewUnit, "skills/statechart/corpus");
  const inventoryPath = join(root, "inventory.json");
  const ledgerPath = join(root, "dispositions.json");
  writeFileSync(inventoryPath, JSON.stringify(inv));
  const paths = [
    { sourcePath: ".cursor-plugin/plugin.json", targetPath: ".cursor-plugin/plugin.json", disposition: "skip", reason: "Cursor metadata remains outside the portable manifest" },
    { sourcePath: "skills/example/SKILL.md", targetPath: "skills/example/SKILL.md", disposition: "adapt", reason: "retain portable frontmatter" },
    { sourcePath: corpusPath, targetPath: corpusPath, disposition: "port", reason: "same reviewed corpus contract" },
  ];
  const ledger = { inventoryFingerprint: inv.fingerprint, sourceCommit: f.latest, paths };
  const args = ["check-dispositions", "--inventory", inventoryPath, "--dispositions", ledgerPath, "--fork", f.fork, "--upstream", f.upstream];
  writeFileSync(ledgerPath, JSON.stringify(ledger));
  assert.deepEqual(okay(...args).dispositions, { port: 1, adapt: 1, skip: 1, block: 0 });
  for (const [replacement, pattern] of [
    [paths.slice(0, 2), /Missing dispositions/],
    [[...paths, paths[0]], /Duplicate disposition/],
    [[{ ...paths[0], disposition: "block" }, ...paths.slice(1)], /blocked disposition/],
  ]) {
    writeFileSync(ledgerPath, JSON.stringify({ ...ledger, paths: replacement }));
    rejected(pattern, ...args);
  }
  writeFileSync(ledgerPath, JSON.stringify({ ...ledger, sourceCommit: f.baseline }));
  rejected(/pinned inventory/, ...args);
  writeFileSync(ledgerPath, JSON.stringify({ ...ledger, paths: [] }));
  writeFileSync(inventoryPath, JSON.stringify({ ...inv, paths: [] }));
  rejected(/actual upstream delta/, ...args);
}));

test("preflight and delivery refuse dirty work and model drift before changing the installed checkout", () => withRoot(root => {
  const f = fixture(root);
  okay("lease-acquire", "--state-dir", f.state, "--owner", owner);
  const args = ["preflight", ...deliveryArgs(f), "--model-map", f.model, "--expected-model-hash", f.modelHash];
  assert.equal(okay(...args).remoteMain, f.baseline);
  writeFileSync(join(f.installed, "user-work.md"), "preserve me\n");
  rejected(/Dirty checkout/, ...args);
  rejected(/Dirty checkout/, "reconcile-delivery", ...applyArgs(f));
  assert.equal(git(f.installed, "rev-parse", "HEAD"), f.baseline);
  rmSync(join(f.installed, "user-work.md"));
  writeFileSync(f.model, "operator changed the mapping\n");
  rejected(/Model mapping drifted/, "reconcile-delivery", ...applyArgs(f));
  assert.equal(readFileSync(f.model, "utf8"), "operator changed the mapping\n");
  assert.equal(git(f.installed, "rev-parse", "HEAD"), f.baseline);
}));

test("a missing push receipt and failed promotion never trigger a false no-change exit; accepted promotion then recovers delivery and links", () => withRoot(root => {
  const f = fixture(root);
  okay("lease-acquire", "--state-dir", f.state, "--owner", owner);
  skill(f.fork, "correct");
  writeFileSync(join(f.fork, "docs", "upstream.md"), `- Source repository: \`https://example.com/cursor/plugins\`\n- Source directory: \`pstack/\`\n- Source commit: \`${f.latest}\`\n- Source plugin version: \`1.1.0\`\n`);
  writeFileSync(join(f.fork, "plugin.json"), '{"version":"1.1.0"}');
  const accepted = commit(f.fork, "reviewed port fixture");
  git(f.remote, "fetch", f.fork, "HEAD");
  git(f.remote, "update-ref", "refs/heads/sync/upstream", accepted);
  const waiting = okay("reconcile-delivery", ...applyArgs(f));
  assert.equal(waiting.sourceState, "up-to-date");
  assert.equal(waiting.state, "promotion-pending");
  assert.equal(waiting.remote.sync, accepted);
  assert.equal(waiting.applied, false);
  assert.equal(git(f.installed, "rev-parse", "HEAD"), f.baseline);
  assert.equal(okay("inspect-delivery", ...deliveryArgs(f)).state, "promotion-pending");
  git(f.remote, "update-ref", "refs/heads/main", accepted);
  assert.equal(okay("inspect-delivery", ...deliveryArgs(f)).state, "delivery-pending");
  const delivered = okay("reconcile-delivery", ...applyArgs(f));
  assert.equal(delivered.state, "converged");
  assert.equal(delivered.delivered, accepted);
  assert.equal(readlinkSync(join(f.destination, "correct")), join(f.installed, "skills", "correct"));
  assert.equal(readFileSync(join(f.installed, "plugin.json"), "utf8"), '{"version":"1.1.0"}');
  assert.equal(okay("reconcile-delivery", ...applyArgs(f)).state, "converged");
  rmSync(join(f.destination, "correct"));
  assert.equal(okay("inspect-delivery", ...deliveryArgs(f)).state, "links-pending");
  assert.equal(okay("reconcile-delivery", ...applyArgs(f)).state, "converged");
  assert.ok(lstatSync(join(f.destination, "pstack-tdd")).isSymbolicLink());
}));
