---
name: delete-comment
description: Remove code comments from this repository and relocate what mattered — decisions into docs/adr, hacks into GitHub issues — then lower the comment ratchet. Use when asked to delete or clean up comments here, when `npm run lint:comments` fails, or when a change added a comment that needs a proper home.
---

# Delete comment

This repository bans comments in code (see `docs/adr/0012-no-comments-in-code.md`).
The process is the user-level `comment-cleaner` skill: categorise each comment
as tautology, stale, excuse or decision record; delete the first two; file an
issue for an excuse; move a decision record into an ADR; then delete it. What
follows is only what is specific to this repository.

## Scope

Counted: `.ts`, `.tsx`, `.js`, `.mjs`, `.css`, `.html`, `.json` (tsconfig) and
`.yml` files that git tracks or would track. Not counted: `.claude/`, `docs/`,
`package-lock.json`, markdown, `.gitignore`, `robots.txt`.

Exempt directives are the `DIRECTIVE` pattern in `scripts/check-comments.mjs`
(eslint, `@ts-*`, `/// <reference>`, bundler and coverage pragmas, `/*! */`
license headers). Add to that pattern rather than to the baseline when a new
tool needs a directive comment.

## Where things go

- **Decisions** → `docs/adr/NNNN-kebab-title.md`, numbered, in the Context /
  Decision / Consequences form with a closing **Code** list of the files it
  governs. Extend an existing ADR when the comment belongs to its topic; the
  index is `docs/adr/README.md`. Supersede rather than rewrite a decision.
- **Hacks** → GitHub issues on `GRIM4CE/jonleibham` (`gh issue create`), one per
  hack, quoting the deleted comment and naming file and line. No label
  convention exists yet. `TODO.md` is the older, informal list — check it for
  duplicates.

## The ratchet

- Rule: `scripts/check-comments.mjs`
- Baseline: `comment-baseline.json` (per-file counts; a file not listed is
  locked at zero)
- Check: `npm run lint:comments` (also runs as part of `npm run lint`)
- After deleting comments: `npm run lint:comments -- --update` — it only ever
  lowers counts
- Inventory with text and line spans: `node scripts/check-comments.mjs --list`
- Totals: `node scripts/check-comments.mjs --stats`

## What is still in the baseline

Only JSDoc that Storybook autodocs publishes: blocks above story exports
(story descriptions), above components (component descriptions) and on props
(prop tables), in `*.stories.tsx` and in `<Name>/<Name>.tsx` component files.
Deleting one changes the deployed Storybook. To remove one, move its text into
`parameters.docs.description` or `argTypes` first — or leave it until the owner
decides whether these blocks should be exempted from the rule instead.

## Verify

`npm run lint`, `npm run typecheck:dev`, `npm run test`, `npm run build`.
The Storybook browser tests need a real Chromium and do not run inside the
sandbox.
