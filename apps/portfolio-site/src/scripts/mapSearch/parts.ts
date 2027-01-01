export function find<Found extends Element>(root: ParentNode, selector: string): Found {
  const found = root.querySelector<Found>(selector)
  if (!found) throw new Error(`The map search page has nothing matching ${selector}`)
  return found
}

export function liveParts(picture: Element): ParentNode {
  const template = find<HTMLTemplateElement>(picture, 'template')
  const source = template.content.childElementCount > 0 ? template.content : template
  return source.cloneNode(true) as DocumentFragment | HTMLTemplateElement
}

export function liveMap(picture: Element, id: string) {
  const still = find<SVGSVGElement>(picture, `[data-map="${id}"]`)
  const name = still.dataset.liveLabel
  if (!name) throw new Error(`The ${id} map has no name for when it is live`)

  const map = still.cloneNode(true) as SVGSVGElement
  map.setAttribute('aria-label', name)
  map.dataset.live = ''
  return { still, map, pins: find<SVGGElement>(map, '[data-pins]') }
}

export function copyPin(sample: Element, x: number | string, y: number | string, text: string) {
  const pin = sample.cloneNode(true) as SVGSVGElement
  pin.setAttribute('x', String(x))
  pin.setAttribute('y', String(y))
  find(pin, 'text').textContent = text
  return pin
}
