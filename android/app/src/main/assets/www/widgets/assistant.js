import { api, approvals, bridge, cfg, curPage, decide, h, haptic, icon, online, pages, t } from '../main.js';
import { W } from '../registry.js';
import { dictationErrors, dictationSessions } from './dictation-session.js';
import { addReminder } from './v2.js';
import { localAnswer, voiceVerdict } from './v2-voice.js';

// ---------------------------------------------------------------- Assistant (hasan6961239 fork)
// A chat with Claude from the panel. The agent answers (Assistant.cs) with Claude Code on the computer (the user's own
// plan) or with an Anthropic API key, switched by the pill at the top; the phone polls /api/assistant for the reply.
// The mic uses the phone's speech recognizer (the Dictation bridge), answers can be read aloud (the Home Assistant
// voice text-to-speech), an alarm the user asked for goes straight into the Clock app, and a finished Claude Code
// session can be announced.

const seenAlarms = new Set(); // message ids whose alarm was already set (one per panel, whatever the widget count)
// message ids already read aloud, one per panel too: with an assistant on two neighbouring pages both are on screen
// together, and each would read the same reply
const spoken = new Set();

export function backendLabel(b) { return b === 'api' ? t('w.assist.api') : b === 'auto' ? t('v2.assist.pillAuto') : t('w.assist.code'); }

// ---- plan v2: the assistant without the laptop (Feature switches › Assistant without the laptop) ----
// While the computer is away the phone asks the Anthropic API itself, with the key the agent handed it
// (/api/assistant/phone-key, paired phones only, only with the switch on), within the monthly limit shared with the
// computer. The conversation of those minutes stays in this panel's memory; what the calls cost is kept here until the
// computer is back and then added to its monthly count.
const KEY_STORE = 'pb-assist-key', SPEND_STORE = 'pb-assist-spend';
const feature = (id) => !!window.pbFeature?.(cfg, id);
const month = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
function phoneKey() { try { return JSON.parse(localStorage.getItem(KEY_STORE) || 'null'); } catch (_) { return null; } }
function phoneSpend() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SPEND_STORE) || 'null'); } catch (_) {}
  return s && s.month === month() ? s : { month: month(), usd: 0, unreported: 0 };
}
const saveSpend = (s) => { try { localStorage.setItem(SPEND_STORE, JSON.stringify(s)); } catch (_) {} };
// dollars per million input / output tokens, as in AssistantSpend.cs
function price(model) {
  const m = String(model || '');
  if (m.startsWith('claude-haiku-5')) return [0.1, 0.5];
  if (m.startsWith('claude-haiku')) return [1, 5];
  if (m.startsWith('claude-sonnet-5')) return [2, 10];
  if (m.startsWith('claude-sonnet')) return [3, 15];
  if (m.startsWith('claude-opus-5-5')) return [4, 20];
  if (m.startsWith('claude-fable-5-2')) return [8, 40];
  if (m.startsWith('claude-fable')) return [10, 50];
  return [5, 25];
}
async function syncPhoneKey() {
  if (!feature('assistantApi')) { try { localStorage.removeItem(KEY_STORE); } catch (_) {} return; }
  try {
    const k = await api('/assistant/phone-key', 'GET', 6000);
    if (k && k.key) localStorage.setItem(KEY_STORE, JSON.stringify({ key: k.key, model: k.model, limitUsd: k.limitUsd, spentUsd: k.spentUsd || 0 }));
    else localStorage.removeItem(KEY_STORE);
  } catch (e) { if (/403/.test(String(e?.message || e))) try { localStorage.removeItem(KEY_STORE); } catch (_) {} }
  const s = phoneSpend();
  if (s.unreported > 0) {
    try { await api('/assistant/spend?usd=' + s.unreported.toFixed(6), 'POST', 6000); s.unreported = 0; saveSpend(s); } catch (_) {}
  }
}
const PHONE_SYSTEM = 'You are the voice and chat assistant on the user\'s bedside phone, while their computer is away. Answer ' +
  'briefly and in the user\'s language (often Libyan Arabic). When the user asks for an alarm at a time, add one line at the very ' +
  'end: [[ALARM HH:MM short label]] with a 24-hour time; to be reminded in some minutes or hours, add [[TIMER minutes short label]].';
