import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const srcDir = path.dirname(fileURLToPath(import.meta.url))

function moduleStylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) return moduleStylesheets(full)
    return entry.endsWith('.module.css') ? [full] : []
  })
}

function componentSources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) return componentSources(full)
    if (!/\.tsx?$/.test(entry)) return []
    if (/\.(stories|test)\.tsx?$/.test(entry)) return []
    return [full]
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
      expect(selectors.filter((selector) => /#[a-zA-Z][\w-]*/.test(selector))).toEqual([])
    },
  )
})

describe('the package stays static', () => {
  const files = componentSources(srcDir).map((file) => [path.relative(srcDir, file), file] as const)
  const HOOKS = ['useState', 'useEffect', 'useRef', 'useReducer', 'useCallback', 'useMemo']

  it.each(files)('%s uses no React hooks', (_name, file) => {
    const source = readFileSync(file, 'utf8')
    expect(HOOKS.filter((hook) => new RegExp(`\\b${hook}\\s*\\(`).test(source))).toEqual([])
  })

  it.each(files)('%s attaches no event handlers', (_name, file) => {
    expect(readFileSync(file, 'utf8').match(/\son[A-Z][a-zA-Z]+=\{/g) ?? []).toEqual([])
  })

  it.each(files)('%s sets no inline style attribute', (_name, file) => {
    expect(readFileSync(file, 'utf8').match(/\sstyle=\{/g) ?? []).toEqual([])
  })
})
