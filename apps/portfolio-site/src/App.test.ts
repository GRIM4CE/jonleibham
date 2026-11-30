import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const srcDir = path.dirname(fileURLToPath(import.meta.url))
const appCss = readFileSync(path.join(srcDir, 'App.module.css'), 'utf8')

function moduleStylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) return moduleStylesheets(full)
    return entry.endsWith('.module.css') ? [full] : []
  })
}

describe('css modules', () => {
  it.each(moduleStylesheets(srcDir).map((file) => [path.relative(srcDir, file), file]))(
    '%s uses no id selectors',
    (_name, file) => {
      const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      const selectors = [...css.matchAll(/([^{}]*)\{/g)]
        .map((match) => match[1].trim())
        .filter((selector) => !selector.startsWith('@'))
      const withIds = selectors.filter((selector) => /#[a-zA-Z][\w-]*/.test(selector))
      expect(withIds).toEqual([])
    },
  )
})

describe('screen routing', () => {
  it.each(['home', 'work', 'career', 'about'])('lights the %s tab for its screen', (screen) => {
    expect(appCss).toContain(`[data-tab='${screen}']`)
  })

  it('falls back to Home when no screen is targeted', () => {
    expect(appCss).toContain(":not(:has(section:target)) [data-screen='home']")
  })

  it('keeps Work active on a detail screen', () => {
    expect(appCss).toContain(':has(section[data-detail]:target)')
  })

  it('hides screens by default so only the targeted one shows', () => {
    expect(appCss).toMatch(/\.viewport > section \{[^}]*display: none/)
  })

  it('makes the scroller the containing block for the hidden inputs', () => {
    expect(appCss).toMatch(/\.viewport \{[^}]*position: relative/)
  })
})
