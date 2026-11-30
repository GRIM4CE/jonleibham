import type { Surface, Tone } from './tokens'
import styles from './tones.module.css'

export type ToneSlot = 'accent' | 'accent2' | 'bg' | 'text' | 'hover'

export function toneClass(slot: ToneSlot, tone: Tone): string {
  return styles[`${slot}-${tone}`]
}

export function surfaceClass(surface: Surface): string {
  return styles[`surface-${surface}`]
}

export const toneClassNames: Record<string, string> = styles
