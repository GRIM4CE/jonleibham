# 0010 — Content and visual conventions

Status: Accepted. Superseded in part by [0021](0021-work-screen-groups.md): no
project is featured, the index is not numbered, and Home has no "Latest" card.
Superseded in part by [0022](0022-map-search-case-study.md): a picture that recreates
another product may use its colors, shadows and centered labels.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

The portfolio's copy and its "Dossier" look follow editorial rules that are not
visible in any single file. They were written down next to the data and the
styles; they are collected here.

## Decision

### Content lives in `src/data/`

Copy edits never require touching a component.

- **`projects.ts`** — array order is screen order. Seven projects are curated
  for the index, the strongest and most recent, with five utilities behind the
  collapse. Promoting or demoting one means moving it between the two arrays and
  nothing else. Home's "Latest" card takes the featured project from the data
  rather than naming it, so promoting a different project moves the card too.
- **Row accents:** gold marks the single featured project; the other two rotate
  so adjacent rows never share a spine color. No other colors are introduced.
  `accent` is a field on the project; `tagVariantFor` does not decide it.
- **Status in the detail fact strip:** live sites read green; everything else is
  stated plainly rather than dressed up.
- **`career.ts`** — two proof points per role, never more: the screen is meant
  to be scanned, not read. The freelance years are context rather than a
  headline role, so the last entry drops to tertiary text.
- **`courses.ts`** — hand-picked, not scraped, newest first. The master.dev
  profile lists every course ever opened along with progress, and most of that
  is noise on a portfolio, so the list and its order are a decision. **No
  progress and no dates on purpose:** the profile exposes no per-course dates,
  and a percentage reads as "unfinished" rather than "still learning".
  `courses.test.ts` guards against the hand-editing mistakes: a link to the
  wrong site, a duplicate, or a list longer than the Career foot was laid out
  for.
- **`profile.ts` metrics** — four numbers, each tied to where it happened. A
  bare "7.6M / USERS" made the reader guess whose users, and "100% ACCESSIBLE"
  was a self-assessment among measured results. **Order matters:** the grid is
  2×2, so the two RE/MAX figures share the top row and the two Songfinch ones
  the bottom; reordering the array regroups the card. Every figure is also in
  `career.ts`, so the Career screen backs up what the hero claims — keep them
  in step. Only the unit character carries the accent.
- **The bio's second paragraph names no frameworks.** The stack tabs directly
  below already list them. (See also the positioning rule: lead with competency,
  not a framework.)
- **The employer row** reads at one weight and color on purpose, so it scans as
  one unit rather than trailing off.
- **`stack.ts`** — five groups with short labels. The underline `Tabs` variant
  does not scroll, so the whole bar has to fit: at 375px it has 323px and the
  five labels use about 308. A label longer than "Platform" will overflow rather
  than wrap. **Give `Tabs` an `overflow-x` before adding a sixth group.**
  The group is "Quality", not "Testing": Chromatic is visual regression, and
  jsx-a11y and Lighthouse are accessibility and performance gates — all the same
  job of proving a change did not break something.

### Visual rules

- **Flat throughout: no gradients and no shadows anywhere.** The featured row is
  a flat tint; the timeline line is flat, not a fade.
- **Flush-left and asymmetric.** Nothing is centered except button labels; the
  whitespace falls on the right. Body copy never runs the full pane width.
- **Sunflower Gold is the single accent** on a midnight ground, with Dusty Grape
  for tinted fills and Pale Slate for secondary text.
- **Mono type is for metadata** — numbers, years, stacks and labels — never body
  copy.
- **Chip color is by category, not decoration.**
- **The Work index exists because the old card grid gave every project identical
  weight.** The index is ranked, numbered and filterable.
- **Home is the twenty-second read** a hiring manager gives a portfolio: who,
  three numbers that prove it, two ways to act.

## Consequences

- Changing what the site says is a data edit; changing how many stack groups or
  metrics there are is a layout decision.
- A design change that introduces a gradient, a shadow or a second accent
  contradicts this record and should supersede it explicitly.

## Code

- `apps/portfolio-site/src/data/projects.ts`, `career.ts`, `courses.ts`, `courses.test.ts`, `profile.ts`, `stack.ts`
- `apps/portfolio-site/src/components/HomeScreen/HomeScreen.tsx` (`latest`), `HomeScreen.module.css`
- `apps/portfolio-site/src/components/WorkScreen/WorkScreen.module.css` (row accents, featured tint)
- `apps/portfolio-site/src/components/CareerScreen/CareerScreen.module.css`
- `packages/design-system/src/tokens.css` (roles)
- `apps/portfolio-site/src/index.css` (`.mono`)
