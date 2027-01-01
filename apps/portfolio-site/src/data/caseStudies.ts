import type { BeforeAfterProps } from '@jonleibham/design-system'
import { everyPinMap, groupedMap, piledUpMap, settledMap, type MapView } from './mapSearchMaps'
import type { IndexItem } from './projects'

interface Media {
  src: string
  label: string
  width: number
  height: number
}

interface MapSide {
  caption: string
  label: string
  liveLabel: string
  view: MapView
  status?: { text: string; requests: number }
}

interface LiveMaps {
  title: string
  text: string
  aside: string
}

interface BlocksSide {
  caption: string
  label: string
  count: string
  text: string
}

export type Picture =
  | { kind: 'media'; before: Media; after: Media & { poster: string } }
  | { kind: 'diagram'; diagram: BeforeAfterProps }
  | { kind: 'blocks'; before: BlocksSide; after: BlocksSide }
  | ({
      kind: 'maps'
      intro?: { title: string; text: string }
      maps: [MapSide, MapSide]
      note?: string
    } & (
      | { action: 'move'; live: LiveMaps & { button: string; hint: string } }
      | { action: 'zoom'; live: LiveMaps & { zoomIn: string; zoomOut: string } }
    ))

export interface Story {
  problem: string[]
  changed: string[]
  picture: Picture
}

type CaseStudyPart = {
  title: string
  tradeOff: string[]
  outcome: string[]
} & (Story | { intro: string; steps: (Story & { title: string })[] })

interface Flow {
  title: string
  steps: string[]
  hiddenWork: { part: number; throughStep: number; text: string }
  visibleWork: { part: number; step: number; text: string }
}

type Overview = { flow: Flow; partsTitle?: never } | { flow?: never; partsTitle: string }

export type CaseStudy = IndexItem & {
  href: string
  kind: string
  client: string
  intro: string[]
  result: { label: string; from: string; to: string }
  parts: CaseStudyPart[]
} & Overview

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
  {
    id: 'map-search',
    href: '/work/map-search/',
    kind: 'Case study',
    title: 'Making a map of 1.5 million homes feel instant',
    year: '2021',
    client: 'RE/MAX',
    blurb:
      'I redesigned how a home search map loaded its data, cutting each update from 1.5s to under 400ms.',
    stackLine: ['Google Maps', 'Vue', 'React'],
    categories: ['product'],
    accent: 'grape',
    intro: [
      'Home shoppers on the RE/MAX site mostly searched by moving a map. I redesigned how that map loaded its data, cutting each update from 1.5s to under 400ms.',
      'I also built the listing cards and the grid beside the map, and later rebuilt the map search in React.',
    ],
    result: { label: 'Each map update', from: '1.5s', to: 'under 400ms' },
    partsTitle: 'Two pieces of work on the same map',
    parts: [
      {
        title: 'Make the map respond faster',
        intro:
          'I made two changes that worked together: each move loads less, and only the latest move counts.',
        steps: [
          {
            title: 'Load only what’s on screen',
            problem: [
              'Each time someone moved the map, it asked for the full details of every home in view, up to 250 at once. New pins took a second or more to show up, so the map always felt a step behind.',
            ],
            changed: [
              'A pin needs far less than a listing card, so I came up with a way to split the data and planned it with the backend team, who changed the API. Pins got only a price, a location and an ID. Cards beside the map got fuller details, for about 24 homes. Clicking a pin fetched the details for that one home.',
            ],
            picture: {
              kind: 'blocks',
              before: {
                caption: 'Before',
                count: '250',
                text: 'homes loaded with full details, every move',
                label: '250 large blocks, one for each home',
              },
              after: {
                caption: 'After',
                count: 'About 24',
                text: 'homes loaded with fuller details, plus 250 tiny pins',
                label: '250 tiny marks, one for each pin, with a large block behind 24 of them',
              },
            },
          },
          {
            title: 'Cancel old requests',
            problem: [
              'Keep moving the map and the requests piled up. Ten could be running at once, eating up server resources and adding cost. The map also showed each answer as it came back, whichever was first, so the homes kept jumping until the last one landed. If an older answer landed last, the map could even be left showing the wrong homes.',
            ],
            changed: [
              'I added a signal that cancels the earlier requests as soon as someone moves the map again. Now the homes change once.',
            ],
            picture: {
              kind: 'maps',
              action: 'move',
              intro: {
                title: 'See the difference',
                text: 'Here is the same moment on both maps, just after five quick moves.',
              },
              live: {
                title: 'Try it',
                text: 'Move the map a few times in a row and watch the homes. Both maps move together, so you can compare.',
                button: 'Move fast 5 times',
                aside: 'or drag either map yourself',
                hint: '↔ Drag to move',
              },
              maps: [
                {
                  caption: 'Before: homes keep jumping',
                  label:
                    'Before: a map with homes on only part of it, while five requests are still running',
                  liveLabel: 'Before map. Drag it or use the arrow keys.',
                  view: piledUpMap,
                  status: { text: '5 requests running', requests: 5 },
                },
                {
                  caption: 'After: homes change once',
                  label:
                    'After: the same map with homes all across it, and no requests running',
                  liveLabel: 'After map. Drag it or use the arrow keys.',
                  view: settledMap,
                  status: { text: 'The homes changed once', requests: 0 },
                },
              ],
              note: 'Recreated from memory, with made-up homes.',
            },
          },
        ],
        tradeOff: [
          'Before, the details for every home were already loaded, so a card opened right away. With the split, clicking a pin made a small request first, which added a short wait.',
          'I thought that was the right trade. Everyone who moves the map feels a slow map. Only someone interested in a home clicks its pin, and a short wait matters less to them.',
        ],
        outcome: [
          'Together, the two changes cut each map update from 1.5s to under 400ms.',
          'Shoppers could keep moving the map, and it kept up with them.',
        ],
      },
      {
        title: 'Group the pins',
        problem: ['With more than 250 pins, the map looked chaotic.'],
        changed: [
          'A teammate and I grouped the ones that sat close together and changed what the map showed as people zoomed in.',
        ],
        picture: {
          kind: 'maps',
          action: 'zoom',
          live: {
            title: 'Try it',
            text: 'Zoom in and out. Both maps zoom together.',
            zoomIn: 'Zoom in',
            zoomOut: 'Zoom out',
            aside: 'and watch the groups open and close',
          },
          maps: [
            {
              caption: 'Every pin',
              label: 'A map crowded with overlapping price pins',
              liveLabel: 'A map with a price pin for every home',
              view: everyPinMap,
            },
            {
              caption: 'Grouped',
              label: 'The same map with nearby pins grouped into numbered circles',
              liveLabel: 'The same map with nearby pins grouped into numbered circles',
              view: groupedMap,
            },
          ],
        },
        tradeOff: [
          'A circle shows how many homes are there, but not their prices. Shoppers had to zoom in to see those.',
          'We thought a map people could read was worth the extra step.',
        ],
        outcome: [
          'The map stayed readable with hundreds of homes in view, and prices appeared as people zoomed in.',
        ],
      },
    ],
  },
]
