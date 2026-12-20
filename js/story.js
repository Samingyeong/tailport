import { stickerBox, portraitBox, lettering, portrait, LOOKS } from './festive.js';
// The Instagram story: the passport opening, drawn frame by frame on a 1080 x 1920 canvas.
// Same motion as the in-app animation: closed portrait passport turns, the cover flips open, the stamp pops.
import { state, petName, fmtBirth, fmtDate, coatName, romanize } from './store.js';
import { THEMES, matchTheme } from './themes.js';
import { ITEMS } from './art.js';

const SANS = "'Noto Sans KR', sans-serif";
const MONO = "'IBM Plex Mono', 'Noto Sans KR', monospace";
const JUA = 'Jua';
const NAVY = '#1E2C5A', FOIL = '#CDBB86';
const PAW_PATH = 'M7.5 17.2c0-3.3 2.6-6.4 5.2-6.4s5.4 3.1 4.9 6.4c-.3 2.1-2.6 2.6-4.8 1.6-2.1 1-5.3 1-5.3-1.6z';

// Layout of the open booklet on the story (one page = 330 x 226 design units, scaled).
const K = 900 / 330, BW = 900, BH = Math.round(226 * K), BX = 90, BY = 344;
export const DURATION = 6, FPS = 30;

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

function rr(ctx, x, y, w, h, r) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r];
  ctx.beginPath();
  ctx.moveTo(x + a, y);
  ctx.lineTo(x + w - b, y); ctx.quadraticCurveTo(x + w, y, x + w, y + b);
  ctx.lineTo(x + w, y + h - c); ctx.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
  ctx.lineTo(x + d, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - d);
  ctx.lineTo(x, y + a); ctx.quadraticCurveTo(x, y, x + a, y);
  ctx.closePath();
}

function paw(ctx, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx - 12 * s, cy - 12 * s); ctx.scale(s, s); ctx.fillStyle = color;
  ctx.fill(new Path2D(PAW_PATH));
  for (const [x, y] of [[6.5, 9], [10.5, 5.5], [15.5, 6], [18.5, 10.5]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// Text with letter spacing (canvas letterSpacing is not everywhere yet).
function spaced(ctx, text, cx, y, gap) {
  const chars = [...text], widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, x, y); x += widths[i] + gap; });
}

function fitText(ctx, text, maxW) {
  const chars = Array.from(text);
  if (ctx.measureText(text).width <= maxW) return text;
  while (chars.length && ctx.measureText(chars.join('') + '…').width > maxW) chars.pop();
  return chars.join('') + '…';
}

const CREAM = '#fff9e9';
function path(ctx, d, color) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}
function circle(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = color; ctx.fill();
}
function wash(ctx, top, base, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top); g.addColorStop(1, base);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

// A seeded paper texture keeps the grain stationary between video frames.
function grain(ctx, strength) {
  const { width, height } = ctx.canvas;
  const img = ctx.getImageData(0, 0, width, height);
  let seed = 25;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const d = ((seed >>> 24) / 255 - 0.5) * strength;
    for (let j = i; j < i + 3; j++) img.data[j] += d;
  }
  ctx.putImageData(img, 0, 0);
}

