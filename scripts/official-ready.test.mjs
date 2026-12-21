import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index';
import { CANDIDATES, INDEX_URL, buildOfficialReadyIndex } from './build-official-ready-index.mjs';

function packument(name) {
  const version = '1.0.0';
  return {
    name,
    versions: {
      [version]: {
        name,
        version,
        description: `${name} demo`,
        author: 'PerryLink',
        homepage: `https://github.com/PerryLink/${name}`,
        repository: { url: `git+https://github.com/PerryLink/${name}.git` },
        dsh: { bundle: { patch: './cordis.patch.yml' } },
        engines: { dsh: '>=0.2.2-0 <0.4.0-0' },
        keywords: ['dsh', 'demo', 'DSH', '  '],
      },
    },
    time: { [version]: '2026-12-19T00:00:00.000Z' },
  };
}

test('official-ready index includes all 24 candidates and parses as format 1', () => {
  const packuments = new Map(CANDIDATES.map(([name]) => [name, packument(name)]));
  const starMap = new Map([['dsh-auto-review', 262], ['dsh-memento', 147]]);
  const { index, dropped } = buildOfficialReadyIndex(packuments, { starMap });
  assert.equal(index.plugins.length, CANDIDATES.length);
  assert.equal(dropped.length, 0);
  for (const [name, category] of CANDIDATES.map(([n, c]) => [n, c])) {
    const plugin = index.plugins.find((p) => p.name === name);
    assert.ok(plugin, name);
    assert.equal(plugin.metadata.category, category);
    assert.ok(plugin.metadata.labels.includes('official-ready'));
  }
  assert.ok(Object.keys(index.metadata.categories).includes('voice'));
  assert.ok(Object.keys(index.metadata.categories).includes('engineering'));
  assert.ok(Object.keys(index.metadata.categories).includes('governance'));
  assert.ok(Object.keys(index.metadata.categories).includes('vertical'));
  assert.ok(Object.keys(index.metadata.labels).includes('trust-suite'));
  assert.ok(Object.keys(index.metadata.sortKeys).includes('github_stars'));
  const parsed = parseMarketIndex(index, new URL(INDEX_URL));
  assert.equal(parsed.plugins.length, CANDIDATES.length);
});

test('missing candidate is dropped, not silently invented', () => {
  const packuments = new Map(CANDIDATES.map(([name]) => [name, packument(name)]));
  packuments.delete('dsh-audit-log');
  const { index, dropped } = buildOfficialReadyIndex(packuments);
  assert.equal(index.plugins.length, CANDIDATES.length - 1);
  assert.deepEqual(dropped, [{ name: 'dsh-audit-log', reason: 'not-found' }]);
});

test('yank-list strips blocked packages and versions cleanly without breaking format 1', () => {
  const packuments = new Map(CANDIDATES.map(([name]) => [name, packument(name)]));
  const yankList = {
    yankedPackages: new Set(['dsh-sanctions']),
    yankedVersions: new Map([['dsh-audit-log', new Set(['1.0.0'])]]),
  };
  const { index, dropped } = buildOfficialReadyIndex(packuments, { yankList });
  assert.equal(index.plugins.length, CANDIDATES.length - 2);
  assert.deepEqual(dropped, [
    { name: 'dsh-audit-log', reason: 'yanked' },
    { name: 'dsh-sanctions', reason: 'yanked' },
  ]);
  const parsed = parseMarketIndex(index, new URL(INDEX_URL));
  assert.equal(parsed.plugins.length, CANDIDATES.length - 2);
});
