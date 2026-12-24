// The Instagram story: the passport opening, drawn frame by frame on a 1080 x 1920 canvas.
// Same motion as the in-app animation: closed portrait passport turns, the cover flips open, the stamp pops.
import { state, petName } from './store.js?v=16';
import { CONFIG } from './config.js?v=16';
import { ITEMS, greeting, lettering, hatSvg, wearsFace } from './items.js?v=16';
import { stickerSrc, faceLayout, SEAL } from './passport.js?v=16';
import { FONT, FOIL, BLUE, toCanvas, dataPieces, requestPieces, coverPieces, crestSvg, loadFonts, model } from './booklet.js?v=16';

const SANS = FONT.s, DISPLAY = FONT.d, STICKER = "'Bagel Fat One', sans-serif";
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

// ---------- pages ----------
async function page(items, radius) {
  const c = canvas(BW, BH), ctx = c.getContext('2d');
  rr(ctx, 0, 0, BW, BH, radius); ctx.clip();
  ctx.scale(BW / 330, BH / 226);
  await toCanvas(ctx, items, K);
  return c;
}

function pawSeal(ctx, seal, scale, alpha) {
  const w = SEAL.size * K * scale;
  ctx.save(); ctx.translate(SEAL.x * K, BH + SEAL.y * K); ctx.rotate((SEAL.r * Math.PI) / 180); ctx.globalAlpha = alpha;
  ctx.drawImage(seal, -w / 2, -w / 2, w, w);
  ctx.restore();
}

// ---------- cover (equipped case + stickers), drawn in 150 x 212 case units ----------
async function caseArt(ctx, id, w, h) {
  const spine = (a) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, 10, h); };
  const label = (color, y = 118) => { paw(ctx, 80, 89, 1.25, color); ctx.fillStyle = color; ctx.font = `700 13px ${DISPLAY}`; spaced(ctx, 'TAILPORT', 80, y, 2.6); };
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
    ctx.fillStyle = '#8A5A3B'; ctx.font = `14px ${STICKER}`; spaced(ctx, '멍멍 PASS', 80, h - 22, 2.2);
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
    await toCanvas(ctx, coverPieces(), 5);
    if (id === 'jelly') {
      const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0.4)'); g.addColorStop(0.3, 'rgba(255,255,255,0.06)'); g.addColorStop(0.7, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(255,255,255,0.26)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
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
  const font = (size) => `${size * scale}px ${STICKER}`, lh = (size) => size * scale * 1.05;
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
  rr(ctx, 0, 0, w, h, [22, 45, 45, 22]); ctx.clip();
  ctx.scale(sx, sy);
  await caseArt(ctx, state.deco.case, 150, 212);
  ctx.restore();
  ctx.save(); ctx.scale(sx, sy);
  await stickers(ctx, Math.max(sx, sy));
  ctx.restore();
  return c;
}

// ---------- background ----------
// Deep brand green engraved with the same fine lines as the passport. Nothing else competes with the booklet.
const CREAM = '#FFF9EA';
async function background() {
  const c = canvas(1080, 1920), ctx = c.getContext('2d');
  ctx.fillStyle = '#0D4633'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = 'rgba(217,196,140,0.13)'; ctx.lineWidth = 1.6;
  for (let k = 0; k < 62; k++) {
    ctx.beginPath();
    for (let x = -10; x <= 1090; x += 14) { const y = -40 + k * 33 + 26 * Math.sin(x / 150 + k * 0.32) + 12 * Math.sin(x / 61 - k * 0.24); if (x < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.fillStyle = FOIL; ctx.font = `600 40px ${DISPLAY}`; spaced(ctx, 'TAILPORT', 540, 206, 12);
  const title = `${petName()}의 첫 여권`;
  ctx.textAlign = 'center'; ctx.fillStyle = CREAM; ctx.font = `700 ${title.length > 12 ? 74 : 92}px ${DISPLAY}`;
  ctx.fillText(title, 540, 338);
  ctx.font = `700 48px ${SANS}`; ctx.fillText(CONFIG.hashtag, 540, 1744);
  ctx.fillStyle = 'rgba(255,249,234,0.74)'; ctx.font = `500 32px ${SANS}`; ctx.fillText('테일포트에서 만들었어요', 540, 1802);
  return c;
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
  const m = model(), kr = '테일포트여권반려동물부탁드려요번호이름생일별명털색직업특기보호자첫꾸미기자랑스터고마워에서만들었어요의새해복많받개냥행중멍';
  await loadFonts(kr + Object.values(m).join('') + JSON.stringify(m.stamps) + requestPieces(m).map((i) => i.text || '').join('') + CONFIG.hashtag + 'TAILPORTPASS0123456789');
  const seal = await svgImage(crestSvg(320, BLUE));
  const [data, inside, cover, bg] = await Promise.all([page(dataPieces(m), [25, 25, 49, 49]), page(requestPieces(m), [49, 49, 25, 25]), coverPortrait(), background()]);
  // cover face as it lies on the closed booklet: portrait turned 90° clockwise (the booklet itself starts at -90°)
  const face = canvas(BW + PAD * 2, BH + PAD * 2), f = face.getContext('2d');
  f.translate(face.width, 0); f.rotate(Math.PI / 2); f.drawImage(cover, 0, 0);
  return { bg, inside, data, face, seal };
}

// t in seconds. Animation starts at 0.4 s and runs 3 s like the app; the rest holds the open passport.
export function drawFrame(ctx, scene, t) {
  ctx.drawImage(scene.bg, 0, 0);
  const p = Math.min(1, Math.max(0, (t - 0.4) / 3));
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
  rr(ctx, 0, BH, BW, BH, [25, 25, 49, 49]); ctx.fillStyle = '#E6F1F9'; ctx.fill(); ctx.restore();
  ctx.drawImage(scene.data, 0, BH);
  if (pop > 0) pawSeal(ctx, scene.seal, 1.6 - 0.6 * pop, 0.85 * pop);
  if (cos > 0) {
    // cover still closed or lifting: squashes toward the hinge (top edge of the lower half)
    const h = BH * cos;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
    ctx.drawImage(scene.face, -PAD, BH - PAD * cos, BW + PAD * 2, (BH + PAD * 2) * cos); ctx.restore();
    ctx.fillStyle = `rgba(0,0,0,${(1 - cos) * 0.35})`; rr(ctx, 0, BH, BW, h, [22 * cos, 22 * cos, 45 * cos, 45 * cos]); ctx.fill();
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
