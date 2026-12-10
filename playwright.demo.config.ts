import { defineConfig, devices } from '@playwright/test';
import baseConfig from './playwright.config.ts';

/**
 * Records the README demo video; not part of the test suite.
 * Run with `npm run demo:record` (needs ffmpeg for the GIF step).
 */
export default defineConfig({
  ...baseConfig,
  testMatch: '**/*.demo.ts',
  fullyParallel: false,
  retries: 0,
  outputDir: 'test-results/demo',
  use: {
    ...baseConfig.use,
    viewport: { width: 1280, height: 490 },
    video: { mode: 'on', size: { width: 1280, height: 490 } },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 490 } } }],
});
