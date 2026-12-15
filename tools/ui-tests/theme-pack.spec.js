// The theme pack: palettes that draw on the default (dark) or the white look. body[data-theme] keeps the base look, so
// every rule written for it still applies; <html data-palette> carries the palette, and its accent stands in for the
// stock teal unless the user chose a colour of their own.
const { test, expect } = require('@playwright/test');

async function show(page, display) {
  await page.goto('/panel/style.css');
  await page.evaluate((display) => {
    localStorage.clear();
    localStorage.setItem('pb-demo-config', JSON.stringify({ night: { enabled: false }, shortcuts: [],
      display: { idleReturnSec: 0, ...display },
      pages: [{ id: 'theme', title: 'Theme', widgets: [
        { id: 'cpu', type: 'stat', x: 0, y: 0, w: 4, h: 3, options: { metric: 'cpu' } },
      ] }] }));
  }, display);
  await page.goto('/panel/');
  await expect(page.locator('.w-stat').first()).toBeVisible();
}

const cssVar = (page, name) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

test('a dark palette keeps the default look underneath and brings its own colours and accent', async ({ page }) => {
  await show(page, { theme: 'nord' });
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'nord');
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'default');
  expect(await cssVar(page, '--bg')).toBe('#2E3440');
  expect(await cssVar(page, '--accent')).toBe('rgb(136, 192, 208)');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(46, 52, 64)');
});

test('a light palette draws on the white look', async ({ page }) => {
  await show(page, { theme: 'paper' });
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'white');
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'paper');
  expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe('rgb(27, 26, 23)');
});

test('an accent chosen by the user wins over the palette accent', async ({ page }) => {
  await show(page, { theme: 'dracula', accent: '#ff0000' });
  expect(await cssVar(page, '--accent')).toBe('rgb(255, 0, 0)');
});

test('a built-in theme leaves no palette behind', async ({ page }) => {
  await show(page, { theme: 'graphite' });
  await expect(page.locator('body')).toHaveAttribute('data-theme', 'graphite');
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-palette'))).toBe(false);
});
