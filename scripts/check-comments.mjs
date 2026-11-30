import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import tseslint from 'typescript-eslint'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const baselinePath = resolve(root, 'comment-baseline.json')

const SCRIPT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.jsx'])
const IGNORED_PREFIXES = ['.claude/', 'docs/']
const IGNORED_FILES = new Set(['package-lock.json', 'comment-baseline.json'])

const DIRECTIVE = new RegExp(
  [
    '^\\s*eslint-(disable|enable|env)',
    '^\\s*eslint\\s',
    '^\\s*globals?\\s',
    '^\\s*@ts-(expect-error|ignore|nocheck|check)',
    '^/\\s*<(reference|amd-)',
    '^\\s*stylelint-(disable|enable)',
    '^\\s*prettier-ignore',
    '^\\s*(istanbul|v8|c8) ignore',
    '^\\s*@vitest-environment',
    '^\\s*@(vite-ignore|__PURE__|__NO_SIDE_EFFECTS__)',
    '^\\s*#__PURE__',
    '^\\s*webpack[A-Z]',
    '^!',
    '^\\s*yaml-language-server:',
  ].join('|'),
)

function lineStarts(text) {
  const starts = [0]
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1)
  return starts
}

function lineOf(starts, offset) {
  let low = 0
  let high = starts.length - 1
  while (low < high) {
    const mid = (low + high + 1) >> 1
    if (starts[mid] <= offset) low = mid
    else high = mid - 1
  }
  return low + 1
}

function scriptComments(text, file) {
  const { ast } = tseslint.parser.parseForESLint(text, {
    comment: true,
    range: true,
    loc: true,
    jsx: /\.(tsx|jsx)$/.test(file),
    sourceType: 'module',
    filePath: file,
  })
  return ast.comments.map((comment) => ({
    start: comment.range[0],
    end: comment.range[1],
    body: comment.value,
    doc: comment.type === 'Block' && comment.value.startsWith('*'),
  }))
}

function jsonComments(text) {
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, text)
  const found = []
  for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
    const isLine = kind === ts.SyntaxKind.SingleLineCommentTrivia
    const isBlock = kind === ts.SyntaxKind.MultiLineCommentTrivia
    if (!isLine && !isBlock) continue
    const raw = scanner.getTokenText()
    found.push({
      start: scanner.getTokenStart(),
      end: scanner.getTokenEnd(),
      body: isLine ? raw.slice(2) : raw.slice(2, -2),
      doc: false,
    })
  }
  return found
}

function cssComments(text) {
  const found = []
  let i = 0
  while (i < text.length) {
    const char = text[i]
    if (char === '"' || char === "'") {
      i++
      while (i < text.length && text[i] !== char) i += text[i] === '\\' ? 2 : 1
      i++
    } else if (char === '/' && text[i + 1] === '*') {
      const close = text.indexOf('*/', i + 2)
      const end = close === -1 ? text.length : close + 2
      found.push({ start: i, end, body: text.slice(i + 2, end - 2), doc: false })
      i = end
    } else if (/^url\(\s*[^'"\s)]/i.test(text.slice(i, i + 8))) {
      const close = text.indexOf(')', i)
      i = close === -1 ? text.length : close + 1
    } else {
      i++
    }
  }
  return found
}

function htmlComments(text) {
  return [...text.matchAll(/<!--([\s\S]*?)-->/g)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
    body: match[1],
    doc: false,
  }))
}

