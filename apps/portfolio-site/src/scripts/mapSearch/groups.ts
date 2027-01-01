import { everyPinMap } from '../../data/mapSearchMaps'

export const ZOOMS = [1, 2, 4]

const REACH = [85, 60, 22]
const MAP = { width: 440, height: 258 }
const ROW_WEIGHT = 1.3

export interface Group {
  left: number
  top: number
  homes: number[]
}

export const levels: Group[][] = groupAtEveryZoom()

function groupAtEveryZoom(): Group[][] {
  let groups: Group[] = everyPinMap.pins.map(([left, top], home) => ({ left, top, homes: [home] }))
  const found: Group[][] = []
  for (let level = ZOOMS.length - 1; level >= 0; level -= 1) {
    groups = joinWithin(groups, REACH[level] / ZOOMS[level])
    found[level] = groups
  }
  return found
}

function joinWithin(start: Group[], reach: number): Group[] {
  let groups = start
  for (;;) {
    const pair = closestPair(groups, reach)
    if (!pair) return groups
    groups = [...groups.filter((group) => !pair.includes(group)), join(...pair)]
  }
}

function closestPair(groups: Group[], reach: number): [Group, Group] | undefined {
  let closest = reach
  let pair: [Group, Group] | undefined
  groups.forEach((a, index) => {
    for (const b of groups.slice(index + 1)) {
      const apart = Math.hypot(
        ((a.left - b.left) / 100) * MAP.width,
        ((a.top - b.top) / 100) * MAP.height * ROW_WEIGHT,
      )
      if (apart < closest) {
        closest = apart
        pair = [a, b]
      }
    }
  })
  return pair
}

function join(a: Group, b: Group): Group {
  const total = a.homes.length + b.homes.length
  const middle = (side: 'left' | 'top') =>
    (a[side] * a.homes.length + b[side] * b.homes.length) / total
  return { left: middle('left'), top: middle('top'), homes: [...a.homes, ...b.homes] }
}
