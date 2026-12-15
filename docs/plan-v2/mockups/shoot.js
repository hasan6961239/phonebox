// Takes the PNGs of the plan-v2 mockups: node shoot.js [name ...]  (needs Playwright with Chromium)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2)
    : fs.readdirSync(__dirname).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
  const browser = await chromium.launch();
  for (const name of names) {
    const wide = name.startsWith('settings');
    const page = await browser.newPage({ viewport: { width: wide ? 1360 : 760, height: wide ? 1000 : 560 }, deviceScaleFactor: 2 });
    const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('file://' + path.join(__dirname, name + '.html') + '?still');
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
    await page.locator('.board').screenshot({ path: path.join(__dirname, '..', name + '.png') });
    console.log(name, errors.length ? errors : 'ok'); await page.close();
  }
  await browser.close();
})();
