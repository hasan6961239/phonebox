import { API, D, LOCALE, PANEL_HEADERS, api, approvals, bridge, cfg, chime, fmtHM, h, safeFetch, store, t, tp, wxDeg, wxIcon, wxText } from '../main.js';
import { W } from '../registry.js';
import { computePrayerTimes, nextPrayer, resolveCoords } from './prayer-times.js';
import { briefLines, nextAlarm, powerCuts, previewSunrise, showBrief, sleepNights } from '../bedside.js';
import { dictationErrors, dictationSessions } from './dictation-session.js';

// ---------------------------------------------------------------- the fork's widgets (plan v2, tools/v2/widgets.py)
// Each widget here is one entry of docs/plan-v2/CATALOG.md. Data comes from three places:
//  - the agent's /api/v2/<kind> (V2Data.cs), behind the same feature switches, for the computer and the work widgets;
//  - public services called from the phone itself (Quran text and radio, Open-Meteo dust and sea, exchange rates),
//    listed in PRIVACY.md, kept in localStorage so a page shown again costs no request;
//  - what the phone already has: the weather, the calendar, the prayer calculation, the bedside logs.
// The strings are the v2.w.* keys of tools/v2/strings.py (English and Arabic).

const nf = (digits = 0) => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: digits });
const v2 = (kind, arg) => api('/v2/' + kind + (arg ? '?arg=' + encodeURIComponent(arg) : ''), 'GET', 20_000);
const post = (kind, action, query = '') => api('/v2/' + kind + '/' + action + query, 'POST', 90_000);
const empty = (key, vars) => h('div', 'empty', t(key, vars));
const feature = (id) => window.pbFeature?.(cfg, id) === true;
const rowOf = (...kids) => h('div', 'lb-row', ...kids.filter((k) => k != null));
/** replaceChildren without the null and false entries a conditional part leaves (they would show as text). */
function put(el, ...kids) { el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false)); }

/** "3 min ago", "2 h ago", or a date. */
export function ago(ms, now = Date.now()) {
  if (!ms) return '';
  const min = Math.round((now - ms) / 60_000);
  if (min < 1) return t('v2.w.now');
  if (min < 60) return t('v2.w.minAgo', { n: min });
  if (min < 48 * 60) return t('v2.w.hAgo', { n: Math.round(min / 60) });
  return new Date(ms).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
}

/** Bytes as "1.2 GB". */
export function bytes(n) {
  if (!Number.isFinite(n)) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${nf(i >= 3 ? 1 : 0).format(n)} ${units[i]}`;
}

/** A public JSON answer, kept in localStorage for ttl minutes (also used while the network is down). */
async function ext(url, ttlMin) {
  const key = 'pb-x:' + url;
  let kept = null;
  try { kept = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) {}
  if (kept && Date.now() - kept.at < ttlMin * 60_000) return kept.data;
  try {
    const r = await safeFetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const data = await r.json();
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (_) {}
    return data;
  } catch (e) {
    if (kept) return kept.data;
    throw e;
  }
}

/** The widget's frame: a title and a body that render() fills. */
function frame(box, titleKey, cls) {
  box.classList.add('lb', cls);
  const body = h('div', 'lb-body');
  box.append(h('div', 'w-title', t(titleKey)), body);
  return body;
}

/** A widget that loads with load() every `ms` while it is shown, and draws the answer with draw(). */
function polled(type, titleKey, ms, load, draw, needs = ['tick']) {
  W[type] = {
    needs,
    create(box, ctx) {
      const o = ctx?.o || {};
      const body = frame(box, titleKey, type);
      let next = 0, last = '', alive = true;
      const show = (d) => {
        const key = JSON.stringify(d);
        if (key === last || !alive) return;
        last = key;
        try { put(body, [].concat(draw(d, o, refresh) || [])); } catch (_) { put(body, empty('v2.w.none')); }
      };
      const refresh = () => { next = Date.now() + ms; Promise.resolve().then(() => load(o)).then(show, (e) => show({ __error: String(e?.status || e?.message || e) })); };
      put(body, empty('w.loading'));
      refresh();
      return {
        tick() { if (Date.now() >= next) refresh(); },
        update() { last = ''; refresh(); },
        destroy() { alive = false; },
      };
    },
  };
}

const failed = (d) => d && d.__error !== undefined;
const errorLine = (d) => empty(d.__error === '404' ? 'v2.w.off' : 'v2.w.unavailable');

function coords() { return resolveCoords(null, cfg.weather); }

function bar(pct, cls = '') {
  const b = h('div', 'lb-bar ' + cls, h('i', null));
  b.firstChild.style.width = Math.max(0, Math.min(100, pct || 0)) + '%';
  return b;
}

function big(text, sub) { return h('div', 'lb-big', h('b', null, text), sub ? h('small', null, sub) : null); }

function button(label, onclick, cls = '') {
  const b = h('button', 'lb-btn ' + cls, label);
  b.type = 'button';
  b.addEventListener('click', (e) => { e.stopPropagation(); onclick(b); });
  return b;
}

const qrCache = new Map();
/** A QR code image for text, drawn by the agent (it has the QR library). */
function qr(text) {
  const img = h('img', 'lb-qr');
  img.alt = '';
  const set = (svg) => { img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); };
  if (qrCache.has(text)) set(qrCache.get(text));
  else api('/v2/qr?text=' + encodeURIComponent(text), 'GET', 8000).then((d) => { if (d?.svg) { qrCache.set(text, d.svg); set(d.svg); } }, () => { img.hidden = true; });
  return img;
}

// ---------------------------------------------------------------- prayer and Quran
const PRAYER_NAMES = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
let adhanAudio = null;
function playAdhan(src) {
  try { adhanAudio?.pause(); adhanAudio = new Audio(src); adhanAudio.play().catch(() => {}); } catch (_) {}
}
/** The prayer-time alert: the panel's chime and the prayer's name said by the phone (no adhan file is shipped). */
function prayerAlert(name) {
  try { chime(0.8, true); } catch (_) {}
  try { bridge?.speakHaVoice?.(t('v2.w.prayerNow', { name }), document.documentElement.lang || ''); } catch (_) {}
}

W['lb-next-prayer'] = {
  needs: ['tick'],
  create(box, { o }) {
    const body = frame(box, 'v2.w.nextPrayer', 'lb-next-prayer');
    let last = '', played = store.get('lb-adhan-played', '');
    const draw = () => {
      const c = coords();
      if (!c) { if (last !== 'none') { last = 'none'; put(body, empty('v2.w.noPlace')); } return; }
      const now = new Date();
      const opts = { method: o.method || 'egypt' };
      const next = nextPrayer(now, c.lat, c.lon, opts);
      if (!next) return;
      const left = Math.max(0, next.time - now);
      const hh = Math.floor(left / 3_600_000), mm = Math.floor(left / 60_000) % 60, ss = Math.floor(left / 1000) % 60;
      const cd = hh ? `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${mm}:${String(ss).padStart(2, '0')}`;
      const key = next.label + cd;
      if (key === last) return;
      last = key;
      put(body, big(tp(next.label), fmtHM(next.time)), h('div', 'lb-cd', t('v2.w.inTime', { time: cd })),
        o.adhan ? button('🔕 ' + t('v2.w.stopAdhan'), () => { try { bridge?.stopHaVoice?.(); } catch (_) {} last = ''; }) : null);
      // at the prayer's minute, once
      const stamp = next.time.toDateString() + next.label;
      if (o.adhan && left < 1000 && played !== stamp) { played = stamp; store.set('lb-adhan-played', stamp); prayerAlert(tp(next.label)); }
    };
    draw();
    return { tick: draw, destroy() {} };
  },
};

/** The verse of the day: the same one all day, from the day of the year (6236 verses). */
export function ayahNumber(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date - start) / 86_400_000);
  return ((date.getFullYear() * 367 + day * 37) % 6236) + 1;
}

polled('lb-ayah', 'v2.w.ayah', 3_600_000,
  (o) => ext(`https://api.alquran.cloud/v1/ayah/${ayahNumber()}/editions/quran-uthmani,${o.reciter || 'ar.alafasy'}`, 24 * 60),
  (d) => {
    if (failed(d) || !d?.data?.[0]) return empty('v2.w.unavailable');
    const text = d.data[0], audio = d.data[1];
    return [h('div', 'lb-ayah-text', text.text), h('div', 'lb-sub', `${text.surah?.name || ''} · ${nf().format(text.numberInSurah)}`),
      audio?.audio ? button('▶ ' + t('v2.w.listen'), (b) => { if (adhanAudio && !adhanAudio.paused) { adhanAudio.pause(); b.textContent = '▶ ' + t('v2.w.listen'); } else { playAdhan(audio.audio); b.textContent = '⏸'; } }) : null];
  });

