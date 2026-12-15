// Line icons for the plan-v2 mockups: one stroke weight, rounded caps, 24-unit grid. <i data-i="name"></i> becomes an SVG.
if (location.search.indexOf("still") >= 0) document.documentElement.classList.add("still");
const PB_ICONS = {
  home: '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6 9.6V19a1 1 0 0 0 1 1h3.5v-5.2h3V20H17a1 1 0 0 0 1-1V9.6"/>',
  bed: '<path d="M3 18.5V7"/><path d="M3 14h18v4.5"/><path d="M21 14v-2.5A2.5 2.5 0 0 0 18.5 9H11v5"/><circle cx="7" cy="11" r="1.8"/>',
  moon: '<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5 7.6 7.6 0 1 0 19.5 14.6Z"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v2.5"/>',
  spark: '<path d="M12 3.5c.6 3.9 2.1 5.4 6 6-3.9.6-5.4 2.1-6 6-.6-3.9-2.1-5.4-6-6 3.9-.6 5.4-2.1 6-6Z"/><path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5Z"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 18.5h18"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.5v3.5M14 3.5v3.5M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/>',
  ram: '<rect x="3.5" y="7.5" width="17" height="8" rx="1.5"/><path d="M7 15.5V18M10.3 15.5V18M13.6 15.5V18M17 15.5V18M7.5 10.5v2M11 10.5v2M14.5 10.5v2"/>',
  net: '<path d="M8 4.5v14M4.5 15 8 18.5 11.5 15"/><path d="M16 19.5v-14M12.5 9 16 5.5 19.5 9"/>',
  cloud: '<path d="M7.2 18.5a4.2 4.2 0 0 1-.6-8.4 5.6 5.6 0 0 1 10.9 1.4 3.5 3.5 0 0 1-.5 7Z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"/>',
  bolt: '<path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12Z"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.7 0-1 .8-1.6 1.8-1.6h2.2a3.8 3.8 0 0 0 3.8-3.8c0-4-3.8-7.2-8.5-7.2Z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.6" r="1"/><circle cx="15.2" cy="8.4" r="1"/>',
  wifi: '<path d="M3.5 9.5a12 12 0 0 1 17 0"/><path d="M6.6 12.7a7.6 7.6 0 0 1 10.8 0"/><path d="M9.7 15.8a3.2 3.2 0 0 1 4.6 0"/><circle cx="12" cy="19" r=".6"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.2"/><path d="M11 18h2"/>',
  shield: '<path d="M12 3.5 5 6.3v5.2c0 4.3 3 7.7 7 9 4-1.3 7-4.7 7-9V6.3Z"/><path d="m9.2 12 2 2 3.8-4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>',
  alarm: '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.2 1.5M4.5 5.5 7 3.5M19.5 5.5 17 3.5"/>',
  chat: '<path d="M5 18.5V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8.5Z"/><path d="M9 9.5h6M9 12.5h3.5"/>',
  wa: '<path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6Z"/><path d="M9.3 9.1c.2 2.6 2.4 4.7 5 5l.9-1.2-1.6-.9-.7.6a3.5 3.5 0 0 1-2-2l.6-.7-.9-1.6Z"/>',
  check: '<path d="m5.5 12.5 4.2 4 8.8-9"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  chev: '<path d="m14.5 6-6 6 6 6"/>',
  chevd: '<path d="m6 9.5 6 6 6-6"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  key: '<circle cx="8" cy="15" r="3.8"/><path d="m10.8 12.3 8-8M16 7l2.5 2.5M13.8 9.2l2 2"/>',
  swipe: '<path d="M8 8 4.5 11.5 8 15"/><path d="M16 8l3.5 3.5L16 15"/><path d="M5 11.5h14"/>',
  sliders: '<path d="M4.5 7h9M17.5 7h2M4.5 17h3M11.5 17h8"/><circle cx="15.5" cy="7" r="2"/><circle cx="9.5" cy="17" r="2"/>',
  layers: '<path d="m12 4 8.5 4.5L12 13 3.5 8.5Z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/><path d="m3.5 16 8.5 4.5 8.5-4.5" opacity=".5"/>',
  terminal: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m7.5 10 2.5 2-2.5 2M12.5 14.5H16"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5Z"/><path d="M10 20h4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2"/>',
  eye: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  wave: '<path d="M3.5 12h1.5M7.5 8.5v7M11 5.5v13M14.5 8v8M18 10.5v3M20.5 12h0"/>',
  drop: '<path d="M12 3.8s6 6.4 6 10.4a6 6 0 0 1-12 0c0-4 6-10.4 6-10.4Z"/>',
  pulse: '<path d="M3.5 12.5h4l2-5 3.5 10 2.5-6.5 1.5 1.5h3.5"/>',
  flame: '<path d="M12 20.5a6 6 0 0 0 6-6c0-3.5-2.6-5.6-3.6-8.5-.9 2.2-2.2 3.2-3.4 3.2.4-2.2-.3-4.3-1.7-5.7C9 7.4 6 10.4 6 14.5a6 6 0 0 0 6 6Z"/>',
  play: '<path d="M8 5.5v13l10-6.5Z"/>',
  power: '<path d="M12 3.5v8"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>',
  dev: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
  plug: '<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0Z"/><path d="M12 16.5v4"/>',
  dot: '<circle cx="12" cy="12" r="3" fill="currentColor"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M4.5 11.5h10a5 5 0 0 1 0 10H12"/>',
};
function pbIcons(root = document) {
  for (const el of root.querySelectorAll('i[data-i]')) {
    const body = PB_ICONS[el.dataset.i] || '';
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }
}
document.addEventListener('DOMContentLoaded', () => pbIcons());
