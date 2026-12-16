import { describe, expect, it } from 'vitest'
import { building } from './building'

describe('building', () => {
  it('has something to show, and no more than the grid holds', () => {
    expect(building.length).toBeGreaterThan(0)
    expect(building.length).toBeLessThanOrEqual(4)
  })

  it.each(building)('$title describes itself and names its stack', ({ title, summary, stack }) => {
    expect(title.trim()).not.toBe('')
    expect(summary.trim()).not.toBe('')
    expect(stack.length).toBeGreaterThan(0)
    expect(new Set(stack).size).toBe(stack.length)
  })

  it.each(building.filter((build) => build.source))(
    '$title links to its GitHub repository',
    ({ source }) => {
      expect(source).toMatch(/^https:\/\/github\.com\/GRIM4CE\/[a-z0-9-]+$/)
    },
  )

  it('lists each build once', () => {
    expect(new Set(building.map((build) => build.title)).size).toBe(building.length)
  })
})
