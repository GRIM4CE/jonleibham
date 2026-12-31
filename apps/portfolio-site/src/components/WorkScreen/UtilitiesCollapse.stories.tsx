import type { Meta, StoryObj } from '@storybook/react-vite'
import { UtilitiesCollapse } from './WorkScreen'

const meta = {
  title: 'Components/UtilitiesCollapse',
  component: UtilitiesCollapse,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'The five utilities, folded behind a summary line.',
          '',
          '**Click the header — it opens, with no JavaScript.** The state is a checkbox,',
          'and `WorkScreen.module.css` reveals the rows from `:checked`.',
          '',
          'A checkbox rather than a `<details>`, and that is the whole design. The work',
          'filters have to be able to force this open — selecting "Utilities" or "AI"',
          'shows these rows regardless of the toggle — and CSS cannot reach into a',
          "`<details>` element's open state to do that. A checkbox it can.",
          '',
          'The two summary lines are the preview shown while it is shut, and they are',
          '`aria-hidden`: the same titles sit in the rows below at every state, so',
          'without it each utility would be announced twice.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof UtilitiesCollapse>

export default meta
type Story = StoryObj<typeof meta>

/** As it loads: shut, showing the two preview lines. Click to open. */
export const Default: Story = {}
