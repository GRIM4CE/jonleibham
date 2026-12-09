export interface Course {
  title: string
  instructor: string
  url: string
}

export const courses: Course[] = [
  {
    title: 'The Agentic Engineering Playbook',
    instructor: 'Steve Kinney',
    url: 'https://master.dev/workshops/ai-playbook/',
  },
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
]
