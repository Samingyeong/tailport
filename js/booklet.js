// The passport's printed matter: cover, request page, data page and stamps.
// Everything is described once as a list of pieces (in 330 x 226 page units, or 150 x 212 for the cover),
// then drawn either as inline SVG (the app) or on a canvas (the story video), so both always match.
import { state, petName, fmtBirth, fmtDate, coatName, romanize, josa, petWord } from './store.js?v=16';
import { esc, PAW } from './ui.js?v=16';

export const NAVY = '#1B2750', FOIL = '#D9C48C', INK = '#1A2233', BLUE = '#2C5A8A';
export const PAGE_W = 330, PAGE_H = 226;
export const FONT = {
  d: "Hahmlet, 'Noto Serif KR', serif",
  s: "'Pretendard Variable', Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
  m: "'IBM Plex Mono', ui-monospace, monospace",
};
const NO_PHOTO = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><rect width="80" height="100" fill="#DDE7EF"/><g transform="translate(22 30) scale(1.5)" fill="#9DB7CC">${PAW}</g></svg>`);
export const photoSrc = () => state.photo || NO_PHOTO;

// ---------- fine-line patterns (guilloche) ----------
const n1 = (v) => Math.round(v * 10) / 10;
function ring(R, lobes, amp, turn, pts = 132) {
  let d = '';
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2, r = R * (1 + amp * Math.cos(lobes * a + turn));
    d += `${i ? 'L' : 'M'}${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}`;
  }
  return `<path d="${d}Z"/>`;
}
function rosette(R, lobes, amp, lines) {
  let s = '';
  for (let i = 0; i < lines; i++) s += ring(R, lobes, amp, (i / lines) * Math.PI * 2);
  return s;
}
function waves(y0, gap, count, amp, len, w) {
  let s = '';
  for (let k = 0; k < count; k++) {
    let d = '';
    for (let x = -4; x <= w + 4; x += 6) d += `${d ? 'L' : 'M'}${x} ${n1(y0 + k * gap + amp * Math.sin(x / len + k * 0.42) + amp * 0.5 * Math.sin(x / (len * 0.43) - k * 0.3))}`;
    s += `<path d="${d}"/>`;
  }
  return s;
}
const once = (fn) => { let v; return () => (v ??= fn()); };

const dataPaper = once(() => `<defs><linearGradient id="bkP" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#E3EEF8"/><stop offset=".5" stop-color="#E9F3EC"/><stop offset="1" stop-color="#F7E9EA"/></linearGradient>
  <linearGradient id="bkL" x1="0" y1="0" x2="${PAGE_W}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4C86BD"/><stop offset=".52" stop-color="#3F977A"/><stop offset="1" stop-color="#CF7C88"/></linearGradient></defs>
  <rect width="${PAGE_W}" height="${PAGE_H}" fill="url(#bkP)"/>
  <g fill="none" stroke="url(#bkL)" stroke-width=".4" opacity=".5">${waves(6, 5.2, 34, 4.4, 21, PAGE_W)}</g>
  <g transform="translate(214 106)" fill="none" stroke-width=".4"><g stroke="#2F8368" opacity=".36">${rosette(54, 9, 0.2, 14)}</g><g stroke="#C66B7A" opacity=".32">${rosette(31, 7, 0.26, 10)}</g></g>`);
const requestPaper = once(() => `<rect width="${PAGE_W}" height="${PAGE_H}" fill="#F6F8F5"/>
  <g fill="none" stroke="#1F7A58" stroke-width=".4" opacity=".2">${waves(4, 6.4, 35, 5, 34, PAGE_W)}</g>
  <g transform="translate(238 112)" fill="none" stroke="#2C5A8A" stroke-width=".4" opacity=".26">${rosette(76, 12, 0.13, 14)}${rosette(46, 8, 0.2, 10)}</g>`);

// The Tailport crest: a paw inside an engraved rosette. Drawn in a 100 x 100 box.
const crestArt = once(() => `<g transform="translate(50 50)" fill="none" stroke="currentColor"><g stroke-width=".55">${rosette(38.5, 24, 0.105, 4)}</g><circle r="31.500" stroke-width="1.100"/><circle r="28.800" stroke-width=".5"/>
  ${Array.from({ length: 36 }, (_, i) => `<path d="M0 -27.600V-${i % 3 ? 26 : 24.4}" stroke-width=".7" transform="rotate(${i * 10})"/>`).join('')}</g><g transform="translate(28.400 28.200) scale(1.780)" fill="currentColor">${PAW}</g>`);
export const crestSvg = (size, color) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="display:block;color:${color}" color="${color}">${crestArt()}</svg>`;

