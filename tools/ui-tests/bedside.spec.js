const { test, expect } = require('@playwright/test');

// Bedside mode (plan v2, Feature switches › Bedside mode): the clock and the weather take over while the computer's
// session is locked, and go when it unlocks; off, the panel never shows them.
async function boot(page, features) {
  await page.goto('/panel/');
  await page.evaluate(async (features) => {
    localStorage.clear();
    const c = await (await fetch('/api/settings')).json();
    c.display.language = 'ar';
    c.features = features;
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
  }, features);
  await page.goto('/panel/');
  await expect.poll(() => page.evaluate(async () => !!(await import('/panel/main.js')).D.state)).toBe(true);
}
const lock = (page, locked) => page.evaluate(async (locked) => {
  const m = await import('/panel/main.js');
  clearInterval(window.__lockTimer);
  window.__lockTimer = setInterval(() => { if (m.D.state) m.D.state.sessionLocked = locked; }, 50);
}, locked);

test('the bedside clock comes with the lock and goes with the unlock', async ({ page }) => {
  await boot(page, {});
  await expect(page.locator('#bedside')).toHaveCount(0);
  await lock(page, true);
  await expect(page.locator('#bedside')).toBeVisible();
  await expect(page.locator('#bedside .bs-time')).toHaveText(/^\d{1,2}:\d{2}/);
  await expect(page.locator('#bedside .bs-pc')).toContainText('مقفول');
  await expect(page.locator('#bedside .bs-pager span')).toHaveCount(2);
  await lock(page, false);
  await expect(page.locator('#bedside')).toBeHidden();
});

test('with the switch off the bedside clock never shows', async ({ page }) => {
  await boot(page, { bedside: false });
  await lock(page, true);
  await page.waitForTimeout(2500);
  await expect(page.locator('#bedside')).toHaveCount(0);
});
