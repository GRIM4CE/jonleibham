const SITE = 'https://jonleibham.com'

export interface PageHead {
  path: string
  title: string
  description: string
}

export function withHead(shell: string, { path, title, description }: PageHead): string {
  const url = `${SITE}${path}`
  const edits: [RegExp, string][] = [
    [/(<title>)[^<]*(<\/title>)/, title],
    [/(<meta name="description" content=")[^"]*(")/, description],
    [/(<link rel="canonical" href=")[^"]*(")/, url],
    [/(<meta property="og:url" content=")[^"]*(")/, url],
    [/(<meta property="og:title" content=")[^"]*(")/, title],
    [/(<meta property="og:description" content=")[^"]*(")/, description],
    [/(<meta name="twitter:url" content=")[^"]*(")/, url],
    [/(<meta name="twitter:title" content=")[^"]*(")/, title],
    [/(<meta name="twitter:description" content=")[^"]*(")/, description],
    [/()\s*<script type="application\/ld\+json">[\s\S]*?<\/script>()/, ''],
  ]

  return edits.reduce((html, [pattern, value]) => {
    if (!pattern.test(html)) {
      throw new Error(`index.html has nothing matching ${pattern}`)
    }
    return html.replace(pattern, (_match, before, after) => `${before}${escapeHtml(value)}${after}`)
  }, shell)
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
