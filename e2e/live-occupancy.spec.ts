import { test, expect, DEMO_NOW } from "./fixtures.ts";

declare global {
    interface Window {
        __simulator?: { emit(raw: unknown): void };
    }
}

test.describe('OC-09 — live updates from the simulator', () => {
    test('OC-09: the floor plan updates live when the simulator (manual mode) sends an event', async ({ page }) => {
        await page.goto('/?sim=manual');
        await expect(page.getByLabel('D-A.01: Offline')).toBeVisible();

        await page.evaluate((payload) => {
            window.__simulator?.emit(payload);
        }, {
            type: 'occupancy',
            spaceId: 'D-A.01',
            occupied: true,
            at: DEMO_NOW.toISOString(),
        });

        await expect(page.getByLabel('D-A.01: Occupied')).toBeVisible();
    });
});