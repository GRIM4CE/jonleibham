import { describe, expect, it } from 'vitest'
import {
  buildResume,
  nextVersion,
  parseFrontmatter,
  plain,
  problems,
  readCard,
  slug,
  unknownFields,
  versionProblem,
  type Bank,
  type Resume,
} from './build.ts'

function card(fields: string, wording: string, topLine?: string) {
  const top = topLine === undefined ? '' : `## Top line\n\n${topLine}\n\n- Private reason.\n\n`
  return `---\ntitle: x\n${fields}\n---\n\n# x\n\n## Wording\n\n${wording}\n\n${top}## My part\n\nPrivate story.\n`
}

function job(fields: string, cards: string[]) {
  const headings = cards.map((name) => `### [[Bullet bank/Cards/${name}|${name}]]\n\n- copy`).join('\n\n')
  return `---\ntitle: x\n${fields}\n---\n\n# x\n\n${headings}\n`
}

const summaries = `---
title: Summaries
---

# Summaries

## Opening lines, one per group

- **Senior Frontend:** {title} who builds sturdy kites in {frameworks}.
- **Full-Stack:** {title} who builds kites and the string.

## Hooks, any group

- **scale:** {title} who has flown kites over whole counties.

## Results, two per resume

- **kite-speed:** Made the kite twice as fast.
- **kite-colors:** Painted every kite.

| Result | Fits these groups | Use only when | Card |
| --- | --- | --- | --- |
| kite-speed (headline) | All five | The posting names React | [[Bullet bank/Cards/Fast kite\\|Fast kite]] |
| kite-colors | All five | Any | [[Bullet bank/Cards/Painted kite\\|Painted kite]] |

## First sentence, same on every resume

- **intro:** {title} who flies kites, skilled in {technologies}.

## Fit phrases, chosen per posting

- **wind:** reads the **wind** before every launch
- **string:** ties strings that hold

| Fit phrase | Answers |
| --- | --- |
| wind | weather sense |
| string | knots, rigging |

## Top lines, strongest first

The wording is on each card.

- [[Bullet bank/Cards/Fast kite|Fast kite]]
- [[Bullet bank/Cards/Painted kite|Painted kite]]

## Kite Co

**Company sentence, same on every resume:** Makes kites for windy towns.

**Role sentence, one per group:**

- **Senior Frontend:** Hired to lead the kite frontend [across Vue 3 and React apps].
- **Full-Stack:** Hired to lead the kite frontend and backend.

## Related

- nothing
`

function bank(overrides: Partial<Bank> = {}): Bank {
  return {
    cards: [
      {
        name: 'Fast kite',
        text: card(
          'id: fast-kite\nyear: 2025\ntechnology: [React, Vue 3]\nskills: [aerodynamics]\ncan_lead: yes\npublish: yes\ntop_line: yes\ntop_requires: [React, Vue 3]\nverified: no',
          'Made the kite twice as fast [in React | in Vue 3], winning the [county] fair.',
          'Made the kite **twice as fast** by trimming its tail. It won the county fair.',
        ),
      },
      {
        name: 'Painted kite',
        text: card(
          'id: painted-kite\ntechnology: [Sass/SCSS]\nskills: []\ncan_lead: no\npublish: yes\ntop_line: backup\ntop_wording: bullet\ntop_asks: [paint sense]',
          'Painted every kite.',
          'The same line as Wording.',
        ),
      },
      {
        name: 'Secret kite',
        text: card('id: secret-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: hold', 'Hidden.'),
      },
      {
        name: 'Garden kite',
        text: card(
          'id: garden-kite\nyear: 2026\ntechnology: [ESP32]\nskills: [hardware]\ncan_lead: no\npublish: yes',
          'Flew a kite over the garden.',
        ),
      },
    ],
    jobs: [
      {
        name: 'Kite Co',
        text: job(
          'employer: Kite Co\nrole: Kite Engineer\nlocation: Remote, Windy\nstart: 2020-01\nend: 2024-02',
          ['Fast kite', 'Secret kite', 'Painted kite'],
        ),
      },
      { name: 'Personal projects', text: job('type: note', ['Garden kite']) },
    ],
    skills: `---\ntitle: Skills\n---\n\n# Skills\n\nIntro.\n\n## Tools\n\n- React\n- Vue 3\n\n## Practices\n\n- Kite flying\n\n## Decisions\n\n- Left off: Vue\n\n## Related\n\n- x\n`,
    education: `---\ntitle: Education\n---\n\nBachelor of Kites, BK, Kite Design, Kite College, Windy, WI\n`,
    earlier: `---\ntitle: Early experience\n---\n\nDesigner, Kite Magazine, Kite Press, Windy, WI\n\nDates: 2001 to 2002. Never shown.\n`,
    summaries,
    ...overrides,
  }
}

