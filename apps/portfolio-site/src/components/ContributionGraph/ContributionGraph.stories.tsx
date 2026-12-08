import type { Meta, StoryObj } from '@storybook/react-vite'
import { ContributionGraph } from './ContributionGraph'

const meta = {
  title: 'Components/ContributionGraph',
  component: ContributionGraph,
  parameters: {
    docs: {
      description: {
        component: [
          'A year of GitHub contributions as a calendar heatmap, one column per week.',
          '',
          'The data is a snapshot in `data/contributions.json`, written by',
          '`scripts/github-activity.mjs`. The summary line states the date it runs to,',
          'because nothing on a static page can refresh it.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ContributionGraph>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
