const { test, expect } = require('@playwright/test');

// The fork's new widgets and guards (widgets/v2.js, v2-guards.js, tools/v2/widgets.py): their small pure helpers, that
// every widget draws without an error on the demo, and the picker that follows the feature switches.

test('the helpers of the new widgets', async ({ page }) => {
  await page.goto('/panel/');
  const out = await page.evaluate(async () => {
    const v2 = await import('/panel/widgets/v2.js');
    const g = await import('/panel/v2-guards.js');
    const seen = {};
    const providers = [{ id: 'claude', limits: [{ label: 'Weekly', percent: 96, resetsAt: 5 }, { label: '5-hour', percent: 81, resetsAt: 7 }, { label: 'Other', percent: 10 }] },
      { id: 'codex', limits: [{ label: 'Weekly', percent: 99 }] }];
    const first = g.dueAlerts(providers, seen);
    const again = g.dueAlerts(providers, seen);
    const day = (n) => { const d = new Date(2026, 11, 16); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
    return {
      alerts: first.map((a) => a.label + ':' + a.level), again: again.length,
      risky: [g.RISKY.test('rm -rf build'), g.RISKY.test('git push --force origin main'), g.RISKY.test('npm test'), g.RISKY.test('git push origin main')],
      pin: g.pinHash('1234') === g.pinHash('1234') && g.pinHash('1234') !== g.pinHash('4321'),
      ayah: [v2.ayahNumber(new Date(2026, 0, 1)), v2.ayahNumber(new Date(2026, 11, 31))].every((n) => n >= 1 && n <= 6236),
      sameDay: v2.ayahNumber(new Date(2026, 5, 1, 1)) === v2.ayahNumber(new Date(2026, 5, 1, 23)),
      dust: [v2.dustLevel(20), v2.dustLevel(120), v2.dustLevel(300), v2.dustLevel(900), v2.dustLevel(null)],
      sea: [v2.seaState(0.2), v2.seaState(1), v2.seaState(2), v2.seaState(3)],
      digits: v2.easternDigits('10:45'),
      streak: [v2.streak([day(0), day(1), day(2)], new Date(2026, 11, 16)), v2.streak([day(1), day(2)], new Date(2026, 11, 16)), v2.streak([day(2)], new Date(2026, 11, 16))],
      bytes: v2.bytes(1536),
      occasions: v2.occasions(new Date(2026, 11, 16)).map((o) => o.days),
    };
  });
  expect(out.alerts).toEqual(['Weekly:95', '5-hour:80']);
  expect(out.again).toBe(0);
  expect(out.risky).toEqual([true, true, false, false]);
  expect(out.pin).toBe(true);
  expect(out.ayah).toBe(true);
  expect(out.sameDay).toBe(true);
  expect(out.dust).toEqual(['low', 'medium', 'high', 'severe', null]);
  expect(out.sea).toEqual(['calm', 'slight', 'moderate', 'rough']);
  expect(out.digits).toBe('١٠:٤٥');
  expect(out.streak).toEqual([3, 2, 0]);
  expect(out.bytes).toMatch(/^1\.5 KB$|^2 KB$/);
  // soonest first, every one within a Hijri year
  expect(out.occasions).toEqual([...out.occasions].sort((a, b) => a - b));
  expect(out.occasions.every((n) => n >= 0 && n <= 400)).toBe(true);
});

test('every new widget draws on the demo without an error, in Arabic', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/panel/');
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('pb-demo-config'))).toBe(true);
  const count = await page.evaluate(async () => {
    const lb = (await (await fetch('../widgets.json')).json()).filter((w) => w.fork === 'v2');
    const c = JSON.parse(localStorage.getItem('pb-demo-config'));
    c.features = Object.fromEntries(window.PB_FEATURES.list.map((f) => [f.id, true]));
    c.display = { ...(c.display || {}), language: 'ar' };
    c.pages = lb.map((w) => ({ id: w.type, title: w.name, enabled: true, widgets: [{ id: w.type, type: w.type, x: 0, y: 0, w: w.w, h: w.h, options: Object.fromEntries((w.options || []).map((o) => [o.key, o.default])) }] }));
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
    return lb.length;
  });
  expect(count).toBeGreaterThanOrEqual(49);
  await page.reload();
  await expect(page.locator('#dots i')).toHaveCount(count);
  await page.waitForTimeout(1500);
  // nothing says "Unknown widget" and no conditional part leaked in as the text "null"
  const bad = await page.evaluate(() => [...document.querySelectorAll('.w.lb')].filter((w) => /\bnull\b|undefined|Unknown widget/.test(w.textContent)).map((w) => w.className));
  expect(bad).toEqual([]);
  expect(await page.locator('.w.lb').count()).toBe(count);
  expect(errors).toEqual([]);
});

test('the picker shows a new widget only while its switch is on, and hides the unused ones', async ({ page }) => {
  await page.goto('/panel/');
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('pb-demo-config'))).toBe(true);
  const seed = (features) => page.evaluate((features) => {
    const c = JSON.parse(localStorage.getItem('pb-demo-config'));
    c.features = features;
    c.pages = [{ id: 'p', title: 'P', widgets: [] }];
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
  }, features);
  await seed({ sleepSounds: false, hideUnusedWidgets: true });
  await page.goto('/settings/#pages');
  await expect(page.locator('#palette .pal').first()).toBeVisible();
  await expect(page.locator('#palette .pal[data-type="lb-sleep-sounds"]')).toHaveCount(0);
  await expect(page.locator('#palette .pal[data-type="mqtt"]')).toHaveCount(0);
  await expect(page.locator('#palette .pal[data-type="lb-qr"]')).toHaveCount(1); // QR code is on by default
  await page.goto('/panel/');
  await seed({ sleepSounds: true, hideUnusedWidgets: false });
  await page.goto('/settings/#pages');
  await expect(page.locator('#palette .pal[data-type="lb-sleep-sounds"]')).toHaveCount(1);
  await expect(page.locator('#palette .pal[data-type="mqtt"]')).toHaveCount(1);
});
