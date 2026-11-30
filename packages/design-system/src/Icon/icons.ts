export const iconNames = [
  'home',
  'layoutGrid',
  'briefcase',
  'user',
  'search',
  'arrowLeft',
  'arrowUpRight',
  'chevronRight',
  'download',
  'share',
  'graduationCap',
  'linkedin',
  'github',
  'storybook',
] as const

export type IconName = (typeof iconNames)[number]
