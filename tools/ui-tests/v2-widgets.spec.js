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

test('the assistant answers the time and the prayer on the phone, and "allow" answers an approval', async ({ page }) => {
  await page.goto('/panel/');
  const out = await page.evaluate(async () => {
    const v = await import('/panel/widgets/v2-voice.js');
    const g = await import('/panel/v2-guards.js');
    const main = await import('/panel/main.js');
    main.cfg.features = { ...(main.cfg.features || {}), voiceLocal: true, voiceApprove: true };
    main.cfg.weather = { ...(main.cfg.weather || {}), city: 'Misrata', lat: 32.37, lon: 15.09 };
    const seen = {};
    return {
      time: v.localAnswer('قداش الساعة؟', new Date(2026, 11, 16, 9, 5)),
      prayer: v.localAnswer('امتى المغرب', new Date(2026, 11, 16, 9, 5)),
      claude: v.localAnswer('كيف نكتب عرض سعر لزبون جديد في مصراتة؟'),
      allow: v.voiceVerdict('وافق'), deny: v.voiceVerdict('لا ما توافقش'), other: v.voiceVerdict('شنو صار في الجلسة'),
      cloud: g.dueCloudAlerts([{ id: 'netlify', name: 'Netlify', meters: [{ kind: 'build-minutes', used: 290, limit: 300, resetsAt: 1 }, { kind: 'sites', used: 9, limit: 10 }] }], seen).map((a) => a.kind + ':' + a.level),
      cloudAgain: g.dueCloudAlerts([{ id: 'netlify', name: 'Netlify', meters: [{ kind: 'build-minutes', used: 299, limit: 300, resetsAt: 1 }] }], seen).length,
    };
  });
  expect(out.time).toMatch(/9|09/);
  expect(out.prayer).toBeTruthy();
  expect(out.claude).toBeNull();
  expect([out.allow, out.deny, out.other]).toEqual(['allow', 'deny', null]);
  expect(out.cloud).toEqual(['build-minutes:95']);
  expect(out.cloudAgain).toBe(0);
});

test('Arrange the phone this way makes the five destinations and keeps the old pages switched off', async ({ page }) => {
  await page.goto('/panel/');
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('pb-demo-config'))).toBe(true);
  const before = await page.evaluate(() => {
    const c = JSON.parse(localStorage.getItem('pb-demo-config'));
    c.features = { lookV2: true };
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
    return (c.pages || []).length;
  });
  await page.goto('/settings/#s/device/v2Layout');
  await page.locator('#v2LayoutApply').click();
  const pages = await page.evaluate(() => cfg.pages.map((p) => [p.id, p.enabled !== false, p.widgets.length]));
  expect(pages.slice(0, 7).map((p) => p[0])).toEqual(['v2-home', 'v2-bedside', 'v2-assistant', 'v2-ai', 'v2-computer', 'v2-work', 'v2-faith']);
  expect(pages.slice(0, 7).every((p) => p[1] && p[2] > 0)).toBe(true);
  expect(pages.length).toBe(before + 7);
  expect(pages.slice(7).every((p) => !p[1])).toBe(true);
  // every widget fits the 12 × 6 grid without overlapping another
  const overlaps = await page.evaluate(() => cfg.pages.slice(0, 7).flatMap((p) => p.widgets.flatMap((a, i) => p.widgets.slice(i + 1)
    .filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).map((b) => p.id + ':' + a.type + '/' + b.type))
    .concat(p.widgets.filter((w) => w.x + w.w > 12 || w.y + w.h > 6).map((w) => p.id + ':' + w.type))));
  expect(overlaps).toEqual([]);
});

test('a save can be undone, and the Overview lists it under Recent changes', async ({ page }) => {
  await page.goto('/panel/');
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('pb-demo-config'))).toBe(true);
  await page.evaluate(() => {
    const c = JSON.parse(localStorage.getItem('pb-demo-config'));
    c.features = { lookV2: true };
    localStorage.setItem('pb-demo-config', JSON.stringify(c));
  });
  await page.goto('/settings/#s/system/features');
  const box = page.locator('input[data-feature="sleepLog"]');
  const was = await box.isChecked();
  await box.setChecked(!was);
  await page.locator('#save').click();
  await expect(page.locator('#v2Toast')).toBeVisible();
  await page.goto('/settings/#overview');
  await expect(page.locator('.v2-log > div')).toHaveCount(1);
  await page.locator('.v2-log .btn').click();
  await expect.poll(() => page.evaluate(() => window.pbFeature(cfg, 'sleepLog'))).toBe(was);
});
