import type { IndexItem } from './projects'

interface Passage {
  title: string
  text: string
}

interface Media {
  src: string
  label: string
  width: number
  height: number
}

interface SavedProgress {
  devices: string[]
  store?: string
  caption: string
}

export interface CaseStudy extends IndexItem {
  href: string
  kind: string
  client: string
  intro: string
  result: { label: string; from: string; to: string }
  reasons: Passage[]
  feed: Passage & { before: Media; after: Media & { poster: string } }
  storage: Passage & { diagram: { label: string; item: string; before: SavedProgress; after: SavedProgress } }
  part: string[]
  closing: { text: string; link: string }
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'purchase-flow',
    href: '/work/purchase-flow/',
    kind: 'Case study',
    title: 'Rebuilding how people buy a song',
    year: '2026',
    client: 'Songfinch',
    blurb: 'I led the frontend of a purchase flow rebuild that doubled conversion from 3.5% to 7%.',
    stackLine: ['Vue 3', 'hls.js'],
    categories: ['product'],
    accent: 'green',
    intro:
      'Songfinch customers order a custom song from a real artist. I led the frontend of a purchase flow rebuild that doubled conversion from 3.5% to 7%.',
    result: { label: 'Conversion', from: '3.5%', to: '7%' },
    reasons: [
      {
        title: 'The artists were real, but it didn’t feel that way',
        text: 'Customers could listen to an artist before choosing one, but the page was rigid and cold, and it was easy to assume the songs were made by AI.',
      },
      {
        title: 'Hours of writing could disappear',
        text: 'Some customers spent hours writing the story behind their song. Their progress was saved only in the browser, where a badly timed deploy or a change to the data structure could corrupt it. The app didn’t handle that gracefully, so they could lose everything and have to start over.',
      },
    ],
    feed: {
      title: 'A swipeable video feed',
      text: 'It puts the artists up front, so customers meet the person who will make their song.',
      before: {
        src: '/media/purchase-flow/artist-picker-before.jpg',
        label:
          'The old artist picker: a grid of small still photos with play buttons, star ratings and Select buttons, with one artist’s song playing',
        width: 640,
        height: 1138,
      },
      after: {
        src: '/media/purchase-flow/artist-feed.mp4',
        poster: '/media/purchase-flow/artist-feed-poster.jpg',
        label:
          'Screen recording of the Songfinch artist feed, no sound: swiping through short videos of four artists',
        width: 540,
        height: 960,
      },
    },
    storage: {
      title: 'Progress is saved on the backend',
      text: 'Stories are safe, and customers can pick up where they left off on another device. I pushed for this over patching each bug, because some were hard to pin down and any backend change could break what the browser had saved.',
      diagram: {
        label: 'Where a customer’s progress was saved',
        item: 'Saved progress',
        before: {
          devices: ['One browser'],
          caption: 'One copy on one device, easy to corrupt.',
        },
        after: {
          devices: ['Phone', 'Laptop'],
          store: 'Backend',
          caption: 'One safe copy, open from any device.',
        },
      },
    },
    part: [
      'Built the proof of concept for the swipeable feed.',
      'Led the refactor that fixed how progress was stored.',
      'Helped shape the design and the product plan.',
      'Built the frontend, and managed what it needed from the backend engineers.',
    ],
    closing: { text: 'The code is private, but', link: 'I’m happy to walk through it' },
  },
]
