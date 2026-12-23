// Passport pieces: the cover, the opening animation, and the decorated case.
import { state, petName, fmtBirth, fmtDate, coatName, romanize, josa } from './store.js?v=15';
import { PREVIEW } from './art.js';
import { ITEMS, greeting, lettering, linesHtml, hatSvg, wearsFace } from './items.js';
import { esc, PAW } from './ui.js?v=15';

export const NAVY = '#1E2C5A', FOIL = '#CDBB86';
const MONO = "'IBM Plex Mono', ui-monospace, monospace";
const NO_PHOTO = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100"><rect width="80" height="100" fill="#E5ECF2"/><g transform="translate(22 30) scale(1.5)" fill="#9DB7CC">${PAW}</g></svg>`);

export const photoSrc = () => state.photo || NO_PHOTO;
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

const hasDeco = () => state.deco.case !== 'navy' || wearsFace(state.deco) || Object.values(state.deco.stickers).some(Boolean);

// ---------- opening animation ----------
const W = 330, H = 226;
const field = (ko, en, value) => `<div style="display:grid;gap:1px;min-width:0">
  <span style="font-family:${MONO};font-size:11px;line-height:13px;font-weight:500;letter-spacing:.06em;color:#2F5F8A">${ko} <span>${en}</span></span>
  <span style="font-size:13px;line-height:17px;font-weight:600;color:#191F28;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${value}</span></div>`;

function pawRow() {
  return [-20, 15, -10, 20, -15, 10, -20, 15, -10, 20, -15, 10, -20, 15]
    .map((r) => `<svg width="13" height="13" viewBox="0 0 24 24" fill="#9DB7CC" style="transform:rotate(${r}deg)">${PAW}</svg>`).join('');
}

export function mrz() {
  const name = (romanize(petName()) || 'PET').slice(0, 14);
  return esc(`P<TPT${name}<<${state.passportNo || ''}`.padEnd(32, '<'));
}

function dataPage() {
  const p = state.pet, pr = state.profile, name = esc(petName());
  const label = `${name} 여권 정보면`;
  return `<div role="img" aria-label="${label}" style="position:absolute;left:0;top:${H}px;width:${W}px;height:${H}px;border-radius:0 0 12px 12px;overflow:hidden;background-color:#E6F1F9;background-image:radial-gradient(circle at 32% 54%,rgba(232,120,150,.16) 0 58px,transparent 60px),repeating-radial-gradient(circle at 32% 54%,rgba(47,95,138,.07) 0 1px,transparent 1px 7px);box-shadow:0 2px 4px rgba(0,0,0,.08),0 18px 36px rgba(0,0,0,.16)">
    <span aria-hidden="true" style="position:absolute;left:0;right:0;top:0;height:10px;background:linear-gradient(180deg,rgba(0,0,0,.12),transparent)"></span>
    <div style="position:absolute;left:0;right:0;top:14px;text-align:center;font-family:${MONO};font-size:14px;font-weight:500;letter-spacing:.2em;color:#12355B">PET PASSPORT · 반려동물 여권</div>
    <div style="position:absolute;left:22px;right:16px;top:36px;display:flex;justify-content:space-between;font-family:${MONO};font-size:11px;letter-spacing:.08em;color:#2F5F8A"><span>TYPE <b style="color:#191F28">P</b></span><span>PASSPORT NO. <b style="color:#191F28">${esc(state.passportNo || '')}</b></span></div>
    <span aria-hidden="true" style="position:absolute;left:8px;top:58px;width:8px;height:100px;background:radial-gradient(circle,transparent 1.6px,#8BA6BD 1.8px 2.8px,transparent 3px) 0 0/8px 10px"></span>
    <div style="position:absolute;left:22px;top:58px;width:82px;height:100px;overflow:hidden;background:linear-gradient(180deg,#F4F7FA,#DCE6EE)"><img src="${photoSrc()}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>
    <div style="position:absolute;left:116px;right:12px;top:56px;display:grid;grid-template-columns:1fr 1fr;gap:5px 8px">
      ${field('이름', 'NAME', `<span class="jua" style="font-size:17px">${name}</span>`)}
      ${field('생일', 'D.O.B', esc(fmtBirth(p.birth)) || '-')}
      ${field('별명', 'NICK', esc(pr.nick) || '-')}
      ${field('털 색', 'COAT', esc(coatName()))}
      ${field('직업', 'JOB', esc(pr.job) || '-')}
      ${field('특기', 'SKILL', esc(pr.skill) || '-')}
    </div>
    <svg aria-hidden="true" width="${W}" height="14" viewBox="0 0 ${W} 14" style="position:absolute;left:0;top:164px"><path d="M0 7 Q 10 0 20 7 T 40 7 T 60 7 T 80 7 T 100 7 T 120 7 T 140 7 T 160 7 T 180 7 T 200 7 T 220 7 T 240 7 T 260 7 T 280 7 T 300 7 T 320 7 T 340 7" fill="none" stroke="#6FA8DC" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 6"/></svg>
    <div aria-hidden="true" style="position:absolute;left:0;right:0;top:182px;text-align:center;font-family:${MONO};font-size:11px;letter-spacing:.08em;color:#12355B;white-space:nowrap;overflow:hidden">${mrz()}</div>
    <div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:space-around;padding:0 8px">${pawRow()}</div>
    <span aria-hidden="true" class="tp-anim tp-pop" style="position:absolute;right:10px;top:152px;width:54px;height:54px;border-radius:50%;box-shadow:inset 0 0 0 2.5px #2C5A8A,inset 0 0 0 5px rgba(230,241,249,.6),inset 0 0 0 6.5px #2C5A8A;display:grid;place-items:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="#2C5A8A">${PAW}</svg></span>
  </div>`;
}

