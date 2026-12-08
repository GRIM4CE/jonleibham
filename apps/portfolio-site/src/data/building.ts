export interface Build {
  title: string
  summary: string
  stack: string[]
  source?: string
}

export const building: Build[] = [
  {
    title: 'Finance App',
    summary:
      'A household finance tracker: accounts, transactions, balance history and reconciliation. A Rails API behind a Nuxt front end, with statement import on the way.',
    stack: ['Rails 8', 'Nuxt 4', 'Vue 3', 'TypeScript', 'PostgreSQL', 'Docker'],
    source: 'https://github.com/GRIM4CE/finance-app',
  },
  {
    title: 'Joebot',
    summary:
      "A Discord bot that answers in one friend's voice. Claude builds the persona from things he has actually written and said, and a locally cloned voice speaks the replies.",
    stack: ['TypeScript', 'Node.js', 'Claude API', 'discord.js', 'Hono', 'Local TTS'],
  },
]
