#!/usr/bin/env node
// Build market/official-ready/index.json (DSH plugin market format 1) for the
// 14 first-wave official-market candidates. Runtime sibling of build-market-index.mjs:
// it reads npm packuments only, never plugin directories.
import fs from 'node:fs';
import path from 'node:path';
import { parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index';
import {
  PUBLIC_REGISTRY,
  fetchPackument,
  mapLimit,
  pluginFromPackument,
  serialize,
} from './market-lib.mjs';

export const INDEX_URL = 'https://perrylink.github.io/dsh-kit/official-ready/index.json';

/** 14 first-wave candidates; group labels are declared in metadata.labels below. */
export const CANDIDATES = [
  // A. voice (6)
  ['dsh-auto-review', 'voice', ['security']],
  ['dsh-industry-research', 'voice', ['non-coding']],
  ['dsh-research-report', 'voice', ['non-coding']],
  ['dsh-memento', 'voice', ['memory']],
  ['dsh-permission-rules', 'voice', ['security']],
  ['dsh-mcp-panel', 'voice', ['mcp']],
  // B. governance loop (3)
  ['dsh-audit-log', 'governance', ['trust-suite']],
  ['dsh-review-inbox', 'governance', ['trust-suite']],
  ['dsh-review-lenses', 'governance', ['review']],
  // C. vertical (5)
  ['dsh-check-pack', 'vertical', ['non-coding']],
  ['dsh-einvoice', 'vertical', ['non-coding']],
  ['dsh-fin-statement', 'vertical', ['non-coding']],
  ['dsh-construction-doc-check', 'vertical', ['non-coding']],
  ['dsh-sanctions', 'vertical', ['non-coding']],
];

const CATEGORY_TITLES = {
  voice: { en: 'Voice · audience & flagship', zh: '声量 · 旗舰' },
  governance: { en: 'Governance · approval & audit', zh: '治理 · 审批与审计' },
  vertical: { en: 'Vertical · compliance & documents', zh: '垂类 · 合规与文档' },
};

const LABEL_TITLES = {
  'official-ready': { en: 'Official-market candidate', zh: '官方市场候选' },
  security: { en: 'Security', zh: '安全' },
  'non-coding': { en: 'Non-coding workflow', zh: '非编程工作流' },
  memory: { en: 'Memory', zh: '记忆' },
  mcp: { en: 'MCP', zh: 'MCP' },
  'trust-suite': { en: 'Trust Suite', zh: '信任套件' },
  review: { en: 'Review', zh: '评审' },
};

const TITLES = {
  'dsh-auto-review': { en: 'Auto Review', zh: '审批二次复核' },
  'dsh-industry-research': { en: 'Industry Research', zh: '行业研究' },
  'dsh-research-report': { en: 'Research Report', zh: '可核验研究报告' },
  'dsh-memento': { en: 'Memento', zh: '跨会话记忆' },
  'dsh-permission-rules': { en: 'Permission Rules', zh: '声明式权限规则' },
  'dsh-mcp-panel': { en: 'MCP Panel', zh: 'MCP 管理台' },
  'dsh-audit-log': { en: 'Audit Log', zh: '哈希链审计日志' },
  'dsh-review-inbox': { en: 'Review Inbox', zh: '人工例外队列' },
  'dsh-review-lenses': { en: 'Review Lenses', zh: '代码审阅透镜' },
  'dsh-check-pack': { en: 'Check Pack', zh: '合规核查器套件' },
  'dsh-einvoice': { en: 'E-Invoice', zh: '电子发票解析与归档' },
  'dsh-fin-statement': { en: 'Fin Statement', zh: '财务三表勾稽' },
  'dsh-construction-doc-check': { en: 'Construction Doc Check', zh: '工程资料核对' },
  'dsh-sanctions': { en: 'Sanctions Screen', zh: '制裁名单预检' },
};

export function buildOfficialReadyIndex(packuments) {
  const plugins = [];
  const dropped = [];
  for (const [name, category, labels] of CANDIDATES) {
    const doc = packuments.get(name);
    if (!doc) {
      dropped.push({ name, reason: 'not-found' });
      continue;
    }
    const plugin = pluginFromPackument(name, doc, {
      labels: ['official-ready', ...labels],
      registry: PUBLIC_REGISTRY,
    });
    if (!plugin) {
      dropped.push({ name, reason: 'no-eligible-version' });
      continue;
    }
    plugin.title = { ...plugin.title, ...TITLES[name] };
    plugin.metadata = {
      ...plugin.metadata,
      category,
      // market-lib filters labels through its generic label table; declare the
      // official-ready taxonomy here explicitly for this curated index.
      labels: [...new Set(['official-ready', ...labels])].sort(),
    };
    plugins.push(plugin);
  }
  const usedLabels = new Set(plugins.flatMap((p) => p.metadata.labels));
  const usedCats = new Set(plugins.map((p) => p.metadata.category).filter(Boolean));
  const index = {
    format: 1,
    title: { en: 'PerryLink DSH official-market candidates', zh: 'PerryLink DSH 官方市场候选（14 个）' },
    description: {
      en: 'First-wave official-market candidates from the PerryLink DSH plugin family. Curated list; not a safety certification and not affiliated with DeepSeek.',
      zh: 'PerryLink DSH 插件家族的首批官方市场候选（14 个）。精选清单，不是安全认证，与 DeepSeek 官方无关。',
    },
    metadata: {
      categories: Object.fromEntries([...usedCats].sort().map((id) => [id, { title: CATEGORY_TITLES[id] ?? { en: id, zh: id } }])),
      labels: Object.fromEntries([...usedLabels].sort().map((id) => [id, { title: LABEL_TITLES[id] ?? { en: id, zh: id } }])),
      sortKeys: {},
    },
    plugins,
  };
  return { index, dropped };
}

async function main() {
  const args = process.argv.slice(2);
  const root = process.cwd();
  const outDir = path.join(root, 'market', 'official-ready');
  const check = args.includes('--check');
  const entries = await mapLimit(CANDIDATES, 8, async ([name]) => {
    try {
      return [name, await fetchPackument(name)];
    } catch (error) {
      return [name, { __error: error.message }];
    }
  });
  const packuments = new Map();
  const errors = [];
  for (const [name, doc] of entries) {
    if (doc?.__error) errors.push(`${name}: ${doc.__error}`);
    else packuments.set(name, doc);
  }
  if (errors.length) {
    console.error(`npm metadata fetch failed for ${errors.length} candidate(s):\n  ${errors.join('\n  ')}`);
    process.exit(2);
  }
  const { index, dropped } = buildOfficialReadyIndex(packuments);
  // Declare only labels/categories actually used.
  const usedLabels = new Set(index.plugins.flatMap((p) => p.metadata.labels));
  const usedCats = new Set(index.plugins.map((p) => p.metadata.category).filter(Boolean));
  index.metadata.labels = Object.fromEntries([...usedLabels].sort().map((id) => [id, { title: LABEL_TITLES[id] ?? { en: id, zh: id } }]));
  index.metadata.categories = Object.fromEntries([...usedCats].sort().map((id) => [id, { title: CATEGORY_TITLES[id] ?? { en: id, zh: id } }]));
  let parsed;
  try {
    parsed = parseMarketIndex(index, new URL(INDEX_URL));
  } catch (error) {
    console.error(`index failed official format-1 validator: ${error.message}`);
    process.exit(1);
  }
  const text = serialize(parsed);
  if (check) {
    const file = path.join(outDir, 'index.json');
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) {
      console.error('market/official-ready/index.json is stale; run npm run build:official-ready');
      process.exit(1);
    }
    console.log(`OK: ${parsed.plugins.length} plugins, ${parsed.plugins.reduce((n, p) => n + p.versions.length, 0)} versions`);
    return;
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.json'), text);
  fs.writeFileSync(path.join(outDir, 'dropped.json'), serialize({ dropped }));
  console.log(`wrote market/official-ready/index.json: ${parsed.plugins.length} plugins, ${parsed.plugins.reduce((n, p) => n + p.versions.length, 0)} versions`);
  if (dropped.length) {
    console.log(`dropped ${dropped.length}: ${dropped.map((d) => d.name + '=' + d.reason).join(', ')}`);
    process.exitCode = 3;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
