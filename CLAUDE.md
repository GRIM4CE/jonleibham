# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

npm-workspaces monorepo for Jon Leibham's personal projects.

- `apps/portfolio-site` — the portfolio. Deployed to AWS Amplify.
- `apps/storybook` — hosts the stories. Deployed to AWS Amplify. It owns no story
  of its own: each lives beside its component, in the package or the app that owns
  it. Sections are title prefixes, not globs, and they split by what a thing is
  rather than by which workspace ships it: `Components/` holds anything composable
  — the shared library and the portfolio's own parts together — and `Screens/`
  holds whole views.
- `packages/design-system` — shared component library. Not deployed; both apps
  compile it from source.

Built with React 19, TypeScript and Vite.

**The shipped site is static HTML and CSS.** React is a build-time templating tool here, not a runtime dependency — see *Static generation* below. A page may ship one script that adds to it, never one that holds its main content — see *Page scripts*.

## Commands

Run from the repository root; each delegates to a workspace.

- `npm run dev` — portfolio dev server (localhost:5173)
- `npm run build` — portfolio: tsc, Vite client build, SSR build, prerender (→ `apps/portfolio-site/dist/`)
- `npm run storybook` — Storybook dev server (localhost:6006)
- `npm run build-storybook` — static Storybook (→ `apps/storybook/storybook-static/`)
- `npm run build:design` — Claude Design card bundle (→ `packages/design-system/design-bundle/`)
- `npm run measure:design` — report each card's real content height
- `npm run lint` — ESLint across all workspaces
- `npm run test` — Vitest in every workspace
- `npm run typecheck:dev` — typecheck stories and tests, which the prod build excludes
- `npm run preview` — preview the portfolio build locally
- `npm run publish:bullets` — rebuild `public/data/resume.json` from the private bullet bank named by `BULLET_BANK`. Run by hand, never in the build or CI

`npm install` must be run at the **root**. There is one lockfile and one
`node_modules`; installing inside a workspace produces a second lockfile and an
install that is not reproducible.

Node version 24.12.0 is pinned via Volta.

## How work moves

Records `docs/adr/0013-ticketed-agent-workflow.md`, `docs/adr/0016-shared-workflow-skills.md` and `docs/adr/0018-refine-before-ready.md` have the reasoning. The skills and the `stickler` and `junior-engineer` agents named here are the owner's shared copies, in `~/.claude`; what is particular to this project is under "Shared skills" and "Review" below.

1. **Plan.** Planning is the default. Planned work goes to the vault's Future work, or, once it has enough detail and the owner says to create tickets, to the Portfolio (`POR`) team's Backlog in Linear, through the `plan-tickets` skill. When the owner says "plan and implement this", or otherwise says to skip planning, the work needs no ticket.
2. **Refine.** Each drafted ticket gets the `small-change` check first. If it is not small, a fresh `junior-engineer` agent reviews it after every revision until it says Ready. `docs/definition-of-ready.md` has the checklist.
3. **Ready.** A ticket moves to Todo, this team's Ready, only on the owner's yes. Write no code before that.
4. **Build, check and review.** Only when the owner opens a session and asks for it, the `deliver-ticket` skill takes one Todo ticket to an open pull request, with the `stickler` agent as reviewer.
5. **Merge.** Only the owner merges into `main`. The one exception is small Dependabot updates, which GitHub merges once the checks pass (`docs/adr/0015-dependabot-auto-merge.md`).
6. **Show it.** Public work gets a place on the site, or a written reason why not.

Commit, push and open a pull request only when the owner asks. Asking for a ticket to be delivered is that ask.

### Done means

- `npm run lint`, `npm run typecheck:dev`, `npm test` and `npm run build` pass, and `npm run build-storybook` when a component or story changed.
- A changed screen was looked at in a browser at phone and desktop width.
- A decision that is costly to undo has a record in `docs/adr/`.
- The report says which checks ran, and what was not checked.

### Claims

Read `docs/content-rules.md` before writing or changing anything this repository says about the owner's work.

### Private details

This repository is public, and so is everything in its tickets' pull requests. Keep out: private email addresses, phone numbers and home addresses beyond what the site already shows, keys and tokens, hostnames of private machines, local paths and vault paths, colleagues' names, and private revenue figures.

### Notes

Plans, research and lessons go in the project's Obsidian vault, through the owner's shared `obsidian-vault`, `log-improvement` and `retrospective` skills. Decisions go in `docs/adr/`. `CLAUDE.local.md`, which Git ignores, says where the vault is.

That vault is the only one this project may open. Never read, search or change another project's vault; ask the owner to bring over what is needed.

Shared skills name no project. A rule starts here, and moves to them only when a second project needs it too and the owner says yes.

