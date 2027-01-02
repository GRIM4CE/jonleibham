import { profile } from '../data/profile.ts'

export type Frontmatter = Record<string, string | string[]>

export type TopLine = {
  text: string
  backup: boolean
  sameAsBullet: boolean
  requires: string[]
  asks: string[]
}

export type Card = {
  title: string
  id: string
  year?: number
  publish: boolean
  canLead: boolean
  technology: string[]
  skills: string[]
  notWith: string[]
  text: string
  topLine?: TopLine
}

export type Job = {
  title: string
  employer?: string
  role?: string
  location?: string
  start?: string
  end?: string
  cards: string[]
}

export type Bank = {
  cards: { name: string; text: string }[]
  jobs: { name: string; text: string }[]
  skills: string
  education: string
  earlier: string
  summaries: string
}

export type Bullet = {
  id: string
  year?: number
  text: string
  technology: string[]
  skills: string[]
  canLead: boolean
  notWith?: string[]
}

export type Summary = {
  id: string
  kind: 'opening' | 'hook' | 'result' | 'intro' | 'fit' | 'proof' | 'company' | 'role'
  groups: string[]
  text: string
  workId?: string
  bulletId?: string
  bulletIds?: string[]
  asks?: string[]
  requires?: string[]
  headline?: boolean
  backup?: boolean
  sameAsBullet?: boolean
}

export const SITE_URL = 'https://jonleibham.com/'
export const RESUME_PATH = '/data/resume.json'
export const SLOTS = ['title', 'frameworks', 'framework', 'technologies']

export const WRONG_SPELLINGS: [RegExp, string][] = [
  [/\bVue\.js\b|\bVue\s?2\b|\bVue3\b/, 'Vue 3 for Vue 3, Vue for older work'],
  [/\bReact\.?js\b/i, 'React'],
  [/\bNext\s?js\b|\bNextJS\b/i, 'Next.js'],
  [/\bNuxt\.?js\b/i, 'Nuxt'],
  [/\bNest\.js\b|\bNestjs\b/, 'NestJS'],
  [/\bNode\s?JS\b|\bNodejs\b/i, 'Node.js'],
  [/\bTypescript\b|\bJavascript\b/, 'TypeScript, JavaScript'],
  [/\bGithub\b|\bGitlab\b/, 'GitHub, GitLab'],
  [/\bTurboRepo\b/, 'Turborepo'],
  [/\bTailwind CSS\b/, 'Tailwind'],
  [/\bSASS\b/, 'Sass/SCSS'],
]

