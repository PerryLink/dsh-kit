#!/usr/bin/env node
// gen-family.mjs - generate data/family.json (schema dsh-family/2), the full-family registry.
// Sources: plugin checkouts, data/repos.json (curated), dsh-catalog/data/packages.json,
// family.txt / plugins.txt / plugins-domain.txt (install scopes), npm registry (live or snapshot).
// Usage: node scripts/gen-family.mjs [--check] [--refresh]
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = process.env.DSH_FAMILY_WORKSPACE || resolve(ROOT, '..');
const CHECK = process.argv.includes('--check');
const REFRESH = process.argv.includes('--refresh');
const OUT = join(ROOT, 'data', 'family.json');
const NPM_SNAPSHOT = join(ROOT, 'data', 'npm-snapshot.json');
const read = (p) => readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const readJson = (p) => JSON.parse(read(p));
const exists = (p) => existsSync(p);
const sh = (cmd, args, cwd) => {
  try { return execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000 }).trim(); }
  catch { return ''; }
};
const norm = (s) => String(s || '').replace(/^https?:\/\/gh-proxy\.com\//, '').replace(/\.git$/, '');
function repoSlug(url) {
  const m = norm(url).match(/github\.com(?::\d+)?[\/:]([^\/]+)\/([^\/]+)$/i);
  return m ? m[1] + '/' + m[2] : '';
}
function lines(p) {
  if (!exists(p)) return [];
  return read(p).split(/\r?\n/).map((l) => l.replace(/\s+#.*$/, '').trim()).filter((l) => l && !l.startsWith('#'));
}
function specToName(spec) { return spec.replace(/^@[^/]+\//, ''); }
const repoOf = (spec) => ({ '@perrylink/dsh-github': 'dsh-github', '@perrylink/dsh-plugin-doctor': 'dsh-plugin-doctor', '@perrylink/dsh-plugin-kit': 'dsh-plugin-kit', '@perrylink/dsh-skill-pack-security-provider': 'dsh-skill-pack-security', '@perrylink/dsh-ticktick': 'dsh-ticktick' }[spec] || specToName(spec));


// Infra/tooling rows are not listed in dsh-catalog/data/packages.json (they are
// not market plugins), so the catalog snapshot used to show an empty Chinese
// summary for them. Keep a small curated Chinese display-name fallback here so
// `summary_zh` is never blank while the market catalog stays plugin-only.
const INFRA_ZH = new Map([
  ['dsh-audit-log', '审计日志'],
  ['dsh-catalog', '家族目录'],
  ['dsh-certification', '插件认证'],
  ['dsh-clinic', '插件医生'],
  ['dsh-codemod', '代码迁移'],
  ['dsh-decision-record', '决策记录'],
  ['dsh-famling', '像素桌宠'],
  ['dsh-fin-statement', '三表勾稽'],
  ['dsh-github-bot', 'GitHub 机器人'],
  ['dsh-install-audit', '安装审计'],
  ['dsh-install-ledger', '安装台账'],
  ['perrylink-dsh-kit', '插件工具包'],
  ['dsh-plugin-certification', '插件认证'],
  ['dsh-plugin-ci', '插件 CI'],
  ['dsh-plugin-portal', '插件门户'],
  ['dsh-plugin-upgrade-016', '插件升级 0.16'],
  ['dsh-research-bench', '研究基准'],
  ['dsh-review-lenses', '评审透镜'],
  ['dsh-review-inbox', '复核收件箱'],
  ['dsh-scaffold', '插件脚手架'],
  ['dsh-security-pack', '安全包'],
  ['dsh-skill-pack-security', '技能安全包'],
  ['dsh-wechat', '微信桥'],
  ['dsh-next-suite', '下一代套件'],
  ['dsh-os-suite', 'OS 运维套件'],
])

const INFRA = new Set(['perrylink-dsh-kit', 'dsh-plugin-tools', 'dsh-family-catalog', 'dsh-catalog', 'dsh-plugin-portal', 'dsh-plugin-certification', 'dsh-certification', 'dsh-scaffold', 'dsh-plugin-guide', 'dsh-primer', 'dsh-clinic', 'dsh-codemod', 'dsh-security-pack', 'dsh-eval-pack', 'dsh-test-harness', 'dsh-community-bench', 'dsh-plugin-upgrade-015', 'dsh-plugin-upgrade-016', 'dsh-policy-ledger', 'dsh-cert-mcp', 'dsh-check-pack', 'dsh-plugin-dev', 'dsh-plugin-doctor', 'dsh-plugin-kit']);
const WORKSPACE_DIRS = [
  { name: 'dsh-clinic', role: 'infra', note: 'doctor (workspace clone, no git)' },
  { name: 'dsh-codemod', role: 'infra', note: 'upgrade codemod (workspace clone, no git)' },
  { name: 'dsh-github-bot', role: 'plugin', note: 'github bot (workspace clone, no git)' },
  { name: 'dsh-security-pack', role: 'infra', note: 'security skills pack (workspace clone, no git)' },
];
const TIER_RULES = (pkg, dir, abs) => (INFRA.has(dir) ? 'INF' : (pkg.dsh && pkg.dsh.client) ? 'UI' : exists(join(abs, 'rules')) ? 'DOM' : 'U');

// curated overlays
const curated = readJson(join(ROOT, 'data', 'repos.json'));
const curatedByName = new Map(curated.repos.map((r) => [r.name, r]));
let catalog = [];
try { catalog = readJson(join(WORKSPACE, 'dsh-catalog', 'data', 'packages.json')); } catch {}
const catalogByName = new Map(catalog.map((p) => [repoOf(p.npm), p]));
const catalogByNpm = new Map(catalog.map((p) => [p.npm, p]));

// install scopes
const pluginsTxt = new Set(lines(join(ROOT, 'plugins.txt')).map(repoOf));
// A roster spec marked with a trailing "# opt-in" is an opt-in plugin even when
// it is absent from family.txt (for example an install-only pack). Without this,
// the fallback below promoted every plugins.txt spec to mainline-default.
const pluginLines = read(join(ROOT, 'plugins.txt'))
  .split(/\r?\n/)
  .filter((line) => line.trim() && !line.trim().startsWith('#'));
const optInTxt = new Set(
  pluginLines
    .filter((line) => /#\s*opt-in/.test(line))
    .map((line) => repoOf(line.replace(/\s+#.*$/, '').trim())),
);
const domainTxt = new Set(lines(join(ROOT, 'plugins-domain.txt')).map(repoOf));
const familySections = {};
for (const line of read(join(ROOT, 'family.txt')).split(/\r?\n/)) {
  const m = line.match(/^#\s*──\s*([a-z-]+)\s*\((\d+)\)\s*──/);
  if (m) familySections[m[1]] = [];
}
let sec = null;
for (const line of read(join(ROOT, 'family.txt')).split(/\r?\n/)) {
  const m = line.match(/^#\s*──\s*([a-z-]+)\s*\((\d+)\)\s*──/);
  if (m) { sec = m[1]; continue; }
  if (sec && line.trim() && !line.trim().startsWith('#')) familySections[sec].push(repoOf(line.trim()));
}
const scope = new Map();
for (const [s, list] of Object.entries(familySections)) for (const n of list) scope.set(n, s);
for (const n of domainTxt) if (!scope.has(n)) scope.set(n, 'domain-opt-in');
for (const n of pluginsTxt) {
  if (!scope.has(n)) scope.set(n, optInTxt.has(n) ? 'mainline-opt-in' : 'mainline-default');
}

// npm snapshot
async function fetchNpm(names) {
  const out = {};
  let i = 0;
  const worker = async () => {
    while (i < names.length) {
      const name = names[i++];
      try {
        const res = await fetch('https://registry.npmjs.org/' + encodeURIComponent(name).replace('%2F', '/') + '/latest', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
        if (res.ok) {
          const d = await res.json();
          out[name] = { exists: true, latest: d.version, deprecated: Boolean(d.deprecated), provenance: Boolean(d.dist && d.dist.attestations && d.dist.attestations.provenance), license: d.license || '' };
        } else out[name] = { exists: false, status: res.status };
      } catch (e) { out[name] = { exists: false, error: String(e.message || e) }; }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return out;
}

// scan checkouts
const repos = [];
const seen = new Set();
const EXCLUDED_DIRS = new Set(['dsh-research-hub', 'dsh-plugin-devtools-archive']);
for (const entry of readdirSync(WORKSPACE, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith('.') || EXCLUDED_DIRS.has(entry.name)) continue;
  const abs = join(WORKSPACE, entry.name);
  if (!exists(join(abs, '.git'))) continue;
  const pkgPath = join(abs, 'package.json');
  if (!exists(pkgPath)) continue;
  let pkg;
  try { pkg = JSON.parse(read(pkgPath)); } catch { continue; }
  const isDshPlugin = Boolean(pkg.dsh) || /^dsh-/.test(pkg.name || '') || (Array.isArray(pkg.keywords) && pkg.keywords.includes('dsh-plugin'));
  if (!isDshPlugin) continue;
  const remote = sh('git', ['remote', 'get-url', 'origin'], abs);
  const owner = (repoSlug(remote).split('/')[0] || '').toLowerCase();
  const isFamily = owner === 'perrylink';
  const name = entry.name;
  if (!isFamily) { repos.push({ name, kind: 'external', note: remote }); seen.add(name); continue; }
  const dirName = name;
  const status = curatedByName.get(dirName)?.status || curatedByName.get(pkg.name)?.status || 'active';
  const group = curatedByName.get(dirName)?.group || curatedByName.get(pkg.name)?.group || '';
  const cat = catalogByNpm.get(pkg.name) || catalogByName.get(dirName) || {};
  const readmes = readdirSync(abs).filter((f) => /^README([._-][A-Za-z-]+)?\.md$/i.test(f));
  const scripts = pkg.scripts || {};
  const agents = exists(join(abs, 'AGENTS.md'));
  let locales = 0;
  try { locales = readdirSync(join(abs, 'locale')).filter((f) => f.endsWith('.json')).length; } catch {}
  let wf = 0;
  try { wf = readdirSync(join(abs, '.github', 'workflows')).filter((f) => /\.ya?ml$/.test(f)).length; } catch {}
  const tracked = sh('git', ['ls-files'], abs).split(/\r?\n/).filter(Boolean);
  const dataDirs = new Set(['rules', 'fixtures', 'samples', 'data', 'locale', 'assets', 'docs', 'test', 'tests', '__fixtures__', 'snapshots']);
  let big = 0;
  for (const rel of tracked) {
    if (!/\.(ts|tsx|js|mjs|cjs|jsx|css)$/.test(rel)) continue;
    if (rel.split('/').some((s) => dataDirs.has(s))) continue;
    try { if (read(join(abs, rel)).split('\n').length > 1000) big += 1; } catch {}
  }
  const tier = TIER_RULES(pkg, dirName, abs);
  repos.push({
    name: dirName, pkg: pkg.name || dirName, kind: INFRA.has(dirName) ? 'infra' : 'plugin', role: INFRA.has(dirName) ? 'infra' : (curatedByName.get(dirName)?.role || 'plugin'),
    repo: repoSlug(remote) ? 'https://github.com/' + repoSlug(remote) : '', dir: 'plugins/' + entry.name, tier, status,
    group: group || cat.categories?.[0] || '', categories: cat.categories || [], installScope: scope.get(dirName) || 'none', install: { pluginsTxt: pluginsTxt.has(dirName), pluginsDomainTxt: domainTxt.has(dirName), familyScope: familySections ? Object.entries(familySections).find(([, list]) => list.includes(dirName))?.[0] ?? null : null },
    stars: curatedByName.get(dirName)?.star ?? null, displayName: cat.displayName || '', displayNameZh: cat.displayNameZh || INFRA_ZH.get(dirName) || '',
    npmName: pkg.name || dirName, localVersion: pkg.version || '', git: { branch: sh('git', ['rev-parse', '--abbrev-ref', 'HEAD'], abs), dirty: sh('git', ['status', '--porcelain'], abs).split(/\r?\n/).filter(Boolean).length, head: sh('git', ['rev-parse', '--short', 'HEAD'], abs), lastCommit: sh('git', ['log', '-1', '--format=%cI'], abs) },
    craft: { agents, lint: Boolean(scripts.lint), typecheck: Boolean(scripts.typecheck), test: Boolean(scripts.test), coverage: Boolean(scripts.coverage) || Object.entries(scripts).some(([k, v]) => /coverage/.test(k) || /coverage/.test(String(v))), check: Boolean(scripts.check), ciWorkflows: wf, readmeLanguages: readmes.length, locales, bigCodeFiles: big, socialPreview: exists(join(abs, 'docs', 'social-preview.png')) },
  });
  seen.add(dirName);
}
// non-git workspace dirs + registry repo
for (const w of WORKSPACE_DIRS) {
  if (seen.has(w.name)) continue;
  const abs = join(WORKSPACE, w.name);
  if (!exists(abs)) continue;
  let pkg = {};
  try { pkg = JSON.parse(read(join(abs, 'package.json'))); } catch {}
  repos.push({ name: w.name, pkg: pkg.name || w.name, kind: 'workspace', role: w.role, repo: 'https://github.com/PerryLink/' + w.name, dir: 'plugins/' + w.name, tier: INFRA.has(w.name) ? 'INF' : 'U', status: 'active', group: '', categories: [], installScope: scope.get(w.name) || 'none', stars: null, displayName: '', displayNameZh: INFRA_ZH.get(w.name) || '', npmName: pkg.name || w.name, localVersion: pkg.version || '', git: null, craft: null, note: w.note });
  seen.add(w.name);
}
if (!seen.has('perrylink-dsh-kit')) {
  repos.push({ name: 'perrylink-dsh-kit', pkg: null, kind: 'registry', role: 'infra', repo: 'https://github.com/PerryLink/dsh-kit', dir: 'plugins/perrylink-dsh-kit', tier: 'INF', status: 'active', group: '生态', categories: [], installScope: 'none', stars: curatedByName.get('perrylink-dsh-kit')?.star ?? null, displayName: '', displayNameZh: INFRA_ZH.get('perrylink-dsh-kit') || '', npmName: null, localVersion: '', git: null, craft: null });
}
// curated roster entries with no local checkout (e.g. dsh-community-bench)
for (const r of curated.repos) {
  if (seen.has(r.name)) continue;
  const inTxt = pluginsTxt.has(r.name);
  const inDomain = domainTxt.has(r.name);
  repos.push({ name: r.name, pkg: r.name, kind: 'plugin', role: r.role || 'plugin', repo: r.github || '', dir: null, tier: 'U', status: r.status || 'active', group: r.group || '', categories: [], installScope: inTxt ? 'mainline-default' : inDomain ? 'domain-opt-in' : 'none', install: { pluginsTxt: inTxt, pluginsDomainTxt: inDomain, familyScope: null }, stars: r.star ?? null, displayName: '', displayNameZh: INFRA_ZH.get(r.name) || '', npmName: r.name, localVersion: '', git: null, craft: null, note: 'no local checkout (roster-only entry)' });
  seen.add(r.name);
}

// dedupe by name, keep first
const uniq = [];
const names = new Set();
for (const r of repos) { if (names.has(r.name)) continue; names.add(r.name); uniq.push(r); }

// npm
const npmNames = uniq.filter((r) => r.npmName && r.kind !== 'external').map((r) => r.npmName);
let snapshot = null;
if (!REFRESH && exists(NPM_SNAPSHOT)) snapshot = readJson(NPM_SNAPSHOT);
if (!snapshot) {
  console.error('fetching npm registry for ' + npmNames.length + ' packages...');
  const entries = await fetchNpm(npmNames);
  snapshot = { fetchedAt: new Date().toISOString(), registry: 'https://registry.npmjs.org', entries };
  writeFileSync(NPM_SNAPSHOT, JSON.stringify(snapshot, null, 2) + '\n');
}
for (const r of uniq) {
  if (!r.npmName) { r.npm = null; continue; }
  const e = snapshot.entries[r.npmName];
  if (!e || !e.exists) { r.npm = { name: r.npmName, published: false, status: e?.status ?? null }; continue; }
  const cmp = (a, b) => { const pa = String(a).split(/[.-]/), pb = String(b).split(/[.-]/); for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const x = parseInt(pa[i]) || 0, y = parseInt(pb[i]) || 0; if (x !== y) return x - y; } return 0; };
  let drift = 'sync';
  if (r.localVersion) { const c = cmp(r.localVersion, e.latest); drift = c < 0 ? 'behind' : c > 0 ? 'ahead' : 'sync'; }
  r.npm = { name: r.npmName, published: true, latest: e.latest, deprecated: Boolean(e.deprecated), provenance: Boolean(e.provenance), license: e.license || '', drift };
}

const family = uniq.filter((r) => r.kind !== 'external');
const by = (key) => family.reduce((acc, r) => { const v = typeof key === 'function' ? key(r) : r[key]; acc[v || 'none'] = (acc[v || 'none'] || 0) + 1; return acc; }, {});
const doc = {
  schema: 'dsh-family/2',
  generatedAt: new Date().toISOString(),
  generatedBy: 'perrylink-dsh-kit/scripts/gen-family.mjs',
  note: 'Full-family registry. Install rosters remain plugins.txt (mainline) and plugins-domain.txt (opt-in); data/repos.json remains the legacy curated roster view.',
  workspace: WORKSPACE,
  npmSnapshot: snapshot.fetchedAt,
  counts: {
    entries: family.length,
    external: uniq.length - family.length,
    byKind: by('kind'), byTier: by('tier'), byStatus: by('status'), byInstallScope: by('installScope'),
    npmPublished: family.filter((r) => r.npm && r.npm.published).length,
    npmProvenance: family.filter((r) => r.npm && r.npm.provenance).length,
    npmUnpublished: family.filter((r) => r.npm && !r.npm.published).map((r) => r.name),
    drift: by('npm' in family[0] ? (r) => (r.npm ? r.npm.drift : 'no-npm') : 'none'),
    craft: {
      agents: family.filter((r) => r.craft && r.craft.agents).length,
      lint: family.filter((r) => r.craft && r.craft.lint).length,
      coverage: family.filter((r) => r.craft && r.craft.coverage).length,
      check: family.filter((r) => r.craft && r.craft.check).length,
      socialPreview: family.filter((r) => r.craft && r.craft.socialPreview).length,
      withBigFiles: family.filter((r) => r.craft && r.craft.bigCodeFiles > 0).length,
    },
  },
  repos: uniq.sort((a, b) => (a.kind === 'external') - (b.kind === 'external') || a.name.localeCompare(b.name)),
};
const json = JSON.stringify(doc, null, 2) + '\n';
if (CHECK) {
  let prev = '';
  try { prev = read(OUT); } catch {}
  // generatedAt is the wall-clock stamp of the generation run, not data. Ignore
  // it when checking freshness so `--check` can actually succeed against the
  // file written a second earlier; every data field is still compared exactly.
  const comparable = (text) => { try { const parsed = JSON.parse(text); delete parsed.generatedAt; return JSON.stringify(parsed); } catch { return text; } };
  if (comparable(prev) !== comparable(json)) { console.error('family.json is stale - run: node scripts/gen-family.mjs'); process.exit(1); }
  console.log('family.json is up to date (' + family.length + ' entries)');
  process.exit(0);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, json);
console.log('wrote data/family.json: ' + family.length + ' family entries, ' + (uniq.length - family.length) + ' external');
console.log(JSON.stringify(doc.counts, null, 1));
