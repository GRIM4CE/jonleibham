import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const serverDir = path.join(root, 'dist-ssr')

const { pageProblems, renderPages, withScript } = await import(pathToFileUrl(path.join(serverDir, 'entry-server.js')))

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

const pages = []
for (const { path: pagePath, html, script } of renderPages(shell)) {
  const src = script && (await buildScript(script))
  pages.push({ path: pagePath, html: src ? withScript(html, src) : html, src })
}
for (const page of pages) {
  const file = path.join(dist, page.path, 'index.html')
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, page.html)
}
await rm(serverDir, { recursive: true, force: true })

for (const page of pages) assertStatic(page)

const shipped = pages.filter(({ src }) => src)
console.log(
  `prerender: ${pages.map((page) => `${page.path} ${formatKb(page.html)}`).join(', ')}, ` +
    `${removed.length} script tag(s) and ${orphanedJs.length} JS chunk(s) removed, ` +
    `${shipped.length} page script(s) shipped: ${shipped.map(({ src }) => src).join(', ') || 'none'}`,
)

async function buildScript(name) {
  const { output } = await build({
    root,
    logLevel: 'warn',
    build: {
      write: false,
      copyPublicDir: false,
      rolldownOptions: {
        input: path.join(root, 'src/scripts', name, 'index.ts'),
        output: { entryFileNames: `assets/${name}-[hash].js`, codeSplitting: false },
      },
    },
  })
  if (output.length !== 1) {
    throw new Error(
      `prerender: the ${name} script should build to one file, not ${output.map(({ fileName }) => fileName).join(', ')}`,
    )
  }
  const [{ fileName, code }] = output
  await mkdir(assetsDir, { recursive: true })
  await writeFile(path.join(dist, fileName), code)
  return `/${fileName}`
}

function assertStatic({ path: pagePath, html, src }) {
  const problems = pageProblems(html, src)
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
