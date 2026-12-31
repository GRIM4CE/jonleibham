import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FlowDiagram, type FlowDiagramProps } from './FlowDiagram'
import styles from './FlowDiagram.module.css'

const steps = ['One', 'Two', 'Three', 'Four', 'Five']
const work = { title: 'Saved', text: 'It is safe now.', href: '#saved' }
const screenWork = { title: 'Feed', text: 'It is warm now.', href: '#feed' }

function render(props: Partial<FlowDiagramProps> = {}) {
  return renderToStaticMarkup(
    createElement(FlowDiagram, {
      title: 'A flow',
      steps,
      hiddenWork: { ...work, throughStep: 3 },
      visibleWork: { ...screenWork, step: 2 },
      ...props,
    }),
  )
}

const items = (html: string) => html.match(/<li.*?<\/li>/g) ?? []

describe('FlowDiagram', () => {
  it('is a named nav holding the steps in order', () => {
    const html = render()
    expect(html).toMatch(/^<nav [^>]*aria-label="Parts of this case study"/)
    expect(html.match(/<ol/g)).toHaveLength(1)
    expect(items(html).map((item) => item.match(/<span[^>]*>([^<]*)/)![1])).toEqual(steps)
    expect(render({ label: 'Parts of the flow' })).toContain('aria-label="Parts of the flow"')
  })

  it('says which steps the box covers', () => {
    expect(render()).toContain(', steps 1 to 3</span>')
  })

  it('marks only the first step past the box as crossing its edge', () => {
    const crossing = items(render()).map((item) => item.includes(styles.crossing))
    expect(crossing).toEqual([false, false, false, true, false])
    const all = render({ hiddenWork: { ...work, throughStep: 5 } })
    expect(items(all).some((item) => item.includes(styles.crossing))).toBe(false)
  })

  it('links each piece of work and puts the on-screen one in its step', () => {
    const html = render()
    expect([...html.matchAll(/href="([^"]*)"/g)].map((match) => match[1])).toEqual([
      '#saved',
      '#feed',
    ])
    expect(items(html).map((item) => item.includes('On screen'))).toEqual([
      false,
      true,
      false,
      false,
      false,
    ])
  })

  it('works with nothing on screen', () => {
    const html = render({ visibleWork: undefined })
    expect(html).not.toContain('On screen')
    expect(html.match(/<a /g)).toHaveLength(1)
  })

  it.each([
    ['two steps', { steps: steps.slice(0, 2) }, 'steps.length'],
    ['six steps', { steps: [...steps, 'Six'] }, 'steps.length'],
    ['a box of one step', { hiddenWork: { ...work, throughStep: 1 } }, 'throughStep'],
    ['a box past the end', { hiddenWork: { ...work, throughStep: 6 } }, 'throughStep'],
    ['part of a step', { hiddenWork: { ...work, throughStep: 2.5 } }, 'throughStep'],
    ['on-screen work on step 0', { visibleWork: { ...screenWork, step: 0 } }, 'visibleWork.step'],
    ['on-screen work outside the box', { visibleWork: { ...screenWork, step: 4 } }, 'visibleWork.step'],
    [
      'on-screen work on the last step',
      {
        hiddenWork: { ...work, throughStep: 5 },
        visibleWork: { ...screenWork, step: 5 },
      },
      'visibleWork.step',
    ],
  ])('rejects %s', (_name, props, problem) => {
    expect(() => render(props)).toThrow(problem)
  })
})
