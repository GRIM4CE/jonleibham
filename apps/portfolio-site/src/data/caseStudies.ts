import type { BeforeAfterProps } from '@jonleibham/design-system'
import type { IndexItem } from './projects'

interface Media {
  src: string
  label: string
  width: number
  height: number
}

type Picture =
  | { kind: 'media'; before: Media; after: Media & { poster: string } }
  | { kind: 'diagram'; diagram: BeforeAfterProps }

interface CaseStudyPart {
  title: string
  problem: string[]
  changed: string[]
  picture: Picture
  tradeOff: string[]
  outcome: string[]
}

export interface CaseStudy extends IndexItem {
  href: string
  kind: string
  client: string
  intro: string[]
  result: { label: string; from: string; to: string }
  flow: {
    title: string
    steps: string[]
    hiddenWork: { part: number; throughStep: number; text: string }
    visibleWork: { part: number; step: number; text: string }
  }
  parts: CaseStudyPart[]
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
    intro: [
      'Songfinch customers order a custom song from a real artist. I drove a rebuild of how they buy one, and it doubled conversion from 3.5% to 7%.',
      'I led the frontend, shaped the product plan, took part in the design, and defined the data contracts with the backend engineers.',
    ],
    result: { label: 'Conversion', from: '3.5%', to: '7%' },
    flow: {
      title: 'Buying a song',
      steps: [
        'Describe the song',
        'Pick an artist',
        'Say who it’s for',
        'Write the story',
        'Choose add-ons',
      ],
      hiddenWork: {
        part: 2,
        throughStep: 4,
        text: 'Saved progress could be corrupted in the browser. I led its move to the backend, where it is safe and opens from any device.',
      },
      visibleWork: {
        part: 1,
        step: 2,
        text: 'The page for choosing an artist was rigid and cold. I built a video feed that puts the artists up front.',
      },
    },
    parts: [
      {
        title: 'A swipeable video feed',
        problem: [
          'The artists were real, but it didn’t feel that way. Customers could listen to an artist before choosing one, but the page was rigid and cold, and it was easy to assume the songs were made by AI.',
        ],
        changed: [
          'I built a swipeable video feed from start to finish, beginning with a proof of concept. It puts the artists up front, so customers meet the person who will make their song.',
        ],
        picture: {
          kind: 'media',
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
        tradeOff: [
          'Video is much heavier to load than small photos. The fear was that it wouldn’t perform well enough, and we’d lose customers in areas with a slow connection.',
          'But photos weren’t making the artists feel real, so we took the risk.',
        ],
        outcome: [
          'More customers finished the flow and bought a song. The feed was part of the rebuild that doubled conversion from 3.5% to 7%.',
          'Customers also get to know each artist in a more personal way before they choose.',
          'For slow connections, we used HLS streaming, which switches the video quality based on each customer’s network speed.',
        ],
      },
      {
        title: 'Song details saved on the backend',
        problem: [
          'Some customers spent hours writing the story behind their song, and sometimes it was lost. The app gave them no way to get it back. Some started over, and some gave up on buying. The lucky ones contacted support, and we recovered their story from our analytics events.',
          'The cause was that progress was saved only in the browser, where a badly timed deploy or a change to the data structure could corrupt it. Every backend change needed a matching frontend change, and it didn’t always get one.',
        ],
        changed: [
          'We had known about this for at least a year. But it was our most important funnel, and everyone was afraid that touching it would break it. So we worked on other things and left it held together with tape.',
          'I was the one who finally pushed the product team to make it a priority, then led the refactor that moved saved progress to the backend.',
        ],
        picture: {
          kind: 'diagram',
          diagram: {
            label: 'Where a customer’s progress was saved and validated',
            before: {
              rows: [
                [
                  {
                    name: 'One browser',
                    holds: [
                      { name: 'Saved progress', state: 'atRisk' },
                      { name: 'Frontend validation at every step', state: 'atRisk' },
                    ],
                  },
                ],
                [
                  {
                    name: 'Backend',
                    holds: [{ name: 'Backend validation only at the end', state: 'atRisk' }],
                  },
                ],
              ],
              arrow: 'down',
              caption:
                'The two sets of rules didn’t always match. A step could pass in the browser, then fail on the backend at the very end and delete the customer’s progress.',
            },
            after: {
              rows: [
                [{ name: 'Phone' }, { name: 'Laptop' }],
                [
                  {
                    name: 'Backend',
                    holds: [
                      { name: 'Saved progress', state: 'safe' },
                      { name: 'Backend validation at every step', state: 'safe' },
                    ],
                  },
                ],
              ],
              arrow: 'both',
              caption: 'One safe copy, open from any device.',
            },
          },
        },
        tradeOff: [
          'A rebuild put sales at risk. Leaving it alone felt safer, but it was already losing us customers, and any backend change could break what the browser had saved.',
          'I thought the rebuild was the better risk, because it would fix the cause.',
        ],
        outcome: [
          'Support got fewer requests about broken songs, and conversion improved.',
          'Stories stay safe as the product changes, and customers can pick up where they left off on another device.',
          'The logic lives in one place instead of two.',
        ],
      },
    ],
  },
]