const meta = { version: '1.0.0', lastModified: '2026-12-21' }

function withMarks(marks: Record<string, string>): Bank {
  const base = bank()
  base.cards = base.cards.map((entry) => {
    const id = entry.text.match(/^id: (.+)$/m)?.[1] ?? ''
    return id in marks
      ? { ...entry, text: entry.text.replace(`id: ${id}\n`, `id: ${id}\nnot_with: ${marks[id]}\n`) }
      : entry
  })
  return base
}

function bulletsOf(resume: Resume) {
  return [
    ...resume.work.flatMap((entry) => ('x-bullets' in entry ? entry['x-bullets'] : [])),
    ...resume.projects.flatMap((project) => project['x-bullets']),
  ]
}

function pairsOf(resume: Resume) {
  return Object.fromEntries(
    bulletsOf(resume)
      .filter((entry) => 'notWith' in entry)
      .map((entry) => [entry.id, entry.notWith]),
  )
}

describe('reading the notes', () => {
  it('reads frontmatter lists and quoted values', () => {
    expect(parseFrontmatter('---\na: [x, y z]\nb: "quoted"\nc:\n---\n')).toEqual({
      a: ['x', 'y z'],
      b: 'quoted',
      c: '',
    })
  })

  it('builds ids from names', () => {
    expect(slug('RE/MAX')).toBe('remax')
    expect(slug('Pre-cart add-ons')).toBe('pre-cart-add-ons')
  })

  it('keeps bracketed words and the first choice in plain sentences', () => {
    expect(plain('Built it [in React | in Vue 3], with [the] team.')).toBe('Built it in React, with the team.')
    expect(plain('Built it[ fast].')).toBe('Built it fast.')
  })
})

