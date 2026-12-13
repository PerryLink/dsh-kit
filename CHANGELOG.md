# Changelog

All notable changes to `dsh-kit` are recorded here.

## Unreleased

- **Catalog snapshot generator fixed.** `scripts/gen-catalog.mjs` now reads the authoritative family roster (`data/family.json`, every `active` repo) instead of the dated `00-live/batch-2026-12-05/preflight.json` dump: repo dirs come from the roster's `dir`, repo slugs from the roster's `repo` URL (third-party owners keep their real owner), and the kit + portal copies are written from the same bytes. It gains `--check` (drift report without writing, ignoring timestamp-only fields), resolves defaults relative to this checkout, and fails with an actionable path when the roster, workspace or a checkout is missing. The snapshot is regenerated to the 172 active family repos; frozen/retired/external entries stay in `family.json`. Documented in `README.md`.
- Documentation baseline: privacy, icon, security, contributing, changelog and diagram metadata.
