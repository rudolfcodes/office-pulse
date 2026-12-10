import { test, expect, type Page } from '@playwright/test';

/**
 * Plays the README "Try it" steps in manual mode, slowly enough to record.
 * Not part of the test suite: run it with `npm run demo:record`.
 */
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// the same event the README's console `send` helper emits
const send = (page: Page, spaceId: string, occupied: boolean) =>
  page.evaluate(
    ([id, isOccupied]) =>
      window.__simulator!.emit({ type: 'occupancy', spaceId: id, occupied: isOccupied, at: new Date().toISOString() }),
    [spaceId, occupied] as const,
  );

test('README demo: manual mode', async ({ page }) => {
  await page.goto('/?sim=manual');
  // hide dev-server overlays (Vite devtools button) so only the app is recorded
  await page.addStyleTag({ content: 'body > :not(#root) { display: none !important; }' });
  await expect(page.getByLabel('D-A.01: Offline')).toBeVisible();
  await pause(1500);

  for (const id of ['D-A.02', 'D-A.05', 'D-B.03', 'D-B.04', 'D-C.01', 'R-green']) {
    await send(page, id, true);
    await pause(350);
  }
  for (const id of ['D-A.01', 'D-A.03', 'D-A.04', 'D-A.06', 'R-blue']) {
    await send(page, id, false);
    await pause(350);
  }
  await pause(1500);

  // one desk changes live
  await send(page, 'D-A.01', true);
  await expect(page.getByLabel('D-A.01: Occupied')).toBeVisible();
  await pause(2000);
});
