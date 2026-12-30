export type ProjectCategory = 'product' | 'utility' | 'ai'

export const WORK_FILTER_GROUP = 'work-filter'

export const filters = ['All', 'Products', 'Utilities', 'AI'] as const

export type Filter = (typeof filters)[number]

export type Accent = 'gold' | 'green' | 'grape'

export interface ProjectLinks {
  live?: string
  source?: string
}

export interface IndexItem {
  id: string
  title: string
  year: string
  blurb: string
  stackLine: string[]
  categories: ProjectCategory[]
  accent: Accent
  featured?: boolean
  href?: string
  kind?: string
}

export interface Project extends IndexItem {
  shipped: string
  role: string
  standfirst: string
  body: string
  stack: string[]
  links: ProjectLinks
}

export const projects: Project[] = [
  {
    id: 'recipe-book',
    title: 'Recipe Book',
    year: '2026',
    shipped: 'July 2026',
    role: 'Solo build',
    blurb: 'React 19 front end, Express 5 on Lambda, Turso for data, S3 uploads behind Cognito auth.',
    standfirst:
      'A family recipe app: a colorful grid with search, filtering and serving-size scaling.',
    body: 'Anyone can browse; people I invite can add recipes, from the web app or a bearer-token API. React 19 front end, Express 5 on Lambda, Turso for data, Cognito auth.',
    stackLine: ['React 19', 'TypeScript', 'Vite', 'AWS'],
    stack: ['React 19', 'TypeScript', 'Express 5', 'AWS Lambda', 'Turso (libSQL)', 'AWS Cognito'],
    categories: ['product'],
    accent: 'gold',
    featured: true,
    links: {
      live: 'https://recipes.jonleibham.com/',
      source: 'https://github.com/GRIM4CE/recipe-book',
    },
  },
  {
    id: 'news-digest',
    title: 'News Digest',
    year: '2026',
    shipped: 'November 2026',
    role: 'Solo build',
    blurb: 'A daily news digest where Claude scores, groups and summarizes the feeds I follow.',
    standfirst: 'A personal news digest, built to compare three ways of putting a model to work.',
    body: 'RSS and Atom feeds are fetched, de-duplicated, scored against my interests, grouped into stories, tagged and summarized by Claude, then served in a Next.js reader. This first version is a code-driven LLM workflow where the model does single, narrow jobs. Single-agent and multi-agent builds of the same flow come next, to compare on the same input.',
    stackLine: ['Next.js', 'React 19', 'TypeScript', 'Claude'],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Claude API', 'Zod', 'TanStack Query', 'Vitest'],
    categories: ['product', 'ai'],
    accent: 'grape',
    links: { source: 'https://github.com/GRIM4CE/news-digest' },
  },
  {
    id: 'stonk',
    title: 'Stonk',
    year: '2026',
    shipped: 'July 2026',
    role: 'Solo build',
    blurb: 'Covered-call screening and stock discovery, with Claude in the loop.',
    standfirst: 'A covered-call income and stock-discovery cockpit, with Claude in the loop.',
    body: 'Deterministic screeners rank the best near-dated covered-call setups across a 600-name universe, surface undervalued and turnaround names, and track open positions. Discord and email alerts fire when a fresh setup or a buy-back target hits. Market data is pluggable: yfinance, Tradier or the Schwab Trader API.',
    stackLine: ['FastAPI', 'Python', 'Vue 3', 'Claude'],
    stack: ['FastAPI', 'Python', 'Vue 3', 'TypeScript', 'Claude API', 'Docker'],
    categories: ['product', 'ai'],
    accent: 'green',
    links: {},
  },
  {
    id: 'finance-app',
    title: 'Finance App',
    year: '2026',
    shipped: 'In progress',
    role: 'Solo build',
    blurb: 'A household finance tracker: a Rails API behind an installable Nuxt front end.',
    standfirst:
      'A household finance tracker: accounts, transactions, balance history and reconciliation.',
    body: 'A ground-up rebuild of the SvelteKit PWA that replaced a stack of spreadsheets. A Rails 8 API on PostgreSQL owns the rules: amounts as signed integer cents, payees matched from raw bank descriptions, dated balance snapshots that reconcile against the entries between them, and imports that refuse the same file twice. The Nuxt 4 front end is split into one layer per feature and installs as a PWA. Statement import and more screens are still being built.',
    stackLine: ['Rails 8', 'Nuxt 4', 'PostgreSQL', 'PWA'],
    stack: ['Rails 8', 'Ruby', 'PostgreSQL', 'Nuxt 4', 'Vue 3', 'TypeScript', 'Sass', 'PWA', 'Docker'],
    categories: ['product'],
    accent: 'grape',
    links: { source: 'https://github.com/GRIM4CE/finance-app' },
  },
  {
    id: 'weather-report-suite',
    title: 'Weather Report Suite',
    year: '2026',
    shipped: 'November 2026',
    role: 'Solo build',
    blurb: 'Home sensor network: ESP32 firmware to a FastAPI ingest to a Nuxt 4 dashboard.',
    standfirst: 'A phone-first dashboard for a house full of sensor nodes I built.',
    body: 'Adafruit Feather ESP32-S3 nodes report temperature, humidity, CO₂, particulates and pressure to a FastAPI ingest server on a NAS. A Nuxt 4 app reads its SQLite file read-only and shows every room, 24-hour and 7-day history, a barometer forecast with storm watch and battery projections, with optional push alerts. Runs in Docker behind Tailscale.',
    stackLine: ['ESP32', 'C++', 'Nuxt 4', 'SQLite'],
    stack: ['ESP32-S3', 'C++ / Arduino', 'Python', 'FastAPI', 'Nuxt 4', 'Vue 3', 'SQLite', 'Docker', 'Tailscale'],
    categories: ['product'],
    accent: 'green',
    links: {},
  },
  {
    id: 'stamp',
    title: 'Stamp',
    year: '2026',
    shipped: 'June 2026',
    role: 'Solo build',
    blurb: 'A native macOS app that stamps invoice PDFs for tax review, placed in the whitespace.',
    standfirst: 'A small native macOS app for stamping invoices ahead of accountant review.',
    body: 'Drag in a batch of invoice PDFs, mark each 100% or 50% deductible, and the app stamps page one in the largest patch of whitespace, found with an integral-image scan. The stamp is drawn into the page content so it is permanent, and the originals are never modified. SwiftUI and PDFKit, with no runtime dependencies.',
    stackLine: ['Swift', 'SwiftUI', 'PDFKit', 'macOS'],
    stack: ['Swift', 'SwiftUI', 'PDFKit', 'Core Graphics', 'macOS'],
    categories: ['product'],
    accent: 'grape',
    links: { source: 'https://github.com/GRIM4CE/stamp' },
  },
  {
    id: 'web-synth-wizard',
    title: 'Web Synth Wizard',
    year: '2024',
    shipped: 'January 2024',
    role: 'Solo build',
    blurb: 'A synthesizer that runs entirely in the browser. No plugins, no installs.',
    standfirst: 'A synthesizer that runs entirely in the browser.',
    body: 'Patch together and tweak sounds with no plugins and no installs, built on Vue 3 and the Web Audio API.',
    stackLine: ['Vue 3', 'TypeScript', 'Web Audio'],
    stack: ['Vue 3', 'TypeScript', 'Web Audio API', 'Sass', 'Vite'],
    categories: ['product'],
    accent: 'green',
    links: {
      live: 'https://websynthwizard.com/',
      source: 'https://github.com/GRIM4CE/web-synth-wizard',
    },
  },
]

