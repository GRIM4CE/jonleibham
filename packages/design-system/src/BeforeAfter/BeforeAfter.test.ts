import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BeforeAfter, type BeforeAfterProps } from './BeforeAfter'
import styles from './BeforeAfter.module.css'

const html = renderToStaticMarkup(
  createElement(BeforeAfter, {
    label: 'Where it was saved',
    before: {
      rows: [[{ name: 'Browser', holds: [{ name: 'Draft', state: 'atRisk' }] }]],
      caption: 'Easy to lose.',
    },
    after: {
      rows: [
        [{ name: 'Phone' }, { name: 'Laptop' }],
        [{ name: 'Backend', holds: [{ name: 'Draft', state: 'safe' }, { name: 'Rules', state: 'safe' }] }],
      ],
      arrow: 'both',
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

  it('draws an arrow only between two rows', () => {
    expect(before).not.toContain('<svg')
    expect(after.match(/<svg/g)).toHaveLength(1)
  })

  it('draws a different arrow for one way and both ways', () => {
    const draw = (arrow: 'down' | 'both') => {
      const side = { rows: [[{ name: 'Browser' }], [{ name: 'Backend' }]], arrow, caption: '' }
      const props = { label: '', before: side, after: side } as BeforeAfterProps
      return renderToStaticMarkup(createElement(BeforeAfter, props)).match(/<path d="([^"]*)"/)![1]
    }
    expect(draw('down').match(/M/g)).toHaveLength(2)
    expect(draw('both').match(/M/g)).toHaveLength(4)
  })

  it('shows every item a box holds, in order', () => {
    expect(before.match(new RegExp(styles.held, 'g'))).toHaveLength(1)
    expect(after).toMatch(/>Backend<span[^>]*>Draft<\/span><span[^>]*>Rules<\/span>/)
  })

  it('marks what is at risk and what is safe', () => {
    expect(before).toContain(styles.atRisk)
    expect(after).toContain(styles.safe)
    expect(after).not.toContain(styles.atRisk)
  })
})
