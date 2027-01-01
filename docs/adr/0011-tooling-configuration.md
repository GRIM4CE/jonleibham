# 0011 — Tooling configuration: lint, typecheck and test splits

Status: Accepted. Superseded in part by [0023](0023-page-scripts.md): the portfolio's
page scripts are tested in Chromium.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

The repository became an npm-workspaces monorepo, and several configuration
choices exist because something broke silently when it did.

## Decision

### ESLint ignores

- **Every build-output pattern is `**/`-prefixed.** A bare `dist` is anchored to
  the directory holding the config — the repo root — which after the workspaces
  split is nowhere near the output. A Storybook build then put 13 errors into
  `npm run lint` from inside its own vendor bundle. `storybook-static` holds
  minified vendor bundles and accounts for most of the noise.
- **`.claude` is ignored.** It is agent scratch space holding git worktrees —
  full copies of this repo, tsconfig included — and a second candidate root
  makes `tsconfigRootDir` ambiguous, which fails the parse for every TypeScript
  file in the project.

### Production build loads no test tooling

- Test and Storybook config live in `vitest.config.ts`, separate from
  `vite.config.ts`, so `tsc -b && vite build` never loads the
  Vitest/Storybook/Playwright tooling.
- Stories and tests are excluded from `tsconfig.app.json` /
  `packages/design-system/tsconfig.json` and typechecked by `tsconfig.dev.json`
  (`npm run typecheck:dev`) instead. *The original comments justified this by
  Amplify installing with `--omit=dev`; that flag is no longer used
  ([0007](0007-amplify-deployment.md)), so the surviving reason is inferred: it
  keeps the production typecheck independent of dev-only packages.*

### What each Vitest project is for

- **`apps/portfolio-site/vitest.config.ts`** — plain Node tests. They mostly
  guard the CSS-only tab and filter machinery: the rules live in stylesheets but
  the values they key off come from TypeScript, and a mismatch fails silently in
  the browser ([0003](0003-css-only-state.md)).
- **`packages/design-system/vitest.config.ts`** — source-reading guards: the
  tone class table, design-card coverage, the no-id-selector rule and the
  static-package rule.
- **`apps/storybook/vitest.config.ts`** — the stories, run in a real browser
  ([0008](0008-storybook-hosting.md)).

### Dev server port

`apps/portfolio-site/vite.config.ts` honors `PORT`. Vite does not read it on its
own, and its "5173 is taken, trying 5174" fallback picks a port nothing else
knows about; honoring `PORT` lets a harness that assigned one find the server.

## Consequences

- A new build-output directory needs a `**/`-prefixed ignore.
- A new workspace with stories or tests needs its own `tsconfig.dev.json` and a
  `typecheck:dev` script.

## Code

- `eslint.config.js`
- `apps/portfolio-site/vite.config.ts`, `vitest.config.ts`
- `apps/portfolio-site/tsconfig.app.json`, `tsconfig.dev.json`
- `packages/design-system/tsconfig.dev.json`, `vitest.config.ts`
- `apps/storybook/vitest.config.ts`
