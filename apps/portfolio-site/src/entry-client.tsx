import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { pages } from './pages'
import './index.css'

if (import.meta.env.DEV) {
  const page = pages.find(({ path }) => path === window.location.pathname) ?? pages[0]
  const root = createRoot(document.getElementById('root')!)
  flushSync(() => root.render(<StrictMode>{page.element}</StrictMode>))
  if (page.script) {
    const scripts = import.meta.glob('./scripts/*/index.ts')
    void scripts[`./scripts/${page.script}/index.ts`]()
  }
}

;(globalThis as Record<string, unknown>).__styleEntry = pages
