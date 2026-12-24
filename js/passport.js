// Passport pieces: the opening animation and the decorated case. The printed art itself lives in booklet.js.
import { state, petName } from './store.js?v=16';
import { PREVIEW } from './art.js';
import { ITEMS, greeting, lettering, linesHtml, hatSvg, wearsFace } from './items.js?v=16';
import { esc } from './ui.js?v=16';
import { photoSrc, pageSvg, dataPieces, requestPieces, crestSvg, model, mrzLines, BLUE } from './booklet.js?v=16';

export { photoSrc, mrzLines };
const item = (id) => ITEMS.find((x) => x.id === id);
export const stickerSrc = () => (state.sticker && state.sticker.src) || photoSrc();

// Size and place of the face sticker's head, measured from its cut-out (cutout.js headOf). Fractions of the sticker.
const HEAD = { ar: 1.25, x: 0.5, y: 0.06, w: 0.6 };
export const FACE_W = 64;
// Everything needed to draw the face with its hat, in case units. The app and the story video share this.
export function faceLayout(d = state.deco) {
  const h = (state.sticker && state.sticker.head) || HEAD;
  const w = Math.min(FACE_W, 80 / h.ar), it = d.hat && d.hat !== 'none' ? item(d.hat) : null;
  const out = { w, h: w * h.ar, hat: null };
  if (it) {
    const fit = it.fit, u = d.hatFit || {}, headW = h.w * w, k = (headW / fit.head) * (u.s || 1);
    const cx = h.x * w + (u.x || 0), cy = h.y * out.h + fit.sink * headW + (u.y || 0);
    out.hat = { fit, w: fit.w * k, h: fit.h * k, x: cx - fit.ax * k, y: cy - fit.ay * k, ox: fit.ax * k, oy: fit.ay * k, r: u.r || 0 };
  }
  return out;
}
const HAT_EDGE = [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(' ');
// White hat outline, then the face, then the hat: it reads as one sticker of a pet wearing a hat.
function faceArt(d) {
  const f = faceLayout(d), t = f.hat;
  const layer = (cls, extra) => (t ? `<span class="${cls}" style="position:absolute;left:${t.x}px;top:${t.y}px;transform-origin:${t.ox}px ${t.oy}px;transform:rotate(${t.r}deg);${extra}">${hatSvg(t.fit, t.w)}</span>` : '');
  return `<div style="position:relative;width:${f.w}px;height:${f.h}px">${layer('hat-piece', `filter:${HAT_EDGE}`)}<img src="${stickerSrc()}" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block">${layer('hat-piece hat-grab', '')}</div>`;
}

// The pet's own name goes into the lettering and the face sticker ("보리" was the canvas sample).
function personalize(it, html, thumb) {
  if (it.id === 'bori') return `<img src="${stickerSrc()}" alt="" style="width:50px;max-height:66px;height:auto;object-fit:contain;display:block">`;
  if (it.id === 'letter' || it.id === 'greeting') {
    const art = linesHtml(it.id === 'letter' ? lettering(esc(petName())) : greeting(state.pet.species), thumb ? 0.72 : 1);
    return thumb ? `<span style="${it.die.replaceAll('2px 0 0', '1.5px 0 0')}">${art}</span>` : art;
  }
  return html.replaceAll('__PHOTO__', photoSrc());
}
export const itemArt = (it) => personalize(it, it.art, false);
export const itemThumb = (it) => personalize(it, it.thumb, true);
export const itemName = (it) => (it.id === 'bori' ? `${petName()} 얼굴` : it.id === 'letter' ? `${petName()} 여행 중 레터링` : it.name);
export const itemShort = (it) => (it.id === 'bori' ? `${petName()} 얼굴` : it.short);
// The face sticker already has its white border baked in, so it only gets a soft shadow.
const dieOf = (it) => (it.id === 'bori' ? 'filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.22));' : it.die);

// The decorated case (case + stickers) at the shop preview size (150 x 212). `d` defaults to what is equipped.
export function decoratedCase(d = state.deco) {
  const c = item(d.case) || item('navy');
  let h = `<div style="position:absolute;inset:0">${c.art}</div>`;
  const put = (it, art) => {
    const [x, y, r] = it.pos;
    h += `<div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${r}deg);${dieOf(it)}">${art}</div>`;
  };
  for (const it of ITEMS) if (it.kind === 'sticker' && it.id !== 'bori' && d.stickers[it.id]) put(it, itemArt(it));
  if (wearsFace(d)) put(item('bori'), faceArt(d));
  return h;
}

export function charmArt(d = state.deco) {
  const c = item(d.charm);
  return c && c.art ? `<div style="position:absolute;left:${PREVIEW.cx + PREVIEW.cw - 6}px;top:${PREVIEW.cy + 10}px">${c.art}</div>` : '';
}

// Closed decorated passport inside a box of `boxW` x `boxH` (case centred).
export function decoratedScene(boxW = 350, boxH = 234, d = state.deco) {
  const left = Math.round((boxW - PREVIEW.cw) / 2) - 12;
  return `<div style="position:absolute;left:${left - PREVIEW.cx}px;top:${Math.round((boxH - PREVIEW.ch) / 2) - PREVIEW.cy}px;width:${PREVIEW.cx * 2 + PREVIEW.cw}px;height:${boxH}px">
      <div style="position:absolute;left:${PREVIEW.cx}px;top:${PREVIEW.cy}px;width:${PREVIEW.cw}px;height:${PREVIEW.ch}px">${decoratedCase(d)}</div>${charmArt(d)}</div>`;
}

// ---------- opening animation ----------
const W = 330, H = 226;
// Where the paw seal lands: across the corner of the photo.
export const SEAL = { x: 91, y: 142, size: 46, r: -14 };

function dataPage(m) {
  return `<div role="img" aria-label="${esc(m.name)} 여권 정보면" class="leaf leaf-data" style="position:absolute;left:0;top:${H}px;width:${W}px;height:${H}px;overflow:hidden">${pageSvg(dataPieces(m), W, H)}
    <span aria-hidden="true" class="tp-anim tp-pop" style="position:absolute;left:${SEAL.x - SEAL.size / 2}px;top:${SEAL.y - SEAL.size / 2}px">${crestSvg(SEAL.size, BLUE)}</span></div>`;
}

const insidePage = (m) => `<div class="leaf leaf-in" style="position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(180deg)">${pageSvg(requestPieces(m), W, H)}</div>`;

function coverFace(m, plain) {
  // Portrait cover turned 90°: the passport is always portrait, it opens sideways.
  const face = `<div style="position:absolute;left:52px;top:-52px;width:226px;height:330px;transform:rotate(90deg)"><div style="position:absolute;left:0;top:0;width:${PREVIEW.cw}px;height:${PREVIEW.ch}px;transform-origin:0 0;transform:scale(${226 / PREVIEW.cw},${330 / PREVIEW.ch})">${decoratedCase(plain ? { case: 'navy', stickers: {} } : state.deco)}</div></div>`;
  return `<div class="tp-anim tp-flip" style="position:absolute;left:0;top:${H}px;width:${W}px;height:${H}px;transform-origin:50% 0;transform-style:preserve-3d">
    <div role="img" aria-label="${esc(m.name)} 여권 표지" style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden">${face}</div>
    ${insidePage(m)}
  </div>`;
}

// 350 x 472 stage, scaled to fit its container by fitStages().
export function openingStage(m = model(), plain = false) {
  return `<div class="stage-wrap"><div class="stage">
    <div class="tp-anim tp-rise" style="position:absolute;left:10px;top:8px;width:${W}px;height:${H * 2}px;transform-style:preserve-3d;transform-origin:50% 75%">
      ${dataPage(m)}${coverFace(m, plain)}
    </div></div></div>`;
}

export function fitStages(root = document) {
  root.querySelectorAll('.stage-wrap').forEach((w) => {
    const k = Math.min(1.15, w.clientWidth / 350);
    w.style.setProperty('--k', k);
    w.style.height = `${472 * k}px`;
  });
}

// Restart the opening animation without re-rendering the screen.
export function replay(root = document) {
  root.querySelectorAll('.tp-anim').forEach((el) => {
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  });
}
