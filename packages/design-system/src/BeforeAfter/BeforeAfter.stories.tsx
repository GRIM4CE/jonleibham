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
          'sides sit next to each other at the same height, with any spare space between the',
          'boxes. Below that, Before sits above After.',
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
        'One or two rows of one or two boxes, and a caption. A box can hold one or two inner ' +
        'items, each marked `atRisk` or `safe`. Two rows need an `arrow`: `down` when things ' +
        'move one way, `both` when they move both ways.',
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
}
