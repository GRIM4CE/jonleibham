import { renderToStaticMarkup } from 'react-dom/server'
import { withHead } from './pageHead'
import { pages } from './pages'

export { pageProblems, withScript } from './pageScript'

const ROOT_MARKER = '<div id="root"></div>'

interface RenderedPage {
  path: string
  html: string
  script?: string
}

export function renderPages(shell: string): RenderedPage[] {
  if (!shell.includes(ROOT_MARKER)) {
    throw new Error(`Could not find ${ROOT_MARKER} in the page shell. Did index.html change?`)
  }

  return pages.map(({ path, element, head, script }) => {
    const markup = renderToStaticMarkup(element)
    const html = shell.replace(ROOT_MARKER, () => `<div id="root">${markup}</div>`)
    return { path, html: head ? withHead(html, head) : html, script }
  })
}
