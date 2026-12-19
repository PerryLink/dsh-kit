/**
 * Resolves a Scenario Pack meta-bundle plugin list and detects duplicate/conflicting entries.
 * @param {{ name?: string, plugins?: string[] }[] | undefined} packs
 */
export function resolveKitBundlePlugins(packs) {
  const seen = new Set();
  const ordered = [];
  for (const pack of packs || []) {
    for (const pkg of pack.plugins || []) {
      if (!seen.has(pkg)) {
        seen.add(pkg);
        ordered.push(pkg);
      }
    }
  }
  return { count: ordered.length, plugins: ordered };
}
