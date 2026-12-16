export interface Build {
  title: string
  summary: string
  stack: string[]
  source?: string
}

export const building: Build[] = [
  {
    title: 'Job Finder',
    summary:
      'Reads my job-alert email, filters and scores each posting against my profile with Claude, and tracks applications against a weekly goal. Built ticket by ticket with agents, under decision records and review.',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Claude API', 'TypeSafe', 'SQLite', 'Tailscale'],
  },
  {
    title: 'Joebot',
    summary:
      "A Discord bot that answers in one friend’s voice. Claude builds the persona from things he has actually written and said, and a locally cloned voice speaks the replies, now in voice channels too.",
    stack: ['TypeScript', 'Node.js', 'Claude API', 'discord.js', 'Hono', 'Local TTS'],
  },
  {
    title: 'Finance App',
    summary:
      'A household finance tracker: accounts, transactions, categories, balance history and reconciliation, with statement imports that never load the same file twice. A Rails API behind an installable Nuxt front end.',
    stack: ['Rails 8', 'Nuxt 4', 'Vue 3', 'TypeScript', 'PostgreSQL', 'Docker'],
    source: 'https://github.com/GRIM4CE/finance-app',
  },
  {
    title: 'Weather Report Suite',
    summary:
      'ESP32 sensor nodes in every room report temperature, humidity, CO₂ and particulates to a phone-first dashboard. Lately: a grow room judged by plant profile, and a trends export that hands a week of readings to an agent.',
    stack: ['ESP32-S3', 'C++', 'FastAPI', 'Nuxt 4', 'SQLite', 'Tailscale'],
  },
]