### Shared skills

The shared skills read what differs between projects from this table.

| Row | Here |
| --- | --- |
| **Planning skill** | `plan-tickets`, then `deliver-ticket` to build |
| **Linear team** | Portfolio, key `POR`, and no other |
| **Audience** | A recruiter, a hiring manager, or an engineer on the interview panel |
| **New issues** | Through `plan-tickets`, in the `POR` team, once the owner approves them. A hack found in the code is a GitHub issue, as the `delete-comment` skill says |
| **Work log** | Comments on the ticket, as "The ticket's log" in `deliver-ticket` says |
| **Pull request base** | `main` |
| **Branch names** | `por-<number>-<short-name>` |
| **Install** | `npm ci`, at the root |
| **Wording only** | A diff that changes nothing but words on the page or in Markdown skips Stickler, unless `docs/content-rules.md` calls for a review |
| **After a merge** | Confirm the live site shows the change. A ticket that changes nothing there goes straight to Done |
| **Decisions folder** | `docs/adr/` |
| **Definition of ready** | `docs/definition-of-ready.md` |
| **Small changes** | "Small changes" in `docs/definition-of-ready.md`: the small-change checklist and the stamp |
| **TypeSafe key** | `TYPESAFE_API_KEY`, set in the owner's environment. A machine without it may put it in `.env.local`, which Git ignores |
| **Process files** | `CLAUDE.md`, `docs/adr/`, `docs/content-rules.md`, `.claude/`, `.mcp.json`, `.github/` |
| **Widths** | Phone 390 by 844, desktop 1440 by 900 |
| **Seeded server** | `npm run dev`. Every page is static content, so there is nothing to seed and no sign-in |
| **End-to-end tests** | None, so there is no video walkthrough |
| **Review folder** | `tmp/reviews/<issue id>/` in the main checkout, which Git ignores |
| **Review page** | None |

### Review

What the `stickler` agent needs to know here.

- **The ticket's words.** Each "Done when" line is an acceptance criterion. "Not doing" is what is out of scope. "Why" is the reason and is not judged.
- **Commands.** `npm run lint`, `npm run typecheck:dev`, `npm test` and `npm run build`, for every diff. Add `npm run build-storybook` when a component or story changed.
- **The built page.** Read `apps/portfolio-site/dist/` after the build for anything the ticket says the site shows.
- **A changed screen.** Look at screenshots of the built page at both **Widths**, taken with the repository's Playwright.
- **Extra checks.**
  - A diff that touches anything this repository says about the owner's work follows `docs/content-rules.md`.
  - Nothing that "Private details" lists is in the diff.
- **List, do not judge.** A line that only GitHub, the live site or the owner can show.

## Architecture

**Component pattern:** Each component lives in `apps/portfolio-site/src/components/<Name>/` with three files:
- `<Name>.tsx` — React functional component
- `<Name>.module.css` — CSS Modules scoped styles
- `index.ts` — Barrel re-export

Reusable primitives live in `packages/design-system/src/<Name>/` with the same shape. A file
that exports both a component and a helper trips the `react-refresh` lint rule, so
helpers get their own module — see `Tag/tagVariant.ts` and `Icon/icons.ts`.

**Content** is static data in `apps/portfolio-site/src/data/`: `projects.ts` (the Work index and every
detail screen), `caseStudies.ts`, `career.ts`, `stack.ts`, `profile.ts` and `courses.ts` (the
hand-picked "Recent courses" list in the Career foot — curated, not scraped
from master.dev). The index shows seven
curated projects; the five utilities sit behind the collapse. Promoting or demoting
one is a data edit and nothing more.

**Styling:** CSS Modules for component scoping. Design tokens *and the element
resets the components depend on* live in `packages/design-system/src/tokens.css`;
`apps/portfolio-site/src/index.css` imports that and adds page-level globals
(`body`, `.sr-only`, `.skip-link`). The resets belong to the package because its
components render bare `<p>`, `<button>` and `<a>` — leaving them with the app
meant a component only looked right inside that one app. No CSS framework.

**The design system is consumed source-first.** `main` points at
`src/index.ts`, so each app's Vite compiles the package's TSX and CSS Modules
directly. No build step sits in the dependency chain. The package's own
`vite build` exists only to emit a standalone stylesheet for the Claude Design
export.

**Scoped-name pinning must match across Vite configs.**
`generateScopedName: '[name]_[local]_[hash:base64:5]'` appears in both
`apps/portfolio-site/vite.config.ts` and `packages/design-system/vite.config.ts`.
The hash is derived from the path relative to the Vite root, so moving a file
across that boundary changes it — harmless when markup and stylesheet come from
the same build, fatal when they do not.

