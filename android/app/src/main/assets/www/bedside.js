// Bedside mode (plan v2, Feature switches › Bedside mode): the phone on a stand by the bed. While the computer is on the
// same Wi-Fi the pages show as usual (a "Bedside" page holds its computer widgets); when the computer is locked, asleep,
// off or away for 30 seconds, this full-screen view takes over: the clock with the Gregorian and Hijri dates and the
// next alarm, and, a swipe away, the weather and the prayer times. Both come from the phone itself (the weather from
// Open-Meteo, the prayer times computed offline), so they need no computer. At night the night screen (dim clock)
// covers it as before. Built with textContent only; nothing here reaches the network on its own.
import { $, cfg, D, t, tp, wxDeg, wxText, wxIcon, bridge, online, fmtHM, nightOn, loadWeather, pairedPcs } from './main.js';
import { computePrayerTimes, nextPrayer, resolveCoords } from './widgets/prayer-times.js';

// how long without the computer before the bedside view comes up (Settings › Modes › Bedside, 30 s by default)
const awayMs = () => Math.min(600, Math.max(10, Number(cfg.display?.bedsideAwaySec) || 30)) * 1000;
const PRAYERS = [['fajr', 'Fajr'], ['dhuhr', 'Dhuhr'], ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']];
let root = null;
let shown = false;
let awaySince = 0;
let lockedSince = 0;
let drawnMinute = '';
let peekUntil = 0;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

export const bedsideOn = () => !!window.pbFeature?.(cfg, 'bedside');
/** Whether the bedside clock is showing now (the night screen and AOD can still cover it). */
export const bedsideShown = () => shown;

function build() {
  root = el('div', 'bedside');
  root.id = 'bedside';
  root.hidden = true;
  root.setAttribute('role', 'region');
  const views = el('div', 'bs-views');
  views.append(el('section', 'bs-view bs-clock'), el('section', 'bs-view bs-sky'));
  const pager = el('div', 'bs-pager');
  root.append(el('div', 'bs-top'), views, pager);
  views.addEventListener('scroll', () => {
    const i = Math.round(Math.abs(views.scrollLeft) / Math.max(1, views.clientWidth));
    pager.querySelectorAll('span').forEach((s, k) => s.classList.toggle('on', k === i));
  }, { passive: true });
  root.addEventListener('click', () => { if (root.classList.contains('bs-dark')) { peekUntil = Date.now() + 15_000; root.classList.remove('bs-dark'); } });
  // the way to the app's connection screen (Paste a pairing link, the computers) from above the clock
  if (bridge?.connectionSettings) {
    const link = el('button', 'bs-connect', t('v2.bed.connect'));
    link.type = 'button';
    link.addEventListener('click', (e) => { e.stopPropagation(); try { bridge.connectionSettings(); } catch (_) {} });
    root.append(link);
  }
  document.body.append(root);
}

// The Hijri date (Umm al-Qura) in the panel language, with western digits; nothing when the WebView has no calendar.
function hijri(date) {
  try {
    const lang = document.documentElement.lang || 'en';
    return new Intl.DateTimeFormat(`${lang}-u-ca-islamic-umalqura-nu-latn`, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch (_) { return ''; }
}

function gregorian(date) {
  try {
    const lang = document.documentElement.lang || 'en';
    return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  } catch (_) { return date.toDateString(); }
}

const left = (ms) => {
  const min = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(min / 60), m = min % 60;
  return h ? t('v2.bed.hm', { h, m }) : t('v2.bed.m', { m });
};

export function nextAlarm() {
  if (!bridge?.nextAlarm) return null;
  try { const v = JSON.parse(bridge.nextAlarm() || 'null'); return v && Number.isFinite(v.at) ? new Date(v.at) : null; } catch (_) { return null; }
}

// The prayer settings of a Prayer times widget on the pages, if there is one; the Egyptian method otherwise (the one
// used in Libya).
function prayerOptions() {
  for (const p of cfg.pages || []) for (const w of p.widgets || []) if (w.type === 'prayer-times') return w.options || {};
  return { method: 'egypt' };
}

function drawTop(now) {
  const top = root.querySelector('.bs-top');
  const why = D.state?.sessionLocked === true && online !== false ? 'v2.bed.locked' : 'v2.bed.away';
  const since = why === 'v2.bed.locked' ? lockedSince : awaySince;
  top.replaceChildren(el('span', 'bs-chip', t('v2.bed.title')),
    el('span', 'bs-chip bs-pc', t(why, { time: fmtHM(new Date(since || now.getTime())) })));
}

function drawClock(now) {
  const view = root.querySelector('.bs-clock');
  const alarm = nextAlarm();
  const kids = [el('div', 'bs-time', fmtHM(now)), el('div', 'bs-date', gregorian(now))];
  const h = hijri(now);
  if (h) kids.push(el('div', 'bs-hijri', h));
  if (alarm && alarm.getTime() > now.getTime()) {
    kids.push(el('div', 'bs-alarm', t('v2.bed.alarm', { time: fmtHM(alarm), left: left(alarm.getTime() - now.getTime()) })));
  }
  view.replaceChildren(...kids);
}

function drawSky(now) {
  const view = root.querySelector('.bs-sky');
  const kids = [];
  const w = D.weather;
  const wx = el('div', 'bs-card bs-wx');
  if (w && w.current) {
    const d = w.daily || {};
    wx.append(el('div', 'bs-city', cfg.weather?.city || ''),
      el('div', 'bs-now', `${wxIcon(w.current.weather_code, w.current.is_day)} ${wxDeg(w.current.temperature_2m)}°`),
      el('div', 'bs-desc', wxText(w.current.weather_code)));
    const days = el('div', 'bs-days');
    for (let i = 0; i < 3 && d.time && i < d.time.length; i++) {
      const day = el('div', 'bs-day');
      let name = '';
      try { name = new Intl.DateTimeFormat(document.documentElement.lang || 'en', { weekday: 'short' }).format(new Date(d.time[i] + 'T12:00')); } catch (_) {}
      const hiLo = el('b', '', `${wxDeg(d.temperature_2m_max[i])}° / ${wxDeg(d.temperature_2m_min[i])}°`);
      hiLo.dir = 'ltr';
      day.append(el('span', '', name), hiLo);
      days.append(day);
    }
    wx.append(days);
  } else {
    wx.append(el('div', 'bs-desc', t(w === false ? 'v2.bed.noWeather' : 'v2.bed.loadingWeather')));
  }
  kids.push(wx);
  const coords = resolveCoords(null, cfg.weather);
  const pr = el('div', 'bs-card bs-prayer');
  if (coords) {
    const opts = prayerOptions();
    const next = nextPrayer(now, coords.lat, coords.lon, opts);
    const times = computePrayerTimes(now, coords.lat, coords.lon, opts);
    if (next) {
      pr.append(el('div', 'bs-label', t('v2.bed.nextPrayer')),
        el('div', 'bs-next', `${tp(next.label)} ${fmtHM(next.time)}`),
        el('div', 'bs-in', t('v2.bed.in', { left: left(next.time.getTime() - now.getTime()) })));
    }
    const row = el('div', 'bs-five');
    for (const [key, label] of PRAYERS) {
      const cell = el('div', next && next.key === key && !next.tomorrow ? 'on' : '');
      cell.append(el('span', '', tp(label)), el('b', '', fmtHM(times[key])));
      row.append(cell);
    }
    pr.append(row);
  } else {
    pr.append(el('div', 'bs-desc', t('v2.bed.noPlace')));
  }
  kids.push(pr);
  view.replaceChildren(...kids);
}

function drawPager() {
  const pager = root.querySelector('.bs-pager');
  if (pager.childElementCount) return;
  for (const key of ['v2.bed.viewClock', 'v2.bed.viewSky']) pager.append(el('span', '', t(key)));
  pager.firstChild.classList.add('on');
}

/** Called every second by the panel's tick(): shows, updates or hides the bedside view. */
export function updateBedside(now = new Date()) {
  const locked = D.state?.sessionLocked === true && online !== false;
  if (online === false) { if (!awaySince) awaySince = Date.now(); } else awaySince = 0;
  if (locked) { if (!lockedSince) lockedSince = Date.now(); } else lockedSince = 0;
  const away = awaySince && Date.now() - awaySince >= awayMs();
  // not before the phone has reached a computer once: until then the panel's own "not connected" screen (and its
  // Paste a pairing link) must stay in reach
  if (online === true) { try { localStorage.setItem('pb-ever-connected', '1'); } catch (_) {} }
  const everConnected = !bridge || pairedPcs().length > 0 || localStorage.getItem('pb-ever-connected') === '1';
  const want = bedsideOn() && everConnected && (away || locked);
  if (!want) {
    if (shown) { shown = false; if (root) root.hidden = true; document.body.classList.remove('bedside-on'); }
    return;
  }
  if (!root) build();
  // "While the laptop is locked: screen off" (Settings › Modes › Bedside): a dark screen; a tap shows the clock for 15 s
  const dark = locked && !away && cfg.display?.bedsideLocked === 'off' && Date.now() > peekUntil;
  if (root) root.classList.toggle('bs-dark', dark);
  if (!shown) {
    shown = true;
    drawnMinute = '';
    root.hidden = false;
    root.classList.toggle('bs-dark', dark);
    document.body.classList.add('bedside-on');
    drawPager();
    // the view it opens on: the clock, or the weather and prayer times
    if (cfg.display?.bedsideStart === 'sky') requestAnimationFrame(() => { const v = root.querySelector('.bs-views'); if (v) v.scrollLeft = (document.documentElement.dir === 'rtl' ? -1 : 1) * v.clientWidth; });
    loadWeather(); // the forecast is asked for only while this view is up (PRIVACY.md), from the 14-minute cache if fresh
  }
  const minute = `${now.getHours()}:${now.getMinutes()}|${D.weather ? 1 : 0}|${online}|${locked}`;
  if (minute === drawnMinute) return;
  drawnMinute = minute;
  drawTop(now);
  drawClock(now);
  drawSky(now);
}

/** Whether the panel should keep the weather fresh for the bedside view: only while it is up, like AOD (PRIVACY.md). */
export const bedsideWantsWeather = () => shown && !!cfg.weather?.city && Number.isFinite(cfg.weather?.lat) && Number.isFinite(cfg.weather?.lon);

// Power cut log (Feature switches › Power cut log): the phone on a wall charger notices when the charger stops and
// starts again, which by the bed means the power went and came back. Kept on the phone only (the last 50 cuts, 30
// days), for the morning brief and the Power cuts widget. A USB cable to the computer does not count: the computer
// going to sleep would look like a cut.
const POWER_KEY = 'pb-power-cuts';
let powerAt = 0;
let lastSource = null;
export function powerCuts() {
  try { return JSON.parse(localStorage.getItem(POWER_KEY) || '[]').filter((c) => c && Number.isFinite(c.from)); } catch (_) { return []; }
}
export function trackPower() {
  if (!bridge?.battery || !window.pbFeature?.(cfg, 'powerLog')) { lastSource = null; return; }
  const now = Date.now();
  if (now - powerAt < 10_000) return;
  powerAt = now;
  let b;
  try { b = JSON.parse(bridge.battery() || '{}'); } catch (_) { return; }
  if (!b || typeof b !== 'object') return; // an older app answers null
  const source = b.plugged ? (b.source || 'ac') : '';
  if (lastSource === null) { lastSource = source; return; }
  const cuts = powerCuts();
  if (lastSource !== '' && lastSource !== 'usb' && source === '') cuts.push({ from: now, to: null });
  else if (lastSource === '' && source !== '' && source !== 'usb' && cuts.length && cuts[cuts.length - 1].to === null) cuts[cuts.length - 1].to = now;
  else { lastSource = source; return; }
  lastSource = source;
  const keep = cuts.filter((c) => now - c.from < 30 * 86_400_000).slice(-50);
  try { localStorage.setItem(POWER_KEY, JSON.stringify(keep)); } catch (_) {}
}

// Sleep log (Feature switches › Sleep log): from the night screen coming on in the evening until it goes off in the
// morning, the last 7 nights, on the phone only. A night screen between 06:00 and 18:00 is not a night.
const SLEEP_KEY = 'pb-sleep';
let sleepNight = null;
export function sleepNights() {
  try { return JSON.parse(localStorage.getItem(SLEEP_KEY) || '[]').filter((n) => n && Number.isFinite(n.from) && Number.isFinite(n.to)); } catch (_) { return []; }
}
function trackSleep(now) {
  if (!window.pbFeature?.(cfg, 'sleepLog')) { sleepNight = null; return; }
  const hour = now.getHours();
  if (nightOn === true && sleepNight === null && (hour >= 18 || hour < 6)) sleepNight = now.getTime();
  else if (nightOn !== true && sleepNight !== null) {
    const night = { from: sleepNight, to: now.getTime() };
    sleepNight = null;
    if (night.to - night.from < 2 * 3_600_000 || hour < 4 || hour >= 14) return; // a nap or a look at the phone at night
    const keep = sleepNights().concat(night).slice(-7);
    try { localStorage.setItem(SLEEP_KEY, JSON.stringify(keep)); } catch (_) {}
  }
}

// Sunrise alarm (Feature switches › Sunrise alarm): for the 15 minutes before the phone's next alarm a warm light
// grows over the screen, above the night screen, and the screen brightness rises with it.
const SUNRISE_MS = 15 * 60_000;
let sunriseEl = null;
let sunrisePreview = 0;
/** The Sunrise alarm widget's "try the light": the whole 15 minutes in 20 seconds. */
export function previewSunrise() { sunrisePreview = Date.now(); }
function trackSunrise(now) {
  const preview = sunrisePreview && now.getTime() - sunrisePreview < 20_000;
  const alarm = preview ? new Date(sunrisePreview + 20_000) : window.pbFeature?.(cfg, 'sunriseAlarm') ? nextAlarm() : null;
  const ahead = !alarm ? -1 : preview ? (alarm.getTime() - now.getTime()) * (SUNRISE_MS / 20_000) : alarm.getTime() - now.getTime();
  const on = ahead > 0 && ahead <= SUNRISE_MS;
  if (!on) {
    if (sunriseEl && !sunriseEl.hidden) { sunriseEl.hidden = true; document.body.classList.remove('bs-sunrise'); }
    return;
  }
  if (!sunriseEl) { sunriseEl = el('div', 'bs-sunrise-light'); sunriseEl.id = 'sunrise'; document.body.append(sunriseEl); }
  const level = 1 - ahead / SUNRISE_MS;
  sunriseEl.hidden = false;
  sunriseEl.style.opacity = String(Math.max(0.05, level));
  document.body.classList.add('bs-sunrise');
  try { bridge?.setBrightness?.(Math.max(0.03, level)); } catch (_) {}
}

// Morning brief (Feature switches › Morning brief, on): when the night screen goes off in the morning, a card with the
// weather, the next prayer, the night's power cuts and the Claude Code sessions waiting, read aloud once with the phone's
// text to speech. Made on the phone from what it already has: no request of its own, nothing sent anywhere.
const BRIEF_KEY = 'pb-brief-day';
let wasNight = null;
let briefEl = null;
export function briefLines(now) {
  const lines = [];
  const w = D.weather;
  if (w && w.current) {
    const d = w.daily || {};
    lines.push(t('v2.brief.weather', { desc: wxText(w.current.weather_code), hi: d.temperature_2m_max ? wxDeg(d.temperature_2m_max[0]) : wxDeg(w.current.temperature_2m), lo: d.temperature_2m_min ? wxDeg(d.temperature_2m_min[0]) : wxDeg(w.current.temperature_2m) }));
  }
  const coords = resolveCoords(null, cfg.weather);
  if (coords) {
    const next = nextPrayer(now, coords.lat, coords.lon, prayerOptions());
    if (next) lines.push(t('v2.brief.prayer', { name: tp(next.label), time: fmtHM(next.time) }));
  }
  if (window.pbFeature?.(cfg, 'powerLog')) {
    const since = now.getTime() - 12 * 3_600_000;
    const cuts = powerCuts().filter((c) => c.from >= since);
    if (cuts.length) {
      const min = Math.round(cuts.reduce((sum, c) => sum + ((c.to || now.getTime()) - c.from), 0) / 60_000);
      lines.push(t('v2.brief.power', { n: cuts.length, min }));
    } else lines.push(t('v2.brief.noPower'));
  }
  const sessions = (D.work?.sessions || []).filter((x) => x.status === 'waiting');
  if (sessions.length) lines.push(t('v2.brief.waiting', { n: sessions.length }));
  return lines;
}
export function showBrief(now) {
  const lines = briefLines(now);
  if (!lines.length) return;
  if (!briefEl) {
    briefEl = el('div', 'bs-brief');
    briefEl.id = 'morningBrief';
    briefEl.addEventListener('click', () => { briefEl.hidden = true; });
    document.body.append(briefEl);
  }
  const hello = t(now.getHours() < 12 ? 'v2.brief.morning' : 'v2.brief.hello');
  const card = el('div', 'bs-brief-card');
  card.append(el('h2', '', hello), ...lines.map((l) => el('p', '', l)), el('small', '', t('v2.brief.tap')));
  briefEl.replaceChildren(card);
  briefEl.hidden = false;
  try { bridge?.speakHaVoice?.([hello, ...lines].join('. ').slice(0, 600), document.documentElement.lang || ''); } catch (_) {}
}
function trackBrief(now) {
  const night = nightOn === true;
  const ended = wasNight === true && !night;
  wasNight = night;
  if (!ended || !window.pbFeature?.(cfg, 'morningBrief')) return;
  const hour = now.getHours();
  if (hour < 4 || hour >= 12) return;
  const day = now.toDateString();
  try { if (localStorage.getItem(BRIEF_KEY) === day) return; localStorage.setItem(BRIEF_KEY, day); } catch (_) {}
  showBrief(now);
}

/** Once a second from the panel's tick(), with the bedside view: the sleep log, the sunrise light, the morning brief. */
export function trackNight(now = new Date()) {
  trackSleep(now);
  trackSunrise(now);
  trackBrief(now);
}
