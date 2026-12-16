import { D, cfg, fmtHM, t, tp, wxDeg, wxText } from '../main.js';
import { nextPrayer, resolveCoords } from './prayer-times.js';

// ---------------------------------------------------------------- assistant answers made on the phone (plan v2)
// Feature switches › Answers on the phone: the time, the date, the next prayer and the weather are answered here, in a
// moment and with no request (plan section 7.3: "on the phone directly, without Claude"). Anything else goes to Claude.
// Feature switches › Approve by voice: "allow" / "deny" said to the assistant answers the open Claude Code approval.

const norm = (s) => String(s || '').toLowerCase().replace(/[؟?!.،,]/g, ' ').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();

const TIME = /(قداش|كم) (الساعه|الوقت)|الساعه كم|what time|the time\b/;
const DATE = /(شنو|اش|كم) (التاريخ|اليوم)|تاريخ اليوم|what(?:'s| is) the date|what day/;
const PRAYER = /(امتي|وقتاش|متي|قداش|وين) (الصلاه|المغرب|العشاء|العشا|الظهر|العصر|الفجر|الاذان)|الصلاه الجايه|next prayer|when is (maghrib|isha|dhuhr|asr|fajr)/;
const WEATHER = /(الجو|الطقس|الحراره|الدنيا) (اليوم|كيف|شنو|بكره)?|كيف الجو|شن الجو|weather|temperature/;

/** A local answer for the text, or null when Claude should answer. */
export function localAnswer(text, now = new Date()) {
  if (window.pbFeature?.(cfg, 'voiceLocal') !== true) return null;
  const q = norm(text);
  if (!q || q.split(' ').length > 9) return null; // a long sentence is a real question
  if (TIME.test(q)) return t('v2.voice.time', { time: fmtHM(now) });
  if (DATE.test(q)) {
    const date = now.toLocaleDateString(document.documentElement.lang || undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    let hijri = '';
    try { hijri = new Intl.DateTimeFormat((document.documentElement.lang || 'ar') + '-u-ca-islamic-umalqura', { day: 'numeric', month: 'long' }).format(now); } catch (_) {}
    return t('v2.voice.date', { date }) + (hijri ? ' ' + t('v2.voice.hijri', { date: hijri }) : '');
  }
  if (PRAYER.test(q)) {
    const c = resolveCoords(null, cfg.weather);
    if (!c) return t('v2.voice.noPlace');
    const next = nextPrayer(now, c.lat, c.lon, { method: 'egypt' });
    return next ? t('v2.voice.prayer', { name: tp(next.label), time: fmtHM(next.time) }) : null;
  }
  if (WEATHER.test(q)) {
    const w = D.weather;
    if (!w || !w.current) return t('v2.voice.noWeather');
    const d = w.daily || {};
    return t('v2.voice.weather', { desc: wxText(w.current.weather_code), now: wxDeg(w.current.temperature_2m),
      hi: d.temperature_2m_max ? wxDeg(d.temperature_2m_max[0]) : wxDeg(w.current.temperature_2m) });
  }
  return null;
}

const ALLOW = /^(وافق|موافق|اسمح|اقبل|نعم|ايوه|اه|ايه|تمام|yes|allow|approve|ok)( |$)/;
const DENY = /^(ارفض|رفض|لا|ما توافقش|no|deny|reject)( |$)/;
/** "allow" or "deny" for a short spoken answer to an open approval, else null. */
export function voiceVerdict(text) {
  if (window.pbFeature?.(cfg, 'voiceApprove') !== true) return null;
  const q = norm(text);
  if (!q || q.split(' ').length > 4) return null;
  return ALLOW.test(q) ? 'allow' : DENY.test(q) ? 'deny' : null;
}
