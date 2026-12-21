import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildResume, nextVersion, problems, versionProblem } from '../src/resume/build.ts'

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outPath = resolve(appDir, 'public/data/resume.json')
const USAGE = 'Usage: BULLET_BANK=<folder> npm run publish:bullets [-- --version x.y.z]'

function bankFolder() {
  if (process.env.BULLET_BANK) return process.env.BULLET_BANK
  const commonDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: appDir,
    encoding: 'utf8',
  }).trim()
  for (const root of [resolve(appDir, '../..'), dirname(commonDir)]) {
    const envFile = join(root, '.env.local')
    if (!existsSync(envFile)) continue
    const line = readFileSync(envFile, 'utf8').match(/^BULLET_BANK=(.*)$/m)
    if (line) return line[1].trim().replace(/^["']|["']$/g, '')
  }
  throw new Error(`BULLET_BANK is not set. ${USAGE}`)
}

function notes(folder) {
  return readdirSync(folder)
    .filter((file) => file.endsWith('.md') && !file.startsWith('+'))
    .map((file) => ({ name: file.slice(0, -3), text: readFileSync(join(folder, file), 'utf8') }))
}

function read(folder, file) {
  return readFileSync(join(folder, file), 'utf8')
}

const args = process.argv.slice(2)
const forced = args[0] === '--version' ? args[1] : undefined
if (args.length > 0 && !(forced && args.length === 2)) {
  console.error(USAGE)
  process.exit(1)
}

const bank = bankFolder()
const source = {
  cards: notes(join(bank, 'Cards')),
  jobs: notes(join(bank, 'Bullets')),
  skills: read(bank, 'About Me/Skills.md'),
  education: read(bank, 'About Me/Education.md'),
  earlier: read(bank, 'About Me/Early experience.md'),
  summaries: read(bank, 'Summaries.md'),
}

const previous = existsSync(outPath) ? JSON.parse(readFileSync(outPath, 'utf8')) : undefined
const today = new Date().toISOString().slice(0, 10)
const draft = buildResume(source, { version: '0.0.0', lastModified: today })
const version = forced ?? nextVersion(previous, draft)
const unchanged = previous !== undefined && version === previous.meta.version
const resume = buildResume(source, {
  version,
  lastModified: unchanged ? previous.meta.lastModified : today,
})

const found = problems(resume, Number(today.slice(0, 4)))
const versionIssue = versionProblem(previous, resume)
if (versionIssue) found.push(versionIssue)
if (found.length > 0) {
  console.error(found.map((problem) => `- ${problem}`).join('\n'))
  process.exit(1)
}

const ids = (file) =>
  new Set(
    [...(file?.work ?? []), ...(file?.projects ?? [])].flatMap((entry) =>
      (entry['x-bullets'] ?? []).map((bullet) => bullet.id),
    ),
  )
const before = ids(previous)
const after = ids(resume)
const added = [...after].filter((id) => !before.has(id))
const removed = [...before].filter((id) => !after.has(id))

if (unchanged) {
  console.log(`resume.json is already up to date at ${version}`)
} else {
  writeFileSync(outPath, `${JSON.stringify(resume, null, 2)}\n`)
  console.log(`resume.json ${previous ? previous.meta.version : 'new'} -> ${version}, ${after.size} bullets`)
}
if (added.length > 0) console.log(`added: ${added.join(', ')}`)
if (removed.length > 0) console.log(`removed: ${removed.join(', ')}`)
