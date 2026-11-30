import { create } from 'storybook/theming'

export const dossierDark = create({
  base: 'dark',

  brandTitle: 'Jon Leibham',
  brandUrl: 'https://jonleibham.com/',
  brandTarget: '_self',

  appBg: '#1a0f16',
  appContentBg: '#1a0f16',
  appPreviewBg: '#1a0f16',
  appBorderColor: 'rgba(184, 184, 209, 0.18)',
  appBorderRadius: 12,

  barBg: '#241521',
  barSelectedColor: '#ffc145',
  barTextColor: '#b8b8d1',

  colorPrimary: '#ffc145',
  colorSecondary: '#ffc145',
  textColor: '#fffffb',
  textInverseColor: '#1a0f16',
  textMutedColor: '#b8b8d1',

  inputBg: '#2e1d26',
  inputBorder: 'rgba(184, 184, 209, 0.18)',
  inputTextColor: '#fffffb',
})
