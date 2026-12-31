# 0008 — Storybook hosting, theming and story conventions

Status: Accepted. Superseded in part by [0021](0021-work-screen-groups.md):
`IndexRow` and `UtilitiesCollapse` stories need no `.counterScope`.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

`apps/storybook` is a deployed app that owns no components. It hosts stories
that live beside their components in the design-system package and in the
portfolio app.

## Decision

### Organisation

- **Stories live beside their components**, in whichever workspace owns them.
- **Sections are title prefixes, not globs**, and they split by what a thing is
  rather than by which workspace ships it. `Components/` holds anything
  composable — the shared library and the portfolio's own parts sit together,
  because someone looking for a row or a tab bar does not care which package it
  came from. `Screens/` holds a whole view: rendered from data, the top of a
  tree rather than a piece of one.
- **`staticDirs` points at the portfolio's `public/`.** The screens reference
  public assets by absolute path (the portrait in About, the résumé PDF in
  Career); without it they render as broken images and dead links.
- **`apps/storybook/tsconfig.json` covers only the Storybook and Vitest
  config**, because there is no `src/` to typecheck.

### Theming

- **The theme is handed to two separate React apps.** `manager.ts` themes the
  manager UI (sidebar, toolbar); `preview.ts` sets the same theme again for docs
  pages, which render inside the preview iframe where the manager's config does
  not reach. Without it the prose and prop tables came back white around
  examples drawn on `#1a0f16`.
- **The palette in `theme.ts` is copied from `tokens.css` by hand.** Neither
  Storybook app loads the design system's stylesheet, so the values cannot be
  `var(--ground)`. **A token change has to be repeated in `theme.ts`.**
- **The brand is text, not an image.** The JL tile is a favicon, and at the
  100px Storybook gives a brand image it read as a badge stuck to the sidebar.
  With no `brandImage`, `brandTitle` renders as the header text. It links back
  to jonleibham.com, since this Storybook is a wing of the portfolio rather
  than a site of its own.
- **The canvas background is set once in `preview.ts`.** Every component is
  built for the dark ground; on the addon's default white canvas the pale text
  and hairlines are close to invisible. It uses `options` + `initialGlobals`,
  not the older `default` + `values` shape, which stopped being read in
  Storybook 9 and was silently doing nothing.

### Story conventions

- **`Button`'s `argTypes` are the prop table.** react-docgen cannot resolve
  descriptions or defaults through `ButtonProps`, which is a union (`as="a"` and
  `as="button"` carry different HTML attributes). Keep them in step with
  `Button.tsx`.
- **Every `Tabs` story needs its own `name`.** Autodocs renders all stories on
  one page and two bars sharing a name share a radio group. The one unavoidable
  overlap is the first story, which the docs page draws twice (the Primary
  block and its own section); those copies share a group and move together.
- **Stories supply the wrappers their component depends on.** `IndexRow` and
  `UtilitiesCollapse` need `.counterScope` or the rows have no number
  ([0003](0003-css-only-state.md)); `CareerEntry` needs the `<ol>` that spaces
  the timeline or the rail does not read as one.

### Browser tests

`apps/storybook/vitest.config.ts` runs the stories as browser tests.
`optimizeDeps.include` names `@testing-library/jest-dom` and
`@testing-library/dom`: `@storybook/addon-vitest`'s setup file pulls in the
Testing Library stack, which is CommonJS several levels down (`aria-query`,
`lz-string`, `pretty-format`). Without pre-bundling, Vite's browser mode serves
those raw and the named imports fail, taking every story file down. The two
parents are named rather than each CJS leaf because esbuild bundles a package's
own dependencies into its optimized output.

## Consequences

- Design token changes need a manual update to `apps/storybook/.storybook/theme.ts`.
- Storybook's deployed CSP is necessarily loose — see [0007](0007-amplify-deployment.md).

## Code

- `apps/storybook/.storybook/main.ts`, `manager.ts`, `preview.ts`, `theme.ts`
- `apps/storybook/vitest.config.ts`, `apps/storybook/tsconfig.json`
- `packages/design-system/src/Button/Button.stories.tsx`
- `packages/design-system/src/Tabs/Tabs.stories.tsx`
- `apps/portfolio-site/src/components/WorkScreen/IndexRow.stories.tsx`
- `apps/portfolio-site/src/components/CareerScreen/CareerEntry.stories.tsx`