describe('building the resume', () => {
  const resume = buildResume(bank(), meta)
  const kiteCo = resume.work[0]

  it('publishes only cards marked to publish, with their marks kept', () => {
    expect('x-bullets' in kiteCo && kiteCo['x-bullets'].map((entry) => entry.id)).toEqual([
      'fast-kite',
      'painted-kite',
    ])
    expect('x-bullets' in kiteCo && kiteCo['x-bullets'][0]).toEqual({
      id: 'fast-kite',
      year: 2025,
      text: 'Made the kite twice as fast [in React | in Vue 3], winning the [county] fair.',
      technology: ['React', 'Vue 3'],
      skills: ['aerodynamics'],
      canLead: true,
    })
    expect('highlights' in kiteCo && kiteCo.highlights).toEqual([
      'Made the kite twice as fast in React, winning the county fair.',
      'Painted every kite.',
    ])
  })

  it('gives a job bullet with no year its job\'s end year', () => {
    expect('x-bullets' in kiteCo && kiteCo['x-bullets'][1].year).toBe(2024)
  })

  it('leaves out every private part of a card', () => {
    const text = JSON.stringify(resume)
    expect(text).not.toContain('Private story')
    expect(text).not.toContain('verified')
    expect(text).not.toContain('Hidden')
    expect(text).not.toContain('2001')
    expect(text).not.toContain('Kite Magazine')

    const paired = JSON.stringify(buildResume(withMarks({ 'fast-kite': '[painted-kite]' }), meta))
    expect(paired).toContain('notWith')
    expect(paired).not.toContain('not_with')
  })

  it('adds the earlier role without dates, then projects, education and skills', () => {
    expect(resume.work.at(-1)).toEqual({
      id: 'kite-press',
      name: 'Kite Press',
      position: 'Designer',
      location: 'Windy, WI',
      'x-oneLine': true,
    })
    expect(resume.projects).toEqual([
      {
        name: 'Garden kite',
        highlights: ['Flew a kite over the garden.'],
        'x-bullets': [
          { id: 'garden-kite', year: 2026, text: 'Flew a kite over the garden.', technology: ['ESP32'], skills: ['hardware'], canLead: false },
        ],
      },
    ])
    expect(resume.education).toEqual([
      { institution: 'Kite College', area: 'Kite Design', studyType: 'Bachelor of Kites', 'x-location': 'Windy, WI' },
    ])
    expect(resume.skills).toEqual([
      { name: 'Tools', keywords: ['React', 'Vue 3'] },
      { name: 'Practices', keywords: ['Kite flying'] },
    ])
  })

  it('reads every summary line with its group, job and card', () => {
    expect(resume['x-summaries']).toEqual([
      { id: 'opening-senior-frontend', kind: 'opening', groups: ['Senior Frontend'], text: '{title} who builds sturdy kites in {frameworks}.' },
      { id: 'opening-full-stack', kind: 'opening', groups: ['Full-Stack'], text: '{title} who builds kites and the string.' },
      { id: 'hook-scale', kind: 'hook', groups: ['Senior Frontend', 'Full-Stack'], text: '{title} who has flown kites over whole counties.' },
      { id: 'result-kite-speed', kind: 'result', groups: ['Senior Frontend', 'Full-Stack'], text: 'Made the kite twice as fast.', bulletId: 'fast-kite', requires: ['React'], headline: true },
      { id: 'result-kite-colors', kind: 'result', groups: ['Senior Frontend', 'Full-Stack'], text: 'Painted every kite.', bulletId: 'painted-kite' },
      { id: 'intro', kind: 'intro', groups: [], text: '{title} who flies kites, skilled in {technologies}.' },
      { id: 'fit-wind', kind: 'fit', groups: [], text: 'reads the **wind** before every launch', asks: ['weather sense'] },
      { id: 'fit-string', kind: 'fit', groups: [], text: 'ties strings that hold', asks: ['knots', 'rigging'] },
      { id: 'proof-fast-kite', kind: 'proof', groups: [], text: 'Made the kite **twice as fast** by trimming its tail. It won the county fair.', bulletIds: ['fast-kite'], requires: ['React', 'Vue 3'] },
      { id: 'proof-painted-kite', kind: 'proof', groups: [], text: 'Painted every kite.', bulletIds: ['painted-kite'], asks: ['paint sense'], backup: true, sameAsBullet: true },
      { id: 'company-kite-co', kind: 'company', groups: ['Senior Frontend', 'Full-Stack'], workId: 'kite-co', text: 'Makes kites for windy towns.' },
      { id: 'role-kite-co-senior-frontend', kind: 'role', groups: ['Senior Frontend'], workId: 'kite-co', text: 'Hired to lead the kite frontend [across Vue 3 and React apps].' },
      { id: 'role-kite-co-full-stack', kind: 'role', groups: ['Full-Stack'], workId: 'kite-co', text: 'Hired to lead the kite frontend and backend.' },
    ])
  })

  it('passes its own checks', () => {
    expect(problems(resume, 2026)).toEqual([])
  })
})