const ADHKAR = {
  morning: ['أصبحنا وأصبح الملك لله، والحمد لله', 'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور', 'سبحان الله وبحمده'],
  evening: ['أمسينا وأمسى الملك لله، والحمد لله', 'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير', 'أعوذ بكلمات الله التامات من شر ما خلق'],
  any: ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله', 'أستغفر الله'],
};
W['lb-adhkar'] = {
  needs: [],
  create(box, { o }) {
    const body = frame(box, 'v2.w.adhkar', 'lb-adhkar');
    const hour = new Date().getHours();
    const list = hour >= 4 && hour < 11 ? ADHKAR.morning : hour >= 15 && hour < 20 ? ADHKAR.evening : ADHKAR.any;
    let i = 0, count = store.get('lb-tasbih', 0);
    const target = Math.max(1, Number(o.target) || 33);
    const text = h('div', 'lb-dhikr');
    const num = h('b', 'lb-count');
    const draw = () => { text.textContent = list[i % list.length]; num.textContent = nf().format(count) + ' / ' + nf().format(target); };
    const tap = h('button', 'lb-tap', num);
    tap.type = 'button';
    tap.addEventListener('click', (e) => {
      e.stopPropagation();
      count++;
      if (count >= target) { count = 0; i++; try { bridge?.buzz?.('[0,60,80,60]'); } catch (_) {} }
      store.set('lb-tasbih', count);
      draw();
    });
    body.append(text, tap);
    draw();
    return { destroy() {} };
  },
};

polled('lb-quran-radio', 'v2.w.quranRadio', 24 * 3_600_000,
  () => ext('https://mp3quran.net/api/v3/radios?language=ar', 7 * 24 * 60),
  (d) => {
    const radios = (d?.radios || []).filter((r) => r && r.url).slice(0, 40);
    if (failed(d) || !radios.length) return empty('v2.w.unavailable');
    let i = Math.min(store.get('lb-radio', 0), radios.length - 1);
    const name = h('div', 'lb-sub', radios[i].name);
    const play = button(radioAudio && !radioAudio.paused ? '⏸' : '▶', (b) => {
      if (radioAudio && !radioAudio.paused) { radioAudio.pause(); b.textContent = '▶'; return; }
      radioAudio = new Audio(radios[i].url); radioAudio.play().catch(() => {}); b.textContent = '⏸';
    }, 'lb-round');
    const next = button('⏭', () => {
      i = (i + 1) % radios.length; store.set('lb-radio', i); name.textContent = radios[i].name;
      if (radioAudio && !radioAudio.paused) { radioAudio.pause(); radioAudio = new Audio(radios[i].url); radioAudio.play().catch(() => {}); }
    }, 'lb-round');
    return [name, rowOf(play, next)];
  });
let radioAudio = null;

// ---------------------------------------------------------------- radio on the phone, by country (أ-51)
// Like the Dandana app: your own stations (⭐, kept on this phone), a search by name, and the countries you choose as
// buttons, each with its most played live stations from the public radio-browser.info directory (CC0, the list the
// computer's Internet radio imports from), played on the phone itself, so it needs no computer. It shares the Quran
// radio's player: one radio plays at a time.
const RADIO_HOSTS = ['de1', 'fi1', 'nl1'];
const RADIO_FAVS = 'lb-radio-favs';
// what "My stations" holds until the user changes it
const DEFAULT_FAVS = [
  { name: 'HIT RADIO 🇲🇦', url: 'https://hitradio-maroc.ice.infomaniak.ch/hitradio-maroc-128.mp3' },
  { name: 'Libyana Hits FM 🇱🇾', url: 'http://proxima.shoutca.st:8946/stream' },
  { name: 'Almunir Radio – Tripoli 🇱🇾', url: 'https://live.munir.ly/proxy/almunirtip/stream' },
];
let lbRadioAudio = null; // the player this widget started, to tell it from the Quran radio's
const flagOf = (cc) => String(cc).toUpperCase().replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1F1A5 + c.charCodeAt(0)));
function countryName(cc) {
  try { return new Intl.DisplayNames([LOCALE], { type: 'region' }).of(cc) || cc; } catch (_) { return cc; }
}
export function radioFavs() {
  const f = store.get(RADIO_FAVS, null);
  return Array.isArray(f) ? f.filter((s) => s && s.url) : DEFAULT_FAVS.slice();
}
/** Live stations from the directory, most played first: name and stream address (no HLS, which <audio> may not play).
 *  ttlMin 0: not kept (searches, which would fill the phone's storage). */
async function radioQuery(path, ttlMin) {
  let error = null;
  for (const host of RADIO_HOSTS) {
    try {
      const url = `https://${host}.api.radio-browser.info/json/stations/${path}`;
      let list;
      if (ttlMin) list = await ext(url, ttlMin);
      else { const r = await safeFetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); list = await r.json(); }
      if (!Array.isArray(list)) throw new Error('radio list');
      const seen = new Set();
      return list
        .filter((s) => s && s.lastcheckok !== 0 && !s.hls && /^https?:\/\//.test(s.url_resolved || s.url || ''))
        .map((s) => ({ name: String(s.name || '').trim() + (s.countrycode ? ' ' + flagOf(s.countrycode) : ''), url: s.url_resolved || s.url }))
        .filter((s) => !seen.has(s.url) && seen.add(s.url))
        .slice(0, 30);
    } catch (e) { error = e; }
  }
  throw error || new Error('radio');
}
export const radioStations = (cc) =>
  radioQuery(`bycountrycodeexact/${encodeURIComponent(cc)}?hidebroken=true&order=clickcount&reverse=true&limit=40`, 24 * 60);
export const radioSearch = (name) =>
  radioQuery(`search?name=${encodeURIComponent(name)}&hidebroken=true&order=clickcount&reverse=true&limit=40`, 0);

