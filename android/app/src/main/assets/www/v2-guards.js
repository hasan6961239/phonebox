// Plan v2 guards and alerts on the phone (hasan6961239 fork):
//  - PIN for sensitive actions (Feature switches › PIN for sensitive actions): asked before a power command (shut down,
//    restart, hibernate) and before allowing a risky command or "always allow". The PIN is made on the phone the first
//    time it is asked for and kept there (a hash in localStorage); it is a guard against a passer-by, not a lock.
//  - Usage alerts (Feature switches › Usage alerts at 80 % and 95 %): a chime and a spoken line when a Claude limit
//    crosses 80 % or 95 %, with the time until it resets; once per limit and window.
import { D, api, bridge, cfg, chime, h, online, t } from './main.js';

const feature = (id) => window.pbFeature?.(cfg, id) === true;
const PIN_KEY = 'pb-v2-pin';

/** FNV-1a: enough for a PIN kept on the phone (WebCrypto is missing on an http page in older WebViews). */
export function pinHash(pin) {
  let x = 0x811c9dc5;
  for (const c of 'phonebox:' + pin) { x ^= c.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16);
}

/** A command that can do damage: deleting, force-pushing, formatting, shutting down. */
export const RISKY = /\brm\s+-[a-z]*r|\bgit\s+push\b.*(--force|-f\b)|\bgit\s+reset\s+--hard|\bdel\s+\/[sq]|\bformat\s+[a-z]:|\bshutdown\b|\bdrop\s+(table|database)\b|\bmkfs\b|Remove-Item\b.*-Recurse/i;

let open = null;
/** Resolves true when the PIN was typed right (or the switch is off), false when cancelled. */
export function pinOk(reasonKey = 'v2.pin.reason') {
  if (!feature('pinLock')) return Promise.resolve(true);
  if (open) return open;
  const saved = localStorage.getItem(PIN_KEY);
  open = new Promise((resolve) => {
    const input = h('input', 'v2-pin-in');
    input.type = 'password'; input.inputMode = 'numeric'; input.autocomplete = 'off'; input.maxLength = 8;
    const msg = h('p', 'v2-pin-msg', t(saved ? reasonKey : 'v2.pin.create'));
    const ok = h('button', 'v2-pin-ok', t('v2.pin.ok'));
    const cancel = h('button', 'v2-pin-cancel', t('v2.pin.cancel'));
    const box = h('div', 'v2-pin', h('div', 'v2-pin-card', h('h3', null, '🔒'), msg, input, h('div', 'v2-pin-row', cancel, ok)));
    box.id = 'v2Pin';
    let first = null;
    const done = (v) => { box.remove(); open = null; resolve(v); };
    ok.onclick = () => {
      const pin = input.value.trim();
      if (!/^\d{4,8}$/.test(pin)) { msg.textContent = t('v2.pin.digits'); return; }
      if (!saved) {
        if (first === null) { first = pin; input.value = ''; msg.textContent = t('v2.pin.again'); return; }
        if (first !== pin) { first = null; input.value = ''; msg.textContent = t('v2.pin.mismatch'); return; }
        localStorage.setItem(PIN_KEY, pinHash(pin));
        done(true);
        return;
      }
      if (pinHash(pin) === saved) done(true);
      else { input.value = ''; msg.textContent = t('v2.pin.wrong'); try { bridge?.buzz?.('[0,80,60,80]'); } catch (_) {} }
    };
    cancel.onclick = () => done(false);
    input.onkeydown = (e) => { if (e.key === 'Enter') ok.click(); };
    document.body.append(box);
    setTimeout(() => input.focus(), 50);
  });
  return open;
}

// ---------------------------------------------------------------- usage alerts
const ALERT_KEY = 'pb-v2-usage-alerts';
/** The alerts due for these providers: a limit at or over 80 % or 95 % not yet announced in its window. */
export function dueAlerts(providers, seen, levels = [95, 80]) {
  const due = [];
  for (const p of providers || []) {
    if (p.id !== 'claude') continue;
    for (const l of p.limits || []) {
      const level = levels.find((x) => (l.percent || 0) >= x);
      if (!level) continue;
      const key = `${p.id}|${l.label}|${level}|${l.resetsAt || ''}`;
      if (seen[key]) continue;
      // 95 % announced makes the 80 % of the same window old news
      for (const lower of levels.filter((x) => x < level)) seen[`${p.id}|${l.label}|${lower}|${l.resetsAt || ''}`] = 1;
      seen[key] = 1;
      due.push({ label: l.label, level, resetsAt: l.resetsAt });
    }
  }
  return due;
}

