import { describe, expect, it } from 'vitest'
import { everyPinMap, groupedMap, piledUpMap, settledMap } from './mapSearchMaps'

const groups = groupedMap.pins.map(([, , label]) => label).filter((label) => typeof label === 'number')

describe('the map search pictures', () => {
  it('groups every home on the crowded map', () => {
    const single = groupedMap.pins.length - groups.length
    expect(everyPinMap.pins).toHaveLength(60)
    expect([...groups].sort((a, b) => b - a)).toEqual([21, 14, 11, 9, 3])
    expect(single).toBe(2)
    expect(groups.reduce((sum, count) => sum + count, single)).toBe(60)
  })

  it('leaves part of the old map empty and fills the new one', () => {
    const rightmost = (pins: typeof piledUpMap.pins) => Math.max(...pins.map(([left]) => left))
    expect(rightmost(piledUpMap.pins)).toBeLessThan(50)
    expect(rightmost(settledMap.pins)).toBeGreaterThan(90)
  })

  it('shows the homes the old map has at the same places on the new one', () => {
    for (const [left, top, label] of piledUpMap.pins) {
      const match = settledMap.pins.find((pin) => pin[2] === label)!
      expect(match[0]).toBeCloseTo(left, 0)
      expect(match[1]).toBeCloseTo(top, 0)
    }
  })
})
