import { defineConfig, devices } from '@playwright/test';

const frontend = 'http://127.0.0.1:8787';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  timeout: 45_000,
  reporter: 'list',
  use: {
    ...devices['iPhone 13'],
    browserName: 'chromium',
    baseURL: frontend,
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
  },
  webServer: {
    command: 'node tests/e2e/start-workers.mjs',
    url: frontend + '/api/catalog/categories',
    timeout: 120_000,
  },
});
