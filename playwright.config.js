import { defineConfig } from '@playwright/test';

const url = process.env.LAYERLAB_TEST_URL || 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './tests',
  workers: 2,
  use: {
    baseURL: url,
    reducedMotion: 'reduce',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROME_PATH || undefined },
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 960 } } },
  ],
  webServer: process.env.LAYERLAB_TEST_URL ? undefined : {
    command: 'pnpm preview --host 127.0.0.1 --port 4173 --strictPort',
    url,
  },
});
