const LEAST_TIME_BETWEEN_DRAWS = 380
const SLOWDOWN_PER_EXTRA_REQUEST = 0.15

interface Request<Answer> {
  left: number
  answer: Answer
}

interface Options {
  cancelsOld: boolean
  duration: () => number
}

export function createRequests<Answer>({ cancelsOld, duration }: Options) {
  let running: Request<Answer>[] = []
  let changes = 0
  let sinceDraw = Infinity

  return {
    get running() {
      return running.length
    },
    get changes() {
      return changes
    },
    startCount() {
      changes = 0
    },
    ask(answer: Answer) {
      if (cancelsOld) running = []
      running.push({ left: duration(), answer })
    },
    advance(ms: number): Answer | undefined {
      sinceDraw += ms
      const speed = 1 / (1 + SLOWDOWN_PER_EXTRA_REQUEST * (running.length - 1))
      for (const request of running) request.left -= ms * speed

      const newest = running.at(-1)
      const [next] = running
        .filter((request) => request.left <= 0 && (request !== newest || running.length === 1))
        .sort((a, b) => a.left - b.left)
      if (!next || sinceDraw < LEAST_TIME_BETWEEN_DRAWS) return undefined

      running = running.filter((request) => request !== next)
      changes += 1
      sinceDraw = 0
      return next.answer
    },
  }
}
