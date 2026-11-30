import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bundle = path.join(root, 'design-bundle')

const cards = JSON.parse(await readFile(path.join(bundle, 'cards.json'), 'utf8'))
const browser = await chromium.launch()
const rows = []

for (const card of cards) {
  const page = await browser.newPage({
    viewport: { width: card.viewport.width, height: card.viewport.height ?? 600 },
  })
  await page.goto(`file://${path.join(bundle, card.path)}`, { waitUntil: 'load' })

  const needed = await page.evaluate(() => {
    const el = document.querySelector('.dsc-body')
    const pad = parseFloat(getComputedStyle(el).paddingBottom)
    return Math.ceil(el.lastElementChild.getBoundingClientRect().bottom + pad)
  })

  const declared = card.viewport.height
  rows.push({
    slug: card.slug,
    width: card.viewport.width,
    declared,
    needed,
    waste: declared ? `${Math.round((1 - needed / declared) * 100)}%` : '—',
  })
  await page.close()
}

await browser.close()
console.table(rows)

const slack = rows.filter((row) => row.declared && row.declared - row.needed > 40)
if (slack.length > 0) {
  console.log(
    `\n${slack.length} card(s) declare more than 40px of unused height — ` +
      `retune their viewport in src/entry-design.tsx: ${slack.map((r) => r.slug).join(', ')}`,
  )
}
