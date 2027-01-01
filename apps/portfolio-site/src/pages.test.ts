import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { caseStudies } from './data/caseStudies'
import { projects, utilities } from './data/projects'
import { renderPages } from './entry-server'
import { withHead } from './pageHead'

const srcDir = path.dirname(fileURLToPath(import.meta.url))
const shell = readFileSync(path.join(srcDir, '../index.html'), 'utf8')
const pages = renderPages(shell)
const main = pages.find((page) => page.path === '/')!.html
const study = caseStudies[0]
const caseStudy = pages.find((page) => page.path === study.href)!.html
const mapStudy = caseStudies[1]
const mapSearch = pages.find((page) => page.path === mapStudy.href)!.html

describe('the main page', () => {
  it('keeps the head index.html gives it', () => {
    expect(main).toContain(shell.slice(0, shell.indexOf('<div id="root">')))
  })

  it('lists the case studies first, linking to their pages', () => {
    const rows = [...main.matchAll(/<li class="[^"]*rowItem[^"]*" data-cat="([^"]*)"><a [^>]*href="([^"]*)"/g)]
    expect(rows[0].slice(1)).toEqual(['product', '/work/purchase-flow/'])
    expect(rows[1].slice(1)).toEqual(['product', '/work/map-search/'])
    expect(rows[2][2]).toBe('#p-recipe-book')
  })

  it('puts the case studies in their own group, before the projects', () => {
    const work = main.slice(main.indexOf('data-screen="work"'), main.indexOf('data-screen="career"'))
    const [head, caseStudyGroup, projectGroup] = work.split(/<h3[^>]*>(?:Case studies|Projects)<\/h3>/)
    const titles = (html: string) =>
      [...html.matchAll(/<h4[^>]*>([^<]*)<\/h4>/g)].map((match) => match[1])

    expect(head).toMatch(/<h2[^>]*>Selected work<\/h2>/)
    expect(titles(caseStudyGroup)).toEqual(caseStudies.map((item) => item.title))
    expect(titles(projectGroup)).toEqual([...projects, ...utilities].map((item) => item.title))
    expect(caseStudyGroup).not.toContain('>Case study<')
  })

  it('keeps the case studies outside the filter', () => {
    const scope = main.search(/<div class="[^"]*filterScope/)
    expect(scope).toBeGreaterThan(main.indexOf('>Case studies</h3>'))
    expect(scope).toBeGreaterThan(main.indexOf(`href="${caseStudies.at(-1)!.href}"`))
    expect(scope).toBeLessThan(main.indexOf('>Projects</h3>'))
    expect(scope).toBeLessThan(main.indexOf('name="work-filter"'))
  })

  it('numbers no row and no project', () => {
    expect(main).not.toMatch(/\b\d\d of \d\d\b/i)
    expect(main).not.toContain('>No.<')
  })

  it('counts case studies apart from projects', () => {
    expect(main).toContain('2 case studies · 7 projects · 2021 to 2026')
  })

  it('marks Overview as the current tab', () => {
    expect(main).toMatch(/href="#home" data-tab="home" aria-current="page"/)
  })
})

