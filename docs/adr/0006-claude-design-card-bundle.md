# 0006 — The Claude Design card bundle

Status: Accepted
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

`npm run build:design` exports each design-system component as a standalone
HTML card for the Claude Design pane. The pane's requirements come from outside
this repository.

## Decision

`scripts/build-design-bundle.mjs` runs after the package's own library build
(`vite build` → `dist/entry-design.js` plus one `dist/*.css`) and renders each
card in `src/entry-design.tsx` to `design-bundle/cards/<slug>.html`.

- **Markup and stylesheet come from the same build**, so they agree on every
  scoped class name by construction. Because `cssCodeSplit` is off, the first
  `.css` in `dist/` is all of it.
- **`entry-design.tsx` imports `tokens.css`.** Nothing else in the package
  imports that file (consumers get it through the `./tokens.css` export), so
  without the import the cards render with fallback fonts and no colors.
- **One shared `styles.css` at the bundle root**, linked by every card as
  `../styles.css`; cards therefore live one directory deep. Inline styles would
  be allowed here (the portfolio's CSP does not govern files hosted on
  claude.ai), but one shared file beats inlining the whole stylesheet thirteen
  times.
- **`design-card.css` is plain global CSS, not a CSS Module**, concatenated onto
  the library stylesheet by the build script. Its `dsc-` classes style the card
  chrome in `designCardChrome.tsx`. The card sets its own dark ground, modelled
  on `.dsroot` in the Dossier project's guidelines cards: the pane supplies its
  own background, and without this the components render invisible.
- **The `@dsCard` marker must be the very first line of each card.** The pane
  compiles `_ds_manifest.json` from it, so everything shown on a card comes from
  its attributes; a field missing from the `Card` type is a field missing in
  the pane. `viewport` is a `WxH` string, not two numbers (format verified
  against `guidelines/brand-mark.html` in the existing Dossier project).
- **The marker is an HTML comment holding quoted attributes**, so a `"` or `--`
  in a subtitle would break the parse. The build escapes them and
  `entry-design.test.ts` rejects both at the source.
- **`cards.json` carries metadata only**; `render` is a function and cannot
  serialize.
- **`assertStyled` fails the build when a card's classes are missing from the
  stylesheet.** Such a card renders as unstyled markup on a dark ground, which
  reads as an empty card rather than an error. It checks both the scoped module
  classes and the `dsc-` chrome. It is the local equivalent of `assertStatic`
  in the portfolio's `prerender.mjs`.
- **Every component directory must have a card.** A component with no card is
  invisible in Claude Design and nothing else fails; `entry-design.test.ts` is
  the guard. The Icon card is built from `iconNames` rather than a copied list,
  because a card that silently omits a glyph is worse than no card.
- **Card slugs must be unique**; they are the output file names.

### Sizing cards

`scripts/measure-design-cards.mjs` reports each card's real content height at
its declared width, so `viewport` is sized to the content rather than guessed. A
card that declares far more height than it uses renders as a mostly empty box —
the `thin` condition the upload path counts; every card was over-declared on the
first pass. The card wrapper is `min-height: 100vh`, so the script measures the
last child's bottom edge plus the wrapper's bottom padding instead of the
wrapper. Run `build:design` first; it reads the cards over `file://` and needs
no server.

## Consequences

- Adding a component means adding a card, or the coverage test fails.
- Card subtitles cannot contain `"` or `--`.

## Code

- `packages/design-system/scripts/build-design-bundle.mjs`
- `packages/design-system/scripts/design-card.css`
- `packages/design-system/scripts/measure-design-cards.mjs`
- `packages/design-system/src/entry-design.tsx`, `entry-design.test.ts`
- `packages/design-system/src/designCardChrome.tsx`
