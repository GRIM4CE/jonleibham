import { homesIn, type Area } from './homes'
import { copyPin, find, liveMap, liveParts } from './parts'
import { createRequests } from './requests'
import { homesChanged, requestsRunning, upToDate } from './words'

const EDGE = 8
const CLOCK = 40
const MOST_DOTS = 10
const KEY_STEP = 70
const FAST_MOVES = [
  [-130, -40],
  [60, -110],
  [-120, 70],
  [90, 100],
  [-150, -50],
]
const FRAME = 20
const FRAMES_SLIDING = 6
const FRAMES_PER_MOVE = 13

const keyMoves: Record<string, [number, number] | undefined> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
}

const sides = [
  { id: 'before', cancelsOld: false, duration: () => 1125 + Math.random() * 750 },
  { id: 'after', cancelsOld: true, duration: () => 400 },
]

export function prepareMoveMaps(picture: HTMLElement): () => void {
  const parts = liveParts(picture)
  const stillIntro = find(picture, '[data-still-intro]')
  const intro = find(parts, '[data-live-intro]')
  const button = find<HTMLButtonElement>(intro, '[data-move-fast]')
  const message = find(intro, '[data-live-message]')
  const maps = sides.map((side) => prepareMap(picture, parts, side))

  const pan = { x: 0, y: 0 }
  let requested = { ...pan }
  let drag: { pointer: number; x: number; y: number; from: typeof pan; first: boolean } | null = null
  let clock: number | undefined
  let slide: number | undefined
  let lastTick = 0

  const isPanned = () => pan.x !== requested.x || pan.y !== requested.y

  function moveBy(x: number, y: number) {
    pan.x += x
    pan.y += y
    picture.dataset.moved = ''
    maps.forEach((map) => map.place(pan))
  }

  function ask() {
    if (clock === undefined) {
      maps.forEach(({ requests }) => requests.startCount())
      lastTick = performance.now()
      clock = window.setInterval(tick, CLOCK)
    }
    requested = { ...pan }
    message.textContent = ''
    maps.forEach((map) => {
      map.requests.ask(map.area(pan))
      map.showStatus()
    })
  }

  function tick() {
    const now = performance.now()
    const passed = now - lastTick
    lastTick = now
    maps.forEach((map) => {
      const answer = map.requests.advance(passed)
      if (!answer) return
      map.drawHomes(answer)
      map.showStatus()
    })
    if (maps.some(({ requests }) => requests.running > 0)) return
    window.clearInterval(clock)
    clock = undefined
    const [before, after] = maps
    message.textContent = upToDate(before.requests.changes, after.requests.changes)
  }

  function stopSliding() {
    window.clearInterval(slide)
    slide = undefined
  }

  function moveFast() {
    stopSliding()
    const jumps = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const slidingFrames = jumps ? 1 : FRAMES_SLIDING
    let frame = 0
    slide = window.setInterval(() => {
      const [x, y] = FAST_MOVES[Math.floor(frame / FRAMES_PER_MOVE)]
      const step = frame % FRAMES_PER_MOVE
      if (step < slidingFrames) moveBy(x / slidingFrames, y / slidingFrames)
      if (step === FRAMES_SLIDING) ask()
      frame += 1
      if (frame === FAST_MOVES.length * FRAMES_PER_MOVE) stopSliding()
    }, FRAME)
  }

  function startDrag(map: SVGSVGElement, event: PointerEvent) {
    if (drag || event.button !== 0) return
    stopSliding()
    drag = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: { ...pan },
      first: picture.dataset.moved === undefined,
    }
    map.setPointerCapture(event.pointerId)
    map.dataset.dragging = ''
  }

  function continueDrag(event: PointerEvent) {
    if (drag?.pointer !== event.pointerId) return
    moveBy(event.clientX - drag.x, event.clientY - drag.y)
    drag.x = event.clientX
    drag.y = event.clientY
  }

  function endDrag(map: SVGSVGElement, event: PointerEvent) {
    if (drag?.pointer !== event.pointerId) return
    if (event.type === 'pointercancel') {
      moveBy(drag.from.x - pan.x, drag.from.y - pan.y)
      if (drag.first) delete picture.dataset.moved
    }
    drag = null
    delete map.dataset.dragging
    if (isPanned()) ask()
  }

  function moveWithKey(event: KeyboardEvent) {
    const move = keyMoves[event.key]
    if (!move || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    if (event.repeat) return
    stopSliding()
    moveBy(...move)
    ask()
  }

  button.addEventListener('click', moveFast)
  for (const { map } of maps) {
    map.setAttribute('role', 'group')
    map.setAttribute('tabindex', '0')
    map.addEventListener('pointerdown', (event) => startDrag(map, event))
    map.addEventListener('pointermove', continueDrag)
    map.addEventListener('pointerup', (event) => endDrag(map, event))
    map.addEventListener('pointercancel', (event) => endDrag(map, event))
    map.addEventListener('keydown', moveWithKey)
  }
  maps.forEach((map) => {
    map.place(pan)
    map.drawHomes(map.area(pan))
  })
  const resized = new ResizeObserver(() => {
    if (clock === undefined) maps.forEach((map) => map.drawHomes(map.area(requested)))
  })

  return () => {
    stillIntro.replaceWith(intro)
    maps.forEach((map) => map.show())
    maps.forEach(({ map }) => resized.observe(map))
  }
}

function prepareMap(picture: HTMLElement, parts: ParentNode, side: (typeof sides)[number]) {
  const { still, map, pins } = liveMap(picture, side.id)
  const frame = find(picture, `[data-map-frame="${side.id}"]`)
  const stillStatus = find(picture, `[data-map-frame="${side.id}"] + [data-still-status]`)
  const pattern = find(map, 'pattern')
  const samplePin = find(still, '[data-pin="price"]')
  const hint = find(parts, '[data-live-hint]').cloneNode(true)
  const status = find(parts, '[data-live-status]').cloneNode(true) as HTMLElement
  const statusText = find(status, '[data-live-text]')
  const dots = find(status, '[data-live-dots]')
  const sampleDot = find(dots, '[data-live-dot]')
  dots.replaceChildren()

  const requests = createRequests<Area>(side)

  return {
    map,
    requests,
    place({ x, y }: { x: number; y: number }) {
      pattern.setAttribute('x', String(x))
      pattern.setAttribute('y', String(y))
      pins.setAttribute('transform', `translate(${x} ${y})`)
    },
    area({ x, y }: { x: number; y: number }): Area {
      const { clientWidth, clientHeight } = map.isConnected ? map : still
      return {
        left: -x - EDGE,
        top: -y - EDGE,
        right: -x + clientWidth + EDGE,
        bottom: -y + clientHeight + EDGE,
      }
    },
    drawHomes(area: Area) {
      pins.replaceChildren(
        ...homesIn(area).map(({ x, y, price }) =>
          copyPin(samplePin, x.toFixed(1), y.toFixed(1), price),
        ),
      )
    },
    showStatus() {
      const { running, changes } = requests
      statusText.textContent = running > 0 ? requestsRunning(running) : homesChanged(changes)
      status.toggleAttribute('data-done', running === 0)
      dots.replaceChildren(
        ...Array.from({ length: Math.min(running, MOST_DOTS) }, () => sampleDot.cloneNode(true)),
      )
    },
    show() {
      still.replaceWith(map)
      stillStatus.replaceWith(status)
      frame.append(hint)
    },
  }
}