function plane(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.44); ctx.scale(s, s);
  path(ctx, 'M-51 -6L-68 -28L-57 -28L-33 -10L-6 -10L-31 -62L-17 -62L22 -10H50Q79 0 50 10H22L-17 62H-31L-6 10H-33L-57 28H-68L-51 6Z', color);
  ctx.restore();
}
function cloud(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  path(ctx, 'M-160 0Q-155 -27 -103 -22Q-97 -73 -44 -60C-28 -139 86 -120 85 -41Q129 -46 137 -16Q175 -15 178 0Z', color);
  ctx.restore();
}
function pine(ctx, x, y, h, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(h / 100, h / 100);
  path(ctx, 'M-4 1V-15H-27L-14 -41H-22L-10 -62H-15L0 -100L15 -62H10L22 -41H14L27 -15H4V1Z', color);
  ctx.restore();
}
function sheet(lower, t) {
  const ctx = canvas(BW, BH).getContext('2d');
  const corners = lower ? [0, 0, 32, 32] : [32, 32, 0, 0];
  rr(ctx, 0, 0, BW, BH, corners); ctx.clip();
  ctx.fillStyle = t.ink; ctx.fillRect(0, 0, BW, BH);
  for (const [inset, color] of [[8, '#ac9f8b'], [11, '#e2d7c2'], [16, CREAM]]) {
    rr(ctx, inset, lower ? 0 : inset, BW - inset * 2, BH - inset, corners.map(r => r && r - inset / 2));
    ctx.fillStyle = color; ctx.fill();
  }
  return ctx;
}
function finishPage(ctx, lower) {
  ctx.save();
  if (!lower) { ctx.translate(0, BH); ctx.scale(1, -1); }
  const fold = ctx.createLinearGradient(0, 0, 0, 68);
  fold.addColorStop(0, '#291e1860'); fold.addColorStop(0.35, '#38211314'); fold.addColorStop(1, '#38211300');
  ctx.fillStyle = fold; ctx.fillRect(15, 0, BW - 30, 68);
  ctx.fillStyle = '#fff9e9b0';
  for (let x = 26; x < BW - 30; x += 25) ctx.fillRect(x, 3, 13, 2);
  ctx.restore();
  grain(ctx, 15);
  return ctx.canvas;
}

function landscape(ctx, t) {
  const snow = t.night ? '#f7fbf5' : '#fff8e9';
  wash(ctx, t.top, t.base, BW, 430);
  circle(ctx, 616, 323, 87, t.sun);
  cloud(ctx, 80, 300, 0.8, snow + 'b0');
  cloud(ctx, 490, 356, 0.46, snow + 'ae');
  cloud(ctx, 862, 280, 0.9, snow + 'aa');
  path(ctx, 'M0 448L90 357L168 398L335 256L395 320L418 307L551 421L640 361L698 371L802 282L910 355V620H0Z', t.far);
  path(ctx, 'M251 328L335 256L395 320L418 307L464 347L415 329L390 340L347 307L325 326L309 311Z M750 327L802 282L863 323L809 309L798 320L780 311Z', snow);
  path(ctx, 'M0 314Q102 345 170 417L261 378L370 417L400 397L572 470L683 403L746 418L910 329V620H0Z', t.mid);
  ctx.fillStyle = t.paper; ctx.fillRect(0, 460, BW, 160);
  path(ctx, 'M0 384Q86 374 200 441Q300 446 410 479L0 506Z M910 370Q810 384 770 428Q680 438 595 480L900 494Z', t.hill);
  for (let i = 0; i < 20; i++) {
    const x = 160 + (i * 173) % 517, y = 485 + i * 6;
    ctx.fillStyle = i % 3 ? t.mid + '75' : '#fff';
    ctx.fillRect(x, y, 28 + i * 2, 3);
  }
  path(ctx, 'M0 473Q185 466 456 584L600 620H0Z M900 428Q680 452 492 569L298 620H900Z', t.hill);
  for (const [x, y, h] of [[37,561,245],[107,536,172],[166,535,107],[251,575,131],[803,538,209],[869,531,260],[742,541,138],[677,553,104],[568,594,88],[332,583,62]]) {
    pine(ctx, x, y, h, t.tree);
  }
  path(ctx, 'M0 491Q168 497 443 596Q614 538 900 480V620H0Z', t.tree);
  if (t.night) {
    for (let i = 0; i < 112; i++) circle(ctx, (i * 137) % BW, (i * 83) % BH, i % 3 + 1, '#ffffffab');
  }
}

export function drawWelcome(canvas) {
  const ctx = canvas.getContext('2d');
  landscape(ctx, THEMES.sky);
  cloud(ctx, 820, 162, 1.1, '#fff9e9ad');
  ctx.strokeStyle = THEMES.sky.ink; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
  ctx.stroke(new Path2D('M0 304Q400 120 605 57'));
  plane(ctx, 660, 43, .58, THEMES.sky.ink);
  grain(ctx, 15);
}

