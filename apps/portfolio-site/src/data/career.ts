export interface Role {
  company: string
  title: string
  dates: string
  badge: string
  current?: boolean
  proofPoints: string[]
  muted?: boolean
}

export const roles: Role[] = [
  {
    company: 'Songfinch',
    title: 'Senior Software Engineer',
    dates: '2024 to 2026',
    badge: '2.5 yrs',
    proofPoints: [
      'Built the design system every product rebuild shipped on, replacing a patchwork of competing styles with one Figma-synced library.',
      'Built the Vue 3 video feed in a purchase flow rebuild that doubled conversion from 3.5% to 7%, and an add-on flow that raised average order value 40%+.',
    ],
  },
  {
    company: 'RE/MAX',
    title: 'Senior Software Engineer',
    dates: '2018 to 2024',
    badge: '5 yrs',
    proofPoints: [
      'Primary engineer on the Vue/Nuxt to Next.js migration across 1.5M+ listings serving 1.7M daily page views, rebuilding the component library in React.',
      'Led 15+ engineers onto a shared design system. Load time 2s to 0.5s, bundles 80% smaller.',
    ],
  },
  {
    company: 'Freelance',
    title: '',
    dates: '',
    badge: '2015 to 2018',
    muted: true,
    proofPoints: [
      'Websites and app frontends for 20+ U.S. and international clients across fintech, crypto, events and retail, using Angular, Ember, React and Vue.',
    ],
  },
]

export const education = {
  degree: 'BFA, Graphic Design',
  school: 'American Academy of Art, Chicago',
}