// ---------- pieces ----------
const t = (text, x, y, size, o = {}) => ({ k: 't', text: String(text), x, y, size, f: 's', w: 600, c: INK, a: 'start', ls: 0, ...o });
const art = (x, y, w, h, vb, body, o = {}) => ({ k: 'svg', x, y, w, h, vb, body, c: INK, o: 1, ...o });
const img = (x, y, w, h, src, o = {}) => ({ k: 'img', x, y, w, h, src, o: 1, ...o });
const group = (x, y, r, s, items, o = {}) => ({ k: 'g', x, y, r, s, items, o: 1, ...o });

const meter = document.createElement('canvas').getContext('2d');
function clip(text, size, w, f, max) {
  meter.font = `${w} ${size}px ${FONT[f]}`;
  if (meter.measureText(text).width <= max) return text;
  let s = [...text];
  while (s.length > 1 && meter.measureText(`${s.join('')}…`).width > max) s = s.slice(0, -1);
  return `${s.join('')}…`;
}
const wide = (text, size, w) => { meter.font = `${w} ${size}px ${FONT.s}`; return meter.measureText(text).width; };
function lines(text, size, w, f, max) {
  meter.font = `${w} ${size}px ${FONT[f]}`;
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && meter.measureText(next).width > max) { out.push(line); line = word; } else line = next;
  }
  return line ? [...out, line] : out;
}

