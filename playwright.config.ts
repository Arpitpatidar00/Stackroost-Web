import { defineConfig, devices } from '@playwright/test';

/** E2E against the Vite dev server; the Stackroost API is mocked per test (e2e/mockApi.ts). */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'phone', use: { ...devices['iPhone 13'] } },
    // Chrome focuses a link on mouse press and Safari doesn't: tests tagged @chrome cover that.
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      grep: /@chrome/,
    },
  ],
  webServer: {
    command: 'npx next dev --port 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
    env: { NEXT_PUBLIC_API_URL: 'http://api.test', NEXT_DIST_DIR: '.next-e2e' },
  },
});
