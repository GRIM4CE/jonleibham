export function scriptTag(src: string) {
  return `<script type="module" src="${src}"></script>`
}

export function withScript(html: string, src: string): string {
  if (!html.includes('</body>')) throw new Error('The page has no </body> to put a script before')
  return html.replace('</body>', () => `  ${scriptTag(src)}\n  </body>`)
}

export function pageProblems(html: string, scriptSrc?: string): string[] {
  const scripts = [...html.matchAll(/<script\b[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => !/\stype="application\/ld\+json"/.test(tag))
  const named = scriptSrc ? scriptTag(scriptSrc).replace('</script>', '') : undefined
  const problems: string[] = []

  if (scripts.some((tag) => tag !== named)) {
    problems.push('a <script> tag the page does not name in pages.ts survived')
  }
  if (named && scripts.filter((tag) => tag === named).length !== 1) {
    problems.push(`the script it names, ${scriptSrc}, is not on it exactly once`)
  }
  if (/\sstyle="/.test(html)) {
    problems.push('an inline style attribute survived (use a tone class — see tones.ts)')
  }
  if (/\son[a-z]+="/.test(html)) {
    problems.push('an inline event handler survived')
  }
  return problems
}
