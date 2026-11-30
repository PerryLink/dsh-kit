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

- Rules are data under rules/, validated on load; never trust rule input.
- Every citation carries document, number, clause, verbatim excerpt and source.
- Reports never adjudicate compliance or liability; keep the "differences only" disclaimer.
- Each rule has a paired compliant/violating fixture; fixtures are synthetic data.
- src/shared is copied into the package, not imported across repositories.
- Templates and wording guards are tested; a checker regression is a product defect.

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
