import { renderToStaticMarkup } from 'react-dom/server'
import { withHead } from './pageHead'
import { pages } from './pages'

const ROOT_MARKER = '<div id="root"></div>'

export function renderPages(shell: string): { path: string; html: string }[] {
  if (!shell.includes(ROOT_MARKER)) {
    throw new Error(`Could not find ${ROOT_MARKER} in the page shell. Did index.html change?`)
  }

  return pages.map(({ path, element, head }) => {
    const markup = renderToStaticMarkup(element)
    const html = shell.replace(ROOT_MARKER, () => `<div id="root">${markup}</div>`)
    return { path, html: head ? withHead(html, head) : html }
  })
}
