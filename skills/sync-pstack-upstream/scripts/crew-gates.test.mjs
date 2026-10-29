import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn, spawnSync } from "node:child_process";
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

test("trailing-slash writable directory aliases are rejected before planning or any write", () => withRoot(root => {
  const fork = join(root, "fork");
  const target = skill(fork, "poteto-mode");
  const destinationAlias = join(root, "destination-alias");
  const state = join(root, "state");
  symlinkSync(target, destinationAlias, "dir");
  okay("lease-acquire", "--state-dir", state, "--owner", owner);
  const before = readFileSync(join(target, "SKILL.md"), "utf8");
  for (const spelling of [destinationAlias + "/", destinationAlias + "/./", destinationAlias + "///"]) {
    const args = ["links", "--fork", fork, "--destination", spelling];
    rejected(/real directory/, ...args);
    rejected(/real directory/, ...args, "--apply", "--state-dir", state, "--owner", owner);
    assert.equal(existsSync(join(target, "poteto-mode")), false);
    assert.equal(readFileSync(join(target, "SKILL.md"), "utf8"), before);
  }
}));

test("trailing-slash state aliases never create, resume or release a lease through the target", () => withRoot(root => {
  const foreign = join(root, "foreign");
  const alias = join(root, "state-alias");
  mkdirSync(foreign);
  writeFileSync(join(foreign, "user-data.txt"), "preserve this directory\n");
  symlinkSync(foreign, alias, "dir");
  for (const spelling of [alias + "/", alias + "/./", alias + "///"]) {
    rejected(/real directory/, "lease-acquire", "--state-dir", spelling, "--owner", owner);
    rejected(/real directory/, "lease-release", "--state-dir", spelling, "--owner", owner);
    assert.equal(existsSync(join(foreign, "writer-lease")), false);
    assert.equal(readFileSync(join(foreign, "user-data.txt"), "utf8"), "preserve this directory\n");
  }
  okay("lease-acquire", "--state-dir", foreign, "--owner", other);
  const record = join(foreign, "writer-lease", "owner.json");
  const bytes = readFileSync(record, "utf8");
  for (const spelling of [alias + "/", alias + "/./", alias + "///"]) {
    rejected(/real directory/, "lease-acquire", "--state-dir", spelling, "--owner", other);
    rejected(/real directory/, "lease-release", "--state-dir", spelling, "--owner", other);
    assert.equal(readFileSync(record, "utf8"), bytes);
  }
}));

test("the recurring prompt reaches only update instructions and cannot reach bootstrap registration or triggering steps", () => {
  const root = resolve(dirname(script), "../../..");
  const prompt = readFileSync(join(root, "dev.kiro", "crew", "pstack-upstream-sync.prompt.md"), "utf8");
  const references = [...prompt.matchAll(/\{\{maintenance_repo\}\}\/agent-sops\/([a-z0-9-]+\.sop\.md)/g)].map(match => match[1]);
  assert.deepEqual([...new Set(references)], ["sync-pstack-in-crew.sop.md"]);
  const recurring = readFileSync(join(root, "agent-sops", references[0]), "utf8");
  assert.equal(/Register one bounded schedule|Run one bounded job|cron\s+(add|trigger)/i.test(recurring), false, "Recurring instructions contain bootstrap scheduling steps");
  assert.equal(/bootstrap-pstack-in-crew\.sop\.md/.test(prompt + recurring), false, "Recurring instructions reach bootstrap");
  assert.match(prompt, /execution_kind=scheduled/);
  const bootstrap = readFileSync(join(root, "agent-sops", "bootstrap-pstack-in-crew.sop.md"), "utf8");
  const release = bootstrap.indexOf("You MUST run crew-gates.mjs lease-release");
  const registration = bootstrap.indexOf("You MUST use managed_by or add_managed_job");
  const trigger = bootstrap.indexOf("You MUST trigger the one captured job");
  assert.ok(release >= 0 && registration > release && trigger > registration, "Bootstrap must release source ownership before registration and triggering");
});

