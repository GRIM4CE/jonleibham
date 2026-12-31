import type { Meta, StoryObj } from '@storybook/react-vite'
import { BeforeAfter } from './BeforeAfter'

const meta = {
  title: 'Components/BeforeAfter',
  component: BeforeAfter,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Two small stacks of boxes that show where something lived, and where it',
          'lives now.',
          '',
          'Keep the same names on both sides where the thing is the same, so the eye can',
          'find what moved. Color is never the only signal: at risk is also dashed, safe',
          'is also solid, and the caption says it in words.',
          '',
          '**It lays itself out from its own width, not the window.** From 560px the',
          'sides sit next to each other. Below that, Before sits above After.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'The accessible name of the `<figure>`: what the two sides compare.',
      table: { type: { summary: 'string' } },
    },
    before: {
      control: false,
      description:
        'One or two rows of one or two boxes, and a caption. A box can hold one inner item, ' +
        'marked `atRisk` or `safe`. Two rows get a two-way arrow between them.',
      table: { type: { summary: 'BeforeAfterSide' } },
    },
    after: {
      control: false,
      description: 'The same shape as `before`.',
      table: { type: { summary: 'BeforeAfterSide' } },
    },
    className: {
      control: false,
      description: 'All outer spacing. The component sets none.',
      table: { type: { summary: 'string' }, defaultValue: { summary: "''" } },
    },
  },
} satisfies Meta<typeof BeforeAfter>

export default meta
type Story = StoryObj<typeof meta>

export const SavedProgress: Story = {
  args: {
    label: 'Where a customer’s progress was saved',
    before: {
      rows: [[{ name: 'One browser', holds: { name: 'Saved progress', state: 'atRisk' } }]],
      caption: 'One copy on one device, easy to corrupt.',
    },
    after: {
      rows: [
        [{ name: 'Phone' }, { name: 'Laptop' }],
        [{ name: 'Backend', holds: { name: 'Saved progress', state: 'safe' } }],
      ],
      caption: 'One safe copy, open from any device.',
    },
  },
}
