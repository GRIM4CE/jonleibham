# 0005 — Design-system package boundaries and component conventions

Status: Accepted. Superseded in part by [0023](0023-page-scripts.md): the site may ship
a script, though this package still ships none.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

`packages/design-system` is consumed source-first by the portfolio and by
Storybook, and is meant to serve further apps. Several of its conventions exist
because a component once looked right only inside the portfolio.

## Decision

### The package owns what its components depend on

- **The element reset lives in `tokens.css`.** Components render bare `<p>`,
  `<button>`, `<a>`, `<img>` and headings. When the resets lived in the
  portfolio's global stylesheet, `LabeledNote`'s `<p>` picked up the browser's
  default margin anywhere else and the exported design cards were 54% taller
  than they should be. Focus and selection styles are there for the same
  reason: they are how a component behaves, not how a page is laid out.
  Keyboard focus is themed everywhere, never the browser default.
- **`apps/portfolio-site/src/index.css` holds page-level globals only** and
  imports the tokens; Storybook imports `tokens.css` directly.
- **Prefer a role token over a raw palette color.** The nine brand colors are
  the source palette; roles are drawn from them plus tint and shade steps of
  the same ramp.

### The package's own Vite build is not in the apps' dependency chain

Apps compile the package from source. `vite build` in the package exists only
to emit one standalone stylesheet and the SSR entry that the Claude Design
bundle is rendered from ([0006](0006-claude-design-card-bundle.md)).
`cssCodeSplit: false` gives one stylesheet rather than one per chunk.

**`generateScopedName` must match `apps/portfolio-site/vite.config.ts`.** In the
app, the client pass writes the stylesheet and the SSR pass writes the markup,
so both must agree on every scoped class name; Vite's default is already
deterministic, but pinning it makes that a guarantee — a mismatch ships a page
with no styles at all. The package pins the same pattern so a design card looks
like the real site.

### Helpers live outside component files

A file that exports both a component and a helper trips
`react-refresh/only-export-components`. So `Icon/icons.ts` holds the icon
roster (which also lets consumers type an icon name without importing the
component), `Tag/tagVariant.ts` holds `tagVariantFor`, and
`designCardChrome.tsx` holds the card chrome component so `entry-design.tsx`
exports only data and functions.

### Spacing belongs to whoever places a component — with two exceptions

- `LabeledNote` sets no margins, padding or borders: only the shape all call
  sites share at mobile widths. Callers restyle its parts through
  `data-note-label` and `data-note-text`, because a caller's CSS Module cannot
  reach a class scoped to this one.
- `Wordmark` sets no `font-size` or `letter-spacing` on the name: it inherits
  (Home wanted 17px/-0.02em, the rail 20px/-0.03em), so there is no `size`
  prop. The role line sets its own size so it does not pick up the name's.
  No portfolio screen renders `Wordmark` today; it is kept for the next app
  that needs a masthead.
- `AvailabilityPill` **does** own its gap and padding: without them the dot
  sits flush against the label. The defaults are Home's values and the rail
  overrides both. The dot is `flex: none` so it never compresses.

### Button

- Pills at every size, flat fills, no shadows and no gradients. Separation in
  this design comes from hairlines and the raised tab bar, so a button changes
  color on hover rather than lifting. There is deliberately **no `gradient`
  variant**: keeping one around would only invite a gradient back in.
- **Sizes are 32 / 38 / 44 / 52px** in even steps (the previous 30 / 50 / 52 /
  56 scale made the top three effectively one size). `lg` is the default and
  sits on 44px deliberately — the minimum hit target this system holds itself
  to. `sm` is under it and reserved for the secondary Career "Résumé" pill.
- The `icon` variant is circular and uses the same scale rather than a separate
  pair of sizes; `lg` and `xl` carry the heavier outline because they are the
  standalone social marks, not controls inside a nav row.
- **`className` is pulled out of `rest` deliberately**: spreading it would
  overwrite the component's own classes instead of adding to them.
- Active state is the hover values plus a slight press.

### Icon

Icons are Lucide paths inlined in a small hand-picked table rather than pulled
from `lucide-react`: the site ships no JavaScript and makes no third-party
requests. Stroke width is 2.75 with round caps and joins — the heavier weight is
part of the look, not a default. The LinkedIn, GitHub and Storybook marks are
filled brand paths and opt out of the stroke treatment. Brand marks are drawn on
whatever grid their owner published (Storybook's is 14, not Lucide's 24), which
`BRAND_VIEWBOX` absorbs so `size` still means the same thing.

### Tag

Chip fills are named by category (cloud, data, everything else) rather than
driven by the generic tone scale, because the color says what the technology
is. Colors come from `tagVariantFor`, not the call site.

## Consequences

- A component must look right with only `tokens.css` loaded.
- Moving a file across a Vite root changes its scoped-name hash; harmless when
  markup and stylesheet come from the same build, fatal when they do not.

## Code

- `packages/design-system/src/tokens.css`, `apps/portfolio-site/src/index.css`
- `packages/design-system/vite.config.ts`, `apps/portfolio-site/vite.config.ts`
- `packages/design-system/src/Icon/Icon.tsx`, `Icon/icons.ts`
- `packages/design-system/src/Tag/tagVariant.ts`, `Tag/Tag.module.css`
- `packages/design-system/src/Button/Button.tsx`, `Button/Button.module.css`
- `packages/design-system/src/LabeledNote/LabeledNote.module.css`
- `packages/design-system/src/Wordmark/Wordmark.module.css`
- `packages/design-system/src/AvailabilityPill/AvailabilityPill.module.css`
- `packages/design-system/src/designCardChrome.tsx`
