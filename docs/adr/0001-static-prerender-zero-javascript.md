# 0001 — Prerender to static HTML and ship no JavaScript

Status: Accepted. Superseded in part by [0023](0023-page-scripts.md): a page may ship
a script that adds to it, and `prerender.mjs` allows the one it names.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

The portfolio is a handful of screens of fixed content. The deployed
Content-Security-Policy sets `script-src 'self'` and `style-src 'self'` with no
`'unsafe-inline'`, so an inline event handler or a `style` attribute silently
does nothing in production.

## Decision

React is a build-time templating tool. `npm run build` runs three passes:

1. `vite build` emits `dist/index.html` plus hashed CSS and assets.
2. `vite build --ssr src/entry-server.tsx` emits `dist-ssr/entry-server.js`.
3. `scripts/prerender.mjs` renders the app to markup, injects it into the
   shell's `#root`, removes the module script and the now-orphaned JS chunks,
   and asserts the result is script-free and inline-style-free.

Details that look like accidents and are not:

- **`entry-client.tsx` is a formality in production.** It stays in the build
  only so Vite walks the component tree and collects every CSS Module into the
  stylesheet the page links. In `npm run dev` there is no prerender step, so the
  `import.meta.env.DEV` branch mounts the app for real and keeps HMR; Vite
  compiles that branch away for production.
- **`globalThis.__styleEntry = App` is load-bearing.** With the DEV branch
  compiled out, Rollup would treat `App` as unused and drop it, taking the
  component tree's CSS with it. Assigning to a global is a side effect Rollup
  has to keep.
- **`renderToStaticMarkup`, not `renderToString`.** Nothing hydrates, so the
  markers React uses to line server output up with a client render would be dead
  weight.
- **The prerender step deletes the chunk the module script pointed at**, not
  just the tag, so no unreachable bundle is left in the artifact. Vite emits
  built JS only under `dist/assets`, so that sweep cannot reach a hand-placed
  script in `public/`.
- **`assertStatic` fails the build** if a script tag, an inline `style`
  attribute or an inline event handler survives, instead of shipping something
  the CSP will refuse.
- **The font stylesheet in `index.html` is a plain `<link>`.** It used to use
  the `media="print"` + `onload` swap; that is an inline event handler, which
  the CSP blocks, so the font never loaded for anyone with JavaScript enabled.
- **The design-system package is held to the same rule by its own test.**
  `prerender.mjs`'s assertions only cover the app, so nothing else would stop
  the package growing a hook and breaking its consumer at build time.
  `modules.test.ts` rejects React hooks, event handlers and inline `style` attributes in package
  source.

## Consequences

- No hooks, no event handlers, no browser APIs in components. Anything that
  needs state becomes CSS — see [0002](0002-target-routing-and-data-attribute-hooks.md)
  and [0003](0003-css-only-state.md).
- No inline `style` attributes — see [0004](0004-tone-classes-instead-of-inline-styles.md).
- Anything derived from `Date` or the environment freezes at build time.
- The portfolio's CSP can stay strict (see [0007](0007-amplify-deployment.md)).

## Code

- `apps/portfolio-site/scripts/prerender.mjs`
- `apps/portfolio-site/src/entry-client.tsx`
- `apps/portfolio-site/src/entry-server.tsx`
- `apps/portfolio-site/index.html` (the `#root` placeholder, the module script, the font link)
- `packages/design-system/src/modules.test.ts`
