# 0007 — Amplify deployment: installs, caching and headers

Status: Accepted. Superseded in part by [0023](0023-page-scripts.md): the portfolio
ships a script on one page, under the same policy.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

Two Amplify applications deploy from this one repository: the portfolio and
Storybook. Amplify reads `amplify.yml` from the repository root and it overrides
console build settings for every app pointed at the repo — which is why each app
needs an entry there rather than its own file. Each Amplify app is set to
"monorepo" with the matching `appRoot`.

## Decision

- **`packages/design-system` has no entry.** It is a shared library, not a
  deployable; both apps compile it from source.
- **`buildPath: '/'`** runs install and build from the repository root, where
  the workspaces and the single lockfile live. This is Amplify's documented
  mechanism; no `cd` is needed.
- **Node comes from the build image** (`nvm use`, version from `.nvmrc`), with a
  download only as a fallback.
- **The lockfile is deleted before installing.** This is deliberate and is the
  workaround npm itself prints. npm's optional-dependency bug
  ([npm/cli#4828](https://github.com/npm/cli/issues/4828)) means `npm ci` on the
  builder does not install linux-x64 native bindings that the lockfile does
  list with the correct `os` and `cpu`. Verified: a local
  `npm ci --dry-run --os=linux --cpu=x64` resolves them, and the builder still
  skipped them from a freshly cleaned tree — first `@oxc-resolver`, then
  `@oxc-parser` once the first was patched around. Pinning each missing binding
  by hand is whack-a-mole.
- **`node_modules` is deleted too.** Amplify restores an environment cache
  before the phase runs, and a partially populated `node_modules` is what that
  npm bug feeds on.
- **`NODE_ENV=development` for the install.** If the Amplify app has
  `NODE_ENV=production` set, npm omits devDependencies, and the build tooling
  lives there.
- **`--omit=dev` is not used.** The old single-package spec used it; it was
  dropped because a root install now resolves three workspaces at once and the
  flag's effect on workspace linking has not been verified on the builder.
- **No `node_modules` cache.** The install starts from an empty directory, so
  caching it buys nothing, and a stale tree is what broke an earlier deployment
  ("deployment 3" in the original note). The npm HTTP cache still makes installs
  fast.

### Headers

- **Portfolio CSP is strict** (`script-src 'self'`, `style-src 'self'`) because
  the site prerenders to zero JavaScript and `prerender.mjs` fails the build
  otherwise ([0001](0001-static-prerender-zero-javascript.md)).
- **Storybook's CSP is far looser, and every relaxation was checked against a
  real `build-storybook` output:** `'unsafe-inline'` because `index.html` has 3
  inline `<script>` blocks and `iframe.html` has 5; `'unsafe-eval'` because
  `sb-manager/globals-runtime.js` and the syntax highlighter chunk call
  `eval()`; `worker-src blob:` because the same bundles construct `new Worker`;
  `frame-src` / `frame-ancestors 'self'` for the preview iframe. The zero-JS
  CSP is a property of the portfolio, not of this repository.
- **Storybook uses `X-Frame-Options: SAMEORIGIN`, not `DENY`.** `iframe.html` is
  Storybook's preview canvas; every story renders inside a same-origin iframe
  and `DENY` leaves the canvas blank.

### Dependabot

TypeScript is restricted to patch updates. typescript-eslint's peer range caps
TypeScript at `<6.1.0`, and Amplify's `npm install` fails with `ERESOLVE` beyond
it. Remove the ignore once typescript-eslint supports newer TypeScript.

## Consequences

- CI installs are not lockfile-reproducible. The lockfile still governs local
  development, where `npm ci` works. Restoring a reproducible install, and
  re-evaluating `--omit=dev`, is tracked as an issue.
- A new deployable app needs its own `appRoot` entry here.

## Code

- `amplify.yml`
- `.github/dependabot.yml`
- `.nvmrc`
