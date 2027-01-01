import { describe, expect, it } from 'vitest'
import { createRequests } from './requests'

function fiveMoves(cancelsOld: boolean, durations: number[]) {
  const left = [...durations]
  const requests = createRequests<number>({ cancelsOld, duration: () => left.shift()! })
  const drawn: { answer: number; at: number }[] = []
  let most = 0
  for (let at = 0; at < 20_000; at += 40) {
    if (at % 240 === 0 && at / 240 < 5) requests.ask(at / 240)
    most = Math.max(most, requests.running)
    const answer = requests.advance(40)
    if (answer !== undefined) drawn.push({ answer, at })
  }
  return { drawn, most, requests }
}

const slowFirst = [1875, 1800, 1500, 1300, 1125]
const fastFirst = [1125, 1300, 1500, 1800, 1875]

describe('requests that are never canceled', () => {
  it.each([[slowFirst], [fastFirst]])('draws all five, the newest last, for %j', (durations) => {
    const { drawn, most, requests } = fiveMoves(false, durations)
    expect(most).toBe(5)
    expect(drawn.map(({ answer }) => answer).sort()).toEqual([0, 1, 2, 3, 4])
    expect(drawn.at(-1)!.answer).toBe(4)
    expect(requests.changes).toBe(5)
    expect(requests.running).toBe(0)
  })

  it('draws in an order that depends on how long each one takes', () => {
    const order = (durations: number[]) => fiveMoves(false, durations).drawn.map(({ answer }) => answer)
    expect(order(slowFirst)).not.toEqual(order(fastFirst))
  })

  it('leaves time to see each change', () => {
    const { drawn } = fiveMoves(false, slowFirst)
    drawn.slice(1).forEach(({ at }, index) => {
      expect(at - drawn[index].at).toBeGreaterThanOrEqual(380)
    })
  })
})

describe('requests that are canceled', () => {
  it('draws only the newest, once', () => {
    const { drawn, most, requests } = fiveMoves(true, [400, 400, 400, 400, 400])
    expect(most).toBe(1)
    expect(drawn).toEqual([{ answer: 4, at: 4 * 240 + 360 }])
    expect(requests.changes).toBe(1)
  })
})