**Static generation:** `npm run build` runs three passes. Vite's client build emits the stylesheet (its entry, `src/entry-client.tsx`, mounts the app in `npm run dev` but in production exists only so Vite walks the component tree for CSS, and is deleted afterwards). Vite's SSR build compiles `src/entry-server.tsx`. Then `scripts/prerender.mjs` calls `renderToStaticMarkup`, injects the markup into `dist/index.html`, strips the module script, deletes the orphaned JS chunks, builds the script of any page that names one, and fails the build if a page has any other script, lacks the one it names, or has an inline style attribute or inline event handler.

**Page scripts** (`docs/adr/0023-page-scripts.md`): `script: '<name>'` on an entry in `src/pages.ts` ships `src/scripts/<name>/index.ts` on that page. Only `/work/map-search/` has one. It is plain TypeScript with no library and no React. The page must read in full without it, its words and controls wait in a `<template>`, and it swaps them in only once everything is ready. Its tests are `*.browser.test.ts` and run in Chromium.

Consequences to keep in mind when editing:

- **No hooks, no event handlers, no browser APIs in components.** For the
  package this is enforced by `packages/design-system/src/modules.test.ts`,
  because `prerender.mjs`'s assertions only cover the app. Anything that needs `useState` or `onClick` has to become CSS. Tab bars and filters use `<Tabs>`, which renders a hidden radio group; the consuming stylesheet reveals content with `:has(input[value='…']:checked)`. The utilities collapse uses a checkbox for the same reason. Because CSS can't compare two attribute values, every tab/filter needs its own rule — the tests in `apps/portfolio-site/src/data/projects.test.ts` and `stack.test.ts` fail when the rules and the data drift apart.
- **No inline `style` attributes.** The CSP in `amplify.yml` sets `style-src 'self'` with no `'unsafe-inline'`, so style attributes are dropped in production. Components set CSS custom properties through the tone classes in `packages/design-system/src/tones.module.css` instead — `toneClass('accent', 'dustyGrape')`, `surfaceClass('porcelain')`.
- **CSS Modules scopes ids, not just class names.** A `#home` selector inside a `.module.css` compiles to `#App-module_home_4GdE4` and matches nothing in the rendered markup — no build error, no styling. Cross-module hooks are data attributes instead: `data-screen`, `data-tab`, `data-detail`, `data-cat`, `data-stack`. `src/App.test.ts` fails if an id selector reappears.
- **Build-time values freeze.** Anything derived from `Date` or the environment is evaluated during the build, not in the browser.

**Navigation:** the four screens (Overview, Work, Career, About) and one detail screen per project all live in the same document. Overview's id, hash and `data-screen` are all still `home` — only its label reads Overview, and every `:target` rule is written against `home`. The nav carries a fifth item, an outbound link to the deployed Storybook. `src/App.module.css` shows whichever screen the URL hash targets and falls back to Home when nothing is targeted, so every screen has a real URL and the browser's own back button works. A detail screen keeps the Work tab lit via `:has(section[data-detail]:target)`. Case studies are the exception: each is its own static page at `/work/<name>/`, listed in `src/pages.ts` (`docs/adr/0019-case-study-pages.md`).

**No backend:** Contact is a `mailto:` link — the secondary action on Home and the primary action on About. There is no form.

**Deployment:** AWS Amplify configured in `amplify.yml` — builds with `npm run build`, serves from `dist/`, includes security headers and immutable asset caching.

## Key Files

- `packages/design-system/src/tokens.css` — palette, role tokens, geometry, type, motion, element reset
- `apps/portfolio-site/src/App.module.css` — the app shell and the `:target` routing rules
- `packages/design-system/src/tones.module.css` — tone/surface classes that replace inline CSS-var styles
- `apps/portfolio-site/scripts/prerender.mjs` — static HTML generation, page scripts, and the script and inline-style checks
- `apps/portfolio-site/index.html` — page shell: SEO meta, Open Graph, Twitter cards, favicon/PWA
- `amplify.yml` — both Amplify applications, keyed by `appRoot`, with their very different CSPs

## Future Ideas

- **More apps.** The finance, todo and job-search apps slot into `apps/*` and
  consume `@jonleibham/design-system` the same way the portfolio does. No
  further restructuring needed — add a workspace and an `appRoot` entry.
- **CI across workspaces.** A workflow running `build` + `test` + `lint` on
  every workspace, so a change to the shared package cannot break an app
  silently.
- **Visual regression.** Nothing currently catches an unintended visual change
  to a component. Chromatic was considered and rejected; revisit if drift
  starts slipping through.
- **Turborepo.** Task caching becomes worthwhile once several apps share the
  package. Premature with two.
