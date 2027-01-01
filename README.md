# jonleibham.com

The source for [jonleibham.com](https://jonleibham.com/), Jon Leibham's portfolio, and for its component library, published as [a Storybook](https://storybook.jonleibham.com/).

The site is for recruiters, hiring managers and engineers on an interview panel. It shows the work, and the repository shows how the work is built: static pages, strict checks and an independent review.

![The portfolio's Overview screen at desktop width](docs/images/home.png)

## Static pages, and one script

React is used only at build time. The deployed site is HTML and CSS, and everything it has to say is there without a script. The tabs, filters and the collapsible list are hidden radio buttons and checkboxes styled with CSS, and each screen is a URL hash shown with `:target`.

A script may add to a page, never hold its main content. One page has one: the [map search case study](https://jonleibham.com/work/map-search/), where it turns still maps into ones a reader can drag and zoom. It is plain TypeScript with no library, in [`src/scripts/`](apps/portfolio-site/src/scripts).

`npm run build` runs three passes:

1. Vite's client build writes the page shell and the stylesheet.
2. Vite's server build compiles the app for rendering in Node.
3. [`scripts/prerender.mjs`](apps/portfolio-site/scripts/prerender.mjs) renders every screen to static markup, puts it in the shell, and deletes the script tag and the JavaScript chunk it pointed to. It builds the script of a page that names one and adds it to that page.

Then the same script checks the finished page. The build fails if a page has a script it does not name in [`pages.ts`](apps/portfolio-site/src/pages.ts), lacks the one it names, or has an inline `style` attribute or an inline event handler. Under the site's Content Security Policy, inline styles and handlers would silently do nothing in production, so the build catches them before they ship. The shared component library has its own test, `modules.test.ts`, that rejects React hooks, event handlers and inline styles in its source.

Why, and what it costs: [0001](docs/adr/0001-static-prerender-zero-javascript.md), [0002](docs/adr/0002-target-routing-and-data-attribute-hooks.md), [0003](docs/adr/0003-css-only-state.md), [0004](docs/adr/0004-tone-classes-instead-of-inline-styles.md) and [0023](docs/adr/0023-page-scripts.md).

## Workspaces

An npm-workspaces monorepo, built with React 19, TypeScript and Vite.

| Workspace | What it is | Deployed |
| --- | --- | --- |
| [`apps/portfolio-site`](apps/portfolio-site) | The portfolio. Its content is static data in `src/data/`. | AWS Amplify, at jonleibham.com |
| [`apps/storybook`](apps/storybook) | Hosts the stories. Each story lives beside its component. | AWS Amplify, at storybook.jonleibham.com |
| [`packages/design-system`](packages/design-system) | The shared component library and design tokens. | No. Both apps compile it from source. |

## Run it

Node 24.12.0 is pinned with [Volta](https://volta.sh/). Install at the root, never inside a workspace: there is one lockfile and one `node_modules`.

```bash
npm ci
npx playwright install chromium
```

The Storybook tests and some of the portfolio's run in a real Chromium, which the second command downloads.

| Command | What it does |
| --- | --- |
| `npm run dev` | The portfolio at localhost:5173 |
| `npm run storybook` | Storybook, at the local address it prints |
| `npm run build` | The static portfolio, in `apps/portfolio-site/dist/` |
| `npm run preview` | Serves that build locally |
| `npm run build-storybook` | The static Storybook, in `apps/storybook/storybook-static/` |
| `npm run lint` | ESLint, and the check that no comments are added to code |
| `npm run typecheck:dev` | Types for the stories and tests, which the production build leaves out |
| `npm test` | Vitest in every workspace |

## How work moves

Most of this site is written by directing AI agents, with a check at each step.

1. **Plan.** Work starts as a ticket that says who it should impress and how to tell it is done. The owner approves it before it is built.
2. **Build.** One ticket, one branch, one pull request.
3. **Check.** Lint, types, tests and builds run locally, then again on GitHub in [`ci.yml`](.github/workflows/ci.yml).
4. **Review.** A fresh agent judges the change against the ticket without the builder's account of it. A change to wording alone skips this, unless it touches what the site says about the owner's work, which follows [the content rules](docs/content-rules.md).
5. **Merge.** Only the owner merges. Small Dependabot updates are the one exception: GitHub merges them once the checks pass.

The reasoning is in [0013](docs/adr/0013-ticketed-agent-workflow.md), [0015](docs/adr/0015-dependabot-auto-merge.md) and [0016](docs/adr/0016-shared-workflow-skills.md).

## Decisions

Code here carries no comments ([0012](docs/adr/0012-no-comments-in-code.md)). A decision the code cannot show on its own is written down as a decision record instead. [The index](docs/adr/README.md) lists them all.
