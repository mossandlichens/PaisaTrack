import { defineConfig, devices } from '@playwright/test';

// Locally Playwright starts the dev server; in CI, BASE_URL points at the Docker container.
const baseURL = process.env.BASE_URL ?? 'http://localhost:5173';
// Optional: use an installed Chrome instead of Playwright's download (e.g. CHROME_PATH=/usr/bin/google-chrome).
const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const onlyChromium = Boolean(process.env.CHROME_PATH);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }], ['list'], ['json', { outputFile: 'test-results/playwright.json' }]],
  use: {
    baseURL,
    // The suite's default user is in India, so amounts are in rupees. Other regions are tested explicitly.
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions } },
    ...(onlyChromium
      ? [{ name: 'mobile', use: { ...devices['Pixel 7'], launchOptions } }]
      : [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
          { name: 'mobile', use: { ...devices['Pixel 7'] } },
        ]),
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: `http://localhost:5173${process.env.BASE_PATH || '/'}`,
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
