import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const serverDir = path.join(root, 'dist-ssr')

const { renderPages } = await import(pathToFileUrl(path.join(serverDir, 'entry-server.js')))

const removed = []
const builtShell = await readFile(path.join(dist, 'index.html'), 'utf8')
const shell = builtShell.replace(/\s*<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, (_match, src) => {
  removed.push(src)
  return ''
})

const assetsDir = path.join(dist, 'assets')
const orphanedJs = (await readdir(assetsDir).catch(() => [])).filter((file) =>
  /\.(js|js\.map)$/.test(file),
)
await Promise.all(orphanedJs.map((file) => rm(path.join(assetsDir, file))))

const pages = renderPages(shell)
for (const page of pages) {
  const file = path.join(dist, page.path, 'index.html')
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, page.html)
}
await rm(serverDir, { recursive: true, force: true })

for (const page of pages) assertStatic(page)

console.log(
  `prerender: ${pages.map((page) => `${page.path} ${formatKb(page.html)}`).join(', ')}, ` +
    `${removed.length} script tag(s) and ${orphanedJs.length} JS chunk(s) removed`,
)

function assertStatic({ path: pagePath, html: output }) {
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
    throw new Error(`prerender: ${pagePath}: ${problems.join('; ')}`)
  }
}

function formatKb(text) {
  return `${(Buffer.byteLength(text) / 1024).toFixed(1)} kB`
}

function pathToFileUrl(filePath) {
  return new URL(`file://${filePath}`).href
}
