import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import './tokens.css'
import {
  AvailabilityPill,
  BeforeAfter,
  Button,
  FlowDiagram,
  Icon,
  iconNames,
  LabeledNote,
  Tabs,
  Tag,
  toneClass,
  tones,
  Wordmark,
} from './index'
import { Section } from './designCardChrome'

export interface DesignCard {
  slug: string
  name: string
  group: string
  subtitle?: string
  viewport: { width: number; height?: number }
  render: () => ReactElement
}

export const cards: DesignCard[] = [
  {
    slug: 'colors',
    name: 'Colors',
    group: 'Foundations',
    subtitle: 'Ten source tones, applied through the bg slot',
    viewport: { width: 900, height: 300 },
    render: () => (
      <div className="dsc-swatches">
        {tones.map((tone) => (
          <div key={tone} className="dsc-swatch">
            <div className={`dsc-chip ${toneClass('bg', tone)}`} />
            <span className="dsc-name">{tone}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    slug: 'button',
    name: 'Button',
    group: 'Components',
    subtitle: 'Solid / outline / ghost / icon, four sizes',
    viewport: { width: 720, height: 395 },
    render: () => (
      <>
        <Section label="Variants">
          <Button size="lg">Solid</Button>
          <Button size="lg" variant="outline">
            Outline
          </Button>
          <Button size="lg" variant="ghost">
            Ghost
          </Button>
          <Button size="md" variant="icon" aria-label="Back">
            <Icon name="arrowLeft" size={18} />
          </Button>
        </Section>
        <Section label="Sizes">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">Extra large</Button>
        </Section>
        <Section label="With an icon, and block">
          <div className="dsc-pane">
            <Button size="xl" block>
              See the work
              <Icon name="arrowUpRight" size={17} />
            </Button>
          </div>
        </Section>
      </>
    ),
  },
  {
    slug: 'tag',
    name: 'Tag',
    group: 'Components',
    subtitle: 'Neutral / cloud / data, two sizes',
    viewport: { width: 640, height: 230 },
    render: () => (
      <>
        <Section label="Variants">
          <Tag variant="neutral">TypeScript</Tag>
          <Tag variant="cloud">AWS Amplify</Tag>
          <Tag variant="data">Turso</Tag>
        </Section>
        <Section label="Sizes">
          <Tag size="sm">Small</Tag>
          <Tag size="md">Medium</Tag>
        </Section>
      </>
    ),
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    group: 'Components',
    subtitle: 'Chips and underline, backed by a radio group rather than script',
    viewport: { width: 720, height: 240 },
    render: () => (
      <>
        <Section label="Chips">
          <Tabs
            name="ds-card-chips"
            items={['All', 'Web', 'AI', 'Utilities']}
            active="All"
            label="Filter work by category"
            variant="chips"
          />
        </Section>
        <Section label="Underline">
          <Tabs
            name="ds-card-underline"
            items={['Frontend', 'Backend', 'Tooling']}
            active="Frontend"
            label="Choose a part of the stack"
            variant="underline"
          />
        </Section>
      </>
    ),
  },
  {
    slug: 'wordmark',
    name: 'Wordmark',
    group: 'Brand',
    subtitle: 'Name alone, and name over a role line',
    viewport: { width: 520, height: 160 },
    render: () => (
      <div className="dsc-col">
        <Wordmark name="Jon Leibham" />
        <Wordmark name="Jon Leibham" title="Senior Software Engineer" />
      </div>
    ),
  },
  {
    slug: 'availability-pill',
    name: 'AvailabilityPill',
    group: 'Components',
    subtitle: 'Status dot and label',
    viewport: { width: 520, height: 165 },
    render: () => (
      <div className="dsc-col">
        <AvailabilityPill>Open to roles</AvailabilityPill>
        <AvailabilityPill>Available from March 2027</AvailabilityPill>
      </div>
    ),
  },
  {
    slug: 'labeled-note',
    name: 'LabeledNote',
    group: 'Components',
    subtitle: 'A small label and a line of text',
    viewport: { width: 640, height: 170 },
    render: () => (
      <div className="dsc-col">
        <LabeledNote label="Now">Building a design system for four apps to share.</LabeledNote>
        <LabeledNote label="Why">Frontend that holds up under real traffic.</LabeledNote>
        <LabeledNote label={<>Off&nbsp;clock</>}>
          Bouldering, and a stubborn sourdough starter.
        </LabeledNote>
      </div>
    ),
  },
  {
    slug: 'flow-diagram',
    name: 'FlowDiagram',
    group: 'Components',
    subtitle: 'The steps of a flow, and the steps each piece of work covers',
    viewport: { width: 840, height: 430 },
    render: () => (
      <FlowDiagram
        title="Buying a song"
        steps={[
          'Describe the song',
          'Pick an artist',
          'Say who it’s for',
          'Write the story',
          'Choose add-ons',
        ]}
        hiddenWork={{
          throughStep: 4,
          title: 'Song details saved on the backend',
          text: 'Saved progress could be corrupted in the browser. I led its move to the backend, where it is safe and opens from any device.',
          href: '#part-2',
        }}
        visibleWork={{
          step: 2,
          title: 'A swipeable video feed',
          text: 'The page for choosing an artist was rigid and cold. I built a video feed that puts the artists up front.',
          href: '#part-1',
        }}
      />
    ),
  },
  {
    slug: 'before-after',
    name: 'BeforeAfter',
    group: 'Components',
    subtitle: 'Where something lived, and where it lives now',
    viewport: { width: 840, height: 460 },
    render: () => (
      <BeforeAfter
        label="Where a customer’s progress was saved and validated"
        before={{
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
        }}
        after={{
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
        }}
      />
    ),
  },
  {
    slug: 'icon',
    name: 'Icon',
    group: 'Components',
    subtitle: 'The full inlined Lucide set plus three brand marks',
    viewport: { width: 720, height: 150 },
    render: () => (
      <Section label="All icons">
        {iconNames.map((name) => (
          <Icon key={name} name={name} size={24} />
        ))}
      </Section>
    ),
  },
]

export function renderCard(card: DesignCard): string {
  return renderToStaticMarkup(card.render())
}