W['lb-radio'] = {
  needs: [],
  create(box, ctx) {
    const o = ctx?.o || {};
    const body = frame(box, 'v2.w.radio', 'lb-radio');
    const codes = String(o.countries || 'LY, EG, TN, SA, DZ, MA, AE, JO').toUpperCase().split(/[\s,]+/)
      .filter((c) => /^[A-Z]{2}$/.test(c)).slice(0, 12);
    const tabs = ['favs', 'search', ...codes];
    let tab = tabs.includes(store.get('lb-radio-cc', '')) ? store.get('lb-radio-cc', '') : 'favs';
    let stations = [], loading = false, status = '', alive = true, searchTimer = 0, searchSeq = 0;
    const chips = h('div', 'lb-row lb-radio-cc');
    const now = h('div', 'lb-grow');
    const play = button('▶', () => toggle(), 'lb-round');
    const next = button('⏭', () => step(1), 'lb-round');
    const search = h('input', 'lb-radio-q');
    search.type = 'search';
    search.enterKeyHint = 'search';
    search.placeholder = t('v2.w.radioSearch');
    search.value = store.get('lb-radio-q', '');
    search.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(() => find(search.value), 700); });
    search.addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(searchTimer); find(search.value); } });
    const list = h('div', 'lb-radio-list');
    body.append(chips, h('div', 'lb-row', play, next, now), search, list);

    const current = () => stations.findIndex((s) => s.url === store.get('lb-radio-url', ''));
    const playing = () => !!(radioAudio && radioAudio === lbRadioAudio && !radioAudio.paused);
    const isFav = (s) => radioFavs().some((f) => f.url === s.url);
    const toggleFav = (s) => {
      const f = radioFavs();
      const i = f.findIndex((x) => x.url === s.url);
      if (i >= 0) f.splice(i, 1); else f.push({ name: s.name, url: s.url });
      store.set(RADIO_FAVS, f.slice(0, 50));
      if (tab === 'favs') stations = radioFavs();
      draw();
    };
    const label = (c) => (c === 'favs' ? '⭐ ' + t('v2.w.radioFavs') : c === 'search' ? '🔍 ' + t('v2.w.radioFind') : flagOf(c) + ' ' + countryName(c));
    const hint = () => (loading ? 'w.loading' : status ? 'v2.w.unavailable'
      : tab === 'favs' ? 'v2.w.radioNoFavs' : tab === 'search' ? 'v2.w.radioSearchHint' : 'v2.w.none');
    const draw = () => {
      if (!alive) return;
      chips.replaceChildren(...tabs.map((c) => button(label(c), () => pick(c), 'lb-mini' + (c === tab ? ' on' : ''))));
      search.hidden = tab !== 'search';
      const i = current();
      play.textContent = playing() ? '⏸' : '▶';
      put(now, h('div', 'lb-grow', i >= 0 ? stations[i].name : store.get('lb-radio-name', '') || t('v2.w.radioPick')),
        status ? h('div', 'lb-err', status) : null);
      list.replaceChildren(...(stations.length
        ? stations.map((s, k) => h('div', 'lb-radio-row',
          button(s.name, () => start(s), 'lb-radio-st' + (k === i ? ' on' : '')),
          button(isFav(s) ? '★' : '☆', () => toggleFav(s), 'lb-mini lb-radio-fav' + (isFav(s) ? ' on' : ''))))
        : [empty(hint())]));
    };
    const start = (s) => {
      try { radioAudio?.pause(); } catch (_) {}
      store.set('lb-radio-url', s.url);
      store.set('lb-radio-name', s.name);
      status = '';
      const a = new Audio(s.url);
      const failedToPlay = () => { if (radioAudio === a) { status = t('v2.w.radioFailed'); draw(); } };
      a.addEventListener('error', failedToPlay);
      a.addEventListener('playing', draw);
      a.addEventListener('pause', draw);
      radioAudio = lbRadioAudio = a;
      a.play().catch(failedToPlay);
      draw();
    };
    const toggle = () => {
      if (playing()) { radioAudio.pause(); draw(); return; }
      const i = current();
      if (stations.length) start(stations[i >= 0 ? i : 0]);
    };
    const step = (d) => {
      if (!stations.length) return;
      const i = current();
      start(stations[i < 0 ? 0 : (i + d + stations.length) % stations.length]);
    };
    const find = async (q) => {
      q = String(q || '').trim();
      store.set('lb-radio-q', q);
      if (tab !== 'search') return;
      const ask = ++searchSeq;
      if (q.length < 2) { stations = []; loading = false; status = ''; draw(); return; }
      loading = true; status = '';
      draw();
      try {
        // "medi 1" finds nothing where the directory writes "Medi1": try again without the spaces
        let s = await radioSearch(q);
        if (!s.length && /\s/.test(q) && ask === searchSeq) s = await radioSearch(q.replace(/\s+/g, ''));
        if (ask === searchSeq && tab === 'search') stations = s;
      } catch (_) { if (ask === searchSeq) status = t('v2.w.unavailable'); }
      if (ask === searchSeq) { loading = false; draw(); }
    };
    const pick = async (c) => {
      tab = c;
      store.set('lb-radio-cc', c);
      status = '';
      searchSeq++;
      if (c === 'favs') { stations = radioFavs(); loading = false; draw(); return; }
      if (c === 'search') { stations = []; draw(); try { search.focus(); } catch (_) {} find(search.value); return; }
      stations = []; loading = true;
      draw();
      try { const s = await radioStations(c); if (tab === c) stations = s; } catch (_) { if (tab === c) status = t('v2.w.unavailable'); }
      if (tab === c) { loading = false; draw(); }
    };
    pick(tab);
    return { destroy() { alive = false; clearTimeout(searchTimer); } };
  },
};

/** The Hijri date parts of a day (Umm al-Qura), or null where the WebView has no Islamic calendar. */
export function hijriParts(date) {
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
    if (!f.resolvedOptions().calendar.includes('islamic')) return null;
    const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
    return { d: Number(p.day), m: Number(p.month), y: Number(String(p.year).replace(/\D/g, '')) };
  } catch (_) { return null; }
}

const OCCASIONS = [['ramadan', 9, 1], ['eidFitr', 10, 1], ['arafah', 12, 9], ['eidAdha', 12, 10], ['newYear', 1, 1]];
/** Days from `from` until each occasion's next date, soonest first. */
export function occasions(from = new Date()) {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  if (!hijriParts(today)) return [];
  const out = [];
  for (const [id, m, d] of OCCASIONS) {
    for (let n = 0; n <= 400; n++) {
      const day = new Date(today.getTime() + n * 86_400_000);
      const p = hijriParts(day);
      if (p && p.m === m && p.d === d) { out.push({ id, days: n, date: day }); break; }
    }
  }
  return out.sort((a, b) => a.days - b.days);
}

W['lb-occasions'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.occasions', 'lb-occasions');
    let day = '';
    const draw = () => {
      const today = new Date().toDateString();
      if (today === day) return;
      day = today;
      const list = occasions();
      put(body, ...(list.length ? list.slice(0, 4).map((x) => rowOf(h('span', null, t('v2.w.occ.' + x.id)),
        h('b', null, x.days === 0 ? t('v2.w.today') : t('v2.w.inDays', { n: nf().format(x.days) })))) : [empty('v2.w.unavailable')]));
    };
    draw();
    return { tick() { if (new Date().getSeconds() === 0) draw(); }, destroy() {} };
  },
};

W['lb-hijri'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.hijri', 'lb-hijri');
    let day = '';
    const draw = () => {
      const now = new Date();
      if (now.toDateString() === day) return;
      day = now.toDateString();
      const p = hijriParts(now);
      if (!p) { put(body, empty('v2.w.unavailable')); return; }
      const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (p.d - 1));
      const month = new Intl.DateTimeFormat(LOCALE + '-u-ca-islamic-umalqura', { month: 'long', year: 'numeric' }).format(now);
      const grid = h('div', 'lb-cal');
      for (let i = 0; i < first.getDay(); i++) grid.append(h('span', 'lb-cal-pad'));
      for (let n = 0; n < 30; n++) {
        const d = new Date(first.getTime() + n * 86_400_000);
        const hp = hijriParts(d);
        if (!hp || hp.m !== p.m) break;
        grid.append(h('span', 'lb-cal-day' + (hp.d === p.d ? ' on' : ''), h('b', null, nf().format(hp.d)), h('small', null, String(d.getDate()))));
      }
      put(body, h('div', 'lb-sub', month), grid);
    };
    draw();
    return { tick() { if (new Date().getSeconds() === 0) draw(); }, destroy() {} };
  },
};