async function askFromPhone(history) {
  const k = phoneKey();
  if (!k?.key) throw new Error(t('v2.assist.noKey'));
  const s = phoneSpend();
  const limit = Number(k.limitUsd) || 50;
  if ((Number(k.spentUsd) || 0) + s.unreported >= limit) throw new Error(t('v2.assist.limitReached', { limit }));
  const messages = [];
  for (const m of history) {
    const role = m.role === 'user' ? 'user' : 'assistant';
    if (!messages.length && role !== 'user') continue;
    if (messages.length && messages[messages.length - 1].role === role) messages[messages.length - 1].content += '\n\n' + m.text;
    else messages.push({ role, content: m.text });
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': k.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: k.model || 'claude-sonnet-5-5', max_tokens: 1024, system: PHONE_SYSTEM + ' Now: ' + new Date().toString(), messages }),
  });
  const j = await r.json().catch(() => ({}));
  const u = j.usage || {};
  const [pin, pout] = price(k.model);
  const cost = (((u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0)) * pin + (u.output_tokens || 0) * pout) / 1e6;
  if (cost > 0) { s.usd += cost; s.unreported += cost; saveSpend(s); }
  if (!r.ok) throw new Error(j?.error?.message || ('HTTP ' + r.status));
  if (j.stop_reason === 'refusal') throw new Error('Claude declined to answer that');
  return (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
}
// [[ALARM HH:MM label]] and [[TIMER minutes label]] lines, as the agent's Assistant.TakeAlarm / TakeTimer read them
function takeLines(text) {
  let alarm = null, timer = null;
  text = text.replace(/\[\[ALARM\s+(\d{1,2}):(\d{2})\s*([^\]]*)\]\]/, (_, hh, mm, label) => {
    if (+hh < 24 && +mm < 60) alarm = { hour: +hh, minute: +mm, label: label.trim().slice(0, 60) };
    return '';
  });
  text = text.replace(/\[\[TIMER\s+(\d{1,4})\s*([^\]]*)\]\]/, (_, min, label) => {
    if (+min >= 1 && +min <= 4320) timer = { minutes: +min, label: label.trim().slice(0, 60) };
    return '';
  });
  return { text: text.trim(), alarm, timer };
}
const seenTimers = new Set();

function hm(a) { return `${String(a.hour).padStart(2, '0')}:${String(a.minute).padStart(2, '0')}`; }

