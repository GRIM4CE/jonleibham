# 0021 — Case studies and projects are separate groups, with no numbers

Status: Accepted
Recorded: 2026-12-31
Supersedes part of [0003](0003-css-only-state.md),
[0008](0008-storybook-hosting.md), [0009](0009-responsive-layout.md),
[0010](0010-content-and-visual-conventions.md) and
[0019](0019-case-study-pages.md). "What this replaces" names the part of each.

## Context

The Work screen was one list. Case studies sat above the projects in it with a
dash where the projects had numbers, and the first project had a gold
background. The numbers and the gold made that project read as the best work on
the page, when the case studies are the strongest.

Case studies are work done for a company, with a result. Projects are things
built alone. A reader should not have to work that out from a small label.

## Decision

**One Work screen, two groups: "Case studies", then "Projects".**

- **They stay on one screen.** A tab for each would split the work a recruiter
  came to see, and hide one half of it.
- **The filter covers only the projects.** Its choices sort projects and
  utilities, so the case studies sit outside its scope and never disappear.
- **No row and no screen is numbered.** A number reads as a rank. The totals
  under the heading and on the utilities line stay, because they only count.
- **No project is highlighted.** Order is the only sign of weight within a
  group. Gold is one of three row accents and marks nothing.
- **On desktop a hovered row's background reaches past its text,** drawn behind
  the row, so the text and the lines stay aligned with the headings.
- **The column headings belong to the projects,** which are the longer list. A
  line under "Case studies" takes their place there.

## What this replaces

- **0003:** the row number counter, the "03 OF 07" counter on detail screens,
  and the filter scope wrapping the screen's heading. The scope now wraps the
  "Projects" heading, the filter and the rows.
- **0008:** the `.counterScope` wrapper in the `IndexRow` and
  `UtilitiesCollapse` stories.
- **0009:** the "No" column, and the number that stood in for the bar on
  desktop. Desktop now shows neither, and has three columns.
- **0010:** gold marking the featured project, the featured row's tint, and the
  index being ranked and numbered.
- **0019:** case studies sitting above the projects in one list, and the
  mentions of project counters and a featured project.

0009 and 0010 also describe a "Latest" card on Home. That card no longer exists.

## Consequences

- A new case study appears in its group with no change to the screen.
- Making one project stand out again needs a new decision, not a flag.

## Code

- `apps/portfolio-site/src/components/WorkScreen/WorkScreen.tsx`, `WorkScreen.module.css`
- `apps/portfolio-site/src/components/ProjectDetail/ProjectDetail.tsx`
- `apps/portfolio-site/src/data/projects.ts`, `apps/portfolio-site/src/pages.test.ts`
