#!/usr/bin/env node
// Build market/official-ready/index.json (DSH plugin market format 1) for the
// 24 first-wave official-market candidates. Runtime sibling of build-market-index.mjs:
// it reads npm packuments + optional local star snapshot + yank-list.json, never plugin directories.
import fs from 'node:fs';
import path from 'node:path';
import { parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index';
import {
  PUBLIC_REGISTRY,
  applyYankList,
  fetchPackument,
  mapLimit,
  pluginFromPackument,
  readYankList,
  serialize,
} from './market-lib.mjs';

export const INDEX_URL = 'https://perrylink.github.io/dsh-kit/official-ready/index.json';

/** 24 first-wave official-market candidates in explicit publisher display order. */
export const CANDIDATES = [
  // A. voice & flagship core (10)
  ['dsh-auto-review', 'voice', ['security']],
  ['dsh-industry-research', 'voice', ['non-coding']],
  ['dsh-research-report', 'voice', ['non-coding']],
  ['dsh-memento', 'voice', ['memory']],
  ['dsh-permission-rules', 'voice', ['security']],
  ['dsh-mcp-panel', 'voice', ['mcp']],
  ['dsh-fund-research', 'voice', ['non-coding']],
  ['dsh-doublecheck', 'voice', ['review']],
  ['dsh-data-quality', 'voice', ['non-coding']],
  ['dsh-library', 'voice', ['memory']],
  // B. engineering & local runtime (6)
  ['dsh-lsp-actions', 'engineering', ['dev']],
  ['dsh-github-bot', 'engineering', ['dev']],
  ['dsh-checkpoint-rewind', 'engineering', ['dev']],
  ['dsh-session-sync', 'engineering', ['dev']],
  ['dsh-local-ai', 'engineering', ['local-first']],
  ['dsh-security-pack', 'engineering', ['security']],
  // C. governance loop (3)
  ['dsh-audit-log', 'governance', ['trust-suite']],
  ['dsh-review-inbox', 'governance', ['trust-suite']],
  ['dsh-review-lenses', 'governance', ['review']],
  // D. vertical compliance & documents (5)
  ['dsh-check-pack', 'vertical', ['non-coding']],
  ['dsh-einvoice', 'vertical', ['non-coding']],
  ['dsh-fin-statement', 'vertical', ['non-coding']],
  ['dsh-construction-doc-check', 'vertical', ['non-coding']],
  ['dsh-sanctions', 'vertical', ['non-coding']],
];

const CATEGORY_TITLES = {
  voice: { en: 'Voice · audience & flagship', zh: '声量 · 核心旗舰' },
  engineering: { en: 'Engineering · workflow & local-first', zh: '工程 · 研发流与本地底座' },
  governance: { en: 'Governance · approval & audit', zh: '治理 · 审批与审计' },
  vertical: { en: 'Vertical · compliance & documents', zh: '垂类 · 合规与文档' },
};

const LABEL_TITLES = {
  'official-ready': { en: 'Official-market candidate', zh: '官方市场候选' },
  security: { en: 'Security', zh: '安全' },
  'non-coding': { en: 'Non-coding workflow', zh: '非编程工作流' },
  memory: { en: 'Memory', zh: '记忆' },
  mcp: { en: 'MCP', zh: 'MCP' },
  dev: { en: 'Developer workflow', zh: '研发工作流' },
  'local-first': { en: 'Local-first', zh: '本地优先' },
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
  'dsh-fund-research': { en: 'Fund Research', zh: '公募基金研究' },
  'dsh-doublecheck': { en: 'Doublecheck', zh: '交付质量门禁' },
  'dsh-data-quality': { en: 'Data Quality', zh: '数据质量核查' },
  'dsh-library': { en: 'Library', zh: '本地知识库' },
  'dsh-lsp-actions': { en: 'LSP Actions', zh: 'LSP 语义重构' },
  'dsh-github-bot': { en: 'GitHub Bot', zh: 'GitHub 审批流自动化' },
  'dsh-checkpoint-rewind': { en: 'Checkpoint Rewind', zh: '三态快照回滚' },
  'dsh-session-sync': { en: 'Session Sync', zh: '跨设备加密会话同步' },
  'dsh-local-ai': { en: 'Local AI', zh: '本地模型桥接' },
  'dsh-security-pack': { en: 'Security Pack', zh: '安全基线与供应链门禁' },
  'dsh-audit-log': { en: 'Audit Log', zh: '哈希链审计日志' },
  'dsh-review-inbox': { en: 'Review Inbox', zh: '人工例外队列' },
  'dsh-review-lenses': { en: 'Review Lenses', zh: '代码审阅透镜' },
  'dsh-check-pack': { en: 'Check Pack', zh: '合规核查器套件' },
  'dsh-einvoice': { en: 'E-Invoice', zh: '电子发票解析与归档' },
  'dsh-fin-statement': { en: 'Fin Statement', zh: '财务三表勾稽' },
  'dsh-construction-doc-check': { en: 'Construction Doc Check', zh: '工程资料核对' },
  'dsh-sanctions': { en: 'Sanctions Screen', zh: '制裁名单预检' },
};

const SORT_KEY_DECLS = {
  github_stars: { title: { en: 'GitHub Stars', zh: 'GitHub Star' }, order: 'desc' },
  npm_weekly_downloads: { title: { en: 'Weekly Downloads', zh: '周下载量' }, order: 'desc' },
};

export function readStarMap(reposFile) {
  const map = new Map();
  if (!reposFile || !fs.existsSync(reposFile)) return map;
  const raw = JSON.parse(fs.readFileSync(reposFile, 'utf8'));
  for (const row of raw?.repos ?? []) {
    if (typeof row?.name === 'string' && Number.isInteger(row?.star) && row.star >= 0) {
      map.set(row.name, row.star);
    }
  }
  return map;
}

export function buildOfficialReadyIndex(packuments, { yankList = null, starMap = null, weeklyDownloadsMap = null } = {}) {
  const plugins = [];
  const dropped = [];
  const usedSortKeys = new Set();
  for (const [name, category, labels] of CANDIDATES) {
    const doc = packuments.get(name);
    if (!doc) {
      dropped.push({ name, reason: 'not-found' });
      continue;
    }
    const rawPlugin = pluginFromPackument(name, doc, {
      labels: ['official-ready', ...labels],
      registry: PUBLIC_REGISTRY,
    });
    if (!rawPlugin) {
      dropped.push({ name, reason: 'no-eligible-version' });
      continue;
    }
    const plugin = applyYankList(rawPlugin, yankList);
    if (!plugin) {
      dropped.push({ name, reason: 'yanked' });
      continue;
    }
    plugin.title = { ...plugin.title, ...TITLES[name] };
    const sortValues = {};
    const stars = starMap?.get(name);
    if (Number.isInteger(stars) && stars >= 0) {
      sortValues.github_stars = stars;
      usedSortKeys.add('github_stars');
    }
    const weekly = weeklyDownloadsMap?.get(name);
    if (Number.isInteger(weekly) && weekly >= 0) {
      sortValues.npm_weekly_downloads = weekly;
      usedSortKeys.add('npm_weekly_downloads');
    }
    plugin.metadata = {
      ...plugin.metadata,
      category,
      labels: [...new Set(['official-ready', ...labels])].sort(),
      ...(Object.keys(sortValues).length ? { sortValues } : {}),
    };
    plugins.push(plugin);
  }
  const usedLabels = new Set(plugins.flatMap((p) => p.metadata.labels));
  const usedCats = new Set(plugins.map((p) => p.metadata.category).filter(Boolean));
  const sortKeys = Object.fromEntries(
    [...usedSortKeys].sort().map((id) => [id, SORT_KEY_DECLS[id]]),
  );
  const index = {
    format: 1,
    title: { en: 'PerryLink DSH official-market candidates', zh: 'PerryLink DSH 官方市场候选（24 个）' },
    description: {
      en: 'First-wave official-market candidates from the PerryLink DSH plugin family. Curated list; not a safety certification and not affiliated with DeepSeek.',
      zh: 'PerryLink DSH 插件家族的首批官方市场候选（24 个）。精选清单，不是安全认证，与 DeepSeek 官方无关。',
    },
    metadata: {
      categories: Object.fromEntries([...usedCats].sort().map((id) => [id, { title: CATEGORY_TITLES[id] ?? { en: id, zh: id } }])),
      labels: Object.fromEntries([...usedLabels].sort().map((id) => [id, { title: LABEL_TITLES[id] ?? { en: id, zh: id } }])),
      sortKeys,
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
  const yankList = readYankList(path.join(root, 'market', 'yank-list.json'));
  const starMap = readStarMap(path.join(root, 'data', 'repos.json'));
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
  const { index, dropped } = buildOfficialReadyIndex(packuments, { yankList, starMap });
  let parsed;
  try {
    parsed = parseMarketIndex(index, new URL(INDEX_URL));
  } catch (error) {
    console.error(`index failed official format-1 validator: ${error.message}`);
    process.exit(1);
  }
  const text = serialize(parsed);
  const droppedText = serialize({ dropped });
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
  fs.writeFileSync(path.join(outDir, 'dropped.json'), droppedText);
  const versions = parsed.plugins.reduce((n, p) => n + p.versions.length, 0);
  console.log(`wrote market/official-ready/index.json: ${parsed.plugins.length} plugins, ${versions} versions, ${(text.length / 1024).toFixed(1)} KiB`);
  if (dropped.length) {
    console.log(`dropped ${dropped.length}: ${dropped.map((d) => `${d.name}(${d.reason})`).join(', ')}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('build-official-ready-index.mjs')) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
