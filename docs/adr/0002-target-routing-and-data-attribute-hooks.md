# 0002 — Route with `:target`; hook across modules with data attributes

Status: Accepted. Superseded in part by [0019](0019-case-study-pages.md): case
studies are separate pages.
Superseded in part by [0023](0023-page-scripts.md): a page may ship
a script, though no screen depends on one.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

The site ships no JavaScript ([0001](0001-static-prerender-zero-javascript.md)),
so which screen is showing cannot be state. CSS Modules rewrites class names per
file, so a class in one module cannot reach markup owned by another — and this
pipeline scopes **ids** too: `#home` in a `.module.css` compiles to
`#App-module_home_4GdE4` and matches nothing, with no build error and no styling.

## Decision

**Navigation is `:target`.** Every screen and one detail screen per project are
in the document at once, hidden by default, and revealed when the URL hash names
them. That buys real URLs, working back/forward and deep links — none of which a
radio group would give — at the cost of one larger HTML file.

- **Home is the fallback.** It shows whenever no screen is targeted; without
  that rule the app opens to a blank page.
- **The Overview screen's id, hash and `data-screen` are all still `home`.**
  Every `:target` rule is written against it; only the visible label says
  Overview.
- **Detail screens keep the Work tab lit** via `:has(section[data-detail]:target)`:
  they are pushed onto the Work stack, so lighting nothing would be wrong.
- **Each tab is a plain anchor to a screen's id.** Which tab reads as active is
  decided in `App.module.css` from `data-tab`, since only the URL knows where we
  are.
- **`aria-current` is set statically on Home.** Without a client bundle it
  cannot follow the hash, and a wrong-but-changing value would be worse than an
  honest one for the document's initial state.
- **There is no skip link in the markup.** The tab bar comes after the content
  in source order, so there is no repeated block to skip past, and any anchor to
  a non-screen id would knock `:target` back to Home.
- **Sharing a project is a link to its own address** (`/#p-<id>`). There is no
  script to call `navigator.share`.

**Cross-module hooks are data attributes**, the one selector the CSS Modules
transform leaves alone: `data-screen`, `data-tab`, `data-detail`, `data-cat`,
`data-stack`. The ids stay in the markup only for `:target` and the URL.

**The scroll container's `position: relative` is load-bearing.** Every screen is
designed to fit 844px; anything taller scrolls inside `.screens`, which is what
keeps the tab bar from scrolling away. The screens hide the radios and
checkboxes that stand in for state with `position: absolute`. An absolute box is
laid out against its containing block; with no positioned ancestor those inputs
are laid out against the page, the document stretches to reach the deepest one,
and the whole shell scrolls out from under the tab bar.

## Consequences

- Id selectors must never appear in a CSS Module. `App.test.ts` (app) and
  `modules.test.ts` (package) both fail if one does; the app's directory walk
  cannot see the package, so the rule is enforced on both sides of the workspace
  boundary. The check reads selector text only — the part before each `{` — so
  hex colors in declarations are not mistaken for ids.
- `App.test.ts` also asserts each screen is reachable by the attribute the
  stylesheet matches on, that Home keeps its fallback, and that the scroller is
  positioned.
- Per-project `<title>` and Open Graph cards are not possible while every
  project shares one document.

## Code

- `apps/portfolio-site/src/App.module.css`
- `apps/portfolio-site/src/App.tsx`
- `apps/portfolio-site/src/App.test.ts`
- `apps/portfolio-site/src/components/TabBar/TabBar.tsx` (`destinations`, `aria-current`)
- `apps/portfolio-site/src/components/ProjectDetail/ProjectDetail.tsx` (share link)
- `packages/design-system/src/modules.test.ts`
