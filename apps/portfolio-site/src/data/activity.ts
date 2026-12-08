import contributionsJson from './contributions.json'

export type DayCount = [date: string, count: number]

export interface Contributions {
  total: number
  from: string
  to: string
  days: DayCount[]
}

export const contributions = contributionsJson as unknown as Contributions

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function dayMonthYear(date: string): string {
  const [year, month, day] = date.split('-')
  return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`
}

export function contributionWeeks(days: DayCount[]): DayCount[][] {
  const offset = new Date(`${days[0][0]}T00:00:00Z`).getUTCDay()
  const weeks: DayCount[][] = []
  days.forEach((day, index) => {
    const week = Math.floor((offset + index) / 7)
    ;(weeks[week] ??= []).push(day)
  })
  return weeks
}

export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay()
}