describe('bullets that cannot share a resume', () => {
  it('reads not_with from a card as a list of ids', () => {
    expect(readCard('Fast kite', card('id: fast-kite\nnot_with: [painted-kite, garden-kite]', 'Did it.')).notWith).toEqual([
      'painted-kite',
      'garden-kite',
    ])
    expect(readCard('Fast kite', card('id: fast-kite', 'Did it.')).notWith).toEqual([])
  })

  it('refuses a not_with that is not a list, naming the card', () => {
    expect(() => buildResume(withMarks({ 'fast-kite': 'painted-kite' }), meta)).toThrow(
      'Fast kite has a not_with that is not a list',
    )
    expect(() => buildResume(withMarks({ 'fast-kite': '' }), meta)).toThrow(
      'Fast kite has a not_with that is not a list',
    )
  })

  it('refuses an id no card has, and a card that names itself', () => {
    expect(() => buildResume(withMarks({ 'fast-kite': '[lost-kite]' }), meta)).toThrow(
      'Fast kite names a bullet that does not exist in not_with: lost-kite',
    )
    expect(() => buildResume(withMarks({ 'painted-kite': '[painted-kite]' }), meta)).toThrow(
      'Painted kite names itself in not_with: painted-kite',
    )
  })

  it('writes a pair on both bullets when one card names the other', () => {
    expect(pairsOf(buildResume(withMarks({ 'painted-kite': '[fast-kite]' }), meta))).toEqual({
      'fast-kite': ['painted-kite'],
      'painted-kite': ['fast-kite'],
    })
  })

  it('sorts the ids and writes each once', () => {
    const resume = buildResume(
      withMarks({ 'fast-kite': '[painted-kite, garden-kite, painted-kite]', 'painted-kite': '[fast-kite]' }),
      meta,
    )
    expect(pairsOf(resume)).toEqual({
      'fast-kite': ['garden-kite', 'painted-kite'],
      'painted-kite': ['fast-kite'],
      'garden-kite': ['fast-kite'],
    })
  })

  it('leaves the key off a bullet with no pair', () => {
    const resume = buildResume(withMarks({ 'painted-kite': '[fast-kite]' }), meta)
    for (const entry of bulletsOf(buildResume(bank(), meta))) expect(entry).not.toHaveProperty('notWith')
    expect(bulletsOf(resume).find((entry) => entry.id === 'garden-kite')).not.toHaveProperty('notWith')
  })

  it('leaves out a pair whose other card is not published', () => {
    const resume = buildResume(withMarks({ 'fast-kite': '[secret-kite]' }), meta)
    expect(pairsOf(resume)).toEqual({})
    expect(JSON.stringify(resume)).not.toContain('secret-kite')
    expect(pairsOf(buildResume(withMarks({ 'secret-kite': '[fast-kite]' }), meta))).toEqual({})
  })

  it('is in the fixed list of fields and passes the checks', () => {
    const resume = buildResume(withMarks({ 'painted-kite': '[fast-kite]' }), meta)
    expect(unknownFields(resume)).toEqual([])
    expect(problems(resume, 2026)).toEqual([])
  })

  it('counts as a new field for the version', () => {
    const paired = buildResume(withMarks({ 'painted-kite': '[fast-kite]' }), meta)
    expect(nextVersion(buildResume(bank(), meta), paired)).toBe('1.1.0')
  })

  describe('in a built file', () => {
    function edited(change: (bullets: ReturnType<typeof bulletsOf>) => void) {
      const resume: Resume = structuredClone(buildResume(withMarks({ 'painted-kite': '[fast-kite]' }), meta))
      change(bulletsOf(resume))
      return problems(resume, 2026)
    }

    it('fails on an id that is not a published bullet', () => {
      expect(
        edited((bullets) => {
          bullets[0].notWith = ['painted-kite', 'secret-kite']
        }),
      ).toContain('fast-kite names a bullet that is not published in notWith: secret-kite')
    })

    it('fails on a bullet that names itself', () => {
      expect(
        edited((bullets) => {
          bullets[0].notWith = ['fast-kite', 'painted-kite']
        }),
      ).toContain('fast-kite names itself in notWith')
    })

    it('fails on a pair written on only one of its two bullets', () => {
      expect(
        edited((bullets) => {
          delete bullets[1].notWith
        }),
      ).toEqual(['fast-kite names painted-kite in notWith, but painted-kite does not name it back'])
    })
  })
})

