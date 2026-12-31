import type { Meta, StoryObj } from '@storybook/react-vite'
import { IndexRow } from './WorkScreen'
import { caseStudies } from '../../data/caseStudies'
import { findWork, projects, type Project } from '../../data/projects'
import styles from './WorkScreen.module.css'

function InIndex({ children }: { children: React.ReactNode }) {
  return <ul className={styles.rows}>{children}</ul>
}

const meta = {
  title: 'Components/IndexRow',
  component: IndexRow,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'A single row on the Work screen, for a case study, a project or a utility.',
          '',
          '`data-cat` carries the categories, and is what the filter rules in',
          '`WorkScreen.module.css` match on.',
          '',
          'The row is one grid across both designs — mobile puts title and year on a',
          'shared baseline with the blurb beneath, desktop spreads the same cells into',
          'Project / Stack / Year columns. That only works if every cell is a direct',
          'child of the grid, so the two wrappers that group them for reading order are',
          '`display: contents`: they exist for the markup, not the layout.',
          '',
          '**The stack is in the markup twice** — one mono line for mobile, real chips for',
          'desktop. Whichever is not in play is `display: none`, so it is out of the',
          'accessibility tree too and exactly one of the two is ever announced.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    project: {
      control: false,
      description:
        'The record to render. Its `accent`, `categories` and `stackLine` ' +
        'all drive presentation.',
      table: { type: { summary: 'Project' } },
    },
  },
  decorators: [
    (Story) => (
      <InIndex>
        <Story />
      </InIndex>
    ),
  ],
} satisfies Meta<typeof IndexRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { project: findWork('recipe-book')! },
}

export const CaseStudy: Story = {
  args: { project: caseStudies[0] },
}

/** A utility. Same row, shorter blurb. */
export const Utility: Story = {
  args: { project: findWork('transcribe')! },
}

/**
 * The three accents, which color the bar beside a row on a phone. `tagVariantFor` does not decide these — `accent` is
 * a field on the project.
 */
export const Accents: Story = {
  args: { project: projects[0] },
  decorators: [],
  render: () => {
    const byAccent = (['gold', 'green', 'grape'] as const)
      .map((accent) => projects.find((p) => p.accent === accent))
      .filter((p): p is Project => Boolean(p))
    return (
      <InIndex>
        {byAccent.map((project) => (
          <IndexRow key={project.id} project={project} />
        ))}
      </InIndex>
    )
  },
}
