import { stickerBox, portraitBox, LOOKS } from './festive.js';
// Passport pieces: the cover, the opening animation, and the decorated case.
import { state, petName, fmtBirth, coatName, romanize } from './store.js';
import { THEMES, matchTheme, skyFill } from './themes.js';
import { buildScene, drawFrame, DURATION } from './story.js';
import { ITEMS, PREVIEW } from './art.js';
import { esc, PAW } from './ui.js';

export const NAVY = '#1E2C5A', FOIL = '#CDBB86';

const NO_PHOTO = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><rect width="80" height="100" fill="#E5ECF2"/><g transform="translate(22 30) scale(1.5)" fill="#9DB7CC">${PAW}</g></svg>`);

export const photoSrc = () => state.photo || NO_PHOTO;
const item = (id) => ITEMS.find((x) => x.id === id);
export const stickerSrc = () => (state.sticker && state.sticker.src) || photoSrc();

// The pet's own name goes into the lettering and the face sticker ("보리" was the canvas sample).
function personalize(it, html, thumb) {
  if (it.id === 'bori') {
    return `<img src="${stickerSrc()}" alt="" style="width:${thumb ? 50 : 64}px;height:${thumb ? 66 : 80}px;object-fit:contain;display:block">`;
  }
  if (it.id === 'letter') {
    return `<canvas class="deco-letter" data-letter width="804" height="162" role="img" aria-label="${esc(petName())} 여행 중"></canvas>`;
  }
  return html.replaceAll('__PHOTO__', photoSrc());
}
export const itemArt = (it) => personalize(it, it.art, false);
export const itemThumb = (it) => personalize(it, it.thumb, true);
export const itemName = (it) => (it.id === 'bori' ? `${petName()} 얼굴` : it.id === 'letter' ? `${petName()} 여행 중 레터링` : it.name);
export const itemShort = (it) => (it.id === 'bori' ? `${petName()} 얼굴` : it.short);
// The face sticker already has its white border baked in, so it only gets a soft shadow.
const dieOf = (it) => (['letter', 'bori'].includes(it.id) ? 'filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.22));' : it.die);

// Base cover art, designed at 226 x 330 and scaled to w.
export function coverInner(w) {
  const s = w / 226, r = (v) => Math.round(v * s);
  const spine = r(14), cx = spine + (w - spine) / 2, crest = r(98), small = s >= 0.6;
  const eng = (t) => (small ? `<div style="font-size:11px;font-weight:600;letter-spacing:.24em;padding-left:.24em;margin-top:${Math.max(1, r(2))}px">${t}</div>` : '');
  return `<span aria-hidden="true" style="position:absolute;left:0;top:0;bottom:0;width:${spine}px;background:rgba(0,0,0,.22)"></span>
    <div style="position:absolute;left:${spine}px;right:0;top:${r(36)}px;text-align:center"><div class="jua" style="font-size:${Math.max(12, r(26))}px;line-height:1.2;letter-spacing:.3em;padding-left:.3em">테일포트</div>${eng('TAILPORT')}</div>
    <span style="position:absolute;left:${Math.round(cx - crest / 2)}px;top:${r(112)}px;width:${crest}px;height:${crest}px;border-radius:50%;box-shadow:inset 0 0 0 ${Math.max(1, r(2))}px ${FOIL},inset 0 0 0 ${Math.max(3, r(6))}px ${NAVY},inset 0 0 0 ${Math.max(4, r(7))}px ${FOIL};display:grid;place-items:center"><svg width="${r(44)}" height="${r(44)}" viewBox="0 0 24 24" fill="${FOIL}" aria-hidden="true">${PAW}</svg></span>
    <div style="position:absolute;left:${spine}px;right:0;top:${r(238)}px;text-align:center"><div class="jua" style="font-size:${Math.max(12, r(22))}px;line-height:1.2;letter-spacing:.3em;padding-left:.3em">여권</div>${eng('PASSPORT')}</div>
    <svg width="${r(18)}" height="${r(18)}" viewBox="0 0 24 24" fill="${FOIL}" aria-hidden="true" style="position:absolute;left:${Math.round(cx - 9 * s)}px;top:${r(292)}px">${PAW}</svg>`;
}

export function coverBox(w, h, extra = '') {
  const s = w / 226;
  return `<div role="img" aria-label="테일포트 여권 표지" style="position:relative;width:${w}px;height:${h}px;border-radius:${Math.max(4, Math.round(6 * s))}px ${Math.max(8, Math.round(14 * s))}px ${Math.max(8, Math.round(14 * s))}px ${Math.max(4, Math.round(6 * s))}px;background:${NAVY};color:${FOIL};overflow:hidden;text-align:center;flex:none;${extra}">${coverInner(w)}</div>`;
}

// The decorated case (case + stickers) at the shop preview size (150 x 212). `d` defaults to what is equipped.
export function decoratedCase(d = state.deco) {
  const c = item(d.case) || item('navy');
  let h = `<div style="position:absolute;inset:0">${c.art}</div>`;
  for (const it of ITEMS) {
    if (it.kind !== 'sticker' || !d.stickers[it.id] || (it.id === 'bori' && LOOKS[d.look] && state.sticker?.cut)) continue;
    const [x, y, r, width, height] = stickerBox(it.id, it.pos, d);
    const size = width ? `width:${width}px;height:${height}px;` : '';
    h += `<div data-piece="${it.id}" ${width ? 'data-fitted' : ''} style="position:absolute;left:${x}px;top:${y}px;${size}transform:rotate(${r}deg);${dieOf(it)}">${itemArt(it)}</div>`;
  }
  if (LOOKS[d.look] && state.sticker?.cut) {
    const [x, y, w] = portraitBox();
    h += `<canvas class="look-on-book" data-look="${d.look}" width="720" height="840" style="left:${x}px;top:${y}px;width:${w}px" aria-label="${esc(petName())} · ${LOOKS[d.look]}"></canvas>`;
  }
  return h;
}

export function charmArt(d = state.deco) {
  const c = item(d.charm);
  return c && c.art ? `<div style="position:absolute;left:${PREVIEW.cx + PREVIEW.cw - 6}px;top:${PREVIEW.cy + 10}px">${c.art}</div>` : '';
}

// Closed decorated passport inside a box of `boxW` x `boxH` (case centred).
export function decoratedScene(d = state.deco) {
  const boxH = 278;
  const offset = PREVIEW.cx + PREVIEW.cw / 2 + (d.charm && d.charm !== 'none' ? 12 : 0);
  return `<div style="position:absolute;left:calc(50% - ${offset}px);top:${Math.round((boxH - PREVIEW.ch) / 2) - PREVIEW.cy}px;width:${PREVIEW.cx * 2 + PREVIEW.cw}px;height:${boxH}px">
      <div style="position:absolute;left:${PREVIEW.cx}px;top:${PREVIEW.cy}px;width:${PREVIEW.cw}px;height:${PREVIEW.ch}px">${decoratedCase(d)}</div>${charmArt(d)}</div>`;
}

export function mrz() {
  const name = (romanize(petName()) || 'PET').slice(0, 14);
  return esc(`P<TPT${name}<<${state.passportNo || ''}`.padEnd(32, '<'));
}

// The same booklet and animation as the exported story, cropped to the feed ratio.
export function openingStage() {
  const t = THEMES[matchTheme(state.deco.case)];
  const label = [petName() + '의 여권', fmtBirth(state.pet.birth), state.profile.nick, coatName(), state.profile.job, state.profile.skill, state.passportNo].filter(Boolean).join(', ');
  return `<canvas class="book" width="864" height="1080" style="background:${skyFill(t)}" role="img" aria-label="${esc(label)}"></canvas>`;
}

const stages = new WeakMap();
export async function fitStages(root) {
  const book = root.querySelector('.book');
  if (!book || stages.has(book)) return;
  const stage = { frame: 0 };
  stages.set(book, stage);
  try {
    stage.scene = await buildScene(undefined, true);
    if (book.isConnected) replay(root);
  } catch (err) {
    console.warn(err);
    stages.delete(book);
    if (book.isConnected) book.outerHTML = '<a class="btn neutral" href="#/data">여권 정보면 보기</a>';
  }
}

export function replay(root) {
  const book = root.querySelector('.book'), stage = stages.get(book);
  if (!stage?.scene) return;
  cancelAnimationFrame(stage.frame);
  const ctx = book.getContext('2d');
  ctx.setTransform(.8, 0, 0, .8, 0, -228);
  const start = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(now) {
    if (!book.isConnected) return;
    const t = reduced ? DURATION : (now - start) / 1000;
    drawFrame(ctx, stage.scene, t);
    if (t < 4.1) stage.frame = requestAnimationFrame(tick);
  }
  tick(start);
}