// ---------- stamps ----------
// Each one has its own frame, like stamps from different borders. Drawn around 0,0 at about 100 wide.
const scallop = (R, n, d) => { let p = ''; for (let i = 0; i <= n * 8; i++) { const a = (i / (n * 8)) * Math.PI * 2, r = R + d * Math.abs(Math.sin((n * a) / 2)); p += `${i ? 'L' : 'M'}${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}`; } return `${p}Z`; };
const FRAMES = {
  issued: '<rect x="-49" y="-31" width="98" height="62" rx="7" stroke-width="2.600"/><rect x="-44.500" y="-26.500" width="89" height="53" rx="4" stroke-width="1"/><path d="M-44 -12H44M-44 13H44" stroke-width="1"/>',
  deco: '<path d="M-26 -42H26L50 0 26 42H-26L-50 0Z" stroke-width="2.600" stroke-linejoin="round"/><path d="M-23 -36.500H23L43.800 0 23 36.500H-23L-43.800 0Z" stroke-width="1" stroke-linejoin="round"/>',
  share: '<ellipse rx="50" ry="33" stroke-width="2.600"/><ellipse rx="45" ry="28.500" stroke-width="1"/>',
  tester: '<path d="M-38 40V-8A38 38 0 0 1 38 -8V40Z" stroke-width="2.600" stroke-linejoin="round"/><path d="M-33 35V-8A33 33 0 0 1 33 -8V35Z" stroke-width="1" stroke-linejoin="round"/>',
  survey: `<path d="${scallop(41, 18, 5)}" stroke-width="2.400" stroke-linejoin="round"/><circle r="36" stroke-width="1"/>`,
};
export const STAMP_ART = {
  issued: { top: 'TAILPORT', mid: '첫 여권', color: '#B3302B' },
  deco: { top: 'STYLE', mid: '첫 꾸미기', color: '#15704D' },
  share: { top: 'HELLO', mid: '첫 자랑', color: '#2456A6' },
  tester: { top: '2027', mid: '테스터', color: '#8B3A78' },
  survey: { top: 'THANKS', mid: '고마워요', color: '#97610F' },
};
// Uneven ink: a few fixed specks where the stamp did not touch the paper.
const SPECKS = Array.from({ length: 54 }, (_, i) => { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 47.3 + 2) * 24634.6, c = Math.sin(i * 13.1 + 5) * 9631.2; const f = (v) => v - Math.floor(v); return [n1(f(a) * 104 - 52), n1(f(b) * 92 - 46), n1(0.35 + f(c) * 0.95)]; });
function stampItems(id, when) {
  const s = STAMP_ART[id], shift = { issued: 0, tester: 4 }[id] || 0, gap = id === 'issued' ? 19 : 18;
  return [
    art(-54, -50, 108, 100, '-54 -50 108 100', `<g fill="none" stroke="currentColor">${FRAMES[id]}</g>`, { c: s.color }),
    t(s.top, 0, shift - gap + 4.2, 8.5, { w: 700, c: s.color, a: 'middle', ls: 1.3 }),
    t(s.mid, 0, shift + 6.4, id === 'issued' ? 18.5 : 16.5, { f: 'd', w: 700, c: s.color, a: 'middle' }),
    t(when, 0, shift + gap + (id === 'issued' ? 4 : 3), 8.6, { w: 700, c: s.color, a: 'middle', ls: 0.3 }),
  ];
}
let maskNo = 0;
export function stampSvg(id, when, size = 104) {
  const m = `inkm${maskNo++}`;
  return `<svg width="${size}" height="${n1((size * 100) / 108)}" viewBox="-54 -50 108 100" aria-hidden="true" style="display:block"><mask id="${m}" maskUnits="userSpaceOnUse" x="-54" y="-50" width="108" height="100"><rect x="-54" y="-50" width="108" height="100" fill="#fff"/><g fill="#000">${SPECKS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></mask><g mask="url(#${m})">${toSvg(stampItems(id, when))}</g></svg>`;
}
export const stampFrame = (id, size = 104) => `<svg width="${size}" height="${n1((size * 100) / 108)}" viewBox="-54 -50 108 100" aria-hidden="true" style="display:block"><g fill="none" stroke="currentColor" stroke-dasharray="4 4">${FRAMES[id]}</g></svg>`;

// ---------- pages ----------
export const SAMPLE = { name: '보리', en: 'BORI', no: 'KR0412B0R1', birth: '2022.04.12', raw: '2022-04-12', sex: 'm', nick: '보리떡', coat: '황금빛·흰색', job: '프로 산책러', skill: '엉덩이 흔들기', kind: '웰시코기', guardian: '', photo: 'sample-pet.jpg', date: '2027.01.01', stamps: { issued: '2027.01.01' } };
export function model() {
  const p = state.pet, pr = state.profile, stamps = {};
  for (const id of Object.keys(STAMP_ART)) if (state.stamps[id]) stamps[id] = fmtDate(state.stamps[id]);
  if (!stamps.issued) stamps.issued = fmtDate(state.issuedAt || Date.now());
  return { name: petName(), en: (romanize(petName()) || 'PET').slice(0, 14), no: state.passportNo || '', birth: fmtBirth(p.birth) || '-', raw: p.birth, sex: p.sex, nick: pr.nick || '-', coat: coatName(), job: pr.job || '-', skill: pr.skill || '-', kind: p.breed || petWord(), guardian: state.guardian.trim(), photo: photoSrc(), date: stamps.issued, stamps };
}
export function mrzLines(m = model()) {
  const day = m.raw.replaceAll('-', '').slice(2).padEnd(6, '<');
  return [`P<TPT${m.en.replaceAll(' ', '<')}<<TAILPORT`.padEnd(40, '<').slice(0, 40), `${m.no}<TPT${day}${m.sex === 'f' ? 'F' : 'M'}<${m.date.replaceAll('.', '').slice(2)}`.padEnd(40, '<').slice(0, 40)];
}

