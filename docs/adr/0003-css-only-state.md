# 0003 — Hold interactive state in radios, checkboxes and counters

Status: Accepted. Superseded in part by [0021](0021-work-screen-groups.md): no
row or screen is numbered, and the filter covers only the projects.
Superseded in part by [0023](0023-page-scripts.md): a page may ship
a script, though tabs and filters still use none.
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

Tabs, filters and the utilities collapse need state, and there is no JavaScript
on the page ([0001](0001-static-prerender-zero-javascript.md)).

## Decision

### Tabs are a radio group

`Tabs` renders a `<fieldset>` of visually hidden `<input type="radio">` elements
plus a `<label>` per item styled as the tab. Clicking the label checks the
input; the **consuming** stylesheet reveals the matching content with
`:has(input[value='…']:checked)`. `Tabs` ships the bar and its checked styling
only.

- **One rule per item, written by hand.** CSS cannot compare one attribute value
  against another, so the pairing between a radio's value and a row's `data-cat`
  or a panel's `data-stack` is spelled out in `WorkScreen.module.css` and
  `AboutScreen.module.css`. `Tabs.stories.module.css` is the worked example of
  the stylesheet a consumer has to write.
- **Tests are the link between data and rules.** Nothing ties the chip list to
  the rules at build time: a chip added without a rule simply does nothing when
  clicked, and a renamed stack group leaves its tab selectable and its panel
  permanently hidden. `projects.test.ts` and `stack.test.ts` fail when they
  drift; they also require every non-"All" chip to match something, or it would
  filter the index to an empty screen.
- **`name` must be unique per page.** It is what the consumer's `:has()` rules
  key off and what stops two bars sharing a selection. `workFilterName` in
  `projects.ts` is that name for the Work filter and must agree with the
  stylesheet.
- **Group names in `stack.ts` double as the radio values**, so renaming one
  means updating `AboutScreen.module.css`.
- **The inputs are hidden visually, not removed**, so they stay in the
  accessibility tree and stay focusable; arrow keys move between radios.
  Because the input is invisible its focus ring is drawn on the label —
  `:focus-visible` on the input alone would never show.
- **The `<legend>` is visually hidden.** It names the group for assistive tech
  but would otherwise print a redundant heading. The fieldset's own chrome is
  reset because it is a grouping element here, not a box.
- **The filter scope wraps the heading, the chips and the rows.** `:has()` can
  only see a selection inside its scope, and the desktop design pairs the chips
  with the heading, so the heading has to be in scope too.

### The Work filters

- *Products* shows the seven projects and hides the utilities and the collapse.
- *Utilities* turns the collapse contents into the index and hides its chrome.
- *AI* spans both lists, so the collapse is forced open and filtered rather than
  hidden.

### The utilities collapse is a checkbox, not `<details>`

The filters have to be able to force it open, and CSS cannot reach into a
`<details>` element's open state. The two summary lines shown while it is shut
are `aria-hidden`: the same titles are in the rows below in every state, so
without it each utility would be announced twice.

### Row numbers are a CSS counter

The displayed "01, 02…" is not in the markup. `.counterScope` resets one counter
for both lists and each row increments it, so the utilities continue the
projects' numbering when expanded, and rows hidden by a filter generate no box
and do not increment — the remaining rows renumber sequentially instead of
leaving gaps. A row rendered outside `.counterScope` has no number at all.

The detail screen's "03 OF 07" counter is computed separately and runs **within
a group** (projects, or utilities) so it matches what the Work screen claims in
its meta line and collapse label. Index row numbers renumber per filter and are
not stable enough to count against.

### The About stack panels share one grid cell

All panels occupy the same cell, so the well is always as tall as the longest
group and switching tabs moves nothing below it (two groups run to two rows of
chips, which was a 32px jump). They hide with `visibility`, not `display`: a
`display: none` panel contributes no height, which would bring the shift
straight back. `visibility: hidden` still removes the closed panels from the
accessibility tree. All panels are in the markup, so all are indexable.

## Consequences

- Adding a filter chip or a stack group is a data edit **plus** a CSS rule; the
  tests fail until both exist.
- Stories for `IndexRow` and `UtilitiesCollapse` must supply the same
  `.counterScope` wrapper the screen does.

## Code

- `packages/design-system/src/Tabs/Tabs.tsx`, `Tabs.module.css`, `Tabs.stories.module.css`
- `apps/portfolio-site/src/components/WorkScreen/WorkScreen.tsx`, `WorkScreen.module.css`
- `apps/portfolio-site/src/components/AboutScreen/AboutScreen.tsx`, `AboutScreen.module.css`
- `apps/portfolio-site/src/components/ProjectDetail/ProjectDetail.tsx` (`ProjectDetails` counter)
- `apps/portfolio-site/src/data/projects.ts` (`workFilterName`, `filters`), `projects.test.ts`
- `apps/portfolio-site/src/data/stack.ts`, `stack.test.ts`
