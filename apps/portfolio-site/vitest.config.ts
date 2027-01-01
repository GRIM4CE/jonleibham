/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';

const browserTests = 'src/**/*.browser.test.ts';

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'portfolio-site',
          environment: 'node',
          include: ['src/**/*.test.ts'],
          exclude: [browserTests],
        },
      },
      {
        extends: true,
        optimizeDeps: {
          include: ['react', 'react-dom/server', 'react/jsx-dev-runtime'],
        },
        test: {
          name: 'portfolio-site-browser',
          include: [browserTests],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