function insidePage(t) {
  const ctx = sheet(false, t), ink = t.night ? CREAM : t.ink;
  ctx.save();
  rr(ctx, 35, 35, BW - 70, BH - 62, 12); ctx.clip();
  landscape(ctx, t);
  ctx.fillStyle = ink; ctx.font = 'bold italic 93px Georgia, "Times New Roman", serif';
  ctx.fillText('Bon Voyage!', 76, 159, 521);
  ctx.font = '500 22px ' + MONO; spaced(ctx, 'TAILPORT AIRLINES', 334, 213, 7);
  ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([8, 11]);
  ctx.stroke(new Path2D('M40 320C127 396 178 253 242 272C300 292 206 357 206 295C207 238 358 247 427 268C475 279 501 264 533 242'));
  ctx.setLineDash([]); plane(ctx, 569, 225, 0.52, ink);
  ctx.restore();
  // Date of issue, printed like a rubber entry stamp.
  ctx.save(); ctx.translate(749, 141); ctx.rotate(0.23);
  const seal = t.night ? '#8f2f30' : t.seal;
  circle(ctx, 0, 0, 113, CREAM);
  ctx.strokeStyle = seal; ctx.fillStyle = seal;
  for (const r of [103, 94]) {
    ctx.lineWidth = r === 103 ? 5 : 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI); ctx.stroke();
  }
  paw(ctx, 0, -55, 2.2, seal);
  ctx.font = '40px ' + JUA; ctx.textAlign = 'center'; ctx.fillText('첫 여권', 0, 8);
  ctx.fillRect(-75, 19, 150, 2);
  ctx.font = '500 23px ' + MONO; ctx.fillText(fmtDate(state.issuedAt || Date.now()), 0, 49);
  ctx.font = '500 14px ' + MONO; spaced(ctx, 'ISSUED', 0, 73, 3);
  ctx.restore();
  return finishPage(ctx, false);
}

