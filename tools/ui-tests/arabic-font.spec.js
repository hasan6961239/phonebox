const { test, expect } = require('@playwright/test');

// Settings › Display › "New Arabic font": Arabic letters use the bundled IBM Plex Sans Arabic (fonts-arabic.css) unless
// the switch is off, and the settings page follows the same switch.
async function withConfig(page, display) {
  await page.goto('/panel/');
  await page.evaluate(async (display) => {
    localStorage.clear();
    const config = await (await fetch('/api/settings')).json();
    Object.assign(config.display, display);
    localStorage.setItem('pb-demo-config', JSON.stringify(config));
  }, display);
}

test('the panel uses the bundled Arabic font unless it is turned off', async ({ page }) => {
  await withConfig(page, { language: 'ar' });
  await page.goto('/panel/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect.poll(() => page.evaluate(() => document.getElementById('arFont').disabled)).toBe(false);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('PB Arabic');
  expect(await page.evaluate(async () => { await document.fonts.load('16px "PB Arabic"', 'م'); return document.fonts.check('16px "PB Arabic"', 'م'); })).toBe(true);

  await withConfig(page, { language: 'ar', arabicFont: false });
  await page.goto('/panel/');
  await expect.poll(() => page.evaluate(() => document.getElementById('arFont').disabled)).toBe(true);
});

test('the settings page has the switch and follows it at once', async ({ page }) => {
  await withConfig(page, { language: 'en' });
  await page.goto('/settings/');
  const box = page.locator('[data-bind="display.arabicFont"]');
  await expect(box).toHaveCount(1);
  await expect(box).toBeChecked();
  await expect.poll(() => page.evaluate(() => document.getElementById('arFont').disabled)).toBe(false);
  await box.evaluate((el) => { el.checked = false; el.dispatchEvent(new Event('change')); });
  expect(await page.evaluate(() => document.getElementById('arFont').disabled)).toBe(true);
});
