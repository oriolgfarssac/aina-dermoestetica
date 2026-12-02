import { defineConfig, devices } from '@playwright/test';

const origin = 'http://127.0.0.1:4321';
const installedChrome = process.env.PLAYWRIGHT_CHROME;
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  reporter: 'list',
  use: { baseURL: origin, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: installedChrome || undefined } },
    ...(process.env.PLAYWRIGHT_CROSS_BROWSER === '1' ? [
      { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
      { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    ] : []),
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4321',
    url: origin,
    reuseExistingServer: !process.env.CI,
  },
});