// ---------------------------------------------------------------- Libya and weather
// The dinar on the parallel (free) market, the rate people actually pay, as the user asked: halga.ly, read several
// times a day from the public Telegram rate channels (@lydollar, @suqalmushir), else prices.ly while its reading is
// under a day and a half old. Both answer the phone directly (Access-Control-Allow-Origin: *). Only when neither does,
// the official rate (open.er-api.com), labelled as such.
export async function lydMarket() {
  try {
    const d = await ext('https://halga.ly/data.json', 20);
    const usd = parseFloat(d?.usdCash), eur = parseFloat(d?.euro), chk = parseFloat(d?.usdChecks);
    if (usd > 0) return { USD: usd, EUR: eur > 0 ? eur : null, checks: chk > 0 ? chk : null, at: Date.parse(d.updatedAt) || null, source: 'halga.ly' };
  } catch (_) {}
  try {
    const d = (await ext('https://api.prices.ly/api/prices/today', 20))?.data;
    const at = Number(d?.timestamp) * 1000;
    const usd = Number(d?.usd_tripoli), eur = Number(d?.euro_tripoli), chk = Number(d?.usd_check);
    if (usd > 0 && at && Date.now() - at < 36 * 3_600_000) return { USD: usd, EUR: eur > 0 ? eur : null, checks: chk > 0 ? chk : null, at, source: 'prices.ly' };
  } catch (_) {}
  return null;
}
polled('lb-lyd', 'v2.w.lyd', 1_800_000,
  async () => {
    const today = new Date().toDateString();
    const market = await lydMarket();
    if (market) {
      // yesterday's last reading, for the arrow
      const day = store.get('lb-lyd-market', null);
      if (!day || day.date !== today) store.set('lb-lyd-market', { date: today, before: day?.last || null, last: market });
      else store.set('lb-lyd-market', { ...day, last: market });
      return { market, before: store.get('lb-lyd-market', {}).before };
    }
    const d = await ext('https://open.er-api.com/v6/latest/LYD', 6 * 60);
    const day = store.get('lb-lyd-yesterday', null);
    if (!day || day.date !== today) store.set('lb-lyd-yesterday', { date: today, rates: day?.date && day.date !== today ? day.today : d.rates, today: d.rates });
    return { rates: d.rates, before: store.get('lb-lyd-yesterday', {}).rates };
  },
  (d, o) => {
    const line = (sym, lyd, was, big) => {
      const ch = was ? lyd - was : 0;
      return rowOf(h('span', null, sym), h(big ? 'b' : 'span', big ? 'lb-lyd-big' : null, nf(2).format(lyd) + ' ' + t('v2.w.dinar')),
        h('small', ch > 0 ? 'lb-up' : ch < 0 ? 'lb-down' : '', ch ? (ch > 0 ? '▲' : '▼') + nf(2).format(Math.abs(ch)) : ''));
    };
    if (d?.market) {
      const m = d.market, b = d.before || {};
      return [
        line('💵 ' + t('v2.w.usd'), m.USD, b.USD, true),
        m.EUR ? line('💶 ' + t('v2.w.eur'), m.EUR, b.EUR) : null,
        m.checks ? line('🧾 ' + t('v2.w.usdChecks'), m.checks, b.checks) : null,
        h('div', 'lb-note', t('v2.w.parallel') + (m.at ? ' · ' + fmtHM(new Date(m.at)) : '') + ' · ' + m.source),
      ].filter(Boolean);
    }
    if (failed(d) || !d?.rates) return empty('v2.w.unavailable');
    const symbols = String(o.symbols || 'USD, EUR').split(',').map((x) => x.trim().toUpperCase()).filter((x) => d.rates[x]).slice(0, 6);
    return symbols.map((s) => line(s, 1 / d.rates[s], d.before?.[s] ? 1 / d.before[s] : 0, s === 'USD'))
      .concat(h('div', 'lb-note', t('v2.w.official')));
  });

/** Dust (µg/m³) as a level: the WHO's daily guide is 45 for PM10. */
export function dustLevel(ug) {
  return ug == null ? null : ug < 50 ? 'low' : ug < 150 ? 'medium' : ug < 400 ? 'high' : 'severe';
}
polled('lb-dust', 'v2.w.dust', 3_600_000,
  async () => {
    const c = coords();
    if (!c) return { noPlace: true };
    return ext(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${c.lat}&longitude=${c.lon}&hourly=dust&forecast_days=2&timezone=auto`, 60);
  },
  (d) => {
    if (d?.noPlace) return empty('v2.w.noPlace');
    const dust = d?.hourly?.dust;
    if (failed(d) || !dust) return empty('v2.w.unavailable');
    const max = (from, to) => Math.max(...dust.slice(from, to).filter((x) => x != null), 0);
    return [['v2.w.today', max(0, 24)], ['v2.w.tomorrow', max(24, 48)]].map(([k, v]) => {
      const lvl = dustLevel(v);
      return rowOf(h('span', null, t(k)), h('b', 'lb-dust-' + lvl, t('v2.w.dust.' + lvl)), h('small', null, nf().format(v) + ' µg/m³'));
    });
  });

/** Wave height (m) as the state of the sea (Douglas scale, simplified). */
export function seaState(m) {
  return m == null ? null : m < 0.5 ? 'calm' : m < 1.25 ? 'slight' : m < 2.5 ? 'moderate' : 'rough';
}
polled('lb-sea', 'v2.w.sea', 3_600_000,
  async () => {
    const c = coords();
    if (!c) return { noPlace: true };
    return ext(`https://marine-api.open-meteo.com/v1/marine?latitude=${c.lat}&longitude=${c.lon}&daily=wave_height_max,wave_direction_dominant&forecast_days=2&timezone=auto`, 60);
  },
  (d) => {
    if (d?.noPlace) return empty('v2.w.noPlace');
    const w = d?.daily?.wave_height_max;
    if (failed(d) || !w || w[0] == null) return empty('v2.w.noSea');
    return [big(nf(1).format(w[0]) + ' ' + t('v2.w.m'), t('v2.w.sea.' + seaState(w[0]))),
      w[1] != null ? h('div', 'lb-sub', t('v2.w.tomorrow') + ': ' + nf(1).format(w[1]) + ' ' + t('v2.w.m') + ' · ' + t('v2.w.sea.' + seaState(w[1]))) : null];
  });

W['lb-hourly'] = {
  needs: ['weather'],
  create(box) {
    const body = frame(box, 'v2.w.hourly', 'lb-hourly');
    const draw = () => {
      const w = D.weather;
      if (!w || !w.hourly) { put(body, empty(w === false ? 'v2.w.unavailable' : cfg.weather?.city ? 'w.loading' : 'v2.w.noPlace')); return; }
      const times = w.hourly.time || [];
      const now = Date.now();
      let start = times.findIndex((x) => new Date(x).getTime() > now - 3_600_000);
      if (start < 0) start = 0;
      const temps = w.hourly.temperature_2m.slice(start, start + 12);
      const rain = (w.hourly.precipitation_probability || []).slice(start, start + 12);
      const lo = Math.min(...temps), hi = Math.max(...temps);
      const cols = temps.map((v, i) => {
        const col = h('div', 'lb-hour', h('small', null, wxDeg(v) + '°'), h('i', 'lb-hour-t'), h('i', 'lb-hour-r'),
          h('small', null, String(new Date(times[start + i]).getHours())));
        col.children[1].style.height = (hi > lo ? 20 + 60 * (v - lo) / (hi - lo) : 50) + '%';
        col.children[2].style.height = (rain[i] || 0) * 0.4 + '%';
        return col;
      });
      put(body, h('div', 'lb-hours', ...cols));
    };
    draw();
    return { update: draw, destroy() {} };
  },
};

W['lb-city'] = {
  needs: [],
  create(box, { o }) {
    const body = frame(box, 'v2.w.city', 'lb-city');
    const city = String(o.city || 'misrata').toLowerCase().replace(/[^a-z-]/g, '') || 'misrata';
    const url = `https://tripolistreets.ly/?city=${city}`;
    body.append(h('div', 'lb-sub', t('v2.w.cityHint')), qr(url), h('div', 'lb-note', 'tripolistreets.ly'));
    return { destroy() {} };
  },
};

// ---------------------------------------------------------------- Claude Code and work
W['lb-waiting'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.waiting', 'lb-waiting');
    let last = '';
    const draw = () => {
      const items = [
        ...approvals.map((a) => ({ k: 'approval', text: a.title || a.tool || a.summary || t('v2.w.approval'), at: a.created || a.at })),
        ...(D.work?.sessions || []).filter((s) => s.status === 'waiting').map((s) => ({ k: 'session', text: s.title || s.name || s.project, at: s.since })),
      ];
      const key = JSON.stringify(items);
      if (key === last) return;
      last = key;
      put(body, ...(items.length ? items.slice(0, 8).map((x) => rowOf(h('span', 'lb-tag lb-' + x.k, t('v2.w.k.' + x.k)), h('span', 'lb-grow', x.text), h('small', null, ago(x.at))))
        : [empty('v2.w.nothingWaiting')]));
    };
    draw();
    return { tick: draw, destroy() {} };
  },
};

polled('lb-claude-cost', 'v2.w.claudeCost', 300_000, () => v2('claude-cost'), (d) => {
  if (failed(d)) return errorLine(d);
  const usd = (x) => '$' + nf(2).format(x || 0);
  return [rowOf(big(usd(d.today), t('v2.w.today')), big(usd(d.week), t('v2.w.week'))),
    d.top ? h('div', 'lb-sub', t('v2.w.topProject', { name: d.top, cost: usd(d.topCost) })) : null, h('div', 'lb-note', t('v2.w.apiPrices'))];
});