W.assistant = {
  needs: ['tick'],
  create(box, { o, page }) {
    box.classList.add('as');
    const lang = String(o.language || '').trim();
    // With no language set the phone reads in its own language: an Arabic reply on a phone set to English came out
    // silent or garbled, so a reply in Arabic script asks for an Arabic voice (Android falls back when none is installed)
    const voiceFor = (text) => lang || (/[؀-ۿ]/.test(text) ? 'ar' : '');
    const speak = (text) => { if (o.speak !== false && bridge?.speakHaVoice && text) try { bridge.speakHaVoice(text.slice(0, 600), voiceFor(text)); } catch (_) {} };
    const pillCode = h('button', 'as-pill', t('w.assist.code'));
    const pillApi = h('button', 'as-pill', t('w.assist.api'));
    const pillAuto = h('button', 'as-pill', t('v2.assist.pillAuto'));
    const switcher = h('div', 'as-switch', pillCode, pillApi, pillAuto);
    const clear = h('button', 'as-clear', t('w.assist.clear'));
    const list = h('div', 'as-list');
    const input = h('input', 'as-input');
    input.type = 'text'; input.placeholder = t('w.assist.placeholder'); input.enterKeyHint = 'send';
    const mic = h('button', 'as-mic', icon('mic'));
    mic.setAttribute('aria-label', t('w.dictate.tap'));
    const send = h('button', 'as-send', t('w.assist.send'));
    box.append(h('div', 'as-head', h('span', 'w-title', t('w.assist.title')), switcher, clear), list, h('div', 'as-bar', input, mic, send));

    let state = null, last = '', next = 0, firstLoad = true, session = 0, alive = true;
    // the minutes the computer is away: answered from the phone, kept here (plan v2)
    let local = [], localBusy = false, localId = 1e12;
    // the last message id the computer had when this widget sent it a question (-1: no question waiting for its answer)
    let askedAfter = -1, askedText = '';
    const away = () => online === false && feature('assistantApi') && (state?.backend === 'auto' || state?.backend === 'api' || !state);
    const startsDone = new Set(); // proposed new sessions answered here (started or not)
    const render = () => {
      const key = JSON.stringify(state);
      if (key === last) return;
      last = key;
      const s = state || { messages: [] };
      pillCode.classList.toggle('on', s.backend !== 'api' && s.backend !== 'auto');
      pillApi.classList.toggle('on', s.backend === 'api');
      pillAuto.classList.toggle('on', s.backend === 'auto');
      const all = [...(s.messages || []), ...local];
      const rows = all.map((m) => {
        const extra = [];
        if (m.alarm) extra.push(h('div', 'as-alarm', '⏰ ' + t('w.assist.alarm', { time: hm(m.alarm) })));
        if (m.timer) extra.push(h('div', 'as-alarm', '⏳ ' + t('v2.assist.timer', { minutes: m.timer.minutes })));
        if (m.reply && !m.replyDone) {
          const yes = h('button', 'as-pill on', t('v2.assist.send'));
          const no = h('button', 'as-pill', t('v2.assist.cancel'));
          yes.onclick = () => { m.replyDone = true; api('/assistant/reply?session=' + encodeURIComponent(m.reply.sessionId) + '&text=' + encodeURIComponent(m.reply.text), 'POST', 8000).then(() => speak(t('v2.assist.sent', { session: m.reply.session })), () => {}); last = ''; render(); };
          no.onclick = () => { m.replyDone = true; last = ''; render(); };
          extra.push(h('div', 'as-reply', h('div', '', t('v2.assist.replyTo', { session: m.reply.session }), ' «' + m.reply.text + '»'), h('div', 'as-switch', yes, no)));
        }
        // plan v2: a new Claude Code session the assistant proposed starts only once confirmed here
        if (m.start && !startsDone.has(m.id)) {
          const yes = h('button', 'as-pill on', t('v2.assist.startYes'));
          const no = h('button', 'as-pill', t('v2.assist.cancel'));
          yes.onclick = () => { startsDone.add(m.id); api('/assistant/start?project=' + encodeURIComponent(m.start.project) + '&text=' + encodeURIComponent(m.start.text), 'POST', 8000).then(() => speak(t('v2.assist.started', { project: m.start.project })), () => {}); last = ''; render(); };
          no.onclick = () => { startsDone.add(m.id); last = ''; render(); };
          extra.push(h('div', 'as-reply', h('div', '', t('v2.assist.startAsk', { project: m.start.project }), ' «' + m.start.text + '»'), h('div', 'as-switch', yes, no)));
        }
        return h('div', 'as-msg ' + (m.role === 'user' ? 'as-me' : 'as-ai') + (m.error ? ' as-err' : '') + (m.phone ? ' as-phone' : ''), m.text, ...extra);
      });
      if (s.busy || localBusy) rows.push(h('div', 'as-msg as-ai as-wait', t('w.assist.thinking')));
      if (away()) rows.unshift(h('div', 'as-note', t('v2.assist.onPhone')));
      if (!rows.length) rows.push(h('div', 'empty', t('w.assist.empty')));
      list.replaceChildren(...rows);
      list.scrollTop = list.scrollHeight;
      // replies that arrived while this panel watched: read aloud once, alarms set once
      for (const m of all) {
        if (m.role !== 'assistant') continue;
        if (firstLoad) { spoken.add(m.id); if (m.alarm) seenAlarms.add(m.id); if (m.timer) seenTimers.add(m.id); continue; }
        if (m.timer && !seenTimers.has(m.id)) {
          seenTimers.add(m.id);
          try { bridge?.setClockTimer?.(m.timer.minutes * 60, m.timer.label || t('w.assist.title')); } catch (_) {}
          addReminder(Date.now() + m.timer.minutes * 60_000, m.timer.label);
        }
        // the computer's answer to the question asked here: an error (no internet there, Claude Code failing) is handed
        // to the phone, which asks Claude itself with its own key
        if (askedAfter >= 0 && !m.phone && m.id > askedAfter) {
          askedAfter = -1;
          if (m.error) { const q = askedText; setTimeout(() => fallBack(q)); }
        }
        if (!spoken.has(m.id)) { spoken.add(m.id); if (!m.error) speak(m.text); }
        if (m.alarm && !seenAlarms.has(m.id)) {
          seenAlarms.add(m.id);
          try { bridge?.setClockAlarm?.(m.alarm.hour, m.alarm.minute, m.alarm.label || t('w.assist.title')); } catch (_) {}
          const at = new Date(); at.setHours(m.alarm.hour, m.alarm.minute, 0, 0); if (at < new Date()) at.setDate(at.getDate() + 1);
          addReminder(at.getTime(), m.alarm.label);
        }
      }
      firstLoad = false;
    };
    let keySynced = 0;
    const load = () => api('/assistant', 'GET', 6000).then((d) => {
      state = d;
      render();
      if (Date.now() - keySynced > 10 * 60_000) { keySynced = Date.now(); syncPhoneKey(); }
    }, () => { last = ''; render(); });
    // While Claude is thinking, poll on this widget's own timer as well: the panel's tick stops on the night screen
    // (main.js tick(): no emit('tick') while nightOn) and reaches only the pages next to the one showing, and a question
    // asked by voice at the bedside must still get its answer on screen and read aloud. At most 10 minutes.
    let chaseTimer = 0;
    const chase = (left = 400) => {
      clearTimeout(chaseTimer);
      if (!alive || left <= 0) return;
      chaseTimer = setTimeout(() => { if (alive) load().then(() => { if (state?.busy) chase(left - 1); }); }, 1500);
    };
    // The computer is there but could not answer (it has no internet, or Claude Code failed): the phone asks Claude itself,
    // as it does while the computer is away, when the API key switch is on and the phone holds the key. If the phone has
    // no internet either, the computer's error stays on screen.
    const fallBack = async (question) => {
      if (!alive || !question || !feature('assistantApi') || !phoneKey()?.key) return;
      localBusy = true; last = ''; render();
      try {
        // the question goes last: earlier answers given on the phone sit after the computer's messages in `local`
        const past = [...(state?.messages || []), ...local].filter((m) => !m.error && !(m.role === 'user' && m.text === question));
        const history = [...past.slice(-19), { role: 'user', text: question }];
        const r = takeLines(await askFromPhone(history));
        local.push({ id: localId++, role: 'assistant', text: r.text, alarm: r.alarm, timer: r.timer, phone: true });
      } catch (_) {}
      localBusy = false; last = ''; render();
    };
    const ask = async (text) => {
      text = String(text || '').trim();
      if (!text) return;
      haptic?.();
      input.value = '';
      // plan v2: "allow" / "deny" answers an open approval; the time, date, next prayer and weather are answered here
      const verdict = approvals.length ? voiceVerdict(text) : null;
      const quick = verdict ? t(verdict === 'allow' ? 'v2.voice.allowed' : 'v2.voice.denied') : localAnswer(text);
      if (quick) {
        local.push({ id: localId++, role: 'user', text }, { id: localId++, role: 'assistant', text: quick, phone: true });
        last = ''; render();
        if (verdict) decide(verdict);
        return;
      }
      if (away()) {
        // the computer is away: the phone answers (a question about the time needs no one)
        local.push({ id: localId++, role: 'user', text });
        localBusy = true; last = ''; render();
        try {
          const history = [...(state?.messages || []).filter((m) => !m.error), ...local].slice(-20);
          const r = takeLines(await askFromPhone(history));
          local.push({ id: localId++, role: 'assistant', text: r.text, alarm: r.alarm, timer: r.timer, phone: true });
        } catch (e) {
          local.push({ id: localId++, role: 'assistant', text: String(e?.message || e), error: true, phone: true });
        }
        localBusy = false; last = ''; render();
        return;
      }
      askedAfter = (state?.messages || []).reduce((n, m) => (m.id > n && m.id < 1e12 ? m.id : n), 0);
      askedText = text;
      state = { ...(state || {}), busy: true, messages: [...(state?.messages || []), { id: -Date.now(), role: 'user', text }] };
      render();
      let sent = true;
      try { await api('/assistant/ask?text=' + encodeURIComponent(text), 'POST', 8000); } catch (_) { sent = false; }
      next = 0;
      if (sent) { chase(); return; }
      // the computer did not take the question: the phone answers it (kept with the phone's messages, as the computer's
      // next list will not have it)
      askedAfter = -1;
      state = { ...state, busy: false, messages: (state.messages || []).filter((m) => m.id >= 0) };
      local.push({ id: localId++, role: 'user', text });
      fallBack(text);
    };
    send.onclick = () => ask(input.value);
    input.onkeydown = (e) => { if (e.key === 'Enter') ask(input.value); };
    clear.onclick = () => api('/assistant/clear', 'POST', 6000).then(load, () => {});
    const choose = (b) => api('/assistant/backend?backend=' + b, 'POST', 6000).then(load, () => {});
    pillCode.onclick = () => choose('claude-code');
    pillApi.onclick = () => choose('api');
    pillAuto.onclick = () => choose('auto');

    // the mic: one utterance through the phone's recognizer, sent as soon as it is final
    const onSpeech = (kind, text, id) => {
      if (!alive || id !== session) return;
      if (kind === 'partial') input.value = text;
      else if (kind === 'final') { dictationSessions.delete(session); session = 0; mic.classList.remove('on'); ask(text); }
      else if (kind === 'error') {
        dictationSessions.delete(session); session = 0; mic.classList.remove('on');
        if (text !== 'cancelled') input.placeholder = t(dictationErrors[text] || 'w.dictate.noMatch');
      }
    };
    mic.onclick = () => {
      if (session) { bridge.stopListening(session); return; }
      if (!bridge?.canListen?.()) { input.placeholder = t('w.dictate.unavailable'); return; }
      session = bridge.listen(lang, o.offline === true) || 0;
      if (!session) return;
      dictationSessions.set(session, onSpeech);
      mic.classList.add('on');
    };
    if (!bridge?.listen) mic.hidden = true;

    // the wake word (plan v2): "Ya Claude" or "Hey Claude" heard by the phone opens the mic of the first assistant
    const wake = () => { if (!session && !document.querySelector('.as-mic.on')) mic.click(); };
    window.addEventListener('pb-wake', wake);
    const finished = (e) => {
      if (!feature('sessionDoneVoice')) return;
      if (o.speakFinished === false || pages[curPage] !== page && o.speakFinishedAnywhere === false) return;
      speak(t('w.assist.finished', { name: e.detail?.name || '' }));
    };
    window.addEventListener('pb-session-finished', finished);
    load();
    // the poll for the reply: every 1.5 s while Claude is thinking, else every 8 s
    const poll = () => { const busy = state?.busy; if (Date.now() >= next) { next = Date.now() + (busy ? 1500 : 8000); load(); } };
    return {
      // The panel delivers its once-a-second tick as update('tick') (emit() and setActive() in main.js call
      // inst.update(kind)). With only a tick() method the poll never ran: a reply showed only when the widget was built
      // again (where firstLoad marks it as already read, so it was never spoken) or after a tap on a pill.
      update(kind) { if (kind === 'tick') poll(); },
      tick: poll,
      destroy() {
        alive = false;
        clearTimeout(chaseTimer);
        window.removeEventListener('pb-session-finished', finished);
        window.removeEventListener('pb-wake', wake);
        if (session) { try { bridge.cancelListening(session); } catch (_) {} dictationSessions.delete(session); }
      },
    };
  },
};
