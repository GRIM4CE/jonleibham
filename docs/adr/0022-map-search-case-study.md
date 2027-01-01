# 0022 — A case study can list its parts, hold steps, and recreate another product

Status: Accepted
Recorded: 2026-12-31
Supersedes part of [0010](0010-content-and-visual-conventions.md) and
[0019](0019-case-study-pages.md). "What this replaces" names the part of each.

## Context

The case study screen was built for one story, which follows a customer through
a flow. The second story, the RE/MAX map search, has no flow: both of its pieces
of work sit on one map. One of them is two changes that only together made the
map fast, so they share one trade-off and one outcome.

Its pictures show a map that no longer exists. No images of it can be had, so it
is drawn from memory, and it has to be recognizable as that map.

## Decision

- **The flow diagram is optional.** A case study without one gives its parts a
  title, and the screen lists them with links in the same place. The type asks
  for one or the other, so a case study cannot have neither.
- **A part tells one story or holds steps.** Each step has its own problem, what
  changed and picture. The trade-off and the outcome stay on the part, so they
  are told once, after the steps.
- **A picture that recreates another product may use that product's colors,
  shadows and centered labels.** The map has a light ground, blue pins and a soft
  shadow that keeps overlapping pins apart. It carries no logo, and the page says
  it is recreated, with made-up homes. Everything around the picture still
  follows 0010.
- **The maps are drawn in SVG.** Pins need positions, and
  [0004](0004-tone-classes-instead-of-inline-styles.md) rules out inline styles.
  Pins sit at percentages and keep their size in pixels, so a map can be any
  width. The streets are a pattern that keeps its scale and is cut off.
- **Pin positions are fixed data,** not worked out in the build, so the numbers
  on the groups can be checked against the pins they replace.

## What this replaces

- **0010:** "no shadows anywhere", the single accent and "nothing is centered
  except button labels", inside such a picture only.
- **0019:** a case study always having a flow diagram above its parts, and every
  part having one problem, one change and one picture.

## Consequences

- The grouped map is right for the 60 homes in the data. Changing a home means
  changing its group too, and a test fails when the numbers stop adding up.

## Code

- `apps/portfolio-site/src/data/caseStudies.ts`, `mapSearchMaps.ts`, `mapSearchMaps.test.ts`
- `apps/portfolio-site/src/components/CaseStudyScreen/`
- `apps/portfolio-site/src/components/HomeMap/`, `HomeBlocks/`
- `apps/portfolio-site/src/pages.test.ts`