describe('the checks', () => {
  function withCard(name: string, fields: string, wording: string, project = false) {
    const base = bank()
    base.cards.push({ name, text: card(fields, wording) })
    const target = project ? base.jobs[1] : base.jobs[0]
    target.text = target.text.replace('\n---\n\n# x\n\n', `\n---\n\n# x\n\n### [[Bullet bank/Cards/${name}|${name}]]\n\n`)
    return problems(buildResume(base, meta), 2026)
  }

  it('fails on a missing or repeated id', () => {
    expect(withCard('No id', 'technology: []\nskills: []\ncan_lead: no\npublish: yes', 'Did it.')).toContain(
      'A bullet has no usable id: ""',
    )
    expect(
      withCard('Twin', 'id: fast-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes', 'Did it.'),
    ).toContain('Two bullets share the id fast-kite')
  })

  it('fails on a project bullet with no year', () => {
    expect(
      withCard('Old kite', 'id: old-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes', 'Did it.', true),
    ).toContain('old-kite is a project bullet with no year')
  })

  it('fails on a wrong spelling anywhere', () => {
    const found = withCard('Vue kite', 'id: vue-kite\ntechnology: [Vue.js]\nskills: []\ncan_lead: no\npublish: yes', 'Built it in ReactJS and Vue 2.')
    expect(found.some((problem) => problem.startsWith('Wrong spelling "Vue.js"'))).toBe(true)
    expect(found.some((problem) => problem.startsWith('Wrong spelling "Vue 2"'))).toBe(true)
    expect(found.some((problem) => problem.startsWith('Wrong spelling "ReactJS"'))).toBe(true)
  })

  it('accepts Vue and Vue 3', () => {
    expect(
      withCard('Good kite', 'id: good-kite\ntechnology: [Vue, Vue 3]\nskills: []\ncan_lead: no\npublish: yes', 'Built it in Vue/Nuxt and Vue 3.'),
    ).toEqual([])
  })

  it('fails on anything that looks like a phone number', () => {
    expect(
      withCard('Call kite', 'id: call-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes', 'Call (414) 555-0199 today.')
        .some((problem) => problem.startsWith('Something that looks like a phone number')),
    ).toBe(true)
  })

  it('fails on a possessive on a plural', () => {
    expect(
      withCard('Board kite', 'id: board-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes', "Fixed the MLS boards' listings."),
    ).toContain('Possessive on a plural "boards\'" in: Fixed the MLS boards\' listings.')
    expect(
      withCard('Curly kite', 'id: curly-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes', 'Fixed the MLS boards’ listings.'),
    ).toContain('Possessive on a plural "boards’" in: Fixed the MLS boards’ listings.')
  })

  it('accepts a possessive on a singular', () => {
    expect(
      withCard(
        'Team kite',
        'id: team-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes',
        "Raised the team's standard for RE/MAX's agents and the team’s tools.",
      ),
    ).toEqual([])
  })

  it('fails on an unknown slot', () => {
    const base = bank({ summaries: summaries.replace('{frameworks}', '{salary}') })
    expect(problems(buildResume(base, meta), 2026)).toContain('opening-senior-frontend uses an unknown slot {salary}')
  })

  it('fails on a top line whose bullet is not published', () => {
    const base = bank({ summaries: summaries.replace('- [[Bullet bank/Cards/Painted kite|Painted kite]]', '- [[Bullet bank/Cards/Painted kite|Painted kite]]\n- [[Bullet bank/Cards/Secret kite|Secret kite]]') })
    base.cards = base.cards.map((entry) =>
      entry.name === 'Secret kite' ? { ...entry, text: entry.text.replace('publish: hold', 'publish: hold\ntop_line: yes\ntop_wording: bullet') } : entry,
    )
    expect(problems(buildResume(base, meta), 2026)).toContain(
      'proof-secret-kite points at a bullet that is not published: secret-kite',
    )
  })

  it('fails on a fit phrase with no answer', () => {
    const base = bank({ summaries: summaries.replace('| string | knots, rigging |\n', '') })
    expect(problems(buildResume(base, meta), 2026)).toContain('fit-string answers nothing')
  })

  it('refuses a top line that the order list and its card do not agree on', () => {
    const unlisted = bank({ summaries: summaries.replace('- [[Bullet bank/Cards/Painted kite|Painted kite]]\n', '') })
    expect(() => buildResume(unlisted, meta)).toThrow('Painted kite has a top line but is not in the order list')
    const unmarked = bank({ summaries: summaries.replace('- [[Bullet bank/Cards/Painted kite|Painted kite]]', '- [[Bullet bank/Cards/Painted kite|Painted kite]]\n- [[Bullet bank/Cards/Garden kite|Garden kite]]') })
    expect(() => buildResume(unmarked, meta)).toThrow('The order list names a card with no top line: Garden kite')
    const missing = bank({ summaries: summaries.replace('Cards/Painted kite|Painted kite]]', 'Cards/Lost kite|Lost kite]]') })
    expect(() => buildResume(missing, meta)).toThrow('Painted kite has a top line but is not in the order list')
  })

  it('refuses a top line mark it cannot read', () => {
    const fields = 'id: odd-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes'
    expect(() => readCard('Odd kite', card(`${fields}\ntop_line: maybe`, 'Did it.', 'Did it well.'))).toThrow(
      'Odd kite has a top_line that is neither yes nor backup: maybe',
    )
    expect(() => readCard('Odd kite', card(`${fields}\ntop_line: yes\ntop_wording: summary`, 'Did it.'))).toThrow(
      'Odd kite has a top_wording that is not bullet: summary',
    )
    expect(() => readCard('Odd kite', card(`${fields}\ntop_line: yes`, 'Did it.', '*No wording yet.*'))).toThrow(
      'Odd kite is marked as a top line but has no wording for it',
    )
    expect(() => readCard('Odd kite', card(`${fields}\ntop_line: yes`, 'Did it.'))).toThrow(
      'Odd kite is marked as a top line but has no wording for it',
    )
    expect(readCard('Odd kite', card(fields, 'Did it.', 'Did it well.')).topLine).toBeUndefined()
  })

  it('writes a bullet used as a top line as a plain sentence', () => {
    const fields = 'id: odd-kite\ntechnology: []\nskills: []\ncan_lead: no\npublish: yes\ntop_line: yes\ntop_wording: bullet'
    expect(readCard('Odd kite', card(fields, 'Flew it [in React | in Vue 3] over the [county] fair.', 'The same line as Wording.')).topLine).toEqual({
      text: 'Flew it in React over the county fair.',
      backup: false,
      sameAsBullet: true,
      requires: [],
      asks: [],
    })
  })

  it('fails on bold marks outside the new pieces, and on an unclosed one inside them', () => {
    const outside = bank({ summaries: summaries.replace('Makes kites for windy towns.', 'Makes **kites** for windy towns.') })
    expect(problems(buildResume(outside, meta), 2026)).toContain(
      'company-kite-co has bold marks, which only fit phrases and top results may carry',
    )
    const unclosed = bank({ summaries: summaries.replace('reads the **wind** before', 'reads the **wind before') })
    expect(problems(buildResume(unclosed, meta), 2026)).toContain('fit-wind has an unclosed bold mark')
  })

  it('lists any field outside the fixed list', () => {
    const resume = buildResume(bank(), meta)
    const leaked = { ...resume, work: [{ ...resume.work[0], story: 'private' }] }
    expect(unknownFields(leaked)).toEqual(['work[].story'])
  })
})

