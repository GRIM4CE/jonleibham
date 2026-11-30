export const STACK_GROUP = 'stack-tab'

export interface StackGroup {
  name: string
  items: string[]
}

export const stackGroups: StackGroup[] = [
  {
    name: 'Frontend',
    items: [
      'TypeScript',
      'React',
      'Vue 2/3',
      'Next.js',
      'Nuxt',
      'Vite',
      'Sass',
      'CSS Modules',
      'CSS Variables',
    ],
  },
  {
    name: 'Systems',
    items: ['Design Systems', 'Storybook', 'Figma', 'Design Tokens'],
  },
  {
    name: 'Quality',
    items: [
      'Vitest',
      'Jest',
      'React Testing Library',
      'Playwright',
      'Cypress',
      'Chromatic',
      'eslint-plugin-jsx-a11y',
      'Lighthouse',
    ],
  },
  {
    name: 'Backend',
    items: ['Node.js', 'Nest.js', 'Rails', 'PostgreSQL', 'GraphQL'],
  },
  {
    name: 'Platform',
    items: ['AWS', 'Docker', 'Kubernetes', 'Helm 3', 'Sentry', 'Datadog'],
  },
]
