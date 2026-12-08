import { describe, expect, it } from 'vitest'
import { contributionWeeks, contributions } from './activity'

describe('contributions', () => {
  it('covers a year of days in order, each at a level the stylesheet has', () => {
    expect(contributions.days.length).toBeGreaterThanOrEqual(364)
    expect(contributions.days[0][0]).toBe(contributions.from)
    expect(contributions.days[contributions.days.length - 1][0]).toBe(contributions.to)
    for (const [date, level] of contributions.days) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(level).toBeGreaterThanOrEqual(0)
      expect(level).toBeLessThanOrEqual(4)
    }
  })

  it('lays the days out in weeks of at most seven', () => {
    const weeks = contributionWeeks(contributions.days)
    expect(weeks.flat()).toHaveLength(contributions.days.length)
    expect(weeks.every((week) => week.length >= 1 && week.length <= 7)).toBe(true)
  })
})