export function dataPieces(m = model()) {
  const lab = (ko, en, x, y) => [t(ko, x, y, 8.4, { w: 700, c: BLUE }), t(en, x + wide(ko, 8.4, 700) + 3, y, 8.4, { w: 500, c: BLUE })];
  const val = (v, x, y, max) => t(clip(v, 12.4, 600, 's', max), x, y, 12.4, { w: 600 });
  const A = 121, B = 226, [l1, l2] = mrzLines(m);
  const row = (y, a, b) => [...lab(a[0], a[1], A, y), val(a[2], A, y + 14.4, 98), ...lab(b[0], b[1], B, y), val(b[2], B, y + 14.4, 92)];
  return [
    art(0, 0, PAGE_W, PAGE_H, `0 0 ${PAGE_W} ${PAGE_H}`, dataPaper()),
    img(274, 40, 42, 54, m.photo, { o: 0.2, ghost: true }),
    t('반려동물 여권', 20, 25, 12.5, { f: 'd', w: 700, c: NAVY }), t('PET PASSPORT', 103, 24.6, 8.4, { w: 700, c: NAVY, ls: 0.9 }),
    t('여권번호', 199, 24.6, 8.4, { w: 700, c: BLUE }), t(m.no, 310, 25, 11.4, { f: 'm', w: 500, c: '#A32A2A', a: 'end' }),
    art(20, 32.5, 290, 1, '0 0 290 1', '<path d="M0 .5H290" stroke="currentColor" stroke-width=".6"/>', { c: NAVY, o: 0.55 }),
    img(20, 42, 86, 112, m.photo, { edge: 'rgba(27,39,80,.35)' }),
    ...lab('이름', 'Name', A, 50), t(clip(m.name, 21, 700, 'd', 92), A, 70.5, 21, { f: 'd', w: 700, c: NAVY }), t(clip(m.en, 9, 600, 's', 100), A, 82.500, 9, { w: 600, c: NAVY, ls: 0.9 }),
    ...lab('생일', 'Birth', B, 50), val(m.birth, B, 64.4, 92),
    ...row(97, ['별명', 'Nickname', m.nick], ['털 색', 'Coat', m.coat]),
    ...row(124, ['직업', 'Job', m.job], ['특기', 'Skill', m.skill]),
    t(`TAILPORT · ${m.en} · PET PASSPORT · `.repeat(9).slice(0, 112), 121, 150.500, 2.9, { w: 600, c: BLUE, fit: 189 }),
    art(0, 168, PAGE_W, 58, `0 0 ${PAGE_W} 58`, `<rect width="${PAGE_W}" height="58" fill="#FFFFFF" opacity=".72"/>`),
    t(l1, 20, 192, 12, { f: 'm', w: 500, c: INK, fit: 290 }), t(l2, 20, 211, 12, { f: 'm', w: 500, c: INK, fit: 290 }),
    art(0, 0, PAGE_W, 9, '0 0 330 9', '<defs><linearGradient id="bkF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1430" stop-opacity=".2"/><stop offset="1" stop-color="#0B1430" stop-opacity="0"/></linearGradient></defs><rect width="330" height="9" fill="url(#bkF)"/>'),
  ];
}