async function dataPage(t) {
  const ctx = sheet(true, t), name = petName(), p = state.pet, pr = state.profile;
  ctx.save();
  rr(ctx, 17, 0, BW - 34, BH - 18, [0, 0, 16, 16]); ctx.clip();
  wash(ctx, CREAM, t.paper, BW, BH);
  ctx.lineWidth = 1.4; ctx.strokeStyle = t.mid + '38';
  for (let i = 0; i < 66; i++) {
    ctx.beginPath(); ctx.ellipse(191, 310, 150 + i * 11, 130 + i * 6, i * 0.05, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = t.ink;
  ctx.font = 'bold 42px Georgia, serif'; ctx.fillText('PET PASSPORT', 55, 83);
  ctx.font = '500 26px ' + MONO; ctx.textAlign = 'right';
  ctx.fillText('NO. ' + (state.passportNo || ''), 845, 82);
  ctx.fillRect(55, 105, 790, 3);
  const x = 55, y = 135, w = 270, h = 337;
  ctx.save(); rr(ctx, x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = t.paper; ctx.fillRect(x, y, w, h);
  const img = state.photo && await loadImg(state.photo).catch(() => null);
  if (img && LOOKS[state.deco.look]) {
    const badge = portrait(img, state.deco);
    ctx.drawImage(badge, x + 2, y + (h - 293) / 2, 266, 293);
  } else if (img) {
    const r = Math.max(w / img.width, h / img.height);
    ctx.drawImage(img, x + (w - img.width * r) / 2, y + (h - img.height * r) / 2, img.width * r, img.height * r);
  } else paw(ctx, x + w / 2, y + h / 2, 6, t.mid);
  ctx.restore();
  ctx.strokeStyle = t.ink + '55'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 10); ctx.stroke();
  const fields = [['이름 NAME', name], [p.birth?.length === 4 ? '출생 BIRTH' : p.birth?.length === 7 ? '생년월 BIRTH' : '생일 BIRTH', fmtBirth(p.birth)], ['별명 NICK', pr.nick], ['털 색 COAT', coatName()], ['직업 JOB', pr.job], ['특기 SKILL', pr.skill]];
  ctx.textAlign = 'left';
  fields.forEach(([label, value], i) => {
    const fx = 359 + (i % 2) * 255, fy = 164 + Math.floor(i / 2) * 117;
    ctx.fillStyle = t.ink; ctx.font = '500 25px ' + MONO; ctx.fillText(label, fx, fy);
    ctx.fillStyle = '#152538'; ctx.font = i ? '700 33px ' + SANS : '52px ' + JUA;
    const v = value || '—';
    if (i && ctx.measureText(v).width > 230) ctx.font = '600 29px ' + SANS;
    ctx.fillText(fitText(ctx, v, 249), fx, fy + 54, 230);
  });
  ctx.fillStyle = t.ink; ctx.fillRect(55, 499, 790, 2);
  ctx.font = '500 31px ' + MONO; ctx.textAlign = 'center';
  ctx.fillText(('P<TPT' + (romanize(name) || 'PET').slice(0,14) + '<<' + (state.passportNo || '')).padEnd(39, '<'), 450, 561, 786);
  ctx.restore();
  return finishPage(ctx, true);
}

function pawStamp(ctx, x, y, scale, alpha, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.29); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  circle(ctx, 0, 0, 63, CREAM + 'df');
  ctx.strokeStyle = t.ink;
  for (const r of [60, 49]) {
    ctx.lineWidth = r === 60 ? 6 : 3;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  }
  paw(ctx, 0, 0, 4.5, t.ink);
  ctx.restore();
}

// ---------- cover (equipped case + stickers), drawn in 150 x 212 case units ----------
function navyCover(ctx, w, h) {
  ctx.fillStyle = NAVY; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, 9, h);
  ctx.fillStyle = FOIL;
  ctx.font = `17px ${JUA}`; spaced(ctx, '테일포트', 79.5, 44, 5);
  ctx.font = `600 8px ${SANS}`; spaced(ctx, 'TAILPORT', 79.5, 58, 2);
  ctx.strokeStyle = FOIL; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(79.5, 106.5, 32, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(79.5, 106.5, 27.5, 0, Math.PI * 2); ctx.stroke();
  paw(ctx, 79.5, 106.5, 1.2, FOIL);
  ctx.font = `15px ${JUA}`; spaced(ctx, '여권', 79.5, 174, 4.5);
  ctx.font = `600 8px ${SANS}`; spaced(ctx, 'PASSPORT', 79.5, 187, 2);
  paw(ctx, 79.5, 200, 0.5, FOIL);
}

async function caseArt(ctx, id, w, h) {
  const spine = (a) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, 10, h); };
  const label = (color, y = 118) => { paw(ctx, 80, 89, 1.25, color); ctx.fillStyle = color; ctx.font = `13px ${JUA}`; spaced(ctx, 'TAILPORT', 80, y, 2.6); };
  if (id === 'pink') {
    ctx.fillStyle = '#F6CCD4'; ctx.fillRect(0, 0, w, h); spine(0.12); label('#B9667A');
    ctx.fillStyle = '#E9A9B6'; rr(ctx, w - 34, 88, 34, 30, [15, 0, 0, 15]); ctx.fill();
    ctx.fillStyle = '#D8B46A'; ctx.beginPath(); ctx.arc(w - 20, 103, 6, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'stripe') {
    for (let x = 0; x < w; x += 18) { ctx.fillStyle = '#BCD6EF'; ctx.fillRect(x, 0, 9, h); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + 9, 0, 9, h); }
    spine(0.12);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(79, 100, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2E5C8A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(79, 100, 35, 0, Math.PI * 2); ctx.stroke();
    paw(ctx, 79, 100, 1.5, '#2E5C8A');
  } else if (id === 'doodle') {
    ctx.fillStyle = '#FFF4E2'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h + 44; y += 44) for (let x = 0; x < w + 44; x += 44) { paw(ctx, x + 14, y + 14, 0.55, '#E7A9B4'); paw(ctx, x + 34, y + 34, 0.5, '#B88A5A'); }
    spine(0.12);
    ctx.fillStyle = '#8A5A3B'; ctx.font = `14px ${JUA}`; spaced(ctx, '멍멍 PASS', 80, h - 22, 2.2);
  } else if (id === 'marble') {
    ctx.fillStyle = '#DCD3F2'; ctx.fillRect(0, 0, w, h);
    for (const [x, y, r, col] of [[0.2, 0.3, 0.3, 'rgba(255,255,255,0.7)'], [0.75, 0.7, 0.36, 'rgba(173,150,226,0.7)'], [0.6, 0.15, 0.28, 'rgba(244,214,236,0.8)']]) {
      const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * h); g.addColorStop(0, col); g.addColorStop(0.4, col); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    spine(0.12); label('#6B57A8');
  } else if (id === 'knit') {
    ctx.fillStyle = '#C8323C'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let y = 3; y < h; y += 6) for (let x = 3; x < w; x += 6) ctx.fillRect(x, y, 1.2, 1.2);
    spine(0.12);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    for (const y of [28, h - 30]) { ctx.beginPath(); for (let x = 10; x <= w; x += 8) ctx.lineTo(x, y + (((x - 10) / 8) % 2 ? -4 : 4)); ctx.stroke(); }
    ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.save(); ctx.translate(80, 106); ctx.scale(1.9, 1.9); ctx.translate(-12, -12);
    ctx.lineWidth = 1.8; ctx.stroke(new Path2D('M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5'));
    ctx.restore();
  } else {
    navyCover(ctx, w, h);
    if (id === 'jelly') {
      const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.45, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(255,255,255,0.18)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#F7A8C0'; ctx.beginPath(); ctx.arc(w - 18, h - 18, 8, 0, Math.PI * 2); ctx.fill();
      paw(ctx, w - 18, h - 18, 0.4, '#FFFFFF');
    }
  }
}

