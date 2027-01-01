import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { CaseStudyPage } from '../../CaseStudyPage'
import { caseStudies } from '../../data/caseStudies'
import { everyPinMap, groupedMap } from '../../data/mapSearchMaps'
import '../../index.css'
import { setUp } from './setUp'

const study = caseStudies.find(({ id }) => id === 'map-search')!

const get = <Found extends Element = HTMLElement>(selector: string) =>
  document.querySelector<Found>(selector)!
const all = (selector: string) => [...document.querySelectorAll(selector)]
const map = (id: string) => get<SVGSVGElement>(`[data-map="${id}"]`)
const line = (id: string) => get(`[data-map-frame="${id}"] + [data-live-status]`)
const text = (id: string) => line(id).querySelector('[data-live-text]')!.textContent
const dots = (id: string) => line(id).querySelectorAll('[data-live-dot]').length
const homes = (id: string) => all(`[data-map="${id}"] [data-pin]`).map((pin) => pin.textContent)
const message = (action: string) =>
  get(`[data-map-picture="${action}"] [data-live-message]`).textContent
async function wait(ms: number) {
  vi.advanceTimersByTime(ms)
}

beforeEach(async () => {
  await page.viewport(1440, 900)
  document.body.innerHTML = renderToStaticMarkup(createElement(CaseStudyPage, { study }))
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] })
})

afterEach(async () => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  await cdp().send('Emulation.setEmulatedMedia', { features: [] })
})

