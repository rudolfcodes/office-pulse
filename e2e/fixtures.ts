import { test as base } from '@playwright/test';

/** Mon 7 Dec 2026, 10:00 Amsterdam: inside booking hours (D9), same instant as the unit tests. */
export const DEMO_NOW = new Date('2026-12-07T10:00:00+01:00');

/**
 * Every E2E test starts with the browser clock installed at DEMO_NOW (D16).
 * Time keeps flowing from there; use `page.clock.fastForward()` to jump ahead (e.g. OC-07).
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.clock.install({ time: DEMO_NOW });
    await use(page);
  },
});

export { expect } from '@playwright/test';