describe('the case study page', () => {
  it('has its own title, description and address', () => {
    const url = 'https://jonleibham.com/work/purchase-flow/'
    const title = 'Rebuilding how people buy a song | Jon Leibham'
    expect(caseStudy).toContain(`<title>${title}</title>`)
    expect(caseStudy).toContain(`<link rel="canonical" href="${url}" />`)
    expect(caseStudy).toContain(`<meta name="description" content="${study.intro[0]}" />`)
    for (const [attribute, prefix] of [['property', 'og'], ['name', 'twitter']]) {
      expect(caseStudy).toContain(`<meta ${attribute}="${prefix}:url" content="${url}" />`)
      expect(caseStudy).toContain(`<meta ${attribute}="${prefix}:title" content="${title}" />`)
      expect(caseStudy).toContain(
        `<meta ${attribute}="${prefix}:description" content="${study.intro[0]}" />`,
      )
      expect(caseStudy).toContain(
        `<meta ${attribute}="${prefix}:image" content="https://jonleibham.com/og-image.png" />`,
      )
    }
  })

  it('links every tab back to the main page and marks Work as current', () => {
    for (const tab of ['home', 'career', 'about']) {
      expect(caseStudy).toContain(`href="/#${tab}" data-tab="${tab}">`)
    }
    expect(caseStudy).toContain('href="/#work" data-tab="work" aria-current="page"')
    expect(caseStudy.match(/aria-current/g)).toHaveLength(1)
  })

  it('links the diagram to the part each piece of work is told in', () => {
    const { hiddenWork, visibleWork } = study.flow!
    for (const { part } of [hiddenWork, visibleWork]) {
      expect(caseStudy).toMatch(
        new RegExp(`href="#part-${part}"[^>]*>${study.parts[part - 1].title}<`),
      )
      expect(caseStudy).toMatch(
        new RegExp(`id="part-${part}".*?<h2[^>]*>${study.parts[part - 1].title}</h2>`),
      )
    }
  })

  it('tells the trade-off and the outcome of every part, after its picture', () => {
    const sections = caseStudy.split(/id="part-\d+"/).slice(1)
    expect(sections).toHaveLength(study.parts.length)
    study.parts.forEach((part, index) => {
      const section = sections[index]
      const order = ['The problem', 'What changed', 'Before', 'The trade-off', 'The outcome']
      const positions = order.map((title) => section.indexOf(`>${title}<`))
      expect(positions).not.toContain(-1)
      expect(positions).toEqual([...positions].sort((a, b) => a - b))
      for (const paragraph of [...part.tradeOff, ...part.outcome]) {
        expect(section).toContain(paragraph)
      }
    })
  })

  it('has no list of my part and no offer to walk through the code', () => {
    expect(caseStudy).not.toContain('My part')
    expect(caseStudy).not.toContain('walk through')
  })

  it('goes back to Work and shares its own address', () => {
    expect(caseStudy).toMatch(/href="\/#work"[^>]*aria-label="Back to selected work"/)
    expect(caseStudy).toMatch(/href="\/work\/purchase-flow\/"[^>]*aria-label="Link to this case study"/)
  })
})

describe('the map search page', () => {
  const main = mapSearch.slice(mapSearch.indexOf('<main'), mapSearch.indexOf('</main>'))
  const body = main.replace(/<template>.*?<\/template>/gs, '')
  const headings = [...body.matchAll(/<(h[1-4])[^>]*>([^<]*)<\/h[1-4]>/g)].map(
    ([, level, text]) => `${level} ${text}`,
  )

  it('has its own title, description and address', () => {
    const url = 'https://jonleibham.com/work/map-search/'
    const title = 'Making a map of 1.5 million homes feel instant | Jon Leibham'
    expect(mapSearch).toContain(`<title>${title}</title>`)
    expect(mapSearch).toContain(`<link rel="canonical" href="${url}" />`)
    expect(mapSearch).toContain(`<meta name="description" content="${mapStudy.intro[0]}" />`)
    for (const [attribute, prefix] of [['property', 'og'], ['name', 'twitter']]) {
      expect(mapSearch).toContain(`<meta ${attribute}="${prefix}:url" content="${url}" />`)
      expect(mapSearch).toContain(`<meta ${attribute}="${prefix}:title" content="${title}" />`)
    }
  })

  it('orders its headings by part, step and passage', () => {
    expect(headings).toEqual([
      'h1 Making a map of 1.5 million homes feel instant',
      'h2 Make the map respond faster',
      'h3 Load only what’s on screen',
      'h4 The problem',
      'h4 What changed',
      'h3 Cancel old requests',
      'h4 The problem',
      'h4 What changed',
      'h4 See the difference',
      'h3 The trade-off',
      'h3 The outcome',
      'h2 Group the pins',
      'h3 The problem',
      'h3 What changed',
      'h3 The trade-off',
      'h3 The outcome',
    ])
  })

  it('lists its parts, with links, in place of the flow diagram', () => {
    const list = body.slice(body.indexOf('<nav'), body.indexOf('</nav>'))
    expect(list).toContain('>Two pieces of work on the same map</p>')
    expect([...list.matchAll(/href="([^"]*)"/g)].map((match) => match[1])).toEqual([
      '#part-1',
      '#part-2',
    ])
    expect(body).not.toContain('On screen ·')
    expect(body).not.toContain('Behind the scenes')
  })

  it('describes its pictures in order', () => {
    expect([...body.matchAll(/role="img" aria-label="([^"]*)"/g)].map((match) => match[1])).toEqual([
      '250 large blocks, one for each home',
      '250 tiny marks, one for each pin, with a large block behind 24 of them',
      'Before: a map with homes on only part of it, while five requests are still running',
      'After: the same map with homes all across it, and no requests running',
      'A map crowded with overlapping price pins',
      'The same map with nearby pins grouped into numbered circles',
    ])
  })

  it('gives every map its own ground', () => {
    const ids = [...body.matchAll(/<pattern id="([^"]*)"/g)].map((match) => match[1])
    expect(ids).toHaveLength(4)
    expect(new Set(ids).size).toBe(4)
    for (const id of ids) expect(body).toContain(`fill="url(#${id})"`)
  })

  it('shows nothing to press until its script runs', () => {
    expect(body).not.toContain('<button')
    expect(body).not.toContain('Try it')
    expect(body).not.toContain('Drag to move')
    expect(body).not.toContain('pins on screen')
  })
})

