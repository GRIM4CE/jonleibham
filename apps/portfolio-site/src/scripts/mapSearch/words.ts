export const requestsRunning = (count: number) =>
  `${count} ${count === 1 ? 'request' : 'requests'} running`

export const homesChanged = (count: number) => `The homes changed ${times(count)}`

export const upToDate = (before: number, after: number) =>
  `Both maps are up to date. Before, the homes changed ${times(before)}. After, ${times(after)}.`

export const pinsOnScreen = (count: number) =>
  `${count} ${count === 1 ? 'pin' : 'pins'} on screen`

export const pinsAfterZoom = (everyPin: number, grouped: number) =>
  `Every pin: ${everyPin} on screen. Grouped: ${grouped} on screen.`

function times(count: number) {
  return count === 1 ? 'once' : `${count} times`
}