polled('lb-apk', 'v2.w.apk', 120_000, () => v2('apk'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.configured) return empty('v2.w.setRepo');
  if (d.error) return h('div', 'lb-err', d.error);
  const r = d.run;
  if (!r) return empty('v2.w.none');
  const state = r.status !== 'completed' ? 'running' : r.conclusion === 'success' ? 'ok' : 'fail';
  return [rowOf(h('span', 'lb-dot lb-' + state), h('b', null, t('v2.w.run.' + state)), h('small', null, `#${r.number} · ${ago(r.at)}`)),
    h('div', 'lb-sub', `${r.name || ''} · ${r.branch || ''}`), r.url ? qr(r.url) : null];
});

polled('lb-deploys', 'v2.w.deploys', 120_000, () => v2('deploys'), (d, o, refresh) => {
  if (failed(d)) return errorLine(d);
  if (!d.configured) return empty('v2.w.setNetlify');
  if (d.error) return h('div', 'lb-err', d.error);
  return (d.sites || []).map((s) => rowOf(h('span', 'lb-dot lb-' + (s.state === 'ready' ? 'ok' : s.state === 'error' ? 'fail' : 'running')),
    h('span', 'lb-grow', s.name), h('small', null, ago(s.at)),
    button('↻', (b) => { b.disabled = true; post('deploys', 'redeploy', '?site=' + encodeURIComponent(s.id)).finally(refresh); }, 'lb-mini')));
});

polled('lb-git', 'v2.w.git', 60_000, () => v2('git'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.projects?.length) return empty('v2.w.setProjects');
  return d.projects.map((p) => rowOf(h('span', 'lb-grow', p.name, h('small', null, ' ' + (p.branch || ''))),
    p.changed ? h('span', 'lb-tag lb-warn', t('v2.w.changed', { n: p.changed })) : null,
    p.ahead ? h('span', 'lb-tag lb-warn', t('v2.w.unpushed', { n: p.ahead })) : null,
    !p.changed && !p.ahead ? h('span', 'lb-tag lb-ok', '✓') : null));
});

polled('lb-domains', 'v2.w.domains', 3_600_000, () => v2('certs'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.domains?.length) return empty('v2.w.setDomains');
  return d.domains.sort((a, b) => (a.days ?? -1e9) - (b.days ?? -1e9)).map((x) => rowOf(h('span', 'lb-grow', x.domain),
    h('b', x.days == null ? 'lb-down' : x.days < 14 ? 'lb-down' : x.days < 30 ? 'lb-warnc' : '', x.days == null ? t('v2.w.unreachable') : t('v2.w.inDays', { n: nf().format(x.days) }))));
});

polled('lb-today', 'v2.w.today2', 300_000, () => v2('today'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.projects?.length) return empty('v2.w.noCommits');
  return d.projects.map((p) => h('div', 'lb-proj', h('b', null, p.name + ' · ' + nf().format(p.commits.length)), ...p.commits.slice(0, 3).map((c) => h('div', 'lb-sub', '• ' + c))));
});

polled('lb-kuma', 'v2.w.kuma', 60_000, () => v2('kuma'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.configured) return empty('v2.w.setKuma');
  return (d.monitors || []).map((m) => rowOf(h('span', 'lb-dot lb-' + (m.up ? 'ok' : 'fail')), h('span', 'lb-grow', m.name), h('small', null, m.ms != null ? nf().format(m.ms) + ' ms' : '')));
});

polled('lb-claude-steps', 'v2.w.steps', 10_000, () => v2('claude-steps'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.todos?.length) return empty('v2.w.noSteps');
  const done = d.todos.filter((x) => x.status === 'completed').length;
  return [h('div', 'lb-sub', (d.session || '') + ' · ' + nf().format(done) + '/' + nf().format(d.todos.length)),
    ...d.todos.map((x) => h('div', 'lb-step lb-' + x.status, x.status === 'completed' ? '☑ ' : x.status === 'in_progress' ? '▶ ' : '☐ ', x.text))];
});

// ---------------------------------------------------------------- the computer
polled('lb-disk', 'v2.w.disk', 600_000, () => v2('disks'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.supported) return empty('v2.w.windowsOnly');
  return (d.disks || []).map((x) => rowOf(h('span', 'lb-dot lb-' + (x.health === 'Healthy' ? 'ok' : 'fail')), h('span', 'lb-grow', x.name),
    x.temp ? h('small', null, nf().format(x.temp) + '°') : null, x.wear != null ? h('small', null, t('v2.w.wear', { n: x.wear })) : null));
});

polled('lb-laptop-battery', 'v2.w.battery', 60_000, () => v2('battery'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.present) return empty('v2.w.noBattery');
  const health = d.full && d.design ? Math.round((d.full / d.design) * 100) : null;
  return [big((d.percent ?? '—') + '%', d.plugged ? t('v2.w.plugged') : t('v2.w.onBattery')), bar(d.percent),
    health != null ? h('div', 'lb-sub', t('v2.w.health', { n: health })) : null];
});

polled('lb-lan', 'v2.w.lan', 120_000, () => v2('lan'), (d) => {
  if (failed(d)) return errorLine(d);
  return [big(nf().format(d.count || 0), t('v2.w.devices')),
    ...(d.devices || []).filter((x) => x.isNew).slice(0, 4).map((x) => rowOf(h('span', 'lb-tag lb-warn', t('v2.w.new')), h('span', null, x.ip)))];
});

polled('lb-speed', 'v2.w.speed', 600_000, () => v2('speed'), (d, o, refresh) => {
  if (failed(d)) return errorLine(d);
  return [d.last ? big(nf(1).format(d.last.mbps) + ' Mb/s', ago(d.last.at)) : empty('v2.w.notMeasured'),
    button(t('v2.w.measure'), (b) => { b.disabled = true; b.textContent = t('v2.w.measuring'); post('speed', 'run').finally(refresh); })];
});

polled('lb-updates', 'v2.w.updates', 600_000, () => v2('updates'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.supported) return empty('v2.w.windowsOnly');
  if (d.checking) return empty('v2.w.checking');
  return [big(nf().format(d.count || 0), t('v2.w.waitingUpdates')), d.reboot ? h('div', 'lb-tag lb-warn', t('v2.w.reboot')) : null];
});

W['lb-gaming'] = {
  needs: ['state'],
  create(box) {
    const body = frame(box, 'v2.w.gaming', 'lb-gaming');
    const draw = () => {
      const g = D.state?.pc?.gpu;
      if (!g) { put(body, empty('v2.w.noGpu')); return; }
      put(body, rowOf(big(Math.round(g.util ?? 0) + '%', t('v2.w.load')), big(g.temp != null ? Math.round(g.temp) + '°' : '—', t('v2.w.temp'))),
        bar(g.util), h('div', 'lb-sub', g.name || ''));
    };
    draw();
    return { update: draw, destroy() {} };
  },
};

polled('lb-fans', 'v2.w.fans', 5000, () => v2('fans'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.available) return empty('v2.w.needLhm');
  return d.fans.length ? d.fans.slice(0, 6).map((f) => rowOf(h('span', 'lb-grow', f.name), h('b', null, nf().format(f.rpm) + ' rpm'))) : [empty('v2.w.noFans')];
});

W['lb-sysmini'] = {
  needs: ['state'],
  create(box) {
    box.classList.add('lb', 'lb-sysmini');
    const draw = () => {
      const pc = D.state?.pc;
      if (!pc) { put(box, empty('v2.w.offline')); return; }
      const cell = (k, v, pct) => h('div', 'lb-cell', h('small', null, k), h('b', null, v), bar(pct));
      const ram = pc.ramTotalGb ? Math.round((pc.ramUsedGb / pc.ramTotalGb) * 100) : null;
      put(box, h('div', 'lb-cells', cell('CPU', Math.round(pc.cpu ?? 0) + '%', pc.cpu), cell('GPU', Math.round(pc.gpu?.util ?? 0) + '%', pc.gpu?.util),
        cell('RAM', (ram ?? '—') + '%', ram), cell('°C', pc.cpuTemp != null ? Math.round(pc.cpuTemp) + '°' : '—', pc.cpuTemp)));
    };
    draw();
    return { update: draw, destroy() {} };
  },
};

