#!/usr/bin/env node
// apply-craft.mjs - generate AGENTS.md and add .tmp hygiene to family repositories.
// Read-only by default; pass --apply to write. Uses data/family.json as the registry.
// Usage:
//   node scripts/apply-craft.mjs --repo dsh-param-repair --dry-run
//   node scripts/apply-craft.mjs --repo dsh-param-repair --apply
//   node scripts/apply-craft.mjs --tier U --limit 5 --apply
//   node scripts/apply-craft.mjs --all --apply
import { existsSync, readFileSync, writeFileSync, appendFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE_ROOT = resolve(ROOT, '..', '..');
const APPLY = process.argv.includes('--apply');
const FORCE = process.argv.includes('--force');
const ALL = process.argv.includes('--all');
const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : null; };
const repos = new Set(); for (let i = 0; i < process.argv.length; i += 1) if (process.argv[i] === '--repo') repos.add(process.argv[i + 1]);
const tierFilter = arg('--tier');
const limit = Number(arg('--limit') || '0');
const reportPath = arg('--report');
const family = JSON.parse(readFileSync(join(ROOT, 'data', 'family.json'), 'utf8'));
const tierSection = {
  U: '',
  UI: ['## Client face', '', '- Host and client entries stay separate; the client bundle leaves react, react-dom and UI primitives external.', '- Drive layout with container queries; verify 390 px and desktop width in English and Chinese before release.', '- Screenshots for release notes live under docs/assets/.', ''].join('\n'),
  DOM: ['## Domain rules', '', '- Rule packs live under rules/ with a citation gate; every citation carries document, number, clause, verbatim excerpt and source.', '- dsh.demo metadata points at existing samples; the report is deterministic with an explicit skipped list.', '- Reports never adjudicate compliance or liability.', ''].join('\n'),
  INF: ['## Family data', '', '- This repository is infrastructure, not an end-user plugin.', '- Roster/catalog data is generated; the generator and its check run in the same change.', ''].join('\n'),
  RET: ['## Retirement', '', '- Do not develop new features; security and install-breaking fixes only.', '- The README banner and npm deprecation message name the successor.', ''].join('\n'),
};
function commandsFor(pkg, dir) {
  const s = pkg.scripts || {};
  const pm = existsSync(join(dir, 'pnpm-lock.yaml')) ? 'pnpm' : existsSync(join(dir, 'yarn.lock')) ? 'yarn' : 'npm';
  const out = [];
  out.push(pm === 'pnpm' ? 'pnpm install --frozen-lockfile' : pm === 'yarn' ? 'yarn install --frozen-lockfile' : 'npm ci');
  for (const key of ['build', 'lint', 'typecheck', 'test', 'coverage', 'check']) if (s[key]) out.push(pm + ' run ' + key);
  if (!s.check) out.push('# no aggregate check yet: add a check script (DSH-CRAFT CR-05)');
  return out.join('\n');
}
function layoutFor(dir) {
  const dirs = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules').map((e) => e.name + '/').sort();
  const files = ['package.json', 'cordis.patch.yml', 'tsconfig.json', 'AGENTS.md', 'README.md'].filter((f) => existsSync(join(dir, f)));
  return ['Top-level directories: ' + (dirs.join(', ') || '(none)'), 'Key files: ' + files.join(', '), '', 'Source lives under src/ (or the entry declared in package.json exports); tests live under test/ or tests/.'].join('\n');
}
function releaseFor(pkg, dir) {
  const wf = existsSync(join(dir, '.github', 'workflows')) ? readdirSync(join(dir, '.github', 'workflows')).filter((f) => /publish|release/i.test(f)) : [];
  if (wf.length) return 'Tag v' + (pkg.version || 'X.Y.Z') + ' and let .github/workflows/' + wf[0] + ' publish to npm; keep CHANGELOG.md current and set the GitHub Release notes from it.';
  return 'Update CHANGELOG.md, tag v' + (pkg.version || 'X.Y.Z') + ' matching package.json version, and publish from CI with provenance.';
}
const rows = family.repos.filter((r) => r.kind !== 'external' && r.dir);
const wanted = [];
for (const r of rows) {
  if (repos.size && !repos.has(r.name)) continue;
  if (tierFilter && r.tier !== tierFilter) continue;
  wanted.push(r);
}
const slice = limit > 0 ? wanted.slice(0, limit) : wanted;
const acts = [];
for (const r of slice) {
  const dir = resolve(WORKSPACE_ROOT, r.dir);
  if (!existsSync(join(dir, 'package.json'))) { acts.push({ name: r.name, action: 'skip-no-package' }); continue; }
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const agentsPath = join(dir, 'AGENTS.md');
  if (existsSync(agentsPath) && !FORCE) { acts.push({ name: r.name, action: 'exists' }); continue; }
  const tier = r.tier === 'INF' ? 'INF' : r.status === 'retired' ? 'RET' : r.tier;
  const template = readFileSync(join(ROOT, 'templates', 'agents', tier + '.md'), 'utf8');
  const text = template
    .replace(/\{\{name\}\}/g, r.pkg || r.name)
    .replace(/\{\{layout\}\}/g, layoutFor(dir))
    .replace(/\{\{commands\}\}/g, commandsFor(pkg, dir))
    .replace(/\{\{gate_text\}\}/g, (pkg.scripts && pkg.scripts.check) ? '`pnpm run check` is the single aggregate gate. CI runs the same command on push and pull requests. Do not merge or release on a red gate. If a check cannot run locally, say so explicitly and mark it not-run — a skip is never a pass.' : 'No aggregate gate is defined yet. Add a `check` script that runs the documented build/typecheck/test/lint chain (DSH-CRAFT CR-05); until then this repository is not C1-compliant. Do not claim a green gate.')
    .replace(/\{\{release\}\}/g, releaseFor(pkg, dir))
    .replace(/\{\{tier_section\}\}/g, tierSection[tier] || '')
    .replace(/\n{3,}/g, '\n\n');
  const giPath = join(dir, '.gitignore');
  const gi = existsSync(giPath) ? readFileSync(giPath, 'utf8') : '';
  const needTmp = !/(^|\n)\s*\.tmp\/?\s*(\n|$)/.test(gi);
  acts.push({ name: r.name, action: APPLY ? 'written' : 'would-write', agents: true, tmp: needTmp });
  if (APPLY) {
    writeFileSync(agentsPath, text);
    if (needTmp) appendFileSync(giPath, (gi.endsWith('\n') || gi === '' ? '' : '\n') + '.tmp/\n');
  }
}
const summary = {};
for (const a of acts) summary[a.action] = (summary[a.action] || 0) + 1;
console.log(JSON.stringify({ apply: APPLY, mode: ALL ? 'all' : 'selected', summary, total: acts.length, actions: acts }, null, 2));
if (reportPath) writeFileSync(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), apply: APPLY, acts }, null, 2));
