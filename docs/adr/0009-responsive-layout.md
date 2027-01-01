# 0009 — Responsive layout: one nav, one grid, three desktop steps

Status: Accepted. Superseded in part by [0021](0021-work-screen-groups.md): the
Work index has no number column, and Home has no "Latest" card.
Superseded in part by [0023](0023-page-scripts.md): a page may ship
a script, though the layout still uses none.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

The mobile design came first and stands untouched below 768px. The desktop
design had to be reached without JavaScript and without duplicating landmarks or
content in the static HTML.

## Decision

### Breakpoints

From 768 up the bottom tab bar becomes a persistent left rail and each screen
becomes a single flush-left column with the remaining width left as open ground.
Three steps, matching the design handoff:

| Width | Rail and pane |
| --- | --- |
| 768–1023 | rail collapses to an icon-only 72px column |
| 1024–1279 | rail at full width, tighter pane padding, smaller hero |
| 1280+ | the desktop as drawn |

`--col-cap` is the width of the column itself; each screen overrides it in its
own module (760 default, 860 on Career, 960 on Work — the only screen whose four
columns need the width). Pane padding is added on top in `App.module.css`. On
narrow phones the gutter scales down and the hero shrinks.

### The shell

- **The pane zeroes `--gutter`.** Screens position their own content with
  `var(--gutter)`, so zeroing it moves the horizontal inset out to the pane in
  one move rather than overriding padding in every screen module.
- **The column cap goes on the section itself**, not an inner wrapper: the
  ground behind is the same color, so the two are indistinguishable and no
  screen needs an extra element.
- **The active tab takes a tinted fill only in the rail**, where a tab is a row
  with room behind it; the rule is split out from the color rule for that
  reason.

### One nav component, bar and rail

- **One `TabBar`, not a bar and a separate rail.** A second component would put
  a second `nav` landmark with the same links into the static HTML on every
  screen; there is no JavaScript to choose between them. The rail furniture
  (availability pill, contact actions) lives in the same component and is
  hidden below 1024.
- **The rail is pulled to the left with `order`, not a DOM change.** The nav
  stays last in source order at every width, so the reading order a screen
  reader walks never shifts with the viewport.
- **On mobile the bar shows color alone for the active tab** — no fill, pill or
  indicator rule. The destinations wrapper is `display: contents` so the five
  anchors are the bar's own grid cells; it becomes a real flex column in the
  rail. Each tab keeps the 44px minimum target though its icon is 22px.
- **Between 768 and 1023 labels are clipped, not removed**: they stay in the
  document for assistive tech. They return at 1024.
- **Contact is deliberately not a tab.** It is the secondary action on Home, the
  primary action on About, and — from 1024 — lives in the rail's foot, which is
  what makes it reachable from every screen and is the reason the rail earns its
  width. The foot is not rendered below that, which also keeps it out of the
  accessibility tree. Its buttons use a 40px step of their own, between the
  design system's `sm` and `md`.
- **The Storybook link rides with the destinations**, not in the foot with the
  other outbound links: the foot only exists from 1024 up and the link has to
  be reachable from the phone tab bar. It has no `data-tab`, so it never reads
  as active.

### Avoiding duplicates once the rail's foot exists

- **Home's brand row** holds only the availability pill (the wordmark was
  removed: the hero directly beneath is the name at 60-odd pixels). The row is
  hidden from 1024, when the foot takes over. Between 768 and 1023 the rail has
  no foot, so the pill has to stay or it is on no screen at any width.
- **About's contact row is hidden from 1024** — Email included, since the foot
  carries all three links. Below that it stays.

### Action rows

Two `block` buttons stacked full-width are right at 390px and wrong once there
is real width: a 56px button across 700px reads as a banner. From **480** (not
768 — the shell is full-width, so the stretch starts long before the rail) the
Home and detail actions sit side by side at their labels' width.

**The override selector doubles its class on purpose** (`.actions.actions …`).
It has to outweigh the `width: 100%` that `Button`'s `block` sets; written
singly the two rules tie on specificity and the winner would depend on which
module the bundler emitted last.