function insidePage() {
  const issued = state.issuedAt ? fmtDate(state.issuedAt) : fmtDate(Date.now());
  const guardian = state.guardian.trim();
  return `<div style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(180deg);border-radius:12px 12px 0 0;overflow:hidden;background-color:#FBF9F3;background-image:repeating-radial-gradient(circle at 100% 100%,rgba(30,44,90,.05) 0 1px,transparent 1px 7px)">
    <span aria-hidden="true" style="position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(0deg,rgba(0,0,0,.12),transparent)"></span>
    <div style="position:absolute;left:20px;top:18px;right:120px;display:grid;gap:8px">
      <span class="jua" style="font-size:16px;letter-spacing:.04em;color:${NAVY}">부탁드려요 · REQUEST</span>
      <span style="font-size:12px;line-height:19px;color:#2B3550">이 여권을 지닌 <b>${esc(petName())}</b>${josa(petName(), '이', '가')} 어디서든 평소처럼 지낼 수 있도록 따뜻하게 돌봐 주세요.</span>
      ${guardian ? `<span style="font-size:11px;line-height:15px;color:#5F6B78">보호자 ${esc(guardian)}</span>` : ''}
    </div>
    <div style="position:absolute;right:18px;top:34px;width:100px;height:100px;border-radius:50%;box-shadow:inset 0 0 0 2.5px #B42318,inset 0 0 0 6px #FBF9F3,inset 0 0 0 7.5px #B42318;color:#B42318;transform:rotate(-12deg);display:grid;place-items:center;text-align:center">
      <span><span style="display:block;font-size:11px;font-weight:700;letter-spacing:.14em">FIRST</span><span class="jua" style="display:block;font-size:18px;line-height:24px">첫 여권</span><span style="display:block;font-size:11px;font-weight:700">${issued}</span></span>
    </div>
    <div class="jua" style="position:absolute;left:20px;bottom:22px;font-size:15px;color:#147550">Tailport</div>
  </div>`;
}

function coverFace() {
  // Portrait cover turned 90°: the passport is always portrait, it opens sideways.
  const face = hasDeco()
    ? `<div style="position:absolute;left:52px;top:-52px;width:226px;height:330px;transform:rotate(90deg)"><div style="position:absolute;left:0;top:0;width:${PREVIEW.cw}px;height:${PREVIEW.ch}px;transform-origin:0 0;transform:scale(${226 / PREVIEW.cw},${330 / PREVIEW.ch})">${decoratedCase()}</div></div>`
    : `<div style="position:absolute;left:52px;top:-52px;width:226px;height:330px;transform:rotate(90deg);border-radius:6px 14px 14px 6px;background:${NAVY};color:${FOIL};box-shadow:0 2px 4px rgba(0,0,0,.1),0 18px 36px rgba(0,0,0,.2);overflow:hidden;text-align:center">${coverInner(226)}</div>`;
  return `<div class="tp-anim tp-flip" style="position:absolute;left:0;top:${H}px;width:${W}px;height:${H}px;transform-origin:50% 0;transform-style:preserve-3d">
    <div role="img" aria-label="${esc(petName())} 여권 표지" style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden">${face}</div>
    ${insidePage()}
  </div>`;
}

// 350 x 478 stage, scaled to fit its container by fitStages().
export function openingStage(bg = '#E3F1E9') {
  return `<div class="stage-wrap"><div class="stage" style="background:${bg}">
    <div class="tp-anim tp-rise" style="position:absolute;left:10px;top:13px;width:${W}px;height:${H * 2}px;transform-style:preserve-3d;transform-origin:50% 75%">
      ${dataPage()}${coverFace()}
    </div></div></div>`;
}

export function fitStages(root = document) {
  root.querySelectorAll('.stage-wrap').forEach((w) => {
    const k = Math.min(1.15, w.clientWidth / 350);
    w.style.setProperty('--k', k);
    w.style.height = `${478 * k}px`;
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
