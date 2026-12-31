import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BeforeAfter } from './BeforeAfter'
import styles from './BeforeAfter.module.css'

const html = renderToStaticMarkup(
  createElement(BeforeAfter, {
    label: 'Where it was saved',
    before: {
      rows: [[{ name: 'Browser', holds: { name: 'Draft', state: 'atRisk' } }]],
      caption: 'Easy to lose.',
    },
    after: {
      rows: [
        [{ name: 'Phone' }, { name: 'Laptop' }],
        [{ name: 'Backend', holds: { name: 'Draft', state: 'safe' } }],
      ],
      caption: 'Safe.',
    },
  }),
)
const [before, after] = html.split('>After<')

describe('BeforeAfter', () => {
  it('is a named figure with both sides in order', () => {
    expect(html).toMatch(/^<figure [^>]*aria-label="Where it was saved"/)
    expect(before).toContain('>Before<')
    expect(before).toContain('Easy to lose.')
    expect(after).toContain('Safe.')
  })

  it('draws the two-way arrow only between two rows', () => {
    expect(before).not.toContain('<svg')
    expect(after.match(/<svg/g)).toHaveLength(1)
  })

  it('marks what is at risk and what is safe', () => {
    expect(before).toContain(styles.atRisk)
    expect(after).toContain(styles.safe)
    expect(after).not.toContain(styles.atRisk)
  })
})
