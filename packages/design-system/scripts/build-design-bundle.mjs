import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const out = path.join(root, 'design-bundle')

const FONTS =
  'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800;900' +
  '&family=JetBrains+Mono:wght@400;500;700&display=swap'

const cssFile = (await readdir(dist).catch(() => [])).find((file) => file.endsWith('.css'))
if (!cssFile) {
  throw new Error(
    'design-bundle: no stylesheet in dist/ — run `npm run build -w @jonleibham/design-system` first',
  )
}

const appCss = await readFile(path.join(dist, cssFile), 'utf8')
const cardCss = await readFile(path.join(root, 'scripts', 'design-card.css'), 'utf8')
const css = `${appCss}\n${cardCss}`

const { cards, renderCard } = await import(
  new URL(`file://${path.join(dist, 'entry-design.js')}`).href
)

await rm(out, { recursive: true, force: true })
await mkdir(path.join(out, 'cards'), { recursive: true })

await writeFile(path.join(out, 'styles.css'), css)

for (const card of cards) {
  const markup = renderCard(card)
  assertStyled(card, markup, css)
  await writeFile(path.join(out, 'cards', `${card.slug}.html`), page(card, markup))
}

await writeFile(path.join(out, 'cards.json'), `${JSON.stringify(cards.map(meta), null, 2)}\n`)

console.log(`design-bundle: ${cards.length} card(s) written to design-bundle/`)

function meta(card) {
  return {
    slug: card.slug,
    name: card.name,
    group: card.group,
    subtitle: card.subtitle,
    viewport: card.viewport,
    path: `cards/${card.slug}.html`,
  }
}

function page(card, markup) {
  const { width, height } = card.viewport
  const viewport = height ? `${width}x${height}` : `${width}`

  return `<!-- @dsCard group="${attr(card.group)}" viewport="${viewport}" name="${attr(card.name)}" subtitle="${attr(card.subtitle ?? '')}" -->
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${attr(card.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet">
<link rel="stylesheet" href="../styles.css">
</head>
<body>
<div class="dsc-body">
${markup}
</div>
</body>
</html>
`
}

function attr(value) {
  return String(value).replace(/"/g, '&quot;').replace(/--/g, '—')
}

function assertStyled(card, markup, styles) {
  const used = new Set()
  for (const [, attrValue] of markup.matchAll(/class="([^"]+)"/g)) {
    for (const name of attrValue.split(/\s+/).filter(Boolean)) used.add(name)
  }

  const missing = [...used].filter((name) => !styles.includes(`.${name}`))
  if (missing.length > 0) {
    throw new Error(
      `design-bundle: card "${card.slug}" uses class(es) with no rule: ${missing.join(', ')}. ` +
        'A component whose CSS did not make the library build is not in dist/*.css.',
    )
  }
}