export const utilities: Project[] = [
  {
    id: 'transcribe',
    title: 'transcribe',
    year: '2026',
    shipped: 'June 2026',
    role: 'Solo build',
    blurb: 'Local speech-to-text with speaker diarization. No cloud, no API keys.',
    standfirst: 'Local speech-to-text with speaker diarization.',
    body: 'Transcribes video and audio to text using MLX Whisper on Apple Silicon, with speakers auto-detected via voice-embedding clustering. Runs entirely on-device: no cloud, no API keys.',
    stackLine: ['Python', 'MLX Whisper', 'ffmpeg'],
    stack: ['Python', 'MLX Whisper', 'uv', 'ffmpeg'],
    categories: ['utility', 'ai'],
    accent: 'grape',
    links: { source: 'https://github.com/GRIM4CE/transcribe' },
  },
  {
    id: 'm4a2wav',
    title: 'm4a2wav',
    year: '2024',
    shipped: 'May 2024',
    role: 'Solo build',
    blurb: 'Batch converter that turns Apple M4A files into WAVs.',
    standfirst: 'A batch converter that turns Apple M4A files into WAVs.',
    body: 'A small Node.js command-line tool for converting a directory of M4A recordings to WAV in one pass.',
    stackLine: ['Node.js', 'JavaScript'],
    stack: ['Node.js', 'JavaScript'],
    categories: ['utility'],
    accent: 'green',
    links: { source: 'https://github.com/GRIM4CE/m4a2wav' },
  },
  {
    id: 'node-image-processor',
    title: 'node-image-processor',
    year: '2021',
    shipped: 'March 2021',
    role: 'Solo build',
    blurb: 'Batch image manipulation built on Sharp.js.',
    standfirst: 'A batch image-processing prototype built on Sharp.js.',
    body: 'A Node.js prototype for resizing, converting and compressing images in bulk.',
    stackLine: ['Node.js', 'Sharp.js'],
    stack: ['Node.js', 'Sharp.js'],
    categories: ['utility'],
    accent: 'grape',
    links: { source: 'https://github.com/GRIM4CE/node-image-processor' },
  },
  {
    id: 'tv-formatter',
    title: 'TV Formatter',
    year: '2022',
    shipped: 'February 2022',
    role: 'Solo build',
    blurb: 'Auto-formats TV series filenames from the TVDB API.',
    standfirst: 'Auto-formats TV series filenames from the TVDB API.',
    body: 'A script that looks up a series on TVDB and rewrites a directory of episode filenames into a consistent, sortable format.',
    stackLine: ['Node.js', 'Axios', 'TVDB API'],
    stack: ['Node.js', 'Axios', 'TVDB API'],
    categories: ['utility'],
    accent: 'green',
    links: { source: 'https://github.com/GRIM4CE/tv-formater' },
  },
  {
    id: 'photo-rename',
    title: 'photo-rename',
    year: '2022',
    shipped: 'February 2022',
    role: 'Solo build',
    blurb: 'Batch renames photo files for a legacy portfolio site.',
    standfirst: 'A batch renamer for photo files on a legacy portfolio site.',
    body: 'A script that normalizes a directory of photo filenames so a static gallery can index them predictably.',
    stackLine: ['Node.js'],
    stack: ['Node.js'],
    categories: ['utility'],
    accent: 'grape',
    links: { source: 'https://github.com/GRIM4CE/photo-rename' },
  },
]

export const allWork: Project[] = [...projects, ...utilities]

export function findWork(id: string): Project | undefined {
  return allWork.find((item) => item.id === id)
}

export function statusOf(project: Project): { label: string; live: boolean } {
  if (project.links.live) return { label: 'Live', live: true }
  if (project.links.source) return { label: 'Source', live: false }
  return { label: 'Private', live: false }
}

export function categoryLabel(project: Project): string {
  if (project.categories.includes('utility')) return 'Utility'
  if (project.categories.includes('ai')) return 'AI'
  return 'Product'
}
