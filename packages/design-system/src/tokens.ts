export const tones = [
  'paleSlate',
  'dustyGrape',
  'sunflowerGold',
  'porcelain',
  'grapefruitPink',
  'flagRed',
  'black',
  'midnightViolet',
  'magentaBloom',
  'seaGreen',
] as const

export type Tone = (typeof tones)[number]

export const surfaces = ['porcelain', 'paleSlate90', 'dustyGrape90'] as const
export type Surface = (typeof surfaces)[number]

