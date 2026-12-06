import { defineConfig, devices } from '@playwright/test';

/**
 * E2E runs in Amsterdam time with a fixed clock (see e2e/fixtures.ts), so
 * booking slots (D9) and the heatmap window (D12) do not depend on when the
 * suite runs.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:5173',
    timezoneId: 'Europe/Amsterdam',
    locale: 'nl-NL',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
