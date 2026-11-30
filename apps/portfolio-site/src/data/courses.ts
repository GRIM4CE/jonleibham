export interface Course {
  title: string
  instructor: string
  url: string
}

export const courses: Course[] = [
  {
    title: 'Practical AI Agent Workflows',
    instructor: 'Sabrina Goldfarb',
    url: 'https://master.dev/courses/ai-agent-workflows/',
  },
  {
    title: 'Own Your AI Stack with Local Models',
    instructor: 'Web Dev Simplified',
    url: 'https://master.dev/courses/local-ai/',
  },
  {
    title: 'Applied AI Engineering Fundamentals',
    instructor: 'Scott Moss',
    url: 'https://master.dev/courses/ai-engineering/',
  },
  {
    title: 'Claude Code',
    instructor: 'Lydia Hallie',
    url: 'https://master.dev/courses/claude-code/',
  },
]
