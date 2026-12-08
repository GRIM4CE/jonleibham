import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const dataDir = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data')
const contributionsPath = resolve(dataDir, 'contributions.json')

const USAGE = 'Usage: node scripts/github-activity.mjs <github-user>'

function write(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)
}

async function contributions(user) {
  const response = await fetch(`https://github.com/users/${user}/contributions`, {
    headers: { 'x-requested-with': 'XMLHttpRequest' },
  })
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${user}`)
  const html = await response.text()

  const days = [...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*data-level="(\d)"/g)]
    .map((match) => [match[1], Number(match[2])])
    .sort(([a], [b]) => a.localeCompare(b))
  const total = html.match(/<h2[^>]*>\s*([\d,]+)\s+contributions/)
  if (days.length === 0 || !total) throw new Error('The contribution calendar did not parse')

  write(contributionsPath, {
    total: Number(total[1].replaceAll(',', '')),
    from: days[0][0],
    to: days[days.length - 1][0],
    days,
  })
  console.log(`contributions: ${total[1]} across ${days.length} days`)
}

const [user, ...extra] = process.argv.slice(2)

if (user && extra.length === 0) {
  await contributions(user)
} else {
  console.error(USAGE)
  process.exit(1)
}
