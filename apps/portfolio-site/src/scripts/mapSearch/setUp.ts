import { prepareMoveMaps } from './moveMaps'
import { find } from './parts'
import { prepareZoomMaps } from './zoomMaps'

export function setUp(page: ParentNode) {
  const show = [
    prepareMoveMaps(find(page, '[data-map-picture="move"]')),
    prepareZoomMaps(find(page, '[data-map-picture="zoom"]')),
  ]
  show.forEach((showMaps) => showMaps())
}