polled('lb-cleanup', 'v2.w.cleanup', 300_000, () => v2('temp'), (d, o, refresh) => {
  if (failed(d)) return errorLine(d);
  return [big(bytes(d.bytes), t('v2.w.tempFiles')),
    button(t('v2.w.clean'), (b) => {
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = t('v2.w.sure'); return; }
      b.disabled = true;
      post('temp', 'clean').then((r) => { b.textContent = t('v2.w.freed', { size: bytes(r?.freed || 0) }); setTimeout(refresh, 3000); }, () => { b.disabled = false; });
    })];
});

polled('lb-net-quality', 'v2.w.netQuality', 60_000, () => v2('ping'), (d) => {
  if (failed(d)) return errorLine(d);
  const pts = (d.points || []).slice(-60);
  const max = Math.max(50, ...pts.map((p) => p[1] || 0));
  const chart = h('div', 'lb-spark', ...pts.map((p) => {
    const i = h('i', p[2] ? 'lb-loss' : '');
    i.style.height = (p[1] == null ? 100 : Math.max(4, (p[1] / max) * 100)) + '%';
    return i;
  }));
  return [rowOf(big(d.now != null ? nf().format(d.now) + ' ms' : '—', t('v2.w.ping')), big(nf().format(d.loss || 0) + '%', t('v2.w.loss'))), chart];
});

polled('lb-data-cap', 'v2.w.dataCap', 60_000, () => v2('traffic'), (d, o) => {
  if (failed(d)) return errorLine(d);
  const cap = (Number(o.capGb) || 0) * 1024 ** 3;
  return [rowOf(big(bytes(d.today), t('v2.w.today')), big(bytes(d.month), t('v2.w.month'))),
    cap ? bar((d.month / cap) * 100, d.month / cap > 0.9 ? 'lb-crit' : '') : null,
    cap ? h('div', 'lb-sub', t('v2.w.left', { size: bytes(Math.max(0, cap - d.month)) })) : null];
});

W['lb-screenshot'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.screenshot', 'lb-screenshot');
    const img = h('img', 'lb-shot');
    img.alt = '';
    const when = h('small', 'lb-sub');
    let url = null, at = null, next = 0;
    const load = async () => {
      try {
        const d = await v2('screenshot');
        if (!d.at) { when.textContent = t('v2.w.noShot'); return; }
        if (d.at === at) return;
        at = d.at;
        const r = await fetch(API + '/v2/screenshot.jpg', { headers: PANEL_HEADERS, cache: 'no-store' });
        if (!r.ok) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(await r.blob());
        img.src = url;
        when.textContent = ago(at);
      } catch (e) { when.textContent = t(e?.status === 404 ? 'v2.w.off' : 'v2.w.unavailable'); }
    };
    const take = button('📸 ' + t('v2.w.takeShot'), (b) => { b.disabled = true; post('screenshot', 'take').then(load).finally(() => { b.disabled = false; }); });
    body.append(img, rowOf(when, take));
    return { tick() { if (Date.now() >= next) { next = Date.now() + 60_000; load(); } }, destroy() { if (url) URL.revokeObjectURL(url); } };
  },
};

// ---------------------------------------------------------------- bedside
// Sleep sounds made on the phone with Web Audio: filtered noise (rain, sea, wind, fan), no file and no request.
let sound = null;
function startSound(kind, minutes) {
  stopSound();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = kind === 'fan' ? white : (last + 0.02 * white) / 1.02; // brown noise for rain, sea and wind
    data[i] = kind === 'fan' ? white * 0.4 : last * 3.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = kind === 'rain' ? 'highpass' : 'lowpass';
  filter.frequency.value = { rain: 400, sea: 500, wind: 300, fan: 900 }[kind] || 500;
  const gain = ctx.createGain();
  gain.gain.value = 0.6;
  if (kind === 'sea' || kind === 'wind') {
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = kind === 'sea' ? 0.1 : 0.05;
    depth.gain.value = 0.35;
    lfo.connect(depth).connect(gain.gain);
    lfo.start();
  }
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  const end = ctx.currentTime + minutes * 60;
  gain.gain.setValueAtTime(0.6, Math.max(ctx.currentTime, end - 60));
  gain.gain.linearRampToValueAtTime(0, end);
  sound = { ctx, kind, timer: setTimeout(stopSound, minutes * 60_000 + 1000) };
}
function stopSound() {
  if (!sound) return;
  clearTimeout(sound.timer);
  try { sound.ctx.close(); } catch (_) {}
  sound = null;
}

W['lb-sleep-sounds'] = {
  needs: [],
  create(box, { o }) {
    const body = frame(box, 'v2.w.sleepSounds', 'lb-sleep-sounds');
    const kinds = [['rain', '🌧️'], ['sea', '🌊'], ['wind', '🍃'], ['fan', '🌀']];
    const draw = () => put(body, h('div', 'lb-row lb-wrap', ...kinds.map(([k, e]) => button(e + ' ' + t('v2.w.snd.' + k), () => {
      if (sound?.kind === k) stopSound(); else startSound(k, Math.max(5, Number(o.minutes) || 30));
      draw();
    }, sound?.kind === k ? 'on' : ''))), h('div', 'lb-note', t('v2.w.fadeAfter', { n: Math.max(5, Number(o.minutes) || 30) })));
    draw();
    return { destroy() {} };
  },
};

const dur = (ms) => { const m = Math.round(ms / 60_000); return t('v2.w.hm', { h: Math.floor(m / 60), m: m % 60 }); };

W['lb-sleep-log'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.sleepLog', 'lb-sleep-log');
    let last = '';
    const draw = () => {
      const nights = sleepNights();
      const key = JSON.stringify(nights);
      if (key === last) return;
      last = key;
      if (!nights.length) { put(body, empty('v2.w.noSleep')); return; }
      const avg = nights.reduce((s, n) => s + (n.to - n.from), 0) / nights.length;
      put(body, h('div', 'lb-sub', t('v2.w.avg', { d: dur(avg) })), ...nights.slice().reverse().map((n) => rowOf(
        h('span', null, new Date(n.to).toLocaleDateString(LOCALE, { weekday: 'short' })), h('span', 'lb-grow', fmtHM(new Date(n.from)) + ' → ' + fmtHM(new Date(n.to))),
        h('b', null, dur(n.to - n.from)))));
    };
    draw();
    return { tick() { if (new Date().getSeconds() % 30 === 0) draw(); }, destroy() {} };
  },
};

W['lb-power-log'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.powerLog', 'lb-power-log');
    let last = '';
    const draw = () => {
      const now = Date.now();
      const cuts = powerCuts();
      const key = JSON.stringify(cuts) + Math.floor(now / 60_000);
      if (key === last) return;
      last = key;
      const day = new Date(); day.setHours(0, 0, 0, 0);
      const today = cuts.filter((c) => c.from >= day.getTime());
      const week = cuts.filter((c) => c.from >= now - 7 * 86_400_000);
      const total = (list) => list.reduce((s, c) => s + ((c.to || now) - c.from), 0);
      put(body, rowOf(big(nf().format(today.length), t('v2.w.cutsToday')), big(dur(total(week)), t('v2.w.cutsWeek'))),
        ...cuts.slice(-4).reverse().map((c) => rowOf(h('span', 'lb-grow', new Date(c.from).toLocaleDateString(LOCALE, { weekday: 'short' }) + ' ' + fmtHM(new Date(c.from))),
          h('b', c.to ? '' : 'lb-down', c.to ? dur(c.to - c.from) : t('v2.w.stillOff')))),
        bridge?.battery ? null : h('div', 'lb-note', t('v2.w.phoneOnly')));
    };
    draw();
    return { tick: draw, destroy() {} };
  },
};

W['lb-sunrise'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.sunrise', 'lb-sunrise');
    let last = '';
    const draw = () => {
      const a = nextAlarm();
      const key = a ? a.getTime() : 'none';
      if (key === last) return;
      last = key;
      put(body, a ? big(fmtHM(a), a.toLocaleDateString(LOCALE, { weekday: 'long' })) : empty('v2.w.noAlarm'),
        button('🌅 ' + t('v2.w.tryLight'), () => previewSunrise()));
    };
    draw();
    return { tick() { if (new Date().getSeconds() % 20 === 0) draw(); }, destroy() {} };
  },
};