describe('page scripts', () => {
  it('runs on the map search page and nowhere else', () => {
    expect(pages.filter(({ script }) => script).map(({ path, script }) => [path, script])).toEqual([
      ['/work/map-search/', 'mapSearch'],
    ])
  })

  it('leaves every page with only the script the shell brings', () => {
    for (const { html } of pages) {
      expect(html.match(/<script(?![^>]*ld\+json)[^>]*>/g)).toEqual([
        '<script type="module" src="/src/entry-client.tsx">',
      ])
    }
  })
})

describe('the artist picker media', () => {
  const publicFile = (src: string) => path.join(srcDir, '../public', src)
  const [part] = study.parts
  if (!('picture' in part) || part.picture.kind !== 'media') {
    throw new Error('the first part should show the artist picker')
  }
  const { before, after } = part.picture

  it('downloads the clip only when someone presses play', () => {
    const video = caseStudy.match(/<video[^>]*>/)![0]
    expect(video).toContain('preload="none"')
    expect(video).toContain('controls')
    expect(video).toContain('playsInline')
    expect(video).not.toContain('autoplay')
    expect(video).toContain(`aria-label="${after.label}"`)
  })

  it('serves every file from this site, with the clip under 2 MB', () => {
    for (const src of [before.src, after.src, after.poster]) {
      expect(existsSync(publicFile(src))).toBe(true)
    }
    expect(statSync(publicFile(after.src)).size).toBeLessThan(2_000_000)
  })
})

describe('case study data', () => {
  it('never repeats an accent beside the first project', () => {
    const accents = [...caseStudies, projects[0]].map((item) => item.accent)
    for (let i = 1; i < accents.length; i += 1) {
      expect(accents[i]).not.toBe(accents[i - 1])
    }
  })

  it.each(caseStudies.map((item) => item.href))('lists %s in the sitemap and llms.txt', (href) => {
    const url = `https://jonleibham.com${href}`
    for (const file of ['sitemap.xml', 'llms.txt']) {
      expect(readFileSync(path.join(srcDir, '../public', file), 'utf8')).toContain(url)
    }
  })
})

describe('withHead', () => {
  const head = { path: '/x/', title: 'A "B" & <C>', description: 'Costs $1' }

  it('escapes what it writes', () => {
    const html = withHead(shell, head)
    expect(html).toContain('<title>A &quot;B&quot; &amp; &lt;C&gt;</title>')
    expect(html).toContain('content="Costs $1"')
  })

  it('fails when a tag it should change is missing', () => {
    expect(() => withHead(shell.replace(/<link rel="canonical"[^>]*>/, ''), head)).toThrow('canonical')
  })
})
