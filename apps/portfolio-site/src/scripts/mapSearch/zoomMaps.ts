import { everyPinMap } from '../../data/mapSearchMaps'
import { levels, ZOOMS } from './groups'
import { copyPin, find, liveMap, liveParts } from './parts'
import { pinsAfterZoom, pinsOnScreen } from './words'

const CENTER = { left: 46, top: 60 }

export function prepareZoomMaps(picture: HTMLElement): () => void {
  const parts = liveParts(picture)
  const pair = find(picture, '[data-map-pair]')
  const intro = find(parts, '[data-live-intro]')
  const zoomIn = find<HTMLButtonElement>(intro, '[data-zoom-in]')
  const zoomOut = find<HTMLButtonElement>(intro, '[data-zoom-out]')
  const message = find(intro, '[data-live-message]')
  const everyPin = prepareMap(picture, parts, 'every-pin')
  const grouped = prepareMap(picture, parts, 'grouped')

  const singles = Array.from(everyPin.pins.children)
  const prices = everyPinMap.pins.map(([left, top, text]) =>
    copyPin(find(grouped.still, '[data-pin="price"]'), `${left}%`, `${top}%`, String(text)),
  )
  const circles = new Map(
    levels
      .flat()
      .filter(({ homes }) => homes.length > 1)
      .map(({ left, top, homes }) => [
        homes[0],
        copyPin(find(grouped.still, '[data-pin="group"]'), `${left}%`, `${top}%`, ''),
      ]),
  )
  grouped.pins.replaceChildren(...prices, ...circles.values())

  let level = 0

  function showLevel() {
    const zoom = ZOOMS[level]
    const place = (pin: Element, left: number, top: number) => {
      const x = CENTER.left + (left - CENTER.left) * zoom
      const y = CENTER.top + (top - CENTER.top) * zoom
      pin.setAttribute('x', `${x.toFixed(2)}%`)
      pin.setAttribute('y', `${y.toFixed(2)}%`)
      return x > 0 && x < 100 && y > 0 && y < 100
    }

    const singlesInView = everyPinMap.pins.filter(([left, top], home) =>
      place(singles[home], left, top),
    ).length

    const groupsInView = levels[level].filter(({ left, top, homes }) => {
      homes.forEach((home, index) => {
        const isCircle = index === 0 && homes.length > 1
        place(prices[home], left, top)
        prices[home].toggleAttribute('data-away', homes.length > 1)
        const circle = circles.get(home)
        if (!circle) return
        place(circle, left, top)
        circle.toggleAttribute('data-away', !isCircle)
        if (isCircle) find(circle, 'text').textContent = String(homes.length)
      })
      return place(prices[homes[0]], left, top)
    }).length

    for (const { map } of [everyPin, grouped]) {
      map.style.setProperty('--zoom', String(zoom))
      map.style.setProperty('--road', String(1 / Math.sqrt(zoom)))
    }
    everyPin.text.textContent = pinsOnScreen(singlesInView)
    grouped.text.textContent = pinsOnScreen(groupsInView)
    zoomIn.setAttribute('aria-disabled', String(level === ZOOMS.length - 1))
    zoomOut.setAttribute('aria-disabled', String(level === 0))
    return pinsAfterZoom(singlesInView, groupsInView)
  }

  function zoomBy(step: number) {
    if (!(level + step in ZOOMS)) return
    level += step
    message.textContent = showLevel()
  }

  zoomIn.addEventListener('click', () => zoomBy(1))
  zoomOut.addEventListener('click', () => zoomBy(-1))
  showLevel()

  return () => {
    pair.before(intro)
    everyPin.show()
    grouped.show()
  }
}

function prepareMap(picture: HTMLElement, parts: ParentNode, id: string) {
  const { still, map, pins } = liveMap(picture, id)
  const frame = find(picture, `[data-map-frame="${id}"]`)
  const status = find(parts, '[data-live-status]').cloneNode(true) as HTMLElement
  return {
    still,
    map,
    pins,
    text: find(status, '[data-live-text]'),
    show() {
      still.replaceWith(map)
      frame.after(status)
    },
  }
}
