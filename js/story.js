// The Instagram story: the passport opening, drawn frame by frame on a 1080 x 1920 canvas.
// Same motion as the in-app animation: closed portrait passport turns, the cover flips open, the stamp pops.
import { state, petName, fmtBirth, fmtDate, coatName, romanize, josa } from './store.js?v=13';
import { CONFIG } from './config.js?v=13';
import { ITEMS, greeting, lettering, hatSvg, wearsFace } from './items.js';
import { stickerSrc, faceLayout } from './passport.js?v=13';

const SANS = "'Noto Sans KR', sans-serif";
const MONO = "'IBM Plex Mono', 'Noto Sans KR', monospace";
const JUA = 'Jua';
const NAVY = '#1E2C5A', FOIL = '#CDBB86';
const PAW_PATH = 'M7.5 17.2c0-3.3 2.6-6.4 5.2-6.4s5.4 3.1 4.9 6.4c-.3 2.1-2.6 2.6-4.8 1.6-2.1 1-5.3 1-5.3-1.6z';

// Layout of the open booklet on the story (one page = 330 x 226 design units, scaled).
const K = 900 / 330, BW = 900, BH = Math.round(226 * K), BX = 90, BY = 430;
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
  let t = text;
  while (t.length > 1 && ctx.measureText(t).width > maxW) t = t.slice(0, -1);
  return t === text ? t : t.slice(0, -1) + '…';
}

function wrap(ctx, text, x, y, maxW, lh) {
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = word; }
    else line = next;
  }
  if (line) ctx.fillText(line, x, y);
}

