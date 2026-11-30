import type { Preview } from '@storybook/react-vite'
import '@jonleibham/design-system/tokens.css'
import { dossierDark } from './theme'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    docs: {
      theme: dossierDark,
    },

    backgrounds: {
      options: {
        ground: { name: 'Ground', value: '#1a0f16' },
        raised: { name: 'Raised', value: '#241521' },
        surface: { name: 'Surface', value: '#2e1d26' },
      },
    },

    a11y: {
      test: 'todo'
    }
  },

  initialGlobals: {
    backgrounds: { value: 'ground' },
  },
};

export default preview;