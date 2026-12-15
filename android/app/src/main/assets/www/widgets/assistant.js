import { api, bridge, curPage, h, haptic, icon, pages, t } from '../main.js';
import { W } from '../registry.js';
import { dictationErrors, dictationSessions } from './dictation-session.js';

// ---------------------------------------------------------------- Assistant (hasan6961239 fork)
// A chat with Claude from the panel. The agent answers (Assistant.cs) with Claude Code on the computer (the user's own
// plan) or with an Anthropic API key, switched by the pill at the top; the phone polls /api/assistant for the reply.
// The mic uses the phone's speech recognizer (the Dictation bridge), answers can be read aloud (the Home Assistant
// voice text-to-speech), an alarm the user asked for goes straight into the Clock app, and a finished Claude Code
// session can be announced.

const seenAlarms = new Set(); // message ids whose alarm was already set (one per panel, whatever the widget count)

export function backendLabel(b) { return b === 'api' ? t('w.assist.api') : t('w.assist.code'); }

function hm(a) { return `${String(a.hour).padStart(2, '0')}:${String(a.minute).padStart(2, '0')}`; }

W.assistant = {
  needs: ['tick'],
  create(box, { o, page }) {
    box.classList.add('as');
    const lang = String(o.language || '').trim();
    const speak = (text) => { if (o.speak !== false && bridge?.speakHaVoice && text) try { bridge.speakHaVoice(text.slice(0, 600), lang); } catch (_) {} };
    const pillCode = h('button', 'as-pill', t('w.assist.code'));
    const pillApi = h('button', 'as-pill', t('w.assist.api'));
    const switcher = h('div', 'as-switch', pillCode, pillApi);
    const clear = h('button', 'as-clear', t('w.assist.clear'));
    const list = h('div', 'as-list');
    const input = h('input', 'as-input');
    input.type = 'text'; input.placeholder = t('w.assist.placeholder'); input.enterKeyHint = 'send';
    const mic = h('button', 'as-mic', icon('mic'));
    mic.setAttribute('aria-label', t('w.dictate.tap'));
    const send = h('button', 'as-send', t('w.assist.send'));
    box.append(h('div', 'as-head', h('span', 'w-title', t('w.assist.title')), switcher, clear), list, h('div', 'as-bar', input, mic, send));

    let state = null, last = '', next = 0, firstLoad = true, session = 0, alive = true;
    const spoken = new Set();
    const render = () => {
      const key = JSON.stringify(state);
      if (key === last) return;
      last = key;
      const s = state || { messages: [] };
      pillCode.classList.toggle('on', s.backend !== 'api');
      pillApi.classList.toggle('on', s.backend === 'api');
      const rows = (s.messages || []).map((m) => h('div', 'as-msg ' + (m.role === 'user' ? 'as-me' : 'as-ai') + (m.error ? ' as-err' : ''),
        m.text, m.alarm ? h('div', 'as-alarm', '⏰ ' + t('w.assist.alarm', { time: hm(m.alarm) })) : null));
      if (s.busy) rows.push(h('div', 'as-msg as-ai as-wait', t('w.assist.thinking')));
      if (!rows.length) rows.push(h('div', 'empty', t('w.assist.empty')));
      list.replaceChildren(...rows);
      list.scrollTop = list.scrollHeight;
      // replies that arrived while this panel watched: read aloud once, alarms set once
      for (const m of s.messages || []) {
        if (m.role !== 'assistant') continue;
        if (firstLoad) { spoken.add(m.id); if (m.alarm) seenAlarms.add(m.id); continue; }
        if (!spoken.has(m.id)) { spoken.add(m.id); if (!m.error) speak(m.text); }
        if (m.alarm && !seenAlarms.has(m.id)) {
          seenAlarms.add(m.id);
          try { bridge?.setClockAlarm?.(m.alarm.hour, m.alarm.minute, m.alarm.label || t('w.assist.title')); } catch (_) {}
        }
      }
      firstLoad = false;
    };
    const load = () => api('/assistant', 'GET', 6000).then((d) => { state = d; render(); }, () => {});
    const ask = async (text) => {
      text = String(text || '').trim();
      if (!text) return;
      haptic?.();
      input.value = '';
      state = { ...(state || {}), busy: true, messages: [...(state?.messages || []), { id: -Date.now(), role: 'user', text }] };
      render();
      try { await api('/assistant/ask?text=' + encodeURIComponent(text), 'POST', 8000); } catch (_) {}
      next = 0;
    };
    send.onclick = () => ask(input.value);
    input.onkeydown = (e) => { if (e.key === 'Enter') ask(input.value); };
    clear.onclick = () => api('/assistant/clear', 'POST', 6000).then(load, () => {});
    const choose = (b) => api('/assistant/backend?backend=' + b, 'POST', 6000).then(load, () => {});
    pillCode.onclick = () => choose('claude-code');
    pillApi.onclick = () => choose('api');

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

    const finished = (e) => {
      if (o.speakFinished === false || pages[curPage] !== page && o.speakFinishedAnywhere === false) return;
      speak(t('w.assist.finished', { name: e.detail?.name || '' }));
    };
    window.addEventListener('pb-session-finished', finished);
    load();
    return {
      tick() { const busy = state?.busy; if (Date.now() >= next) { next = Date.now() + (busy ? 1500 : 8000); load(); } },
      destroy() {
        alive = false;
        window.removeEventListener('pb-session-finished', finished);
        if (session) { try { bridge.cancelListening(session); } catch (_) {} dictationSessions.delete(session); }
      },
    };
  },
};