export const PLURAL_POSSESSIVE = /[A-Za-z]+s['’](?![A-Za-z])/

export function slug(name: string): string {
  return name
    .toLowerCase()
    .replaceAll('re/max', 'remax')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function parseFrontmatter(text: string): Frontmatter {
  const match = text.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}
  const result: Frontmatter = {}
  for (const line of match[1].split('\n')) {
    const field = line.match(/^([a-z_]+):\s*(.*)$/)
    if (!field) continue
    const value = field[2].trim()
    const list = value.match(/^\[(.*)\]$/)
    result[field[1]] = list
      ? list[1]
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : value.replace(/^"(.*)"$/, '$1')
  }
  return result
}

function body(text: string): string {
  return text.replace(/^---\n[\s\S]*?\n---\n?/, '')
}

function section(text: string, heading: string): string {
  const lines = body(text).split('\n')
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`)
  if (start === -1) return ''
  const end = lines.findIndex((line, index) => index > start && /^## /.test(line))
  return lines.slice(start + 1, end === -1 ? undefined : end).join('\n')
}

function headings(text: string): string[] {
  return [...body(text).matchAll(/^## (.+)$/gm)].map((match) => match[1].trim())
}

function listItems(text: string): string[] {
  return [...text.matchAll(/^- (.+)$/gm)].map((match) => match[1].trim())
}

function labelled(item: string): [string, string] | undefined {
  const match = item.match(/^\*\*(.+?):\*\*\s*(.+)$/)
  return match ? [match[1].trim(), match[2].trim()] : undefined
}

function labelledItems(text: string): [string, string][] {
  return listItems(text)
    .map(labelled)
    .filter((item) => item !== undefined)
}

function tableRows(text: string): string[][] {
  return [...text.matchAll(/^\|(.+)\|$/gm)]
    .map((row) => row[1].split(/(?<!\\)\|/).map((cell) => cell.trim()))
    .filter((cells) => !cells.every((cell) => /^-+$/.test(cell)))
    .slice(1)
}

function commaList(cell: string | undefined): string[] {
  return (cell ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '' && item !== 'Nothing')
}

function asString(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined
}

function asList(value: string | string[] | undefined): string[] {
  return Array.isArray(value) ? value : []
}

function firstParagraph(text: string): string | undefined {
  return text
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean)
}

function readTopLine(title: string, text: string, fm: Frontmatter, wording: string): TopLine | undefined {
  const mark = asString(fm.top_line)
  if (mark === undefined) return undefined
  if (mark !== 'yes' && mark !== 'backup') {
    throw new Error(`${title} has a top_line that is neither yes nor backup: ${mark}`)
  }
  const source = asString(fm.top_wording)
  if (source !== undefined && source !== 'bullet') {
    throw new Error(`${title} has a top_wording that is not bullet: ${source}`)
  }
  const own = firstParagraph(section(text, 'Top line')) ?? ''
  const line = source === 'bullet' ? plain(wording) : own
  if (line === '' || /^[-*]/.test(line)) {
    throw new Error(`${title} is marked as a top line but has no wording for it`)
  }
  return {
    text: line,
    backup: mark === 'backup',
    sameAsBullet: source === 'bullet',
    requires: asList(fm.top_requires),
    asks: asList(fm.top_asks),
  }
}

export function readCard(title: string, text: string): Card {
  const fm = parseFrontmatter(text)
  const wording = firstParagraph(section(text, 'Wording'))
  const year = asString(fm.year)
  if (fm.not_with !== undefined && !Array.isArray(fm.not_with)) {
    throw new Error(`${title} has a not_with that is not a list`)
  }
  const topLine = readTopLine(title, text, fm, wording ?? '')
  return {
    title,
    id: asString(fm.id) ?? '',
    year: year === undefined ? undefined : Number(year),
    publish: fm.publish === 'yes',
    canLead: fm.can_lead === 'yes',
    technology: asList(fm.technology),
    skills: asList(fm.skills),
    notWith: asList(fm.not_with),
    text: wording ?? '',
    ...(topLine === undefined ? {} : { topLine }),
  }
}

export function readJob(title: string, text: string): Job {
  const fm = parseFrontmatter(text)
  return {
    title,
    employer: asString(fm.employer),
    role: asString(fm.role),
    location: asString(fm.location),
    start: asString(fm.start),
    end: asString(fm.end),
    cards: [...body(text).matchAll(/^### \[\[[^|\]]*\|([^\]]+)\]\]/gm)].map((match) =>
      match[1].trim(),
    ),
  }
}

export function plain(text: string): string {
  return text
    .replace(/\[([^\]|]*)\|[^\]]*\]/g, '$1')
    .replace(/\[([^\]]*)\]/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.])/g, '$1')
    .trim()
}

function firstLine(text: string): string {
  return (
    body(text)
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line !== '' && !line.startsWith('#')) ?? ''
  )
}

export function readSkills(text: string) {
  return headings(text)
    .filter((name) => !['Decisions', 'Related'].includes(name))
    .map((name) => ({ name, keywords: listItems(section(text, name)) }))
}

export function readEducation(text: string) {
  const [studyType, , area, institution, ...place] = firstLine(text).split(', ')
  return [{ institution, area, studyType, 'x-location': place.join(', ') }]
}

export function readEarlier(text: string) {
  const [position, , name, ...place] = firstLine(text).split(', ')
  return {
    id: slug(name ?? ''),
    name,
    position,
    location: place.join(', '),
    'x-oneLine': true,
  }
}

export function readSummaries(
  text: string,
  cards: Map<string, Card>,
  workIds: Map<string, string>,
): Summary[] {
  const cardIds = new Map([...cards.values()].map((card) => [card.title, card.id]))
  const openings = listItems(section(text, 'Opening lines, one per group'))
    .map(labelled)
    .filter((item) => item !== undefined)
  const groups = openings.map(([group]) => group)
  const summaries: Summary[] = openings.map(([group, line]) => ({
    id: `opening-${slug(group)}`,
    kind: 'opening',
    groups: [group],
    text: line,
  }))

  for (const [name, line] of listItems(section(text, 'Hooks, any group'))
    .map(labelled)
    .filter((item) => item !== undefined)) {
    summaries.push({ id: `hook-${slug(name)}`, kind: 'hook', groups, text: line })
  }

  const resultsSection = section(text, 'Results, two per resume')
  const table = new Map<string, { requires: string[]; card?: string; headline: boolean }>()
  for (const row of resultsSection.matchAll(/^\| ([^|]+?) \| [^|]+ \| ([^|]+?) \| (.+) \|$/gm)) {
    const name = row[1].replace(/\(headline\)/, '').trim()
    if (name === 'Result' || /^-+$/.test(name)) continue
    const react = /names React/.test(row[2])
    const card = row[3].match(/\[\[Bullet bank\/Cards\/([^\\|\]]+)/)?.[1]
    table.set(name, { requires: react ? ['React'] : [], card, headline: /headline/.test(row[1]) })
  }
  for (const [name, line] of listItems(resultsSection)
    .map(labelled)
    .filter((item) => item !== undefined)) {
    const row = table.get(name)
    const summary: Summary = { id: `result-${slug(name)}`, kind: 'result', groups, text: line }
    const bulletId = row?.card ? cardIds.get(row.card) : undefined
    if (bulletId) summary.bulletId = bulletId
    if (row?.requires.length) summary.requires = row.requires
    if (row?.headline) summary.headline = true
    summaries.push(summary)
  }

  for (const [name, line] of labelledItems(section(text, 'First sentence, same on every resume'))) {
    summaries.push({ id: slug(name), kind: 'intro', groups: [], text: line })
  }

  const fitSection = section(text, 'Fit phrases, chosen per posting')
  const answers = new Map(tableRows(fitSection).map(([name, asks]) => [name, commaList(asks)]))
  for (const [name, line] of labelledItems(fitSection)) {
    summaries.push({
      id: `fit-${slug(name)}`,
      kind: 'fit',
      groups: [],
      text: line,
      asks: answers.get(name) ?? [],
    })
  }

  const ranked = listItems(section(text, 'Top lines, strongest first')).map(
    (item) => item.match(/\[\[Bullet bank\/Cards\/([^\\|\]]+)/)?.[1] ?? item,
  )
  for (const card of cards.values()) {
    if (card.topLine && !ranked.includes(card.title)) {
      throw new Error(`${card.title} has a top line but is not in the order list`)
    }
  }
  for (const title of ranked) {
    const card = cards.get(title)
    if (!card) throw new Error(`The order list names a card that does not exist: ${title}`)
    const line = card.topLine
    if (!line) throw new Error(`The order list names a card with no top line: ${title}`)
    const summary: Summary = {
      id: `proof-${card.id}`,
      kind: 'proof',
      groups: [],
      text: line.text,
      bulletIds: [card.id],
    }
    if (line.asks.length) summary.asks = line.asks
    if (line.requires.length) summary.requires = line.requires
    if (line.backup) summary.backup = true
    if (line.sameAsBullet) summary.sameAsBullet = true
    summaries.push(summary)
  }

  for (const [employer, workId] of workIds) {
    const part = section(text, employer)
    if (!part) continue
    const company = part.match(/^\*\*Company sentence[^*]*:\*\*\s*(.+)$/m)
    if (company) {
      summaries.push({
        id: `company-${workId}`,
        kind: 'company',
        groups,
        workId,
        text: company[1].trim(),
      })
    }
    for (const [group, line] of listItems(part)
      .map(labelled)
      .filter((item) => item !== undefined)) {
      summaries.push({
        id: `role-${workId}-${slug(group)}`,
        kind: 'role',
        groups: [group],
        workId,
        text: line,
      })
    }
  }
  return summaries
}

function bullet(card: Card, notWith: string[], fallbackYear?: number): Bullet {
  const year = card.year ?? fallbackYear
  return {
    id: card.id,
    ...(year === undefined ? {} : { year }),
    text: card.text,
    technology: card.technology,
    skills: card.skills,
    canLead: card.canLead,
    ...(notWith.length === 0 ? {} : { notWith }),
  }
}

function readPairs(cards: Card[]): Map<string, string[]> {
  const byId = new Map(cards.map((card) => [card.id, card]))
  const pairs = new Map<string, Set<string>>()
  const add = (from: string, to: string) => pairs.set(from, (pairs.get(from) ?? new Set()).add(to))
  for (const card of cards) {
    for (const id of card.notWith) {
      if (id === card.id) throw new Error(`${card.title} names itself in not_with: ${id}`)
      const other = byId.get(id)
      if (!other) throw new Error(`${card.title} names a bullet that does not exist in not_with: ${id}`)
      if (!card.publish || !other.publish) continue
      add(card.id, id)
      add(id, card.id)
    }
  }
  return new Map([...pairs].map(([id, others]) => [id, [...others].sort()]))
}

export function basics() {
  const [city, region] = profile.locationShort.split(', ')
  return {
    name: profile.name,
    label: profile.title,
    email: profile.links.email.replace(/^mailto:/, ''),
    url: SITE_URL,
    location: { city, region, countryCode: 'US' },
    profiles: [
      {
        network: 'GitHub',
        username: profile.links.github.split('/').pop(),
        url: profile.links.github,
      },
      {
        network: 'LinkedIn',
        username: profile.links.linkedin.split('/').pop(),
        url: profile.links.linkedin,
      },
    ],
  }
}

export function buildResume(bank: Bank, meta: { version: string; lastModified: string }) {
  const cards = new Map(
    bank.cards.map(({ name, text }) => [name, readCard(name, text)] as const),
  )
  const jobs = bank.jobs.map(({ name, text }) => readJob(name, text))
  const published = (job: Job) =>
    job.cards.map((title) => {
      const card = cards.get(title)
      if (!card) throw new Error(`${job.title} lists a card that does not exist: ${title}`)
      return card
    }).filter((card) => card.publish)

  const employed = jobs
    .filter((job) => job.employer)
    .sort((a, b) => (b.start ?? '').localeCompare(a.start ?? ''))
  const workIds = new Map(employed.map((job) => [job.employer ?? '', slug(job.employer ?? '')]))
  const pairs = readPairs([...cards.values()])
  const notWith = (card: Card) => pairs.get(card.id) ?? []

  const work = employed.map((job) => {
    const own = published(job)
    return {
      id: slug(job.employer ?? ''),
      name: job.employer,
      position: job.role,
      location: job.location,
      startDate: job.start,
      endDate: job.end,
      highlights: own.map((card) => plain(card.text)),
      'x-bullets': own.map((card) =>
        bullet(card, notWith(card), job.end ? Number(job.end.slice(0, 4)) : undefined),
      ),
    }
  })

  const projects = jobs
    .filter((job) => !job.employer)
    .flatMap(published)
    .map((card) => ({
      name: card.title,
      highlights: [plain(card.text)],
      'x-bullets': [bullet(card, notWith(card))],
    }))

  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    meta: { canonical: new URL(RESUME_PATH, SITE_URL).href, ...meta },
    basics: basics(),
    work: [...work, readEarlier(bank.earlier)],
    projects,
    education: readEducation(bank.education),
    skills: readSkills(bank.skills),
    'x-summaries': readSummaries(bank.summaries, cards, workIds),
  }
}

export type Resume = ReturnType<typeof buildResume>

export const FIELDS: Record<string, string[]> = {
  '': ['$schema', 'meta', 'basics', 'work', 'projects', 'education', 'skills', 'x-summaries'],
  meta: ['canonical', 'version', 'lastModified'],
  basics: ['name', 'label', 'email', 'url', 'location', 'profiles'],
  'basics.location': ['city', 'region', 'countryCode'],
  'basics.profiles[]': ['network', 'username', 'url'],
  'work[]': [
    'id',
    'name',
    'position',
    'location',
    'startDate',
    'endDate',
    'highlights',
    'x-bullets',
    'x-oneLine',
  ],
  'projects[]': ['name', 'highlights', 'x-bullets'],
  'education[]': ['institution', 'area', 'studyType', 'x-location'],
  'skills[]': ['name', 'keywords'],
  'x-bullets[]': ['id', 'year', 'text', 'technology', 'skills', 'canLead', 'notWith'],
  'x-summaries[]': [
    'id',
    'kind',
    'groups',
    'text',
    'workId',
    'bulletId',
    'bulletIds',
    'asks',
    'requires',
    'headline',
    'backup',
    'sameAsBullet',
  ],
}

export function fieldPaths(value: unknown, path = ''): string[] {
  if (Array.isArray(value)) return value.flatMap((item) => fieldPaths(item, `${path}[]`))
  if (value === null || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([key, child]) => {
    const here = path === '' ? key : `${path}.${key}`
    return [here, ...fieldPaths(child, here)]
  })
}

function fieldOwner(path: string): [string, string] {
  const parts = path.split('.')
  const key = parts.pop() ?? ''
  const owner = parts.join('.').replace(/^(work|projects)\[\]\.x-bullets\[\]$/, 'x-bullets[]')
  return [owner, key]
}

export function unknownFields(resume: unknown): string[] {
  return fieldPaths(resume).filter((path) => {
    const [owner, key] = fieldOwner(path)
    return !FIELDS[owner]?.includes(key)
  })
}

function allBullets(resume: Resume): Bullet[] {
  return [
    ...resume.work.flatMap((job) => ('x-bullets' in job ? job['x-bullets'] : [])),
    ...resume.projects.flatMap((project) => project['x-bullets']),
  ]
}

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

export function problems(resume: Resume, currentYear: number): string[] {
  const found: string[] = []
  const bullets = allBullets(resume)
  const seen = new Set<string>()
  for (const entry of bullets) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.id)) found.push(`A bullet has no usable id: "${entry.id}"`)
    if (seen.has(entry.id)) found.push(`Two bullets share the id ${entry.id}`)
    seen.add(entry.id)
    if (!entry.text) found.push(`${entry.id} has no wording`)
    if (entry.year !== undefined && !(Number.isInteger(entry.year) && entry.year >= 2000 && entry.year <= currentYear)) {
      found.push(`${entry.id} has an impossible year: ${entry.year}`)
    }
    if ((entry.text.match(/\[/g) ?? []).length !== (entry.text.match(/\]/g) ?? []).length) {
      found.push(`${entry.id} has unbalanced brackets`)
    }
  }
  for (const entry of bullets) {
    if (entry.year === undefined) found.push(`${entry.id} has no year, and its job has no end date to fall back on`)
  }
  for (const entry of bullets) {
    for (const id of entry.notWith ?? []) {
      const other = bullets.find((candidate) => candidate.id === id)
      if (id === entry.id) found.push(`${entry.id} names itself in notWith`)
      else if (!other) found.push(`${entry.id} names a bullet that is not published in notWith: ${id}`)
      else if (!other.notWith?.includes(entry.id)) {
        found.push(`${entry.id} names ${id} in notWith, but ${id} does not name it back`)
      }
    }
  }
  for (const project of resume.projects) {
    for (const entry of project['x-bullets']) {
      if (entry.year === undefined) found.push(`${entry.id} is a project bullet with no year`)
    }
  }
  const summaryIds = new Set<string>()
  for (const summary of resume['x-summaries']) {
    if (summaryIds.has(summary.id)) found.push(`Two summary lines share the id ${summary.id}`)
    summaryIds.add(summary.id)
    for (const slot of summary.text.matchAll(/\{([^}]*)\}/g)) {
      if (!SLOTS.includes(slot[1])) found.push(`${summary.id} uses an unknown slot {${slot[1]}}`)
    }
    if (summary.bulletId && !seen.has(summary.bulletId)) {
      found.push(`${summary.id} points at a bullet that is not published: ${summary.bulletId}`)
    }
    for (const id of summary.bulletIds ?? []) {
      if (!seen.has(id)) found.push(`${summary.id} points at a bullet that is not published: ${id}`)
    }
    const pieced = summary.kind === 'fit' || summary.kind === 'proof'
    if (summary.kind === 'fit' && !summary.asks?.length) found.push(`${summary.id} answers nothing`)
    if (summary.kind === 'proof' && !summary.bulletIds?.length) found.push(`${summary.id} stands on no bullet`)
    if (!pieced && summary.text.includes('**')) {
      found.push(`${summary.id} has bold marks, which only fit phrases and top results may carry`)
    }
    if (pieced && (summary.text.match(/\*\*/g) ?? []).length % 2 !== 0) {
      found.push(`${summary.id} has an unclosed bold mark`)
    }
  }
  for (const text of strings(resume)) {
    for (const [pattern, right] of WRONG_SPELLINGS) {
      const hit = text.match(pattern)
      if (hit) found.push(`Wrong spelling "${hit[0]}" (use ${right}) in: ${text.slice(0, 80)}`)
    }
    if (/\+?\d[\d\s().-]{8,}\d/.test(text) && /\d{3}[\s.-]\d{4}\b/.test(text)) {
      found.push(`Something that looks like a phone number in: ${text.slice(0, 80)}`)
    }
    const possessive = text.match(PLURAL_POSSESSIVE)
    if (possessive) found.push(`Possessive on a plural "${possessive[0]}" in: ${text.slice(0, 80)}`)
  }
  for (const path of unknownFields(resume)) found.push(`Field outside the list: ${path}`)
  return [...new Set(found)]
}

function parseVersion(version: string): [number, number, number] {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)$/)
  if (!match) throw new Error(`Not a version: ${version}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function shape(resume: unknown): Set<string> {
  return new Set(fieldPaths(resume))
}

export function neededBump(previous: unknown, next: unknown): 'major' | 'minor' | 'patch' | 'none' {
  if (previous === undefined) return 'none'
  const before = shape(previous)
  const after = shape(next)
  if ([...before].some((path) => !after.has(path))) return 'major'
  if ([...after].some((path) => !before.has(path))) return 'minor'
  const strip = (value: unknown) => JSON.stringify({ ...(value as object), meta: undefined })
  return strip(previous) === strip(next) ? 'none' : 'patch'
}

export function versionProblem(previous: Resume | undefined, next: Resume): string | undefined {
  if (previous === undefined) {
    return next.meta.version === '1.0.0' ? undefined : 'The first release must be 1.0.0'
  }
  const bump = neededBump(previous, next)
  const [a, b, c] = parseVersion(previous.meta.version)
  const [x, y, z] = parseVersion(next.meta.version)
  const ok = {
    none: x === a && y === b && z === c,
    patch: x > a || (x === a && (y > b || (y === b && z > c))),
    minor: x > a || (x === a && y > b),
    major: x > a,
  }[bump]
  return ok ? undefined : `This change needs a ${bump} version bump from ${previous.meta.version}`
}

export function nextVersion(previous: Resume | undefined, next: Resume): string {
  if (previous === undefined) return '1.0.0'
  const [a, b, c] = parseVersion(previous.meta.version)
  const bump = neededBump(previous, next)
  if (bump === 'major') return `${a + 1}.0.0`
  if (bump === 'minor') return `${a}.${b + 1}.0`
  if (bump === 'patch') return `${a}.${b}.${c + 1}`
  return previous.meta.version
}
