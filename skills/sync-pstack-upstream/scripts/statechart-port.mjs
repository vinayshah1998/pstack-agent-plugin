#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';

const options = new Map();
let record = false;
for (let i = 2; i < process.argv.length; i++) {
  const key = process.argv[i];
  if (key === '--record') record = true;
  else {
    if (!key.startsWith('--') || !process.argv[i + 1] || options.has(key)) throw new Error(`Invalid option ${key}`);
    options.set(key, process.argv[++i]);
  }
}
const required = (key) => {
  const value = options.get(key);
  if (!value) throw new Error(`${key} is required`);
  return value;
};
const absolute = (key) => {
  const value = required(key);
  if (!isAbsolute(value)) throw new Error(`${key} must be absolute`);
  return resolve(value);
};
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const hash = (data) => createHash('sha256').update(data).digest('hex');
const git = (repo, ...args) => execFileSync('git', ['-C', repo, ...args], { timeout: 60000 });
const fork = absolute('--fork');
const upstream = absolute('--upstream');
const inventoryPath = absolute('--inventory');
const ledgerPath = join(fork, 'docs/upstream-port-c742dd6.json');
const ledgerBytes = readFileSync(ledgerPath);
const ledger = JSON.parse(ledgerBytes);
const inventory = json(inventoryPath);
const source = ledger.sourceCommit;
if (!/^[0-9a-f]{40}$/.test(source)) throw new Error('Invalid immutable source');
if (ledger.inventoryFingerprint !== inventory.fingerprint || source !== inventory.source.latestCommit) throw new Error('Source inventory mismatch');
const existing = new Map(ledger.paths.map((row) => [row.sourcePath, row]));
if (existing.size !== ledger.paths.length) throw new Error('Duplicate existing disposition');
const expected = new Map(inventory.paths.map((row) => [row.sourcePath, row.targetPath]));
for (const row of ledger.paths) {
  if (expected.get(row.sourcePath) !== row.targetPath || !row.reason) throw new Error(`Invalid existing row ${row.sourcePath}`);
  const file = join(fork, row.targetPath);
  if (row.targetSha256 === null) {
    try { lstatSync(file); throw new Error(`Expected absent ${file}`); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  } else if (hash(readFileSync(file)) !== row.targetSha256) throw new Error(`Existing target changed ${file}`);
}
const adapted = new Map([
  ['SKILL.md', 'Keep portable frontmatter and Kiro scratch, trusted-view, bounded-runtime, installation, availability and publication boundaries. Preserve upstream modeling, rule and real-code replay intent.'],
  ['references/render.md', 'Keep exact upstream theme CSS and pinned renderer semantics. Require explicitly prepared owned dependencies or report unavailable; never install globally or claim skipped rendering passed.'],
  ['scripts/package.json', 'Use the private pstack tool namespace. Preserve every other upstream field and fast-check 4.5.3 pin; no runtime cache or installation is shipped.'],
  ['scripts/run.ts', 'Preserve pinned TLC semantics, bounded reruns and owned temp/process behavior. Require explicit opt-in before mise installation and derive the exit classifier type from CheckResult without casts or changed runtime outcomes.'],
  ['scripts/test/cli.test.ts', 'Preserve upstream CLI/corpus/output/signal contracts, make async callbacks return void under the actual Node test API, and add real-boundary implicit-install denial with a failing baseline and passing candidate.'],
  ['scripts/test/render.test.ts', 'Replace unconditional npm/global-cache writes with explicitly prepared absolute pinned dependencies. Keep all upstream renderer/parser/fuzz/theme assertions, report missing optional dependencies as skipped, and validate exact versions at the boundary.'],
]);
const raw = git(upstream, 'ls-tree', '-r', '-z', source, '--', 'pstack/skills/statechart/').toString().split('\0').filter(Boolean);
const proposed = [];
let exact = 0;
let fixtures = 0;
let executable = 0;
for (const entry of raw) {
  const [info, sourceName] = entry.split('\t');
  const [mode, kind, oid] = info.split(' ');
  const prefix = 'pstack/skills/statechart/';
  if (kind !== 'blob' || !['100644', '100755'].includes(mode) || !sourceName.startsWith(prefix)) throw new Error(`Unsafe source ${sourceName}`);
  const relative = sourceName.slice(prefix.length);
  if (relative.split('/').includes('..') || isAbsolute(relative)) throw new Error(`Unsafe source path ${relative}`);
  const sourcePath = sourceName.slice('pstack/'.length);
  const targetPath = expected.get(sourcePath);
  if (targetPath !== sourcePath) throw new Error(`Wrong mapped statechart path ${sourcePath}`);
  const target = join(fork, targetPath);
  for (let parent = dirname(target); parent.startsWith(fork); parent = dirname(parent)) {
    if (lstatSync(parent).isSymbolicLink()) throw new Error(`Linked target ancestor ${parent}`);
    if (parent === fork) break;
  }
  if (!lstatSync(target).isFile() || lstatSync(target).isSymbolicLink()) throw new Error(`Invalid target ${target}`);
  const data = readFileSync(target);
  const original = git(upstream, 'cat-file', 'blob', oid);
  const isFixture = /^scripts\/test\/(corpus|charts|grid)\//.test(relative);
  if (!adapted.has(relative)) {
    if (!data.equals(original)) throw new Error(`Unreviewed byte adaptation ${relative}`);
    exact++;
  }
  if ((statSync(target).mode & 0o777) !== (mode === '100755' ? 0o755 : 0o644)) throw new Error(`Mode drift ${relative}`);
  if (isFixture) fixtures++;
  if (mode === '100755') executable++;
  const reason = adapted.get(relative) ?? (isFixture
    ? 'Preserve immutable fixture bytes and Git modes. Captured outputs, model/config inputs and reviewed pure view modules are checked through CLI replay, real TLC parity and pinned render/parser validation; no client state or installation is copied.'
    : 'Preserve exact host-neutral upstream bytes and Git mode. Full source owner/callers and effects reviewed; actual candidate parser, graph, lifecycle, TLC, fuzz/render behavior and strict type checks provide the family verification.');
  proposed.push({ sourcePath, targetPath, disposition: adapted.has(relative) ? 'adapt' : 'port', reason, unit: 'statechart-executables-and-corpus', targetSha256: hash(data), sourceGitBlob: oid, sourceGitMode: mode, targetGitMode: mode });
}
if (proposed.length !== 407 || fixtures !== 362 || exact !== 401) throw new Error('Statechart family census changed');
const upstreamPackage = JSON.parse(git(upstream, 'show', `${source}:pstack/skills/statechart/scripts/package.json`));
upstreamPackage.name = '@pstack/statechart-tools';
if (JSON.stringify(json(join(fork, 'skills/statechart/scripts/package.json'))) !== JSON.stringify(upstreamPackage)) throw new Error('Unexpected package adaptation');
const upstreamRender = git(upstream, 'show', `${source}:pstack/skills/statechart/references/render.md`).toString();
const targetRender = readFileSync(join(fork, 'skills/statechart/references/render.md'), 'utf8');
if (targetRender.match(/```css\n([\s\S]*?)```/)?.[1] !== upstreamRender.match(/```css\n([\s\S]*?)```/)?.[1]) throw new Error('Theme CSS drift');
if (record) {
  const stateDir = absolute('--state-dir');
  const leaseDir = join(stateDir, 'writer-lease');
  const leaseFile = join(leaseDir, 'owner.json');
  for (const directory of [stateDir, leaseDir]) {
    const metadata = lstatSync(directory);
    if (!metadata.isDirectory() || metadata.isSymbolicLink()) throw new Error(`Linked or invalid lease directory ${directory}`);
  }
  const metadata = lstatSync(leaseFile);
  if (!metadata.isFile() || metadata.isSymbolicLink()) throw new Error('Linked or invalid lease record');
  const lease = json(leaseFile);
  if (lease.owner !== required('--owner') || !/^[0-9a-f]{32}$/.test(lease.owner)) throw new Error('Writer ownership mismatch');
  if (lstatSync(ledgerPath).isSymbolicLink()) throw new Error('Linked ledger refused');
  for (const row of proposed) {
    const old = existing.get(row.sourcePath);
    if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Existing statechart disposition differs ${row.sourcePath}`);
    if (!old) { ledger.paths.push(row); existing.set(row.sourcePath, row); }
  }
  ledger.remainingUndispositioned = inventory.paths.length - ledger.paths.length;
  if (ledger.state !== 'partial-port-not-accepted') throw new Error('Do not advance acceptance through this command');
  if (!readFileSync(ledgerPath).equals(ledgerBytes)) throw new Error('Ledger changed during verification');
  const temporary = `${ledgerPath}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(ledger, null, 2) + '\n', { flag: 'wx' });
  renameSync(temporary, ledgerPath);
}
console.log(JSON.stringify({ sourceCommit: source, familyPaths: proposed.length, exactBytePaths: exact, adaptedPaths: [...adapted.keys()], fixturePaths: fixtures, executableModePaths: executable, recorded: record, completedDispositions: ledger.paths.length, remainingUndispositioned: inventory.paths.length - ledger.paths.length, sourceAcceptanceOrPublicationAdvanced: false }, null, 2));