describe('the version', () => {
  const first = buildResume(bank(), meta)

  it('starts at 1.0.0', () => {
    expect(nextVersion(undefined, first)).toBe('1.0.0')
    expect(versionProblem(undefined, { ...first, meta: { ...first.meta, version: '0.1.0' } })).toBe('The first release must be 1.0.0')
  })

  it('stays the same when nothing changed', () => {
    expect(nextVersion(first, buildResume(bank(), { ...meta, lastModified: '2027-01-01' }))).toBe('1.0.0')
  })

  it('bumps the patch for wording, the minor for a new field and the major for a lost one', () => {
    const reworded = bank()
    reworded.cards[1].text = reworded.cards[1].text.replace('Painted every kite.', 'Painted every kite blue.')
    expect(nextVersion(first, buildResume(reworded, meta))).toBe('1.0.1')

    const added = buildResume(bank(), meta)
    expect(nextVersion(first, { ...added, projects: added.projects.map((project) => ({ ...project, extra: 1 })) })).toBe('1.1.0')

    const lost = bank()
    lost.cards = lost.cards.map((entry) => ({ ...entry, text: entry.text.replace(/^year: .*\n/m, '') }))
    expect(nextVersion(first, buildResume(lost, meta))).toBe('2.0.0')
  })

  it('refuses a version lower than the change needs', () => {
    const reworded = bank()
    reworded.cards[1].text = reworded.cards[1].text.replace('Painted every kite.', 'Painted every kite blue.')
    expect(versionProblem(first, buildResume(reworded, meta))).toBe('This change needs a patch version bump from 1.0.0')
    expect(versionProblem(first, buildResume(reworded, { ...meta, version: '1.0.1' }))).toBeUndefined()
  })
})
