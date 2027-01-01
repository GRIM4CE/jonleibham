import { describe, expect, it } from 'vitest'
import { everyPinMap, groupedMap } from '../../data/mapSearchMaps'
import { levels, ZOOMS } from './groups'

describe('the groups at each zoom level', () => {
  it.each(ZOOMS.map((zoom, level) => [zoom, level]))('hold every home once at %ix', (_zoom, level) => {
    const homes = levels[level].flatMap((group) => group.homes).sort((a, b) => a - b)
    expect(homes).toEqual(everyPinMap.pins.map((_pin, home) => home))
  })

  it('start as the still picture', () => {
    const first = levels[0].map(({ left, top, homes }) => ({
      left,
      top,
      label: homes.length > 1 ? homes.length : everyPinMap.pins[homes[0]][2],
    }))
    expect(first).toHaveLength(groupedMap.pins.length)
    for (const [left, top, label] of groupedMap.pins) {
      const match = first.find((group) => group.label === label)!
      expect(Math.abs(match.left - left)).toBeLessThan(0.15)
      expect(Math.abs(match.top - top)).toBeLessThan(0.15)
    }
  })

  it('split into smaller groups on the way in', () => {
    for (const level of [1, 2]) {
      expect(levels[level].length).toBeGreaterThan(levels[level - 1].length)
      for (const { homes } of levels[level]) {
        const parents = levels[level - 1].filter((group) => homes.some((home) => group.homes.includes(home)))
        expect(parents).toHaveLength(1)
      }
    }
  })
})
