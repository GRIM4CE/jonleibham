# 0012 — No comments in code

Status: Accepted
Recorded: 2026-11-30

## Context

The codebase carried 544 comments on 1,449 lines — about 17% of the lines in
scope. Most were careful decision records, but a comment sits next to one line
while a decision usually governs several files, and several had already gone
stale (references to `npm ci` and `--omit=dev` after the install changed, a
moved test path, labels described as single words after they became phrases).

## Decision

Code carries no comments. What a comment used to hold goes where it can be found
and superseded:

- a non-obvious decision or an outside constraint → an ADR in this directory;
- a hack that should be fixed → an issue in the GitHub tracker;
- a restatement of the code → nowhere.

`scripts/check-comments.mjs` enforces this as a ratchet, run by `npm run lint`.
It counts comments per file in `.ts`, `.tsx`, `.js`, `.mjs`, `.css`, `.html`,
`.json` and `.yml` files and compares them with `comment-baseline.json`:

- a file whose count rises above its baseline fails the check;
- a file not in the baseline is locked at zero;
- a file whose count falls fails with "baseline is out of date" until
  `npm run lint:comments -- --update` lowers it — the tool only ever lowers.

Exempt, because deleting them changes behaviour: linter and type-checker
directives (`eslint-disable`, `@ts-expect-error`, `/// <reference>`), bundler
annotations (`@vite-ignore`, `#__PURE__`), coverage pragmas and `/*! … */`
license headers.

**JSDoc that Storybook autodocs publishes is still in place** and is counted in
the baseline. Story descriptions, component descriptions and prop descriptions
in the deployed Storybook are generated from those blocks, so removing them
changes a published site. Whether to move them into `parameters.docs` /
`argTypes` or exempt them from the rule is undecided.

## Consequences

- New rationale is written as an ADR in the same change as the code.
- The baseline can only shrink.

## Code

- `scripts/check-comments.mjs`
- `comment-baseline.json`
- `package.json` (`lint`, `lint:comments`)
