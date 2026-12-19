import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveKitBundlePlugins } from './v2-kit-manifest.mjs';

test('resolveKitBundlePlugins deduplicates plugins across scenario packs', () => {
  const res = resolveKitBundlePlugins([
    { name: 'sec', plugins: ['dsh-mask', 'dsh-security-pack'] },
    { name: 'fin', plugins: ['dsh-mask', 'dsh-fund-research'] },
  ]);
  assert.deepEqual(res.plugins, ['dsh-mask', 'dsh-security-pack', 'dsh-fund-research']);
});