function yamlComments(text) {
  const found = []
  let offset = 0
  let blockIndent = -1
  for (const line of text.split('\n')) {
    const indent = line.search(/\S/)
    const insideBlockScalar = blockIndent >= 0 && (indent === -1 || indent > blockIndent)
    if (!insideBlockScalar) {
      blockIndent = -1
      let quote = ''
      let hash = -1
      for (let i = 0; i < line.length; i++) {
        const char = line[i]
        if (quote) {
          if (quote === '"' && char === '\\') i++
          else if (char === quote) quote = ''
        } else if (char === '"' || char === "'") {
          const before = line.slice(0, i).trimEnd()
          if (before === '' || /[:\-[,{]$/.test(before)) quote = char
        } else if (char === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
          hash = i
          break
        }
      }
      const code = hash === -1 ? line : line.slice(0, hash)
      if (hash !== -1) {
        found.push({
          start: offset + hash,
          end: offset + line.length,
          body: line.slice(hash + 1),
          doc: false,
        })
      }
      if (/(^|[:\-]\s+)[|>][+-]?\d*\s*$/.test(code)) blockIndent = indent
    }
    offset += line.length + 1
  }
  return found
}

function tokenizerFor(file) {
  const extension = extname(file)
  if (SCRIPT_EXTENSIONS.has(extension)) return scriptComments
  if (extension === '.css') return cssComments
  if (extension === '.html') return htmlComments
  if (extension === '.json') return jsonComments
  if (extension === '.yml' || extension === '.yaml') return yamlComments
  return null
}

function filesInScope() {
  return execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\0')
    .filter(Boolean)
    .filter((file) => !IGNORED_FILES.has(file))
    .filter((file) => !IGNORED_PREFIXES.some((prefix) => file.startsWith(prefix)))
    .filter((file) => tokenizerFor(file))
    .sort()
}

function inventory() {
  const entries = []
  const totals = { files: 0, lines: 0, commentOnlyLines: 0, trailing: 0 }
  for (const file of filesInScope()) {
    let text
    try {
      text = readFileSync(resolve(root, file), 'utf8')
    } catch {
      continue
    }
    const starts = lineStarts(text)
    const lines = text.split('\n')
    totals.files++
    totals.lines += text.endsWith('\n') ? lines.length - 1 : lines.length
    for (const comment of tokenizerFor(file)(text, file)) {
      if (DIRECTIVE.test(comment.body)) continue
      const startLine = lineOf(starts, comment.start)
      const endLine = lineOf(starts, comment.end - 1)
      const before = text.slice(starts[startLine - 1], comment.start)
      const afterEnd = endLine < starts.length ? starts[endLine] - 1 : text.length
      const after = text.slice(comment.end, afterEnd)
      const wrapper = /^\s*\{?\s*$/.test(before) && /^\s*\}?\s*$/.test(after)
      if (wrapper) totals.commentOnlyLines += endLine - startLine + 1
      else totals.trailing++
      entries.push({
        file,
        startLine,
        endLine,
        ownLine: wrapper,
        doc: comment.doc,
        text: text.slice(comment.start, comment.end),
      })
    }
  }
  return { entries, totals }
}

function countsByFile(entries) {
  const counts = {}
  for (const entry of entries) counts[entry.file] = (counts[entry.file] ?? 0) + 1
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}

function readBaseline() {
  try {
    return JSON.parse(readFileSync(baselinePath, 'utf8'))
  } catch {
    return {}
  }
}

const mode = process.argv[2] ?? '--check'
const { entries, totals } = inventory()
const current = countsByFile(entries)
const baseline = readBaseline()

if (mode === '--list') {
  process.stdout.write(JSON.stringify({ totals, entries }, null, 2) + '\n')
} else if (mode === '--stats') {
  const count = entries.length
  console.log(
    `${count} comments in ${Object.keys(current).length} of ${totals.files} files: ` +
      `${totals.commentOnlyLines} comment-only lines of ${totals.lines}, ${totals.trailing} trailing`,
  )
} else if (mode === '--init') {
  if (existsSync(baselinePath)) {
    console.error('comment baseline already exists: it can only be lowered, with --update')
    process.exit(1)
  }
  writeFileSync(baselinePath, JSON.stringify(current, null, 2) + '\n')
  console.log(`comment baseline written: ${entries.length} comments`)
} else {
  const risen = Object.keys(current).filter((file) => current[file] > (baseline[file] ?? 0))
  const fallen = Object.keys(baseline).filter((file) => (current[file] ?? 0) < baseline[file])

  for (const file of risen) {
    console.error(`${file}: ${current[file]} comments, baseline allows ${baseline[file] ?? 0}`)
    for (const entry of entries.filter((candidate) => candidate.file === file)) {
      console.error(`  ${file}:${entry.startLine}  ${entry.text.split('\n')[0].slice(0, 80)}`)
    }
  }

  if (mode === '--update') {
    const lowered = {}
    for (const file of Object.keys(baseline).sort()) {
      const allowed = Math.min(baseline[file], current[file] ?? 0)
      if (allowed > 0) lowered[file] = allowed
    }
    writeFileSync(baselinePath, JSON.stringify(lowered, null, 2) + '\n')
    console.log(`comment baseline lowered for ${fallen.length} file(s)`)
  } else if (fallen.length > 0) {
    for (const file of fallen) {
      console.error(`${file}: ${current[file] ?? 0} comments, baseline still says ${baseline[file]}`)
    }
    console.error('comment baseline is out of date: run `npm run lint:comments -- --update`')
  }

  if (risen.length > 0) {
    console.error('comments are banned: record decisions in docs/adr and hacks as issues')
    process.exit(1)
  }
  if (mode !== '--update' && fallen.length > 0) process.exit(1)
}