W['lb-brief'] = {
  needs: ['weather', 'tick'],
  create(box) {
    const body = frame(box, 'v2.w.brief', 'lb-brief');
    let last = '';
    const draw = () => {
      const lines = briefLines(new Date());
      const key = lines.join('|');
      if (key === last) return;
      last = key;
      put(body, ...lines.map((l) => h('p', 'lb-line', l)), button('🔊 ' + t('v2.w.listen'), () => showBrief(new Date())));
    };
    draw();
    return { update: draw, tick() { if (new Date().getSeconds() === 0) draw(); }, destroy() {} };
  },
};

W['lb-find'] = {
  needs: [],
  create(box) {
    box.classList.add('lb', 'lb-find');
    const laptop = button('💻 ' + t('v2.w.ringLaptop'), (b) => { b.disabled = true; post('find-laptop', 'ring').finally(() => setTimeout(() => { b.disabled = false; }, 3000)); }, 'lb-huge');
    const phone = button('📱 ' + t('v2.w.flashPhone'), () => {
      let n = 0;
      const blink = setInterval(() => {
        try { bridge?.setTorch?.(n % 2 === 0); bridge?.buzz?.('[0,300]'); } catch (_) {}
        if (++n >= 10) { clearInterval(blink); try { bridge?.setTorch?.(false); } catch (_) {} }
      }, 500);
    }, 'lb-huge');
    box.append(h('div', 'lb-row lb-fill', laptop, phone));
    return { destroy() {} };
  },
};

// The new Home screen's clock card (docs/plan-v2/mockups/phone-home.html): the city and the weather, the time large, the
// Gregorian and Hijri dates, and two tiles: the next alarm and the next prayer.
W['lb-hero-clock'] = {
  needs: ['tick', 'weather'],
  create(box) {
    box.classList.add('lb', 'lb-hero');
    let last = '';
    const draw = () => {
      const now = new Date();
      const w = D.weather && D.weather.current;
      const key = `${now.getHours()}:${now.getMinutes()}|${w ? w.temperature_2m : ''}`;
      if (key === last) return;
      last = key;
      const c = coords();
      const prayer = c ? nextPrayer(now, c.lat, c.lon, { method: 'egypt' }) : null;
      const alarm = nextAlarm();
      let hijri = '';
      try { hijri = new Intl.DateTimeFormat(LOCALE + '-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now); } catch (_) {}
      const tile = (label, value) => h('div', 'lb-hero-tile', h('small', null, label), h('b', null, value));
      put(box,
        h('div', 'lb-hero-top', h('span', null, [cfg.weather?.city, w ? wxText(w.weather_code) : ''].filter(Boolean).join(' · ')), w ? h('b', null, wxIcon(w.weather_code, w.is_day) + ' ' + wxDeg(w.temperature_2m) + '°') : null),
        h('div', 'lb-hero-time', fmtHM(now)),
        h('div', 'lb-hero-date', now.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })),
        hijri ? h('div', 'lb-hero-hijri', hijri) : null,
        h('div', 'lb-hero-tiles', alarm ? tile(t('v2.w.alarm'), fmtHM(alarm)) : null, prayer ? tile(tp(prayer.label), fmtHM(prayer.time)) : null));
    };
    draw();
    return { tick: draw, update() { last = ''; draw(); }, destroy() {} };
  },
};

/** Western digits to Arabic-Indic (٠١٢٣٤٥٦٧٨٩). */
export const easternDigits = (s) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

W['lb-clock-ar'] = {
  needs: ['tick'],
  create(box) {
    box.classList.add('lb', 'lb-clock-ar');
    const time = h('div', 'lb-clock-t'), date = h('div', 'lb-clock-d');
    box.append(time, date);
    const draw = () => {
      const now = new Date();
      time.textContent = easternDigits(fmtHM(now));
      date.textContent = easternDigits(now.toLocaleDateString('ar-LY-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }));
    };
    draw();
    return { tick: draw, destroy() {} };
  },
};

W['lb-week'] = {
  needs: ['weather', 'calendar'],
  create(box) {
    const body = frame(box, 'v2.w.week', 'lb-week');
    const draw = () => {
      const w = D.weather && D.weather.daily;
      const events = D.calendar?.events || [];
      const c = coords();
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
        const evs = events.filter((e) => e.start >= d.getTime() && e.start < d.getTime() + 86_400_000);
        let friday = null;
        if (d.getDay() === 5 && c) friday = computePrayerTimes(new Date(d.getTime() + 12 * 3_600_000), c.lat, c.lon, { method: 'egypt' })?.dhuhr;
        days.push(h('div', 'lb-day' + (i === 0 ? ' on' : ''),
          h('b', null, d.toLocaleDateString(LOCALE, { weekday: 'short' })),
          w && w.weather_code?.[i] != null ? h('span', 'lb-wx', wxIcon(w.weather_code[i]) + ' ' + wxDeg(w.temperature_2m_max[i]) + '°') : null,
          friday ? h('small', 'lb-friday', '🕌 ' + fmtHM(friday)) : null,
          ...evs.slice(0, 2).map((e) => h('small', 'lb-ev', e.title || ''))));
      }
      put(body, h('div', 'lb-days', ...days));
    };
    draw();
    return { update: draw, destroy() {} };
  },
};

// ---------------------------------------------------------------- personal
const REMINDERS_KEY = 'pb-v2-reminders';
/** The reminders the assistant set (assistant.js records them), the future ones, soonest first. */
export function reminders(now = Date.now()) {
  try { return JSON.parse(localStorage.getItem(REMINDERS_KEY) || '[]').filter((r) => r && r.at > now).sort((a, b) => a.at - b.at); } catch (_) { return []; }
}
export function addReminder(at, label) {
  const list = reminders().concat({ at, label: String(label || '').slice(0, 120) }).slice(-30);
  try { localStorage.setItem(REMINDERS_KEY, JSON.stringify(list)); } catch (_) {}
}

W['lb-reminders'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.reminders', 'lb-reminders');
    let last = '';
    const draw = () => {
      const list = reminders();
      const key = JSON.stringify(list);
      if (key === last) return;
      last = key;
      put(body, ...(list.length ? list.slice(0, 6).map((r) => rowOf(h('b', null, fmtHM(new Date(r.at))), h('span', 'lb-grow', r.label || t('v2.w.reminder'))))
        : [empty('v2.w.noReminders')]));
    };
    draw();
    return { tick() { if (new Date().getSeconds() % 10 === 0) draw(); }, destroy() {} };
  },
};

/** One utterance through the phone's recognizer; resolves with the text, or null. */
function listenOnce(lang = document.documentElement.lang || '') {
  return new Promise((resolve) => {
    if (!bridge?.canListen?.()) { resolve(null); return; }
    const id = bridge.listen(lang, false) || 0;
    if (!id) { resolve(null); return; }
    dictationSessions.set(id, (kind, text) => {
      if (kind === 'final') { dictationSessions.delete(id); resolve(text); }
      else if (kind === 'error') { dictationSessions.delete(id); resolve(null); }
    });
  });
}

polled('lb-voice-notes', 'v2.w.voiceNotes', 60_000, () => v2('notes'), (d, o, refresh) => {
  if (failed(d)) return errorLine(d);
  const rec = button('🎙️ ' + t('v2.w.record'), async (b) => {
    b.disabled = true; b.textContent = t('v2.w.listening');
    const text = await listenOnce();
    if (text) await post('notes', 'add', '?text=' + encodeURIComponent(text)).catch(() => {});
    refresh();
  });
  if (!bridge?.listen) rec.hidden = true;
  return [...(d.notes || []).slice(0, 5).map((n) => h('div', 'lb-note-row', h('small', null, n.at.slice(5)), ' ', n.text)), d.notes?.length ? null : empty('v2.w.noNotes'), rec];
});

