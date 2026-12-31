import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProjectDetail } from './ProjectDetail'
import { findWork } from '../../data/projects'

const meta = {
  title: 'Screens/ProjectDetail',
  component: ProjectDetail,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'The case for one project.',
          '',
          'One of these is rendered for every item in the index, all into the same',
          'document, and `:target` reveals whichever the URL names. That is what gives',
          'each project a real, shareable address (`/#p-recipe-book`) and makes the',
          "browser's back button return to the index — with no client bundle.",
          '',
          '**The links do not navigate here.** Back, share and the tab bar all point at',
          'hashes that `App.module.css` resolves, and those rules are not in Storybook.',
          'Clicking them in isolation does nothing. That is the isolation, not a bug.',
          '',
          'The three facts and the action row are all data-driven: a project with',
          'neither a live nor a source link renders a standing note instead of buttons.',
          'See the `PrivateBuild` story.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    project: {
      control: false,
      description:
        'The record to render, straight from `data/projects.ts`. Its `links`, ' +
        '`stack` and category all drive what appears.',
      table: { type: { summary: 'Project' } },
    },
  },
} satisfies Meta<typeof ProjectDetail>

export default meta
type Story = StoryObj<typeof meta>

/** A full record: both links present, so the action row shows both buttons. */
export const Default: Story = {
  args: {
    project: findWork('recipe-book')!,
  },
}

/**
 * `links: {}` — no live site and no source. The action row collapses to a note
 * rather than rendering an empty well.
 */
export const PrivateBuild: Story = {
  args: {
    project: findWork('stonk')!,
  },
}

/** A utility. Same screen, with a different category label. */
export const Utility: Story = {
  args: {
    project: findWork('transcribe')!,
  },
}
