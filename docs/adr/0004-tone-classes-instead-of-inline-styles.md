# 0004 — Tone classes instead of inline styles

Status: Accepted
Recorded: 2026-11-30, from comments that previously lived in the code

## Context

Every design-system component used to set its CSS custom properties through an
inline `style` attribute. The deployed CSP sets `style-src 'self'` with no
`'unsafe-inline'`, which drops style attributes outright — so those colors never
landed in production.

## Decision

Tones are a closed set (`tokens.ts`), so each tone/slot pair gets a real class
in `tones.module.css`. Components call `toneClass(slot, tone)` or
`surfaceClass(surface)` from `tones.ts` instead of writing a `style` attribute.

- **Slots are generic, not per component** (`--ds-accent`, not `--card-accent`),
  so a single table of classes covers every component.
- **Every component sets a class for each slot it reads**, so no slot is ever
  inherited from an ancestor by accident.
- **Tone classes only declare custom properties.** `toneClass('bg', …)` sets
  `--ds-bg` and nothing else; reading the variable is the consumer's job. This
  is why `design-card.css` applies `background: var(--ds-bg)` itself.
- **`surfaceClass` sets the same `--ds-bg` slot** from the Surface scale rather
  than the Tone scale.
- **The stylesheet must cover the full cross product.** `toneClass()` looks
  classes up by string, so a missing rule fails silently: the component renders
  `class="undefined"` and has no color. `tones.test.ts` fails if a tone or slot
  is missing a class.

## Consequences

- Adding a tone means adding it to `tokens.ts` and one class per slot in
  `tones.module.css`; the test enforces it.
- Buttons take their colors from `--ds-accent` and `--ds-text`, never from an
  inline style.

## Code

- `packages/design-system/src/tones.module.css`
- `packages/design-system/src/tones.ts`
- `packages/design-system/src/tokens.ts`
- `packages/design-system/src/tones.test.ts`
- `packages/design-system/src/Button/Button.module.css`
- `packages/design-system/scripts/design-card.css`
