export const profile = {
  name: 'Jon Leibham',
  firstName: 'Jon',
  lastName: 'Leibham',
  title: 'Senior Software Engineer',
  titleShort: 'Sr. Software Engineer',
  location: 'Milwaukee, WI · Remote',
  locationShort: 'Milwaukee, WI',
  availability: 'Open to roles',
  positioning:
    'Over 10 years of engineering at national consumer scale. I like turning complicated systems into simple ones.',
  now: 'Looking for my next senior engineering role. Building AI-native side projects on my own hardware.',
  offClock: 'Woodworking, synth building, cooking, my wife and sons.',
  bio: [
    "Greenfield builds, legacy rebuilds, startups, national platforms. I build the monorepos and design systems that hold teams together, and I’m often the one prototyping an idea with product before anyone knows what the answer is.",
    "I’ve owned the component library and the pipeline that ships it, I work with designers to turn a file into a system that holds up, and I push on API contracts until they are fast and shaped for the front end. I work AI-natively, with Claude Code in the loop daily, which puts my time into the decisions instead of the typing.",
  ],
  employers: ['Songfinch', 'RE/MAX', '20+ clients'],
  portrait: {
    src: '/jon-leibham.jpg',
    srcSet: '/jon-leibham.jpg 1x, /jon-leibham@2x.jpg 2x',
    alt: 'Jon Leibham',
  },
  resume: '/jon-leibham-resume.pdf',
  links: {
    email: 'mailto:jleibham@gmail.com',
    linkedin: 'https://www.linkedin.com/in/jonleibham',
    github: 'https://github.com/GRIM4CE',
    masterdev: 'https://master.dev/u/grimace/',
    storybook: 'https://storybook.jonleibham.com/',
  },
} as const

export const metrics = [
  { value: '1.7', unit: 'M', label: 'Daily page views — RE/MAX' },
  { value: '80', unit: '%', label: 'Smaller bundle size — RE/MAX' },
  { value: '2', unit: 'x', label: 'Product conversion — Songfinch' },
  { value: '40', unit: '%+', label: 'Higher AOV — Songfinch' },
] as const