function center(element: Element) {
  element.scrollIntoView({ block: 'center', behavior: 'instant' })
  const box = element.getBoundingClientRect()
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function mouse(type: 'mousePressed' | 'mouseMoved' | 'mouseReleased', x: number, y: number) {
  const frame = window.frameElement?.getBoundingClientRect() ?? { x: 0, y: 0, width: innerWidth }
  const scale = frame.width / innerWidth
  await cdp().send('Input.dispatchMouseEvent', {
    type,
    x: frame.x + x * scale,
    y: frame.y + y * scale,
    button: 'left',
    buttons: type === 'mouseReleased' ? 0 : 1,
    clickCount: 1,
  })
}

async function click(selector: string) {
  const { x, y } = center(get(selector))
  await mouse('mousePressed', x, y)
  await mouse('mouseReleased', x, y)
}

async function press(key: string, code: number) {
  await cdp().send('Input.dispatchKeyEvent', { type: 'keyDown', key, windowsVirtualKeyCode: code })
  await cdp().send('Input.dispatchKeyEvent', { type: 'keyUp', key, windowsVirtualKeyCode: code })
}

async function drag(id: string, byX: number, byY: number) {
  const { x, y } = center(map(id))
  await mouse('mousePressed', x, y)
  await mouse('mouseMoved', x + byX / 2, y + byY / 2)
  await mouse('mouseMoved', x + byX, y + byY)
  return () => mouse('mouseReleased', x + byX, y + byY)
}

const position = (id: string) => map(id).querySelector('[data-pins]')!.getAttribute('transform')

describe('taking over from the still pictures', () => {
  it('starts when its entry file loads', async () => {
    await import('./index')
    expect(all('[data-live]')).toHaveLength(4)
  })

  it.each([
    ['a map has no name', () => map('grouped').removeAttribute('data-live-label')],
    ['a part is missing', () => get<HTMLTemplateElement>('[data-map-picture="zoom"] template').content.replaceChildren()],
    ['the browser lacks something it needs', () => vi.stubGlobal('ResizeObserver', undefined)],
  ])('changes nothing when %s', (_reason, breakIt) => {
    breakIt()
    const still = document.body.innerHTML
    expect(() => setUp(document)).toThrow()
    expect(document.body.innerHTML).toBe(still)
    expect(document.body.innerText).toContain('See the difference')
    expect(document.body.innerText).not.toContain('Try it')
    expect(all('button')).toEqual([])
  })

  it('swaps the words and the names, and nothing else', () => {
    const headings = () => all('h1, h2, h3, h4').map((heading) => `${heading.tagName} ${heading.textContent}`)
    const before = headings()
    setUp(document)
    expect(headings()).toEqual([
      ...before
        .slice(0, -2)
        .map((heading) => (heading === 'H4 See the difference' ? 'H4 Try it' : heading)),
      'H3 Try it',
      ...before.slice(-2),
    ])
    expect(['before', 'after', 'every-pin', 'grouped'].map((id) => map(id).getAttribute('aria-label'))).toEqual([
      'Before map. Drag it or use the arrow keys.',
      'After map. Drag it or use the arrow keys.',
      'A map with a price pin for every home',
      'The same map with nearby pins grouped into numbered circles',
    ])
    expect(document.body.innerText).toContain(
      'Move the map a few times in a row and watch the homes. Both maps move together, so you can compare.',
    )
    expect(document.body.innerText).toContain('Zoom in and out. Both maps zoom together.')
  })
})

describe('the before and after maps', () => {
  beforeEach(() => setUp(document))

  it('moves both while dragging, and asks only on release', async () => {
    expect([text('before'), text('after')]).toEqual(['', ''])
    const release = await drag('before', -120, -40)
    await wait(600)
    expect([position('before'), position('after')]).toEqual(Array(2).fill('translate(-120 -40)'))
    expect([text('before'), text('after')]).toEqual(['', ''])

    await release()
    expect([text('before'), text('after')]).toEqual(Array(2).fill('1 request running'))
    expect([dots('before'), dots('after')]).toEqual([1, 1])
  })

  it('keeps the homes it has until an answer replaces them', async () => {
    const start = homes('after')
    await (await drag('after', -150, 0))()
    await wait(320)
    expect(homes('after')).toEqual(start)
    await wait(120)
    expect(homes('after')).not.toEqual(start)
    expect(homes('before')).toEqual(start)
  })

  it.each([
    [0, 1100, 1160],
    [0.999, 1840, 1900],
  ])('takes 1.1 to 1.9 seconds for one move on the before map', async (random, still, done) => {
    vi.spyOn(Math, 'random').mockReturnValue(random)
    await (await drag('before', -100, 0))()
    await wait(still)
    expect(text('before')).toBe('1 request running')
    await wait(done - still + 40)
    expect(text('before')).toBe('The homes changed once')
  })

  it('makes five moves from the button, piling up before and canceling after', async () => {
    await click('[data-move-fast]')
    await wait(20 * 13 * 4 + 160)
    expect(text('before')).toBe('5 requests running')
    expect(dots('before')).toBe(5)
    expect(text('after')).toBe('1 request running')
    expect(dots('after')).toBe(1)

    const height = get('main').scrollHeight
    await wait(480)
    expect(text('after')).toBe('The homes changed once')
    await wait(8000)
    expect(text('before')).toBe('The homes changed 5 times')
    expect(dots('before')).toBe(0)
    expect(homes('before')).toEqual(homes('after'))
    expect(get('main').scrollHeight).toBe(height)
  })

  it('draws the newest answer last on the before map, whatever the order', async () => {
    for (let round = 0; round < 8; round += 1) {
      await click('[data-move-fast]')
      const seen: string[] = []
      for (let step = 0; step < 260; step += 1) {
        await wait(40)
        const now = homes('before').join()
        if (seen.at(-1) !== now) seen.push(now)
      }
      expect(text('before')).toBe('The homes changed 5 times')
      expect(seen.at(-1)).toBe(homes('after').join())
      expect(seen.indexOf(homes('after').join())).toBe(seen.length - 1)
    }
  })

  it('moves with the arrow keys, one move for each press', async () => {
    center(map('after'))
    map('after').focus()
    await press('ArrowRight', 39)
    await press('ArrowDown', 40)
    expect([position('before'), position('after')]).toEqual(Array(2).fill('translate(-70 -70)'))
    expect(text('before')).toBe('2 requests running')
    expect(text('after')).toBe('1 request running')
  })

  it('shows at most ten dots, and the real number', async () => {
    map('before').focus()
    for (let move = 0; move < 12; move += 1) await press('ArrowLeft', 37)
    expect(text('before')).toBe('12 requests running')
    expect(dots('before')).toBe(10)
  })

  it('counts again after coming to rest', async () => {
    await click('[data-move-fast]')
    await wait(10_000)
    expect(text('before')).toBe('The homes changed 5 times')
    await (await drag('before', 90, 0))()
    await wait(5000)
    expect(text('before')).toBe('The homes changed once')
  })

  it('tells a screen reader once, when both are up to date', async () => {
    const heard: string[] = []
    const watcher = new MutationObserver(() => {
      if (message('move')) heard.push(message('move')!)
    })
    watcher.observe(get('[data-map-picture="move"] [data-live-message]'), { childList: true })
    await click('[data-move-fast]')
    await wait(2000)
    expect(heard).toEqual([])
    await wait(8000)
    watcher.disconnect()
    expect(heard).toEqual(['Both maps are up to date. Before, the homes changed 5 times. After, once.'])
  })

  it('shows how to start until the first move', async () => {
    const hint = () => getComputedStyle(get('[data-live-hint]')).opacity
    expect(all('[data-live-hint]').map((label) => label.textContent)).toEqual(Array(2).fill('↔ Drag to move'))
    expect(hint()).toBe('1')
    await click('[data-map="before"]')
    expect(hint()).toBe('1')
    await (await drag('before', 30, 0))()
    await vi.waitFor(() => expect(hint()).toBe('0'))
  })

  it('jumps instead of sliding when the reader asks for less motion', async () => {
    await cdp().send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    })
    await click('[data-move-fast]')
    await wait(20)
    expect(position('before')).toBe('translate(-130 -40)')
    await wait(200)
    expect(position('before')).toBe('translate(-130 -40)')
  })
})