const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
/** Days in a row a habit was ticked, up to today (today not ticked yet does not break it). */
export function streak(days, today = new Date()) {
  let n = 0;
  const d = new Date(today);
  if (!days.includes(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.includes(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

W['lb-habits'] = {
  needs: [],
  create(box, { o }) {
    const body = frame(box, 'v2.w.habits', 'lb-habits');
    const names = String(o.habits || t('v2.w.defaultHabits')).split(/[,،]/).map((x) => x.trim()).filter(Boolean).slice(0, 8);
    const draw = () => {
      const data = store.get('lb-habits', {});
      put(body, ...(names.length ? names.map((n) => {
        const days = data[n] || [];
        const on = days.includes(dayKey());
        const b = button((on ? '☑ ' : '☐ ') + n, () => {
          const d = store.get('lb-habits', {});
          const list = new Set(d[n] || []);
          if (on) list.delete(dayKey()); else list.add(dayKey());
          d[n] = [...list].slice(-400);
          store.set('lb-habits', d);
          draw();
        }, 'lb-habit' + (on ? ' on' : ''));
        return rowOf(b, h('small', null, '🔥 ' + nf().format(streak(days))));
      }) : [empty('v2.w.setHabits')]));
    };
    draw();
    return { destroy() {} };
  },
};

W['lb-expenses'] = {
  needs: [],
  create(box, { o }) {
    const body = frame(box, 'v2.w.expenses', 'lb-expenses');
    const amounts = String(o.amounts || '1, 5, 10').split(',').map((x) => Number(x.trim())).filter((x) => x > 0).slice(0, 6);
    const draw = () => {
      const list = store.get('lb-expenses', []);
      const now = new Date();
      const today = list.filter((x) => dayKey(new Date(x.at)) === dayKey(now)).reduce((s, x) => s + x.lyd, 0);
      const month = list.filter((x) => { const d = new Date(x.at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).reduce((s, x) => s + x.lyd, 0);
      put(body, rowOf(big(nf(2).format(today), t('v2.w.todayLyd')), big(nf(2).format(month), t('v2.w.monthLyd'))),
        h('div', 'lb-row lb-wrap', ...amounts.map((a) => button('+' + nf().format(a), () => {
          const l = store.get('lb-expenses', []).filter((x) => Date.now() - x.at < 400 * 86_400_000);
          l.push({ at: Date.now(), lyd: a });
          store.set('lb-expenses', l);
          draw();
        }, 'lb-mini')), button('↶', () => { const l = store.get('lb-expenses', []); l.pop(); store.set('lb-expenses', l); draw(); }, 'lb-mini')));
    };
    draw();
    return { destroy() {} };
  },
};

W['lb-qr'] = {
  needs: [],
  create(box, { o }) {
    box.classList.add('lb', 'lb-qrw');
    const text = String(o.text || '').trim();
    put(box, text ? [qr(text), o.caption ? h('div', 'lb-sub', o.caption) : null] : [empty('v2.w.setQr')]);
    return { destroy() {} };
  },
};

W['lb-guest'] = {
  needs: [],
  create(box) {
    box.classList.add('lb', 'lb-guest');
    const draw = () => {
      const on = document.body.classList.contains('v2-guest');
      put(box, button((on ? '🙈 ' : '👁️ ') + t(on ? 'v2.w.guestOn' : 'v2.w.guestOff'), () => {
        const next = !document.body.classList.contains('v2-guest');
        document.body.classList.toggle('v2-guest', next);
        store.set('v2-guest', next);
        window.dispatchEvent(new CustomEvent('pb-guest', { detail: next }));
        draw();
      }, 'lb-huge' + (on ? ' on' : '')));
    };
    draw();
    return { destroy() {} };
  },
};

polled('lb-football', 'v2.w.football', 600_000, (o) => v2('football', o.leagues || 'PL'), (d) => {
  if (failed(d)) return errorLine(d);
  if (!d.configured) return empty('v2.w.setFootball');
  if (d.error) return h('div', 'lb-err', d.error);
  if (!d.matches?.length) return empty('v2.w.noMatches');
  return d.matches.slice(0, 8).map((m) => rowOf(h('small', null, m.league), h('span', 'lb-grow', `${m.home} – ${m.away}`),
    h('b', null, m.homeGoals != null ? `${m.homeGoals}:${m.awayGoals}` : fmtHM(new Date(m.at)))));
});

const LANGS = { en: 'English', ar: 'Arabic (Libyan)', it: 'Italian', tr: 'Turkish', fr: 'French' };
W['lb-translate'] = {
  needs: [],
  create(box, { o }) {
    const body = frame(box, 'v2.w.translate', 'lb-translate');
    const out = h('div', 'lb-trans');
    const mic = button('🎙️ ' + t('v2.w.speak'), async (b) => {
      b.disabled = true; out.textContent = t('v2.w.listening');
      const text = await listenOnce();
      if (!text) { out.textContent = t('v2.w.noMatch'); b.disabled = false; return; }
      out.textContent = '…';
      try {
        const before = Math.max(0, ...((await api('/assistant', 'GET', 6000))?.messages || []).map((m) => m.id));
        await api('/assistant/ask?text=' + encodeURIComponent(`Translate into ${LANGS[o.to] || 'English'}, answer with the translation only: ${text}`), 'POST', 15_000);
        let reply = null;
        for (let i = 0; i < 40 && !reply; i++) {
          await new Promise((r) => setTimeout(r, 1500));
          reply = ((await api('/assistant', 'GET', 6000))?.messages || []).find((m) => m.id > before && m.role === 'assistant');
        }
        put(out, h('small', null, text), h('div', 'lb-trans-out', reply ? reply.text : t('v2.w.unavailable')));
      } catch (_) { out.textContent = t('v2.w.unavailable'); }
      b.disabled = false;
    });
    if (!bridge?.listen) { mic.hidden = true; out.textContent = t('v2.w.phoneOnly'); }
    body.append(mic, out);
    return { destroy() {} };
  },
};

W['lb-phone-alarms'] = {
  needs: ['tick'],
  create(box) {
    const body = frame(box, 'v2.w.phoneAlarms', 'lb-phone-alarms');
    let last = '';
    const draw = () => {
      const a = nextAlarm();
      const key = a ? String(a.getTime()) : 'none';
      if (key === last) return;
      last = key;
      put(body, a ? big(fmtHM(a), a.toLocaleDateString(LOCALE, { weekday: 'long' })) : empty('v2.w.noAlarm'),
        bridge?.openAlarms ? button('⏰ ' + t('v2.w.openClock'), () => { try { bridge.openAlarms(); } catch (_) {} }) : null);
    };
    draw();
    return { tick() { if (new Date().getSeconds() % 20 === 0) draw(); }, destroy() {} };
  },
};

// guest mode survives a restart of the panel
// (after main.js has finished loading: this module is imported while main.js is still evaluating)
setTimeout(() => { if (store.get('v2-guest', false) === true && feature('guestMode')) document.body.classList.add('v2-guest'); }, 0);
void dictationErrors;

// ---------------------------------------------------------------- the call to prayer with the app closed (م-18)
// Feature switches › Call to prayer with the app closed: the next prayer times (today and tomorrow) go to the app's own
// alarms every hour, so the notification comes even when PhoneBox is closed. Off clears them once.
let prayerSent = '';
function syncPrayerAlarms() {
  if (!bridge?.setPrayerAlarms) return;
  const on = feature('adhanClosed');
  const c = on ? coords() : null;
  let list = [];
  if (c) {
    const now = new Date();
    for (let d = 0; d < 2; d++) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 12);
      const times = computePrayerTimes(day, c.lat, c.lon, { method: 'egypt' }) || {};
      for (const key of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
        const at = times[key] instanceof Date ? times[key].getTime() : Number(times[key]);
        if (Number.isFinite(at) && at > Date.now()) list.push({ at, name: tp(PRAYER_NAMES[key]), text: t('v2.w.prayerNow', { name: tp(PRAYER_NAMES[key]) }) });
      }
    }
    list = list.sort((a, b) => a.at - b.at).slice(0, 6);
  }
  const json = JSON.stringify(list);
  if (json === prayerSent) return;
  prayerSent = json;
  try { bridge.setPrayerAlarms(json); } catch (_) {}
}
setTimeout(() => { syncPrayerAlarms(); setInterval(syncPrayerAlarms, 3_600_000); }, 5000);
