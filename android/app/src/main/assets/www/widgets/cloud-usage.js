import { LOCALE, api, fmtHM, h, t } from '../main.js';
import { W } from '../registry.js';

// ---------------------------------------------------------------- Cloud usage (hasan6961239 fork)
// Cloudflare Workers requests today and Netlify build minutes and sites, each against its plan limit, read by the agent
// every ten minutes (CloudUsage.cs) while this widget is on an enabled page. The tokens stay on the computer: the phone
// reads /api/cloud-usage, which carries the numbers only.

const LABELS = { 'workers-requests': 'w.cloud.workers', 'build-minutes': 'w.cloud.minutes', sites: 'w.cloud.sites' };

export function meterPercent(m) {
  return m && m.limit > 0 ? Math.max(0, Math.min(100, (m.used / m.limit) * 100)) : 0;
}

function when(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  const sameDay = new Date().toDateString() === d.toDateString();
  return sameDay ? fmtHM(d) : d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
}

function meter(m) {
  const pct = meterPercent(m);
  const level = pct >= 95 ? 'cu-crit' : pct >= 80 ? 'cu-warn' : '';
  const nf = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
  return h('div', 'cu-meter ' + level,
    h('div', 'cu-line', h('span', 'cu-label', t(LABELS[m.kind] || m.kind)), h('b', 'cu-pct', `${Math.round(pct)}%`)),
    h('div', 'cu-bar', h('i', null)),
    h('div', 'cu-sub', h('span', null, `${nf.format(m.used)} / ${nf.format(m.limit)}`),
      h('span', null, m.resetsAt ? t('w.cloud.resets', { when: when(m.resetsAt) }) : '')));
}

W['cloud-usage'] = {
  needs: ['tick'],
  create(box) {
    const body = h('div', 'cu-body');
    box.append(h('div', 'w-title', t('w.cloud.title')), body);
    let last = '', next = 0;
    const render = (d) => {
      const key = JSON.stringify(d);
      if (key === last) return;
      last = key;
      if (!d || (!d.cloudflare && !d.netlify)) { body.replaceChildren(h('div', 'empty', t('w.cloud.noToken'))); return; }
      const services = Array.isArray(d.services) ? d.services : [];
      if (!services.length) { body.replaceChildren(h('div', 'empty', t('w.loading'))); return; }
      body.replaceChildren(...services.map((s) => h('div', 'cu-svc cu-' + s.id,
        h('div', 'cu-name', s.name, s.account ? h('span', 'cu-acct', s.account) : null),
        ...(s.error ? [h('div', 'cu-err', s.error)] : (s.meters || []).map(meter)))));
      for (const el of body.querySelectorAll('.cu-meter')) {
        const pct = el.querySelector('.cu-pct').textContent;
        el.querySelector('.cu-bar i').style.width = pct;
      }
    };
    const load = () => api('/cloud-usage', 'GET', 8000).then(render, () => {});
    load();
    return {
      tick() { if (Date.now() >= next) { next = Date.now() + 60_000; load(); } },
      destroy() {},
    };
  },
};