// Collected stamps really land on the request page, overlapping a little like in a well-travelled passport.
const SPOTS = { issued: [262, 54, -8, 0.9], deco: [204, 112, 9, 0.74], share: [285, 116, 7, 0.76], tester: [232, 178, -7, 0.7], survey: [292, 180, 10, 0.68] };
export function requestPieces(m = model()) {
  const ask = lines(`이 여권을 지닌 ${m.name}${josa(m.name, '이', '가')} 어디서든 집에서처럼 지낼 수 있게 돌봐 주세요.`, 12, 500, 's', 142);
  return [
    art(0, 0, PAGE_W, PAGE_H, `0 0 ${PAGE_W} ${PAGE_H}`, requestPaper()),
    t('부탁드려요', 20, 38, 17, { f: 'd', w: 700, c: NAVY }),
    ...ask.map((l, i) => t(l, 20, 60 + i * 18.5, 12, { w: 500, c: '#2B3550' })),
    ...(m.guardian ? [t('보호자', 20, 174, 8.4, { w: 700, c: BLUE }), t(m.guardian, 20, 189, 13, { f: 'd', w: 600, c: NAVY }), art(20, 194, 110, 1, '0 0 110 1', '<path d="M0 .5H110" stroke="currentColor" stroke-width=".6"/>', { c: NAVY, o: 0.5 })] : [t('Tailport', 20, 200, 12.5, { f: 'd', w: 700, c: '#147550' })]),
    ...Object.entries(m.stamps).map(([id, when]) => { const [x, y, r, s] = SPOTS[id]; return group(x, y, r, s, stampItems(id, when), { ink: true, o: 0.9 }); }),
    art(0, PAGE_H - 9, PAGE_W, 9, '0 0 330 9', '<defs><linearGradient id="bkG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0B1430" stop-opacity=".2"/><stop offset="1" stop-color="#0B1430" stop-opacity="0"/></linearGradient></defs><rect width="330" height="9" fill="url(#bkG)"/>'),
  ];
}

// The plain cover, 150 x 212: grained navy with gold foil.
const leather = `<defs><filter id="bkN" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .9 0 0 0 -.38"/></filter>
  <linearGradient id="bkC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26356A"/><stop offset=".55" stop-color="${NAVY}"/><stop offset="1" stop-color="#131C3D"/></linearGradient></defs>
  <rect width="150" height="212" fill="url(#bkC)"/><rect width="150" height="212" filter="url(#bkN)" opacity=".16"/>
  <rect width="8" height="212" fill="#0A1230" opacity=".42"/><path d="M8.500 0V212" stroke="#FFFFFF" stroke-width=".6" opacity=".16"/>`;
export function coverPieces() {
  const g = { c: FOIL, a: 'middle' }, cx = 79;
  return [
    art(0, 0, 150, 212, '0 0 150 212', leather),
    t('테일포트', cx, 39, 15.5, { ...g, f: 'd', w: 600, ls: 4.2 }), t('TAILPORT', cx, 52, 7.2, { ...g, f: 'd', w: 600, ls: 2.3 }),
    art(cx - 37, 68, 74, 74, '0 0 100 100', crestArt(), { c: FOIL }),
    t('여권', cx, 170, 15.5, { ...g, f: 'd', w: 600, ls: 5 }), t('PASSPORT', cx, 183, 7.2, { ...g, f: 'd', w: 600, ls: 2.3 }),
  ];
}

