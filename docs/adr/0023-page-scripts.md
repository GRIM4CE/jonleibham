# 0023 — A script may add to a page, never hold its main content

Status: Accepted
Recorded: 2026-12-31
Supersedes part of [0001](0001-static-prerender-zero-javascript.md),
[0002](0002-target-routing-and-data-attribute-hooks.md),
[0003](0003-css-only-state.md), [0005](0005-design-system-package.md),
[0007](0007-amplify-deployment.md), [0009](0009-responsive-layout.md),
[0011](0011-tooling-configuration.md) and [0019](0019-case-study-pages.md).
"What this replaces" names the part of each.

## Context

The map search case study is about a map that stuttered. A still picture cannot
show that, and CSS cannot model requests that finish in varying order. The owner
decided on 2026-12-31 that the site may use JavaScript, but not for main content.

## Decision

**A page may ship one script that adds to it. Everything the page has to say is
in its HTML.** With the script blocked, missing or broken, the page still reads
in full and shows no control that does nothing.

- **`pages.ts` names the script.** `script: 'mapSearch'` means
  `src/scripts/mapSearch/index.ts`. `prerender.mjs` builds it to one file under
  `dist/assets` and puts its tag on that page only. `pageProblems` in
  `pageScript.ts` fails the build when a page has any other script, or lacks the
  one it names. A name with no file fails the build too.
- **React still does not run in the browser.** A page script is plain TypeScript
  that works on the built HTML, with no library.
- **The words and controls are in a `<template>`.** React renders it with the
  rest of the page, from `src/data/`, so the script holds no class names and
  reuses the design system's `Button`. A browser shows nothing of a template.
- **The script gets everything ready first, then swaps it in.** It works on
  copies of the still maps. An error while setting up leaves the page as built.
- **Positions are set through the DOM.** The Content Security Policy blocks
  `style` attributes written as text, not properties set by a script, so the
  policy is unchanged.
- **The pin maps use percentages,** grouped once on a map 440 by 258, so every
  screen width has the same groups and a resize needs no work.
- **Page scripts are tested in Chromium.** `*.browser.test.ts` files run through
  `@vitest/browser-playwright`, with real pointer and key events. All other
  portfolio tests still run in Node.

## What this replaces

- **0001:** "ship no JavaScript", and `assertStatic` failing on every script tag.
  Inline `style` attributes and handlers still fail the build.
- **0002, 0003 and 0009:** that there is no JavaScript on any page. Routing,
  tabs, filters and layout still use none, and should not start to.
- **0005:** that the site ships no JavaScript, as the reason to inline the icons.
  Making no third-party requests is still a reason, and the package still has no
  hooks or handlers.
- **0007:** that the site prerenders to zero JavaScript, as the reason for the
  strict policy. The policy stays, because the script comes from this site.
- **0011:** that the portfolio's tests are all plain Node tests.
- **0019:** the no-script check on every page.

## Consequences

- A new script needs an entry in `pages.ts`, a page that works without it, and a
  browser test that it leaves the page alone when setting up fails.
- `npm test` needs Chromium for the portfolio, as it already did for Storybook.
- Storybook shows the still maps. The live ones are on the site and in
  `npm run dev`.

## Code

- `apps/portfolio-site/src/pages.ts`, `pageScript.ts`, `pageScript.test.ts`
- `apps/portfolio-site/src/scripts/mapSearch/`
- `apps/portfolio-site/src/components/CaseStudyScreen/CaseStudyScreen.tsx` (`MapPicture`)
- `apps/portfolio-site/src/components/HomeMap/`
- `apps/portfolio-site/src/entry-client.tsx`, `entry-server.tsx`
- `apps/portfolio-site/scripts/prerender.mjs`
- `apps/portfolio-site/vitest.config.ts`
