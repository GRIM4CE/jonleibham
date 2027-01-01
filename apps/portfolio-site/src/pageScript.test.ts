import { describe, expect, it } from 'vitest'
import { pageProblems, withScript } from './pageScript'

const page = '<html><head><script type="application/ld+json">{}</script></head><body><p>Hi</p></body></html>'
const src = '/assets/maps-abc.js'

describe('the script rule', () => {
  it('passes a page with no script, and a page with the one it names', () => {
    expect(pageProblems(page)).toEqual([])
    expect(pageProblems(withScript(page, src), src)).toEqual([])
  })

  it('fails a page with a script it does not name', () => {
    expect(pageProblems(withScript(page, src))).toHaveLength(1)
    expect(pageProblems(withScript(withScript(page, src), '/assets/other.js'), src)).toHaveLength(1)
    expect(pageProblems(page.replace('<p>', '<script>alert(1)</script><p>'))).toHaveLength(1)
  })

  it('fails a page whose named script is missing or repeated', () => {
    expect(pageProblems(page, src)).toHaveLength(1)
    expect(pageProblems(withScript(withScript(page, src), src), src)).toHaveLength(1)
  })

  it('fails inline styles and handlers, with or without a script', () => {
    const inline = page.replace('<p>', '<p style="color:red" onclick="go()">')
    expect(pageProblems(inline)).toHaveLength(2)
    expect(pageProblems(withScript(inline, src), src)).toHaveLength(2)
  })

  it('refuses a page with nowhere to put the script', () => {
    expect(() => withScript('<p>Hi</p>', src)).toThrow('</body>')
  })
})