test("two concurrent owners acquire exactly one persistent writer lease", async () => {
  const root = mkdtempSync(join(tmpdir(), "pstack-crew-concurrency-"));
  try {
    const state = join(root, "state");
    const launch = id => new Promise((resolveResult, reject) => {
      const child = spawn(process.execPath, [script, "lease-acquire", "--state-dir", state, "--owner", id], { timeout: 30000 });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", chunk => { stdout += chunk; });
      child.stderr.on("data", chunk => { stderr += chunk; });
      child.on("error", reject);
      child.on("close", status => resolveResult({ id, status, stdout, stderr }));
    });
    const results = await Promise.all([launch(owner), launch(other)]);
    const winners = results.filter(result => result.status === 0);
    const losers = results.filter(result => result.status === 2);
    assert.equal(winners.length, 1, JSON.stringify(results));
    assert.equal(losers.length, 1, JSON.stringify(results));
    assert.equal(JSON.parse(winners[0].stdout).state, "acquired");
    assert.equal(JSON.parse(readFileSync(join(state, "writer-lease", "owner.json"), "utf8")).owner, winners[0].id);
    rejected(/another run/, "lease-release", "--state-dir", state, "--owner", losers[0].id);
    assert.equal(okay("lease-release", "--state-dir", state, "--owner", winners[0].id).state, "released");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("bootstrap handoff lets distinct fresh recurring owners update repeatedly without assuming the bootstrap lease", () => withRoot(root => {
  const f = fixture(root);
  writeFileSync(join(f.fork, "docs", "upstream.md"), `- Source repository: \`https://example.com/cursor/plugins\`\n- Source directory: \`pstack/\`\n- Source commit: \`${f.latest}\`\n- Source plugin version: \`1.1.0\`\n`);
  const accepted = commit(f.fork, "accepted source fixture");
  git(f.remote, "fetch", f.fork, "HEAD");
  git(f.remote, "update-ref", "refs/heads/main", accepted);
  git(f.remote, "update-ref", "refs/heads/sync/upstream", accepted);
  okay("lease-acquire", "--state-dir", f.state, "--owner", owner);
  assert.equal(okay("reconcile-delivery", ...applyArgs(f)).state, "converged");
  rejected(/another run/, "lease-acquire", "--state-dir", f.state, "--owner", other);
  okay("lease-release", "--state-dir", f.state, "--owner", owner);
  const third = "33333333333333333333333333333333";
  for (const fresh of [other, third]) {
    assert.equal(okay("lease-acquire", "--state-dir", f.state, "--owner", fresh).state, "acquired");
    const args = applyArgs(f);
    args[args.indexOf("--owner") + 1] = fresh;
    assert.equal(okay("reconcile-delivery", ...args).state, "converged");
    assert.equal(okay("lease-release", "--state-dir", f.state, "--owner", fresh).state, "released");
  }
  assert.equal(existsSync(join(f.state, "writer-lease")), false);
  assert.equal(git(f.installed, "rev-parse", "HEAD"), accepted);
}));

test("divergent maintenance history blocks preflight and installation writes", () => withRoot(root => {
  const f = fixture(root);
  okay("lease-acquire", "--state-dir", f.state, "--owner", owner);
  writeFileSync(join(f.fork, "local-work.md"), "preserve unpublished maintenance work\n");
  const local = commit(f.fork, "local maintenance branch");
  writeFileSync(join(f.installed, "independent-main.md"), "accepted independent change\n");
  const accepted = commit(f.installed, "independent accepted main");
  git(f.remote, "fetch", f.installed, "HEAD");
  git(f.remote, "update-ref", "refs/heads/main", accepted);
  git(f.remote, "update-ref", "refs/heads/sync/upstream", accepted);
  assert.equal(okay("inspect-delivery", ...deliveryArgs(f)).state, "maintenance-drift");
  rejected(/Maintenance history/, "preflight", ...deliveryArgs(f), "--model-map", f.model, "--expected-model-hash", f.modelHash);
  const result = okay("reconcile-delivery", ...applyArgs(f));
  assert.equal(result.state, "maintenance-drift");
  assert.equal(result.applied, false);
  assert.equal(git(f.fork, "rev-parse", "HEAD"), local);
  assert.equal(git(f.installed, "rev-parse", "HEAD"), accepted);
  assert.equal(existsSync(join(f.destination, "pstack-tdd")), false);
}));

test("remote drift during a real checkout fast-forward stops link writes and converges on retry", () => withRoot(root => {
  const f = fixture(root);
  okay("lease-acquire", "--state-dir", f.state, "--owner", owner);
  skill(f.fork, "correct");
  writeFileSync(join(f.fork, "docs", "upstream.md"), `- Source repository: \`https://example.com/cursor/plugins\`\n- Source directory: \`pstack/\`\n- Source commit: \`${f.latest}\`\n- Source plugin version: \`1.1.0\`\n`);
  const accepted = commit(f.fork, "first accepted source");
  writeFileSync(join(f.fork, "later-source.md"), "later accepted source\n");
  const later = commit(f.fork, "later accepted source");
  git(f.remote, "fetch", f.fork, "HEAD");
  git(f.remote, "update-ref", "refs/heads/main", accepted);
  git(f.remote, "update-ref", "refs/heads/sync/upstream", accepted);
  const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
  const hook = join(f.installed, ".git", "hooks", "post-merge");
  writeFileSync(hook, `#!/bin/sh\nset -eu\ngit -C ${quote(f.remote)} update-ref refs/heads/main ${quote(later)}\ngit -C ${quote(f.remote)} update-ref refs/heads/sync/upstream ${quote(later)}\n`, { mode: 0o755 });
  rejected(/Remote refs moved during delivery/, "reconcile-delivery", ...applyArgs(f));
  assert.equal(git(f.installed, "rev-parse", "HEAD"), accepted);
  assert.equal(existsSync(join(f.destination, "correct")), false);
  assert.equal(JSON.parse(readFileSync(join(f.state, "writer-lease", "owner.json"), "utf8")).owner, owner);
  const retried = okay("reconcile-delivery", ...applyArgs(f));
  assert.equal(retried.state, "converged");
  assert.equal(retried.delivered, later);
  assert.equal(readlinkSync(join(f.destination, "correct")), join(f.installed, "skills", "correct"));
}));
