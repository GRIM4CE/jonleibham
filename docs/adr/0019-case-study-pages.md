# 0019 — Case studies are separate static pages

Status: Accepted. Superseded in part by [0021](0021-work-screen-groups.md): case
studies are a group of their own on the Work screen.
Superseded in part by [0022](0022-map-search-case-study.md): the flow
diagram is optional, and a part can hold steps.
Superseded in part by [0023](0023-page-scripts.md): a page may ship
the script `pages.ts` names for it.
Recorded: 2026-12-30
Supersedes part of [0002](0002-target-routing-and-data-attribute-hooks.md): that
every screen lives in one document. It still holds for the four screens and the
projects.

## Context

A case study is meant to be sent to someone as a link. Every screen and project
shares one document, so a shared `/#p-…` link shows the site's general title and
description, and a hash is never sent to the server, so no preview can tell one
project from another. 0002 records that cost.

## Decision

**Each case study is its own HTML file at `/work/<name>/`,** with its own title,
description and canonical address.

- **`src/pages.ts` lists every page.** The server entry renders each one into
  the same `index.html` shell, and `prerender.mjs` writes it to its folder and
  runs the no-script, no-inline-style assertions on it.
- **`src/pageHead.ts` rewrites the shell's head tags** instead of keeping a
  second shell, and throws when a tag it expects is missing. The `Person`
  JSON-LD is dropped, because it describes the main page.
- **The page uses the same shell and `TabBar`,** marked `data-standalone`.
  Nothing on it is a `:target`, so `App.module.css` shows its section and lights
  Work from that attribute, and the Home fallback skips it. Tabs link to `/#…`,
  and `aria-current` names Work, which here is always true.
- **Case studies are not projects.** They live in `src/data/caseStudies.ts` and
  sit above the projects in the Work index, so the project counters and
  the featured project are unaffected.
- **Projects keep their `/#p-…` addresses.** Links to them are already out, and
  a hash cannot be redirected by the host.

## Consequences

- Both pages link one stylesheet, so a visitor who opens the second page has it
  cached.
- A new case study is a new entry in `caseStudies.ts`, plus lines in
  `sitemap.xml` and `llms.txt`. `pages.test.ts` fails when those lines are
  missing.
- A case study is a list of parts, one for each piece of work. Each part has the
  problem, what changed, a picture, the trade-off and the outcome. The flow diagram above them
  ([0020](0020-case-study-diagrams.md)) names the part each piece links to, so
  its titles and links come from the parts. The screen still expects a flow
  diagram, and a story without one will need that to become optional.
- Whether the host serves the folder can only be confirmed on the live site.

## Code

- `apps/portfolio-site/src/pages.ts`, `pageHead.ts`, `pages.test.ts`
- `apps/portfolio-site/src/CaseStudyPage.tsx`, `App.module.css`
- `apps/portfolio-site/src/entry-server.tsx`, `entry-client.tsx`
- `apps/portfolio-site/src/data/caseStudies.ts`
- `apps/portfolio-site/src/components/CaseStudyScreen/`
- `apps/portfolio-site/src/components/TabBar/TabBar.tsx`
- `apps/portfolio-site/scripts/prerender.mjs`
