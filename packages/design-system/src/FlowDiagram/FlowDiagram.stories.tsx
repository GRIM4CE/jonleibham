import type { Meta, StoryObj } from '@storybook/react-vite'
import { FlowDiagram } from './FlowDiagram'

const meta = {
  title: 'Components/FlowDiagram',
  component: FlowDiagram,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'The steps of a flow, and which of them each piece of work covers.',
          '',
          'Grey and dashed is work behind the scenes. Gold is work the customer sees.',
          'Each piece has a title that links to its section, and a sentence or two on',
          'what was wrong and what changed.',
          '',
          '**It lays itself out from its own width, not the window.** From 720px the',
          'steps run across in one line. Below that they run down.',
          '',
          'Use it when the work sits inside a longer flow. When every piece of work has',
          'its own single step, a plain list of parts is clearer.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: 'What the person is doing, in two or three words.',
      table: { type: { summary: 'string' } },
    },
    steps: {
      control: false,
      description:
        'Three to five step names, in order. Keep them to about three short words: at 760px ' +
        'a step is about 125px wide. Any other number throws.',
      table: { type: { summary: 'string[]' } },
    },
    hiddenWork: {
      control: false,
      description:
        'The work in the dashed box. The box starts at the first step and ends at ' +
        '`throughStep`, which is 2 or more.',
      table: { type: { summary: 'FlowWork & { throughStep: number }' } },
    },
    visibleWork: {
      control: false,
      description:
        'The work marked in gold, on one step. The step must be inside the box and not ' +
        'the last of the flow, or it throws.',
      table: { type: { summary: 'FlowWork & { step: number }' } },
    },
    label: {
      control: 'text',
      description: 'The accessible name of the `<nav>`.',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: "'Parts of this case study'" },
      },
    },
    className: {
      control: false,
      description: 'All outer spacing. The component sets none.',
      table: { type: { summary: 'string' }, defaultValue: { summary: "''" } },
    },
  },
} satisfies Meta<typeof FlowDiagram>

export default meta
type Story = StoryObj<typeof meta>

export const Songfinch: Story = {
  args: {
    title: 'Buying a song',
    steps: [
      'Describe the song',
      'Pick an artist',
      'Say who it’s for',
      'Write the story',
      'Choose add-ons',
    ],
    hiddenWork: {
      throughStep: 4,
      title: 'Song details saved on the backend',
      text: 'Saved progress could be corrupted in the browser. I led its move to the backend, where it is safe and opens from any device.',
      href: '#part-2',
    },
    visibleWork: {
      step: 2,
      title: 'A swipeable video feed',
      text: 'The page for choosing an artist was rigid and cold. I built a video feed that puts the artists up front.',
      href: '#part-1',
    },
  },
}

export const ThreeSteps: Story = {
  args: {
    title: 'Booking a table',
    steps: ['Pick a time', 'Add guests', 'Confirm'],
    hiddenWork: {
      throughStep: 2,
      title: 'Tables held while you book',
      text: 'What was wrong goes here. What changed goes here.',
      href: '#example-hold',
    },
    visibleWork: {
      step: 1,
      title: 'A calendar of free times',
      text: 'What was wrong goes here. What changed goes here.',
      href: '#example-calendar',
    },
  },
}

export const BoxAroundEveryStep: Story = {
  args: {
    title: 'Booking a table',
    steps: ['Pick a time', 'Add guests', 'Leave a note', 'Confirm'],
    hiddenWork: {
      throughStep: 4,
      title: 'Tables held while you book',
      text: 'What was wrong goes here. What changed goes here.',
      href: '#example-hold-all',
    },
    visibleWork: {
      step: 3,
      title: 'Notes for the kitchen',
      text: 'What was wrong goes here. What changed goes here.',
      href: '#example-notes',
    },
  },
}

export const NothingOnScreen: Story = {
  args: {
    title: 'Booking a table',
    steps: ['Pick a time', 'Add guests', 'Leave a note', 'Confirm'],
    hiddenWork: {
      throughStep: 2,
      title: 'Tables held while you book',
      text: 'What was wrong goes here. What changed goes here.',
      href: '#example-hold-only',
    },
  },
}