describe('the pin maps', () => {
  beforeEach(() => setUp(document))

  const shown = (id: string) =>
    all(`[data-map="${id}"] [data-pin]:not([data-away])`).map((pin) => ({
      text: pin.textContent,
      left: parseFloat(pin.getAttribute('x')!),
      top: parseFloat(pin.getAttribute('y')!),
    }))
  const homesShown = () =>
    shown('grouped').reduce((sum, pin) => sum + (pin.text.startsWith('$') ? 1 : Number(pin.text)), 0)
  const inView = (id: string) =>
    shown(id).filter(({ left, top }) => left > 0 && left < 100 && top > 0 && top < 100).length

  it('start as the still pictures', () => {
    const pins = { 'every-pin': everyPinMap.pins, grouped: groupedMap.pins }
    for (const [id, still] of Object.entries(pins)) {
      expect(shown(id)).toHaveLength(still.length)
      for (const [left, top, label] of still) {
        const match = shown(id).some(
          (pin) =>
            pin.text === String(label) && Math.abs(pin.left - left) < 0.15 && Math.abs(pin.top - top) < 0.15,
        )
        expect(match, `${id} ${label}`).toBe(true)
      }
    }
    expect([text('every-pin'), text('grouped')]).toEqual(['60 pins on screen', '7 pins on screen'])
    expect(message('zoom')).toBe('')
  })

  it('zoom together, with groups that add up at every level', async () => {
    for (const button of ['[data-zoom-in]', '[data-zoom-in]', '[data-zoom-out]', '[data-zoom-out]']) {
      await click(button)
      expect(homesShown()).toBe(60)
      const counts = [inView('every-pin'), inView('grouped')]
      expect([text('every-pin'), text('grouped')]).toEqual(counts.map((count) => `${count} pins on screen`))
      expect(message('zoom')).toBe(`Every pin: ${counts[0]} on screen. Grouped: ${counts[1]} on screen.`)
      const zooms = ['every-pin', 'grouped'].map((id) => map(id).style.getPropertyValue('--zoom'))
      expect(zooms[0]).toBe(zooms[1])
    }
    expect(message('zoom')).toBe('Every pin: 60 on screen. Grouped: 7 on screen.')
  })

  it('dims the button that has nothing left to do, and keeps it in reach', async () => {
    const dimmed = () =>
      ['[data-zoom-in]', '[data-zoom-out]'].map((button) => get(button).getAttribute('aria-disabled'))
    expect(dimmed()).toEqual(['false', 'true'])
    await click('[data-zoom-out]')
    expect(text('every-pin')).toBe('60 pins on screen')
    expect(message('zoom')).toBe('')

    await click('[data-zoom-in]')
    expect(dimmed()).toEqual(['false', 'false'])
    await click('[data-zoom-in]')
    expect(dimmed()).toEqual(['true', 'false'])
    const last = text('every-pin')
    await click('[data-zoom-in]')
    expect(text('every-pin')).toBe(last)

    get('[data-zoom-in]').focus()
    expect(document.activeElement).toBe(get('[data-zoom-in]'))
    expect(Number(getComputedStyle(get('[data-zoom-in]')).opacity)).toBeLessThan(1)
  })
})
