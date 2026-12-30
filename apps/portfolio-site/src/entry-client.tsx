import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { pages } from './pages'
import './index.css'

if (import.meta.env.DEV) {
  const page = pages.find(({ path }) => path === window.location.pathname) ?? pages[0]
  createRoot(document.getElementById('root')!).render(<StrictMode>{page.element}</StrictMode>)
}

;(globalThis as Record<string, unknown>).__styleEntry = pages
