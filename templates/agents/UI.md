# {{name}} — repository instructions

Read first: this file is the contract for any agent or human editing this repository.
Stable rules only — do not add drifting counts or dated measurements here.

## Layout

{{layout}}

## Commands

Run from the repository root; every command below is declared in package.json.

```
{{commands}}
```

## Gate

{{gate_text}}

## Invariants

- The plugin pane is the shell center column: drive layout with container queries, never viewport media queries.
- Fold, never crush: no horizontal scroll at 390 px; every field stays reachable.
- Fullscreen overlays portal to document.body; document size-containment side effects.
- Optional seams only: an absent service degrades, never throws or leaves the plugin pending.
- All UI strings come from the locale dictionary (en + zh at minimum); no hardcoded copy.
- Every registration has a disposer; caches are bounded.

{{tier_section}}
## Language and comments

- Code, identifiers, comments, logs, commit messages and PR text: English.
- Domain rule content, Chinese-language docs and README.zh files may stay in Chinese.
- No repeating comments, no commented-out code; keep only non-obvious rationale.

## Temporary files

Write temporary files only under ./.tmp (gitignored) and delete them after use.

## Release

{{release}}


## Editing this file

Keep this file short and stable. Add rules only when they are verified against this checkout.
Update the Commands section when package.json scripts change.
