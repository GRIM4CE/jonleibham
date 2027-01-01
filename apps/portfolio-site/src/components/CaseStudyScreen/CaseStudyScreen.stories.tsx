import type { Meta, StoryObj } from '@storybook/react-vite'
import { CaseStudyScreen } from './CaseStudyScreen'
import { caseStudies } from '../../data/caseStudies'

const meta = {
  title: 'Screens/CaseStudyScreen',
  component: CaseStudyScreen,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'The story of one piece of team work: the result, a diagram of the whole flow or a',
          'list of the parts, then a part for each piece of work, with the problem, what',
          'changed, the trade-off and the outcome. A part can hold steps that share one',
          'trade-off and one outcome.',
          '',
          'Unlike a project, a case study is a separate static page with its own address,',
          'title and description, so a shared link shows its own name.',
          '',
          '**The maps are still here.** On the site, a script lets a reader drag and zoom',
          'them. Storybook shows what the page has without it.',
          '',
          '**The links leave the story.** Back and share point at addresses on the',
          'portfolio, which do not exist in Storybook.',
        ].join('\n'),
      },
    },
    viewport: {
      options: {
        phone: { name: 'Phone', styles: { width: '390px', height: '844px' } },
        desk: { name: 'Desktop (768+)', styles: { width: '1100px', height: '900px' } },
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    study: {
      control: false,
      description: 'The record to render, straight from `data/caseStudies.ts`.',
      table: { type: { summary: 'CaseStudy' } },
    },
  },
  args: { study: caseStudies[0] },
} satisfies Meta<typeof CaseStudyScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Desktop: Story = {
  globals: { viewport: { value: 'desk' } },
}

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
}

export const MapSearch: Story = {
  args: { study: caseStudies[1] },
}

export const MapSearchPhone: Story = {
  args: { study: caseStudies[1] },
  globals: { viewport: { value: 'phone' } },
}