let first = true;
export function checkUsageAlerts() {
  if (!feature('usageAlerts') || !D.quotas?.providers) return;
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(ALERT_KEY) || '{}'); } catch (_) {}
  const due = dueAlerts(D.quotas.providers, seen);
  try { localStorage.setItem(ALERT_KEY, JSON.stringify(Object.fromEntries(Object.entries(seen).slice(-60)))); } catch (_) {}
  // the first reading after the panel starts only marks what is already over: no chime for old news
  if (first) { first = false; return; }
  for (const a of due) {
    const left = a.resetsAt ? Math.max(0, Math.round((a.resetsAt - Date.now()) / 60_000)) : null;
    const line = t('v2.usage.alert', { level: a.level, label: a.label }) + (left != null ? ' ' + t('v2.usage.resets', { h: Math.floor(left / 60), m: left % 60 }) : '');
    try { chime(0.8, true); } catch (_) {}
    try { bridge?.speakHaVoice?.(line, document.documentElement.lang || ''); } catch (_) {}
    window.dispatchEvent(new CustomEvent('pb-usage-alert', { detail: line }));
  }
}

// ---------------------------------------------------------------- cloud alerts (Feature switches › Cloud alerts)
// Cloudflare requests and Netlify build minutes at 80 % and 95 % of their limit: the same chime and spoken line, once per
// meter and period. Read from the agent's last reading every 10 minutes while the computer is there.
const CLOUD_KEY = 'pb-v2-cloud-alerts';
let cloudNext = 0, cloudFirst = true;
/** The alerts due for these services' meters, as dueAlerts does for Claude's limits. */
export function dueCloudAlerts(services, seen, levels = [95, 80]) {
  const due = [];
  for (const svc of services || []) for (const m of svc.meters || []) {
    if (!(m.limit > 0) || m.kind === 'sites') continue;
    const pct = (m.used / m.limit) * 100;
    const level = levels.find((x) => pct >= x);
    if (!level) continue;
    const key = `${svc.id}|${m.kind}|${level}|${m.resetsAt || ''}`;
    if (seen[key]) continue;
    for (const lower of levels.filter((x) => x < level)) seen[`${svc.id}|${m.kind}|${lower}|${m.resetsAt || ''}`] = 1;
    seen[key] = 1;
    due.push({ name: svc.name, kind: m.kind, level });
  }
  return due;
}
export async function checkCloudAlerts() {
  if (!feature('cloudAlerts') || online === false || Date.now() < cloudNext) return;
  cloudNext = Date.now() + 10 * 60_000;
  let d;
  try { d = await api('/cloud-usage', 'GET', 8000); } catch (_) { return; }
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(CLOUD_KEY) || '{}'); } catch (_) {}
  const due = dueCloudAlerts(d?.services, seen);
  try { localStorage.setItem(CLOUD_KEY, JSON.stringify(Object.fromEntries(Object.entries(seen).slice(-60)))); } catch (_) {}
  if (cloudFirst) { cloudFirst = false; return; }
  for (const a of due) {
    const line = t('v2.cloud.alert', { name: a.name, what: t(a.kind === 'build-minutes' ? 'v2.ov.cloud.minutes' : 'v2.ov.cloud.requests'), level: a.level });
    try { chime(0.8, true); } catch (_) {}
    try { bridge?.speakHaVoice?.(line, document.documentElement.lang || ''); } catch (_) {}
    window.dispatchEvent(new CustomEvent('pb-usage-alert', { detail: line }));
  }
}

// ---------------------------------------------------------------- battery heat (Feature switches › Battery heat alert)
// A phone that lives on its charger by the bed: above 42 °C while charging, a chime and a line, at most once an hour.
let heatAt = 0, heatNext = 0;
export function checkBatteryHeat() {
  if (!feature('batteryHeat') || !bridge?.battery || Date.now() < heatNext) return;
  heatNext = Date.now() + 60_000;
  let b;
  try { b = JSON.parse(bridge.battery() || '{}'); } catch (_) { return; }
  if (!b || !b.plugged || !(b.temp >= 42) || Date.now() - heatAt < 3_600_000) return;
  heatAt = Date.now();
  const line = t('v2.heat.alert', { temp: Math.round(b.temp) });
  try { chime(0.8, true); } catch (_) {}
  window.dispatchEvent(new CustomEvent('pb-usage-alert', { detail: line }));
}
