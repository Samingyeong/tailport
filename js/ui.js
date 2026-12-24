// Small view helpers shared by every screen.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const P = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  minus: '<path d="M5 12h14"/>',
  turn: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/>',
  dog: '<path d="M7.500 7.200C9 6 15 6 16.500 7.200c1.400 1.300 2 3.400 2 6 0 4-2.700 6.800-6.500 6.800s-6.500-2.800-6.500-6.800c0-2.600.6-4.700 2-6z"/><path d="M7.800 7C5.500 5.300 3.200 6 2.900 8.500c-.2 2 .5 4.300 2.500 5M16.200 7c2.300-1.700 4.600-1 4.900 1.500.2 2-.5 4.300-2.500 5"/><path d="M9.500 12h.01M14.500 12h.01" stroke-width="2.400"/><path d="M10.800 14.800h2.400L12 16.200z" fill="currentColor"/>',
  cat: '<path d="M4.800 4.500l4 2.600c2-.6 4.400-.6 6.400 0l4-2.600v8.300c0 4.200-3 7-7.200 7s-7.200-2.800-7.200-7z"/><path d="M9 12.200h.01M15 12.200h.01" stroke-width="2.400"/><path d="M10.900 14.600h2.200L12 15.900z" fill="currentColor"/><path d="M2 13.500l3 .4M2.500 17l3-1M22 13.500l-3 .4M21.500 17l-3-1"/>',
  tag: '<path d="M12.500 4H20v7.500L11.500 20 4 12.500z"/><circle cx="16" cy="8" r="1.200"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M20 16l-5-5-8 8"/>',
  doc: '<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  stamp: '<path d="M9.500 13.500c.6-2-1.500-3.200-1.500-5.700a4 4 0 0 1 8 0c0 2.500-2.100 3.700-1.500 5.700M6 13.500h12a1.500 1.500 0 0 1 1.500 1.500v2h-15v-2A1.500 1.500 0 0 1 6 13.500zM5.500 20.500h13"/>',
  brush: '<path d="M14.5 4.5l5 5L10 19l-5 1 1-5z"/><path d="M12.5 6.5l5 5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
  insta: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><path d="M16.5 7.5h.01"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.5-.6-.6-2.5z"/>',
  chat: '<path d="M5 5h14v10H9l-4 4z"/>',
  home: '<path d="M4 11l8-6 8 6v8H4z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6h14v-6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
};
export const PAW = '<path d="M7.5 17.2c0-3.3 2.6-6.4 5.2-6.4s5.4 3.1 4.9 6.4c-.3 2.1-2.6 2.6-4.8 1.6-2.1 1-5.3 1-5.3-1.6z"/><circle cx="6.5" cy="9" r="2"/><circle cx="10.5" cy="5.5" r="2"/><circle cx="15.5" cy="6" r="2"/><circle cx="18.5" cy="10.5" r="2"/>';

export const icon = (d, size = 24, color = 'currentColor', sw = '1.8') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export function topbar({ back, label = '뒤로', title = '', right = '', close = false }) {
  const left = back
    ? `<a class="icon-btn" href="${back}" aria-label="${label}">${icon(close ? P.close : P.back)}</a>`
    : '<span class="icon-btn"></span>';
  return `<header class="topbar">${left}<span class="topbar-title">${esc(title)}</span>${right || '<span class="icon-btn"></span>'}</header>`;
}

export function progress(step, total = 4) {
  let segs = '';
  for (let i = 0; i < total; i++) segs += `<span class="${i < step ? 'on' : ''}"></span>`;
  return `<div class="progress" role="progressbar" aria-label="${total}단계 중 ${step}단계" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${step}">${segs}</div>`;
}

export const stepLabel = (step, total = 4) => `<span class="step-label">${step}/${total}</span>`;

export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
}

// Bottom sheet. `body` is html; buttons with data-act inside are handled by the app.
export function openSheet(body, { label = '' } = {}) {
  const root = document.getElementById('sheet-root');
  root.innerHTML = `<div class="scrim" data-act="sheet-close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}"><span class="grip" aria-hidden="true"></span>${body}</div>`;
  root.classList.add('open');
  dragToClose(root.querySelector('.sheet'));
  const first = root.querySelector('button, a, input');
  if (first) first.focus({ preventScroll: true });
}
export function closeSheet() {
  const root = document.getElementById('sheet-root');
  root.classList.remove('open');
  root.innerHTML = '';
}

// Pull the handle down to put the sheet away.
function dragToClose(sheet) {
  const grip = sheet.querySelector('.grip');
  grip.addEventListener('pointerdown', (e) => {
    const y0 = e.clientY; let dy = 0;
    grip.setPointerCapture(e.pointerId); sheet.style.transition = 'none';
    grip.onpointermove = (m) => { dy = Math.max(0, m.clientY - y0); sheet.style.transform = `translate(-50%, ${dy}px)`; };
    grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = null; if (dy > 90) { closeSheet(); return; } sheet.style.transition = 'transform .2s'; sheet.style.transform = ''; };
  });
}