### Home column

- The Latest card is desktop-only: mobile has no room and reaches the same
  project through the Work tab.
- The Latest card is pinned above the Now line with `margin-top: auto`; it and
  the Now line are the only things allowed to claim the column's slack, and once
  the card is present the Now line drops its own auto margin.
- The actions keep a real bottom margin on desktop. `margin-top: auto` on the
  card is slack and nothing else, so on a short pane it resolves to 0 and the
  card would land flush against the buttons.
- Metric hairlines are positional (column two takes the vertical rule, row two
  the horizontal) because `.metric + .metric` would draw against the outer edge
  in a two-column grid. Labels wrap with `text-wrap: balance` — they carry an
  attribution and `nowrap` would overflow.
- `<dt>` precedes `<dd>` so the list stays valid; the strip shows the number
  above its label with `column-reverse`.

### Work index

- **One grid serves both designs.** Mobile runs title beside year, then blurb,
  then the stack line, with the spine spanning all rows; desktop respans the
  same cells into No / Project / Stack / Year. Every cell must be a direct child
  of the grid, so `.content` and `.head` are `display: contents` — they group
  the markup for reading order and contribute nothing to layout.
- **The stack is rendered twice** — one mono line on mobile, chips in a column
  on desktop. Whichever is not in play is `display: none` and so is out of the
  accessibility tree; exactly one is ever read.
- **Column heads are decorative and `aria-hidden`.** The rows are a list of
  links, not a table. They share the rows' four tracks; the rule under them is
  the only line between head and first row, which is why rows switch from a top
  border to a bottom one on desktop.
- The spine bar is a mobile device for holding a stacked row together; desktop
  shows only the number.
- **768–1023 drops the stack column, not the stack.** Four columns plus a 300px
  stack column crowd the title out, so the chips go and the mono line returns —
  otherwise this band would be the only width at which the page never says what
  anything is built with.
- **1024–1279 narrows the two fixed columns.** The rail has taken 248px and the
  pane has not reached its cap; at the drawn 300px the stack leaves the title
  barely 200px.
- The heading/chips wrapper is `display: contents` on mobile and a flex row
  from 768.

### Career

- The date gutter is desktop-only: a 132px column ahead of the rail. On mobile
  the years read off the mono line under the company.
- **Labels that the gutter supersedes are hidden accessibly, not with
  `display: none`**, so a screen reader hears the role, years and tenure at
  every width. The gutter and rail themselves are `aria-hidden`, since the
  dates are repeated in prose in the body.
- `isLast` decides whether a line is drawn below the dot, so the timeline stops
  rather than trailing off.
- From 768 the degree and courses share one tinted card split by a rule, so the
  card styling is on the wrapper rather than either child; below that each is
  its own card.
- Courses stay stacked (title over instructor) until **1280**: only there is
  the foot wide enough for every instructor to sit beside its title on one
  line, and a mixed list would be ragged.

### Detail

- Desktop makes no structural change: the same column one step larger.

## Consequences

- Breakpoint changes touch `tokens.css`, `App.module.css` and each screen
  module; there is no shared breakpoint variable in plain CSS.
- Anything shown twice for the two designs must have exactly one copy in the
  accessibility tree.

## Code

- `packages/design-system/src/tokens.css` (breakpoints, `--col-cap`, `--gutter`)
- `apps/portfolio-site/src/App.module.css`
- `apps/portfolio-site/src/components/TabBar/TabBar.tsx`, `TabBar.module.css`
- `apps/portfolio-site/src/components/HomeScreen/HomeScreen.tsx`, `HomeScreen.module.css`
- `apps/portfolio-site/src/components/WorkScreen/WorkScreen.tsx`, `WorkScreen.module.css`
- `apps/portfolio-site/src/components/CareerScreen/CareerScreen.tsx`, `CareerScreen.module.css`
- `apps/portfolio-site/src/components/AboutScreen/AboutScreen.module.css`
- `apps/portfolio-site/src/components/ProjectDetail/ProjectDetail.tsx`, `ProjectDetail.module.css`