// White die-cut border around any image (the look of a real sticker).
function dieCut(img, w, h, border) {
  const pad = border + 2, c = canvas(Math.ceil(w + pad * 2), Math.ceil(h + pad * 2)), ctx = c.getContext('2d');
  const sil = canvas(c.width, c.height), s = sil.getContext('2d');
  for (let t = 0; t < 24; t++) { const a = (t / 24) * Math.PI * 2; s.drawImage(img, pad + Math.cos(a) * border, pad + Math.sin(a) * border, w, h); }
  s.globalCompositeOperation = 'source-in'; s.fillStyle = '#FFFFFF'; s.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(sil, 0, 0);
  ctx.drawImage(img, pad, pad, w, h);
  return { c, pad };
}

function textSticker(lines, size, scale) {
  const c = canvas(10, 10), m = c.getContext('2d');
  m.font = `${size * scale}px ${JUA}`;
  const lh = size * scale * 1.05, w = Math.max(...lines.map(([t]) => m.measureText(t).width)), border = 3 * scale;
  const out = canvas(Math.ceil(w + border * 4), Math.ceil(lh * lines.length + border * 4)), ctx = out.getContext('2d');
  ctx.font = `${size * scale}px ${JUA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
  lines.forEach(([t, color], i) => {
    const y = border * 2 + i * lh;
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = border * 2; ctx.strokeText(t, out.width / 2, y);
    ctx.fillStyle = color; ctx.fillText(t, out.width / 2, y);
  });
  return out;
}

async function svgImage(svg) {
  svg = svg.replace(/<svg width="(\d+)" height="(\d+)"/, (_, w, h) => '<svg width="' + w * 5 + '" height="' + h * 5 + '"');
  const s = svg.includes('xmlns') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s));
}

// Draws the stickers in case units; `S` = pixels per case unit (for crisp rendering).
async function stickers(ctx, S) {
  for (const it of ITEMS) {
    if (it.kind !== 'sticker' || !state.deco.stickers[it.id]) continue;
    if (it.id === 'bori' && state.deco.look) continue;
    const [x, y, r, width, height] = stickerBox(it.id, it.pos, state.deco);
    let piece = null, pw = 0, ph = 0, ox = 0, oy = 0;
    try {
      if (it.id === 'bori') {
        const img = await loadImg(state.sticker?.src || state.photo);
        const factor = Math.min(width / img.width, height / img.height);
        pw = img.width * factor; ph = img.height * factor;
        ox = (width - pw) / 2; oy = (height - ph) / 2;
        piece = img;
      } else if (it.id === 'letter') {
        piece = lettering(petName()); pw = width; ph = height;
      } else if (it.id === 'merry') {
        piece = textSticker([['Merry', '#D93A3F'], ['Woofmas', '#2F8A57']], 25, S);
        pw = width || piece.width / S; ph = height || piece.height / S;
        ox = -3; oy = -3;
      } else {
        const m = it.art.match(/<svg width="(\d+)" height="(\d+)"/);
        pw = +m[1]; ph = +m[2];
        const img = await svgImage(it.art);
        const cut = dieCut(img, pw * S, ph * S, 2 * S);
        piece = cut.c; ox = -cut.pad / S; oy = -cut.pad / S; pw = piece.width / S; ph = piece.height / S;
      }
    } catch (e) { console.warn('sticker skipped', it.id, e); continue; }
    if (it.id === 'postmark' && width) { pw = width; ph = height; ox = oy = 0; }
    ctx.save();
    ctx.translate(x + ox + pw / 2, y + oy + ph / 2); ctx.rotate((r * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 2 * S; ctx.shadowOffsetY = 1 * S;
    ctx.drawImage(piece, -pw / 2, -ph / 2, pw, ph);
    ctx.restore();
  }
}

// Portrait cover at its booklet size (BH wide x BW tall, i.e. 616 x 900), with PAD room on every side
// because stickers stick out past the edge like in the app.
const PAD = 190;
async function coverPortrait() {
  const w = BH, h = BW, c = canvas(w + PAD * 2, h + PAD * 2), ctx = c.getContext('2d');
  const sx = w / 150, sy = h / 212;
  ctx.translate(PAD, PAD);
  ctx.save();
  rr(ctx, 0, 0, w, h, [16, 36, 36, 16]); ctx.clip();
  ctx.scale(sx, sy);
  await caseArt(ctx, state.deco.case, 150, 212);
  ctx.restore();
  ctx.save(); ctx.scale(sx, sy);
  // Soft leather sheen, stitched inset and the actual charm selected in the shop.
  ctx.save(); rr(ctx, 0, 0, 150, 212, [4,9,9,4]); ctx.clip();
  const light = ctx.createLinearGradient(0, 0, 150, 212);
  light.addColorStop(0, '#ffffff2b'); light.addColorStop(.4, '#ffffff00'); light.addColorStop(1, '#0916332e');
  ctx.fillStyle = light; ctx.fillRect(0, 0, 150, 212);
  ctx.setLineDash([1.2,1]); ctx.strokeStyle = '#fff6cb85'; ctx.lineWidth = .5;
  rr(ctx, 12, 4, 134, 204, 6); ctx.stroke(); ctx.restore();
  await stickers(ctx, Math.max(sx, sy));
  if (LOOKS[state.deco.look] && state.photo) {
    const img = await loadImg(state.photo).catch(() => null);
    if (img) {
      const [x, y, width] = portraitBox(state.deco);
      ctx.save(); ctx.shadowColor = '#1c191c55'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6;
      ctx.drawImage(portrait(img, state.deco), x, y, width, width * 1.1);
      ctx.restore();
    }
  }
  const charm = ITEMS.find(it => it.kind === 'charm' && it.id === state.deco.charm);
  if (charm?.art) {
    // The shop uses two SVG elements positioned by an HTML wrapper.
    const parts = charm.art.match(/<svg[\s\S]*?<\/svg>/g) || [];
    try {
      const [chain, pendant] = await Promise.all(parts.map(svgImage));
      ctx.shadowColor = '#18253666'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 4;
      ctx.drawImage(chain, 138, 6, 40, 64);
      ctx.translate(167, 71); ctx.rotate(8 * Math.PI / 180);
      ctx.drawImage(pendant, -23, -23, 46, 46);
    } catch (e) { console.warn('charm skipped', charm.id, e); }
  }
  ctx.restore();
  return c;
}

// ---------- background ----------
// Story header and signature live outside the central 4:5 crop.
const SPARKS = [[112, 267, 1], [891, 175, .84], [961, 333, .5], [49, 710, .65], [1015, 971, 1], [93, 1572, 1], [871, 1684, .65], [262, 1795, .8]];
function spark(ctx, x, y, r) {
  ctx.beginPath(); ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r * .76, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r * .76, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
}
function background(t, compact) {
  const ctx = canvas(1080, 1920).getContext('2d');
  const ink = t.night ? CREAM : t.ink;
  wash(ctx, t.top, t.base, 1080, 1920);
  const mist = t.night ? '#d3edff30' : '#fffef4ac';
  cloud(ctx, 48, 420, 1.65, mist); cloud(ctx, 1084, 592, 1.62, mist);
  cloud(ctx, 6, 1206, 1.35, mist); cloud(ctx, 1085, 1523, 1.85, mist);
  cloud(ctx, 45, 1788, 1.1, mist); cloud(ctx, 742, 1995, 1.75, mist);
  if (t.night) {
    for (let i = 0; i < 160; i++) circle(ctx, (113 * i) % 1080, (337 * i) % 1920, i % 4 + 1, '#ffffff99');
  }
  ctx.strokeStyle = ink + '6b'; ctx.lineWidth = 4; ctx.setLineDash([13, 17]); ctx.lineCap = 'round';
  ctx.stroke(new Path2D('M-28 570C136 417 567 574 872 285 M-10 1444C296 1672 576 1313 1130 1581'));
  ctx.setLineDash([]);
  if (!compact) plane(ctx, 919, 251, .74, ink);
  ctx.fillStyle = ink; ctx.textAlign = 'center';
  if (compact) { grain(ctx, 14); return ctx.canvas; }
  ctx.font = '78px ' + JUA;
  ctx.fillText(petName() + '의 첫 여권', 540, 293, 664);
  ctx.font = 'bold italic 84px Georgia, serif'; ctx.fillText('Tailport', 540, 1690);
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.translate(540, 1654); ctx.scale(dir, 1);
    for (let i = 0; i < 3; i++) ctx.fillRect(190, i * 14, 80 - i * 18, 6);
    ctx.restore();
  }
  ctx.font = '500 23px ' + MONO; spaced(ctx, 'PET TRAVEL CLUB', 540, 1744, 6);
  grain(ctx, 14);
  return ctx.canvas;
}

function twinkle(ctx, t, open) {
  ctx.save();
  SPARKS.forEach(([x, y, s], i) => {
    ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 1.8 + i * 1.3));
    ctx.fillStyle = '#fff'; spark(ctx, x, y, 31 * s * (0.8 + 0.2 * open));
  });
  ctx.restore();
}

// ---------- timing (same keyframes and easing as the CSS animation) ----------
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => { let t = x; for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; } return Y(Math.min(1, Math.max(0, t))); };
}
const EASE = bezier(0.55, 0, 0.2, 1), EASE_OUT = bezier(0, 0, 0.58, 1);
// CSS applies the timing function to each keyframe segment.
function track(p, frames, ease) {
  for (let i = 0; i < frames.length - 1; i++) {
    const [a, va] = frames[i], [b, vb] = frames[i + 1];
    if (p <= b) { const k = b === a ? 1 : ease((p - a) / (b - a)); return va.map((v, j) => v + (vb[j] - v) * k); }
  }
  return frames[frames.length - 1][1];
}

export async function buildScene(theme = matchTheme(state.deco.case), compact = false) {
  const t = THEMES[theme];
  const sample = [petName(), state.profile.nick, state.profile.job, state.profile.skill, coatName(), '여권첫의테일포트이름생일별명털색직업특기여행중0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'].join(' ');
  await Promise.all([`48px ${JUA}`, `700 30px 'Noto Sans KR'`, `600 30px 'Noto Sans KR'`, `500 30px 'Noto Sans KR'`, `500 30px 'IBM Plex Mono'`].map((f) => document.fonts.load(f, sample).catch(() => {})));
  const [data, cover] = await Promise.all([dataPage(t), coverPortrait()]);
  // cover face as it lies on the closed booklet: portrait turned 90° clockwise (the booklet itself starts at -90°)
  const face = canvas(BW + PAD * 2, BH + PAD * 2), f = face.getContext('2d');
  f.translate(face.width, 0); f.rotate(Math.PI / 2); f.drawImage(cover, 0, 0);
  return { t, bg: background(t, compact), inside: insidePage(t), data, face };
}

// t in seconds. Animation starts at 0.4 s and runs 3 s like the app; the rest holds the open passport.
export function drawFrame(ctx, scene, t) {
  ctx.drawImage(scene.bg, 0, 0);
  const p = Math.min(1, Math.max(0, (t - 0.4) / 3));
  twinkle(ctx, t, p);
  const [rot, ty] = track(p, [[0, [-90, -0.5]], [0.14, [-90, -0.5]], [0.4, [0, -0.5]], [0.46, [0, -0.5]], [1, [0, 0]]], EASE);
  const [flip] = track(p, [[0, [0]], [0.44, [0]], [1, [180]]], EASE);
  const pp = Math.min(1, Math.max(0, (t - 0.4) / 3.6));
  const [pop] = track(pp, [[0, [0]], [0.88, [0]], [1, [1]]], EASE_OUT);

  ctx.save();
  // Keep the outer corners in frame while the cover turns.
  const tilt = Math.sin(rot * Math.PI / 90);
  ctx.translate(540, 960); ctx.scale(1 - .1 * Math.abs(tilt), 1 - .1 * Math.abs(tilt));
  ctx.translate(BX - 540, BY + ty * BH - 960);
  ctx.translate(BW / 2, BH * 1.5); ctx.rotate((rot * Math.PI) / 180); ctx.translate(-BW / 2, -BH * 1.5);
  const cos = Math.cos((flip * Math.PI) / 180);
  // shadow + data page (lower half)
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  rr(ctx, 0, BH, BW, BH, [0, 0, 34, 34]); ctx.fillStyle = '#E6F1F9'; ctx.fill(); ctx.restore();
  ctx.drawImage(scene.data, 0, BH);
  if (pop > 0) pawStamp(ctx, 279, BH + 439, 1.4 - 0.4 * pop, 0.94 * pop, scene.t);
  if (cos > 0) {
    // cover still closed or lifting: squashes toward the hinge (top edge of the lower half)
    const h = BH * cos;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
    ctx.drawImage(scene.face, -PAD, BH - PAD * cos, BW + PAD * 2, (BH + PAD * 2) * cos); ctx.restore();
    ctx.fillStyle = `rgba(0,0,0,${(1 - cos) * 0.35})`; rr(ctx, 0, BH, BW, h, [0, 0, 34 * cos, 34 * cos]); ctx.fill();
  } else {
    const h = BH * -cos;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    ctx.drawImage(scene.inside, 0, BH - h, BW, h); ctx.restore();
    ctx.fillStyle = `rgba(0,0,0,${(1 + cos) * 0.3})`; ctx.fillRect(0, BH - h, BW, h);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, BH - 2, BW, 4);
  }
  ctx.restore();
}

// The photo exporter and video fallback share the same frame geometry.
export async function drawStory(scene, compact = false, closed = false) {
  const s = scene || await buildScene(undefined, compact);
  const c = canvas(1080, compact ? 1350 : 1920);
  const ctx = c.getContext('2d');
  if (compact) ctx.translate(0, -285);
  drawFrame(ctx, s, closed ? 0 : DURATION);
  return c;
}

export const canvasBlob = (c) => new Promise((res) => c.toBlob(res, 'image/png'));