// ---------- drawing ----------
export function toSvg(items) {
  return items.map((i) => {
    if (i.k === 't') {
      const x = i.a === 'middle' ? i.x + i.ls / 2 : i.x, len = i.fit ? ` textLength="${i.fit}" lengthAdjust="spacing"` : '';
      return `<text x="${n1(x)}" y="${n1(i.y)}" text-anchor="${i.a}" fill="${i.c}"${len} style="font:${i.w} ${i.size}px ${FONT[i.f].replaceAll('"', "'")};letter-spacing:${i.ls}px;white-space:pre">${esc(i.text)}</text>`;
    }
    if (i.k === 'svg') return `<svg x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" viewBox="${i.vb}" preserveAspectRatio="none" color="${i.c}" style="color:${i.c}" opacity="${i.o}">${i.body}</svg>`;
    if (i.k === 'img') return `<image x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" href="${esc(i.src)}" preserveAspectRatio="xMidYMid slice" opacity="${i.o}"/>${i.edge ? `<rect x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" fill="none" stroke="${i.edge}" stroke-width=".6"/>` : ''}`;
    if (i.k === 'g') {
      const m = `inkm${maskNo++}`;
      return `<g transform="translate(${i.x} ${i.y}) rotate(${i.r}) scale(${i.s})" opacity="${i.o}">${i.ink ? `<mask id="${m}" maskUnits="userSpaceOnUse" x="-54" y="-50" width="108" height="100"><rect x="-54" y="-50" width="108" height="100" fill="#fff"/><g fill="#000">${SPECKS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></mask><g mask="url(#${m})">${toSvg(i.items)}</g>` : toSvg(i.items)}</g>`;
    }
    return '';
  }).join('');
}
export const pageSvg = (items, w, h, vbW = PAGE_W, vbH = PAGE_H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${vbW} ${vbH}" preserveAspectRatio="none" aria-hidden="true" style="display:block">${toSvg(items)}</svg>`;
export const coverSvg = (w, h) => pageSvg(coverPieces(), w, h, 150, 212);

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
// Draws pieces on a canvas whose context is already scaled to page units. `k` = pixels per unit (for crisp art).
export async function toCanvas(ctx, items, k) {
  for (const i of items) {
    ctx.save();
    ctx.globalAlpha *= i.o ?? 1;
    try {
      if (i.k === 't') {
        ctx.font = `${i.w} ${i.size}px ${FONT[i.f]}`; ctx.fillStyle = i.c; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        const chars = [...i.text], ws = chars.map((c) => ctx.measureText(c).width), raw = ws.reduce((a, b) => a + b, 0);
        const ls = i.fit ? (i.fit - raw) / chars.length : i.ls, plain = !ls;
        const total = plain ? ctx.measureText(i.text).width : raw + ls * (chars.length - 1);
        let x = i.a === 'middle' ? i.x - total / 2 : i.a === 'end' ? i.x - total : i.x;
        if (plain) ctx.fillText(i.text, x, i.y); else chars.forEach((c, j) => { ctx.fillText(c, x, i.y); x += ws[j] + ls; });
      } else if (i.k === 'svg') {
        const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(i.w * k)}" height="${Math.ceil(i.h * k)}" viewBox="${i.vb}" preserveAspectRatio="none" color="${i.c}">${i.body}</svg>`;
        ctx.drawImage(await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)), i.x, i.y, i.w, i.h);
      } else if (i.k === 'img') {
        const im = await loadImg(i.src), r = Math.max(i.w / im.width, i.h / im.height), w = im.width * r, h = im.height * r;
        ctx.beginPath(); ctx.rect(i.x, i.y, i.w, i.h); ctx.clip();
        ctx.drawImage(im, i.x + (i.w - w) / 2, i.y + (i.h - h) / 2, w, h);
        if (i.edge) { ctx.strokeStyle = i.edge; ctx.lineWidth = 1.2; ctx.strokeRect(i.x, i.y, i.w, i.h); }
      } else if (i.k === 'g') {
        const S = k * i.s * 1.2, c = document.createElement('canvas'); c.width = Math.ceil(108 * S); c.height = Math.ceil(100 * S);
        const g = c.getContext('2d'); g.scale(S, S); g.translate(54, 50);
        await toCanvas(g, i.items, S);
        if (i.ink) { g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of SPECKS) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } }
        ctx.translate(i.x, i.y); ctx.rotate((i.r * Math.PI) / 180); ctx.scale(i.s, i.s); ctx.drawImage(c, -54, -50, 108, 100);
      }
    } catch (e) { console.warn('piece skipped', i.k, e); }
    ctx.restore();
  }
}
// Web fonts arrive in small slices, so every character that will be drawn has to be asked for.
export const loadFonts = (text) => Promise.all([[600, 'd'], [700, 'd'], [500, 's'], [600, 's'], [700, 's'], [500, 'm']].map(([w, f]) => document.fonts.load(`${w} 20px ${FONT[f]}`, text).catch(() => {})).concat(document.fonts.load("20px 'Bagel Fat One'", text).catch(() => {})));