// ---------- pages ----------
function insidePage() {
  const c = canvas(BW, BH), ctx = c.getContext('2d'), name = petName();
  rr(ctx, 0, 0, BW, BH, [34, 34, 0, 0]); ctx.clip();
  ctx.fillStyle = '#FBF9F3'; ctx.fillRect(0, 0, BW, BH);
  ctx.strokeStyle = 'rgba(30,44,90,0.05)'; ctx.lineWidth = 3;
  for (let r = 20; r < 1200; r += 19) { ctx.beginPath(); ctx.arc(BW, BH, r, 0, Math.PI * 2); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, BH - 28, 0, BH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = g; ctx.fillRect(0, BH - 28, BW, 28);
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY; ctx.font = `44px ${JUA}`; ctx.fillText('부탁드려요 · REQUEST', 55, 100);
  ctx.fillStyle = '#2B3550'; ctx.font = `500 33px ${SANS}`;
  wrap(ctx, `이 여권을 지닌 ${name}${josa(name, '이', '가')} 어디서든 평소처럼 지낼 수 있도록 따뜻하게 돌봐 주세요.`, 55, 170, 480, 52);
  if (state.guardian.trim()) { ctx.fillStyle = '#5F6B78'; ctx.font = `500 30px ${SANS}`; ctx.fillText(`보호자 ${state.guardian.trim()}`, 55, 380); }
  ctx.fillStyle = '#147550'; ctx.font = `41px ${JUA}`; ctx.fillText('Tailport', 55, BH - 55);
  ctx.save(); ctx.translate(BW - 185, 230); ctx.rotate(-12 * Math.PI / 180);
  ctx.strokeStyle = '#B42318'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 136, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 116, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#B42318'; ctx.textAlign = 'center';
  ctx.font = `700 30px ${SANS}`; ctx.fillText('F I R S T', 0, -46);
  ctx.font = `52px ${JUA}`; ctx.fillText('첫 여권', 0, 16);
  ctx.font = `700 30px ${SANS}`; ctx.fillText(fmtDate(state.issuedAt || Date.now()), 0, 66);
  ctx.restore();
  return c;
}

async function dataPage() {
  const c = canvas(BW, BH), ctx = c.getContext('2d'), name = petName();
  rr(ctx, 0, 0, BW, BH, [0, 0, 34, 34]); ctx.clip();
  ctx.fillStyle = '#E6F1F9'; ctx.fillRect(0, 0, BW, BH);
  ctx.strokeStyle = 'rgba(47,95,138,0.07)'; ctx.lineWidth = 3;
  for (let r = 10; r < 900; r += 19) { ctx.beginPath(); ctx.arc(BW * 0.32, BH * 0.54, r, 0, Math.PI * 2); ctx.stroke(); }
  const g2 = ctx.createLinearGradient(0, 0, 0, 28); g2.addColorStop(0, 'rgba(0,0,0,0.12)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, BW, 28);
  ctx.textAlign = 'center'; ctx.fillStyle = '#12355B'; ctx.font = `500 37px ${MONO}`;
  ctx.fillText('PET PASSPORT · 반려동물 여권', BW / 2, 72);
  ctx.textAlign = 'left'; ctx.font = `500 29px ${MONO}`; ctx.fillStyle = '#2F5F8A';
  ctx.fillText('TYPE P', 60, 128);
  ctx.textAlign = 'right'; ctx.fillText(`PASSPORT NO. ${state.passportNo || ''}`, BW - 44, 128);
  const px = 60, py = 158, pw = 224, ph = 273;
  ctx.fillStyle = '#DCE6EE'; ctx.fillRect(px, py, pw, ph);
  if (state.photo) {
    try {
      const img = await loadImg(state.photo);
      const r = Math.max(pw / img.width, ph / img.height), w = img.width * r, h = img.height * r;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
      ctx.drawImage(img, px + (pw - w) / 2, py + (ph - h) / 2, w, h); ctx.restore();
    } catch { paw(ctx, px + pw / 2, py + ph / 2, 4, '#9DB7CC'); }
  } else paw(ctx, px + pw / 2, py + ph / 2, 4, '#9DB7CC');
  const p = state.pet, pr = state.profile;
  const fields = [['이름 NAME', name, true], ['생일 D.O.B', fmtBirth(p.birth) || '-'], ['별명 NICK', pr.nick || '-'], ['털 색 COAT', coatName()], ['직업 JOB', pr.job || '-'], ['특기 SKILL', pr.skill || '-']];
  ctx.textAlign = 'left';
  fields.forEach(([l, v, big], i) => {
    const fx = 318 + (i % 2) * 290, fy = 172 + Math.floor(i / 2) * 96;
    ctx.fillStyle = '#2F5F8A'; ctx.font = `500 26px ${MONO}`; ctx.fillText(l, fx, fy);
    ctx.fillStyle = '#191F28'; ctx.font = big ? `44px ${JUA}` : `600 33px ${SANS}`;
    ctx.fillText(fitText(ctx, v, 270), fx, fy + (big ? 48 : 44));
  });
  ctx.fillStyle = '#6FA8DC';
  for (let x = 8; x < BW; x += 17) { ctx.beginPath(); ctx.arc(x, 465 + Math.sin(x / 9) * 8, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#12355B'; ctx.font = `500 29px ${MONO}`; ctx.textAlign = 'center';
  ctx.fillText(`P<TPT${(romanize(name) || 'PET').slice(0, 14)}<<${state.passportNo || ''}`.padEnd(32, '<'), BW / 2, 525);
  for (let i = 0; i < 14; i++) paw(ctx, 40 + i * 63, BH - 26, 1.3, '#9DB7CC');
  return c;
}

function pawStamp(ctx, x, y, scale, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-14 * Math.PI / 180); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#2C5A8A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.stroke();
  paw(ctx, 0, 0, 2.4, '#2C5A8A');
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
  } else if (ITEMS.find((x) => x.id === id)?.svg) {
    ctx.drawImage(await svgImage(ITEMS.find((x) => x.id === id).svg), 0, 0, w, h);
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

function textSticker(lines, scale) {
  const m = canvas(10, 10).getContext('2d'), border = 3 * scale;
  const font = (size) => `${size * scale}px ${JUA}`, lh = (size) => size * scale * 1.05;
  const w = Math.max(...lines.map(([t, , size]) => { m.font = font(size); return m.measureText(t).width; }));
  const out = canvas(Math.ceil(w + border * 4), Math.ceil(lines.reduce((sum, l) => sum + lh(l[2]), 0) + border * 4)), ctx = out.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = border * 2;
  let y = border * 2;
  lines.forEach(([t, color, size]) => { ctx.font = font(size); ctx.strokeText(t, out.width / 2, y); ctx.fillStyle = color; ctx.fillText(t, out.width / 2, y); y += lh(size); });
  return out;
}

// The face sticker, wearing its hat if there is one. `room` is the free space kept around it for the hat.
async function faceSticker(S) {
  const f = faceLayout(), t = f.hat, room = 60;
  const piece = canvas(Math.round((f.w + room * 2) * S), Math.round((f.h + room * 2) * S)), ctx = piece.getContext('2d');
  const face = await loadImg(stickerSrc()), hat = t && await svgImage(hatSvg(t.fit, Math.ceil(t.w * S)));
  const drawHat = (art, pad) => {
    ctx.save(); ctx.translate(t.x + t.ox, t.y + t.oy); ctx.rotate((t.r * Math.PI) / 180);
    ctx.drawImage(art, -t.ox - pad, -t.oy - pad, t.w + pad * 2, t.h + pad * 2); ctx.restore();
  };
  ctx.scale(S, S); ctx.translate(room, room);
  if (t) { const cut = dieCut(hat, t.w * S, t.h * S, 1.8 * S); drawHat(cut.c, cut.pad / S); }
  ctx.drawImage(face, 0, 0, f.w, f.h);
  if (t) drawHat(hat, 0);
  return { piece, w: f.w + room * 2, h: f.h + room * 2, room };
}

async function svgImage(svg) {
  const s = svg.includes('xmlns') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s));
}

// Draws the stickers in case units; `S` = pixels per case unit (for crisp rendering).
async function stickers(ctx, S) {
  const on = ITEMS.filter((it) => it.kind === 'sticker' && it.id !== 'bori' && state.deco.stickers[it.id]);
  if (wearsFace(state.deco)) on.push(ITEMS.find((it) => it.id === 'bori'));
  for (const it of on) {
    const [x, y, r] = it.pos;
    let piece = null, pw = 0, ph = 0, ox = 0, oy = 0;
    try {
      if (it.id === 'bori') {
        const f = await faceSticker(S);
        piece = f.piece; pw = f.w; ph = f.h; ox = oy = -f.room;
      } else if (it.id === 'letter' || it.id === 'greeting') {
        piece = textSticker(it.id === 'letter' ? lettering(petName()) : greeting(state.pet.species), S);
        pw = piece.width / S; ph = piece.height / S; ox = oy = -6;
      } else {
        const m = it.art.match(/<svg width="(\d+)" height="(\d+)"/);
        pw = +m[1]; ph = +m[2];
        const img = await svgImage(it.art);
        const cut = dieCut(img, pw * S, ph * S, 2 * S);
        piece = cut.c; ox = -cut.pad / S; oy = -cut.pad / S; pw = piece.width / S; ph = piece.height / S;
      }
    } catch (e) { console.warn('sticker skipped', it.id, e); continue; }
    ctx.save();
    ctx.translate(x + ox + pw / 2, y + oy + ph / 2); ctx.rotate((r * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 2 * S; ctx.shadowOffsetY = 1 * S;
    ctx.drawImage(piece, -pw / 2, -ph / 2, pw, ph);
    ctx.restore();
  }
}

// Portrait cover at its booklet size (BH wide x BW tall, i.e. 616 x 900), with PAD room on every side
// because stickers stick out past the edge like in the app.
const PAD = 130;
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
  await stickers(ctx, Math.max(sx, sy));
  ctx.restore();
  return c;
}

// ---------- background ----------
// Deep brand green with a soft spotlight where the passport opens, faint travel postmarks and a
// dashed flight route behind it, gold-foil wordmark on top and a cream hashtag pill below.
const CREAM = '#FFF8E7';
const POSTMARKS = [[120, 520, 92, -14, 'SEOUL'], [968, 640, 80, 12, 'JEJU'], [96, 1290, 76, 10, 'BUSAN'], [990, 1420, 96, -8, 'TAILPORT'], [210, 1640, 64, 16, 'GANGNEUNG'], [880, 1020, 58, -20, 'PARIS']];
const SPARKS = [[150, 380, 1], [930, 410, 0.8], [70, 860, 0.7], [1010, 900, 0.9], [60, 1560, 0.8], [1020, 1660, 1], [330, 1690, 0.6], [760, 1700, 0.7], [250, 120, 0.6], [840, 130, 0.8]];

function spark(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
}

function background() {
  const c = canvas(1080, 1920), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#0A3626'); g.addColorStop(0.55, '#0F5038'); g.addColorStop(1, '#0B3D2B');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  const glow = ctx.createRadialGradient(540, 1050, 40, 540, 1050, 820);
  glow.addColorStop(0, 'rgba(255,240,200,0.30)'); glow.addColorStop(0.5, 'rgba(205,187,134,0.10)'); glow.addColorStop(1, 'rgba(205,187,134,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 1080, 1920);
  // dashed flight route
  ctx.save(); ctx.strokeStyle = 'rgba(255,248,231,0.18)'; ctx.lineWidth = 4; ctx.setLineDash([18, 16]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, 1500); ctx.bezierCurveTo(260, 1880, 860, 1180, 1120, 1380); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 700); ctx.bezierCurveTo(300, 380, 760, 820, 1120, 470); ctx.stroke();
  ctx.restore();
  // faint postmarks
  ctx.save(); ctx.strokeStyle = 'rgba(255,248,231,0.10)'; ctx.fillStyle = 'rgba(255,248,231,0.10)';
  for (const [x, y, r, rot, label] of POSTMARKS) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot * Math.PI / 180);
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r - 14, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `700 ${Math.round(r * 0.26)}px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText(label, 0, -r * 0.18);
    paw(ctx, 0, r * 0.32, r / 48, 'rgba(255,248,231,0.10)');
    ctx.restore();
  }
  ctx.restore();
  // header
  ctx.textAlign = 'center';
  ctx.fillStyle = FOIL; ctx.font = `52px ${JUA}`; spaced(ctx, 'TAILPORT', 540, 200, 14);
  ctx.fillRect(540 - 150, 228, 90, 3); ctx.fillRect(540 + 60, 228, 90, 3);
  paw(ctx, 540, 230, 0.9, FOIL);
  ctx.textAlign = 'center'; ctx.fillStyle = CREAM;
  const title = `${petName()}의 첫 여권이 나왔어요!`;
  ctx.font = `${title.length > 14 ? 66 : 78}px ${JUA}`;
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillText(title, 540, 330); ctx.shadowColor = 'transparent';
  // hashtag pill
  ctx.font = `56px ${JUA}`;
  const tw = ctx.measureText(CONFIG.hashtag).width + 96;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  rr(ctx, 540 - tw / 2, 1700, tw, 100, 50); ctx.fillStyle = CREAM; ctx.fill(); ctx.restore();
  ctx.fillStyle = '#147550'; ctx.textAlign = 'center'; ctx.fillText(CONFIG.hashtag, 540, 1770);
  ctx.fillStyle = 'rgba(255,248,231,0.72)'; ctx.font = `600 30px ${SANS}`; ctx.fillText('테일포트에서 우리 아이 여권 만들기', 540, 1862);
  return c;
}

// Gold sparkles that twinkle, brighter once the passport is open.
function twinkle(ctx, t, open) {
  ctx.save();
  SPARKS.forEach(([x, y, s], i) => {
    const a = (0.25 + 0.75 * Math.abs(Math.sin(t * 1.8 + i * 1.3))) * (0.45 + 0.55 * open);
    ctx.globalAlpha = a; ctx.fillStyle = i % 3 ? FOIL : CREAM;
    spark(ctx, x, y, 16 * s * (0.8 + 0.4 * open));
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

export async function buildScene() {
  await Promise.all([`48px ${JUA}`, `700 30px 'Noto Sans KR'`, `600 30px 'Noto Sans KR'`, `500 30px 'Noto Sans KR'`, `500 30px 'IBM Plex Mono'`].map((f) => document.fonts.load(f).catch(() => {})));
  const [data, cover] = await Promise.all([dataPage(), coverPortrait()]);
  // cover face as it lies on the closed booklet: portrait turned 90° clockwise (the booklet itself starts at -90°)
  const face = canvas(BW + PAD * 2, BH + PAD * 2), f = face.getContext('2d');
  f.translate(face.width, 0); f.rotate(Math.PI / 2); f.drawImage(cover, 0, 0);
  return { bg: background(), inside: insidePage(), data, face };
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
  ctx.translate(BX, BY + ty * BH);
  ctx.translate(BW / 2, BH * 1.5); ctx.rotate((rot * Math.PI) / 180); ctx.translate(-BW / 2, -BH * 1.5);
  const cos = Math.cos((flip * Math.PI) / 180);
  // shadow + data page (lower half)
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  rr(ctx, 0, BH, BW, BH, [0, 0, 34, 34]); ctx.fillStyle = '#E6F1F9'; ctx.fill(); ctx.restore();
  ctx.drawImage(scene.data, 0, BH);
  if (pop > 0) pawStamp(ctx, BW - 105, BH + 485, 1.6 - 0.6 * pop, 0.9 * pop);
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

// Still image of the open passport (fallback when video cannot be made).
export async function drawStory(scene) {
  const s = scene || await buildScene();
  const c = canvas(1080, 1920);
  drawFrame(c.getContext('2d'), s, DURATION);
  return c;
}

export const canvasBlob = (c) => new Promise((res) => c.toBlob(res, 'image/png'));
