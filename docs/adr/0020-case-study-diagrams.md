# 0020 — One flow diagram and one before and after figure

Status: Accepted
Recorded: 2026-12-31

## Context

A case study that covers a whole flow has to show how its pieces of work fit
together. Earlier drafts drew each one differently, and drew a feature a
customer sees and a change behind the scenes as the same kind of label, with no
word on what either was. Readers could not tell what they were looking at. The
owner chose one design to use in every case study.

## Decision

**Two shared components, `FlowDiagram` and `BeforeAfter`, draw these pictures.**
They share the box and the small label in `diagram.module.css`, whose selectors
carry no specificity so that each component can override them in any order.

### Flow diagram

- **Use it when a case study covers a whole flow and one or two parts of it.**
  When every piece of work sits on its own single step, use a plain list of
  parts. The RE/MAX map search is that case.
- **Gold means something the customer sees. Grey and dashed means behind the
  scenes.** This is about boxes, lines and labels. Links and focus rings stay
  gold everywhere, as on the rest of the site.
- **Each piece of work says what was wrong and what changed.** A title alone was
  what made the earlier drafts confusing.
- **Three to five steps, with short names.** Six do not fit in one line at the
  760px column.
- **One piece behind the scenes, starting at the first step, and at most one on
  screen.** The on-screen piece sits on a step inside the box, and never on the
  last step of the flow, where its description has no room. More than this needs
  a new design. The component throws, which fails the build.

### Before and after figure

- **Use it when a change is about where something lives or how parts connect.**
- **Color is never the only signal.** At risk is also dashed, safe is also
  solid, and the caption says it in words.
- **A box holds one or two items.** Two items say what else moved along with the
  thing the figure is about.
- **The arrow is part of the story.** It points down when things move one way,
  and both ways when they move both ways. A side with two rows has to say which.
- **Side by side, both sides are the same size.** Boxes keep their own height,
  spare space goes between them, and the captions start level.

### Both

- **They measure their own width,** with container queries, because the same
  figure sits in a 760px column on desktop and a narrower one on a tablet.
- **Text and arrows inside these figures are centered.** This is an exception to
  "flush-left" in [0010](0010-content-and-visual-conventions.md), which still
  holds for everything around them.
- **The dashed box is drawn, not a wrapper,** so the steps stay one ordered list
  for a screen reader.

## Consequences

- A flow that breaks these limits needs a design decision, not another prop.
- The figures cannot sit in a container that sizes itself to its content: a size
  container collapses to nothing there. Stories use `layout: 'padded'`.

## Code

- `packages/design-system/src/FlowDiagram/`
- `packages/design-system/src/BeforeAfter/`
- `packages/design-system/src/diagram.module.css`
