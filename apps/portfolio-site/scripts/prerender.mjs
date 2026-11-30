import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const serverDir = path.join(root, 'dist-ssr')
const ROOT_MARKER = '<div id="root"></div>'

const { render } = await import(pathToFileUrl(path.join(serverDir, 'entry-server.js')))

let html = await readFile(path.join(dist, 'index.html'), 'utf8')

if (!html.includes(ROOT_MARKER)) {
  throw new Error(`Could not find ${ROOT_MARKER} in dist/index.html — did index.html change?`)
}
html = html.replace(ROOT_MARKER, `<div id="root">${render()}</div>`)

const removed = []
html = html.replace(/\s*<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, (_match, src) => {
  removed.push(src)
  return ''
})

const assetsDir = path.join(dist, 'assets')
const orphanedJs = (await readdir(assetsDir).catch(() => [])).filter((file) =>
  /\.(js|js\.map)$/.test(file),
)
await Promise.all(orphanedJs.map((file) => rm(path.join(assetsDir, file))))

await writeFile(path.join(dist, 'index.html'), html)
await rm(serverDir, { recursive: true, force: true })

assertStatic(html)

console.log(
  `prerender: ${formatKb(html)} of HTML, ` +
    `${removed.length} script tag(s) and ${orphanedJs.length} JS chunk(s) removed`,
)

function assertStatic(output) {
  const problems = []

  if (/<script\b(?![^>]*type="application\/ld\+json")/.test(output)) {
    problems.push('an executable <script> tag survived')
  }
  if (/\sstyle="/.test(output)) {
    problems.push('an inline style attribute survived (use a tone class — see tones.ts)')
  }
  if (/\son[a-z]+="/.test(output)) {
    problems.push('an inline event handler survived')
  }

  if (problems.length > 0) {
    throw new Error(`prerender: ${problems.join('; ')}`)
  }
}

function formatKb(text) {
  return `${(Buffer.byteLength(text) / 1024).toFixed(1)} kB`
}

function pathToFileUrl(filePath) {
  return new URL(`file://${filePath}`).href
}
