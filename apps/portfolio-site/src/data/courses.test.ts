import { describe, expect, it } from 'vitest'
import { courses } from './courses'
import { profile } from './profile'

describe('courses', () => {
  it('has something to show, and no more than the card holds', () => {
    expect(courses.length).toBeGreaterThan(0)
    expect(courses.length).toBeLessThanOrEqual(4)
  })

  it.each(courses)('$title links to its master.dev course or workshop page', ({ url }) => {
    expect(url).toMatch(/^https:\/\/master\.dev\/(courses|workshops)\/[a-z0-9-]+\/$/)
  })

  it.each(courses)('$title names its instructor', ({ title, instructor }) => {
    expect(title.trim()).not.toBe('')
    expect(instructor.trim()).not.toBe('')
  })

  it('lists each course once', () => {
    expect(new Set(courses.map((course) => course.url)).size).toBe(courses.length)
  })

  it('points the profile link at master.dev too', () => {
    expect(profile.links.masterdev).toMatch(/^https:\/\/master\.dev\/u\/[^/]+\/$/)
  })
})
