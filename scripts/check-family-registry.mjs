#!/usr/bin/env node
// check-family.mjs - structural checks for data/family.json (schema dsh-family/2).
// Additive: it does not change plugins.txt parity or install behavior.
// Usage: node scripts/check-family.mjs
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = process.env.DSH_FAMILY_WORKSPACE || resolve(ROOT, '..');
const read = (p) => readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const readJson = (p) => JSON.parse(read(p));
const repoOf = (spec) => ({ '@perrylink/dsh-github': 'dsh-github', '@perrylink/dsh-plugin-doctor': 'dsh-plugin-doctor', '@perrylink/dsh-plugin-kit': 'dsh-plugin-kit', '@perrylink/dsh-skill-pack-security-provider': 'dsh-skill-pack-security', '@perrylink/dsh-ticktick': 'dsh-ticktick' }[spec] || spec.replace(/^@[^/]+\//, ''));
const lines = (p) => read(p).split(/\r?\n/).map((l) => l.replace(/\s+#.*$/, '').trim()).filter((l) => l && !l.startsWith('#'));

const failures = [];
const warnings = [];
const fail = (m) => failures.push(m);
const warn = (m) => warnings.push(m);

let doc;
try { doc = readJson(join(ROOT, 'data', 'family.json')); } catch (e) { fail('data/family.json missing or unparsable: ' + e.message); }
if (doc) {
  if (doc.schema !== 'dsh-family/2') fail('schema is ' + doc.schema + ', expected dsh-family/2');
  const repos = Array.isArray(doc.repos) ? doc.repos : [];
  const family = repos.filter((r) => r.kind !== 'external');
  const byName = new Map(family.map((r) => [r.name, r]));
  if (doc.counts.entries !== family.length) fail('counts.entries=' + doc.counts.entries + ' but family rows=' + family.length);
  if (doc.counts.external !== repos.length - family.length) fail('counts.external mismatch');
  const names = new Set(); const pkgs = new Set(); const urls = new Set();
  for (const r of repos) {
    if (!r.name) { fail('row without name'); continue; }
    if (names.has(r.name)) fail('duplicate name: ' + r.name);
    names.add(r.name);
    if (r.kind === 'external') continue;
    if (r.pkg && pkgs.has(r.pkg)) fail('duplicate package: ' + r.pkg);
    if (r.pkg) pkgs.add(r.pkg);
    if (r.repo && urls.has(r.repo)) fail('duplicate repo: ' + r.repo);
    if (r.repo) urls.add(r.repo);
    if (!['active', 'frozen', 'retired', 'archived'].includes(r.status)) fail(r.name + ': unknown status ' + r.status);
    if (!r.tier) fail(r.name + ': missing tier');
    if (r.status === 'retired' && r.install && (r.install.pluginsTxt || r.install.pluginsDomainTxt)) fail(r.name + ': retired but listed as installable');
    if (r.install && r.install.pluginsTxt && !String(r.installScope).startsWith('mainline-')) warn(r.name + ': in plugins.txt but familyScope=' + r.install.familyScope);
  }
  // plugins.txt
  const pluginSpecs = lines(join(ROOT, 'plugins.txt')).map(repoOf);
  const pluginSet = new Set(pluginSpecs);
  for (const name of pluginSet) if (!byName.has(name)) fail('plugins.txt lists ' + name + ' but family.json has no row');
  for (const r of family) if (r.install && r.install.pluginsTxt && !pluginSet.has(r.name)) fail(r.name + ': install.pluginsTxt=true but absent from plugins.txt');
  // plugins-domain.txt
  const domainSet = new Set(lines(join(ROOT, 'plugins-domain.txt')).map(repoOf));
  for (const name of domainSet) if (!byName.has(name)) fail('plugins-domain.txt lists ' + name + ' but family.json has no row');
  for (const r of family) if (r.install && r.install.pluginsDomainTxt && !domainSet.has(r.name)) fail(r.name + ': install.pluginsDomainTxt=true but absent from plugins-domain.txt');
  // legacy roster subset
  try {
    const roster = readJson(join(ROOT, 'data', 'repos.json')).repos;
    for (const r of roster) if (!byName.has(r.name)) fail('data/repos.json entry ' + r.name + ' is absent from family.json');
    const statusDrift = roster.filter((r) => (byName.get(r.name)?.status || '') !== r.status).map((r) => r.name + '(' + r.status + '->' + byName.get(r.name).status + ')');
    if (statusDrift.length) warn('status differs between repos.json and family.json: ' + statusDrift.join(', '));
  } catch (e) { warn('data/repos.json not checkable: ' + e.message); }
  // catalog coverage (informational during W0)
  try {
    const catalog = readJson(join(WORKSPACE, 'dsh-catalog', 'data', 'packages.json'));
    const catalogued = new Set(catalog.map((p) => p.npm));
    const missing = family.filter((r) => r.npm && r.npm.published && !catalogued.has(r.npm.name));
    if (missing.length) warn(catalog.length + ' catalog rows; ' + missing.length + ' published family packages absent from catalog (e.g. ' + missing.slice(0, 10).map((r) => r.name).join(', ') + ')');
  } catch (e) { warn('catalog not checkable: ' + e.message); }
  // drift
  const drift = family.filter((r) => r.npm && r.npm.drift && r.npm.drift !== 'sync');
  if (drift.length) warn('npm/local version drift (' + drift.length + '): ' + drift.map((r) => r.name + '=' + r.npm.drift).join(', '));
  console.log('check-family: ' + family.length + ' family entries, ' + (repos.length - family.length) + ' external; ' + pluginSet.size + ' in plugins.txt, ' + domainSet.size + ' in plugins-domain.txt');
}
for (const w of warnings) console.log('WARN ' + w);
for (const f of failures) console.log('FAIL ' + f);
console.log('check-family: ' + (failures.length === 0 ? 'PASS' : 'FAIL') + ' (' + failures.length + ' failure(s), ' + warnings.length + ' warning(s))');
process.exit(failures.length === 0 ? 0 : 1);
