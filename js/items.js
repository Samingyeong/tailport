// Every decorating item: the base set exported from the canvas (art.js) plus the current season's hidden items.
// To change the season, swap SEASON and SEASON_ITEMS here. Both the app and the story video draw from this file.
import { ITEMS as BASE } from './art.js';
import { moonCase, hanbokCase, POUCH, LAMB, PLUM, HATS } from './newyear.js';
import { coverSvg } from './booklet.js?v=17';

export const SEASON = { tab: '새해', name: '새해 히든', stamp: '2027' };

const svg = (size, body) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
const shadow = (n) => `filter: drop-shadow(${n}px 0 0 #fff) drop-shadow(-${n}px 0 0 #fff) drop-shadow(0 ${n}px 0 #fff) drop-shadow(0 -${n}px 0 #fff) drop-shadow(0 2px 2px rgba(0,0,0,0.22))`;
const CORD = '<svg width="40" height="64" viewBox="0 0 40 64" aria-hidden="true" style="position: absolute; left: -6px; top: -4px"><circle cx="6" cy="6" r="5" fill="none" stroke="#D8B46A" stroke-width="2.5"/><path d="M8 10 Q 18 30 22 44" fill="none" stroke="#D8B46A" stroke-width="2" stroke-dasharray="2 2.5"/></svg>';

const season = (id, kind, name, price, rest) => ({ id, kind, name, price, owned: false, season: true, short: name, ...rest });
const charm = (id, name, price, body) => season(id, 'charm', name, price, {
  thumb: svg(44, body),
  art: `${CORD}<div style="position: absolute; left: 0; top: 38px; transform: rotate(8deg)">${svg(46, body)}</div>`,
});
const sticker = (id, name, price, size, pos, body) => season(id, 'sticker', name, price, {
  thumb: `<span style="${shadow(1.5)}">${svg(46, body)}</span>`, art: svg(size, body), pos, die: shadow(2),
});

const caseBox = (art, w, h, r) => `<div style="width: ${w}px; height: ${h}px; border-radius: ${r}; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.08), 0 16px 32px rgba(0,0,0,0.14)">${art(w, h)}</div>`;
const caseItem = (id, name, price, art) => season(id, 'case', name, price, { thumb: caseBox(art, 52, 72, '6px 14px 14px 6px'), art: caseBox(art, 150, 212, '6px 14px 14px 6px'), svg: art(150, 212) });

// Hats are worn by the pet's face sticker (see faceArt in passport.js). `fit` says how one sits on a head.
export const hatSvg = (fit, w) => `<svg width="${w}" height="${(w * fit.h) / fit.w}" viewBox="0 0 ${fit.w} ${fit.h}" aria-hidden="true" style="display:block;overflow:visible">${fit.body}</svg>`;
const hat = (id, name, price, rest = {}) => ({ id, kind: 'hat', name, price, owned: false, short: name, fit: HATS[id], art: '', thumb: `<span style="${shadow(1.5)}">${hatSvg(HATS[id], Math.min(62, (60 * HATS[id].w) / HATS[id].h))}</span>`, ...rest });

// Lettering is drawn twice (HTML in the app, canvas in the video), so its words live here.
// Each line is [text, colour, size].
export const greeting = (species) => [['새해 복', '#E8577A', 25], [species === 'cat' ? '많이 받냥' : '많이 받개', '#D98A00', 25]];
// "OO / 여행 중": two short lines on the left, so the lettering never runs across the pet's face.
export const lettering = (name) => [[name, '#E8577A', Math.min(30, 84 / ([...name].length * 0.95))], ['여행 중', '#E8577A', 27]];
export const linesHtml = (lines, k = 1) => `<span style="display: block; font-family: 'Bagel Fat One', 'Noto Sans KR', sans-serif; font-weight: 400; line-height: 1.05; white-space: nowrap; text-align: center">${lines.map(([t, c, s]) => `<span style="display: block; color: ${c}; font-size: ${Math.round(s * k * 10) / 10}px">${t}</span>`).join('')}</span>`;

// The plain navy cover and the clear jelly cover share the foil art from booklet.js.
const book = (w, h, extra = '') => `<div style="position:relative;width:${w}px;height:${h}px;border-radius:${w > 100 ? '5px 11px 11px 5px' : '3px 6px 6px 3px'};overflow:hidden;box-shadow:0 2px 4px rgba(0,0,0,.1),0 14px 28px rgba(0,0,0,.18)">${coverSvg(w, h)}${extra}</div>`;
const GLOSS = '<span style="position:absolute;inset:0;background:linear-gradient(125deg,rgba(255,255,255,.4) 0 18%,rgba(255,255,255,.06) 34% 70%,rgba(255,255,255,.26) 86%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.6)"></span>';
const REDRAWN = {
  navy: { art: book(150, 212), thumb: book(51, 72) },
  jelly: { art: book(150, 212, GLOSS), thumb: book(51, 72, GLOSS) },
};
// Cover lettering in the passport face, sticker lettering in the chunky one.
const relabel = (html, id) => html.replaceAll("Jua, 'Noto Sans KR', sans-serif; font-weight: 400", id === 'doodle' ? "'Bagel Fat One', sans-serif; font-weight: 400" : "'Noto Serif KR', serif; font-weight: 600");

const SEASON_ITEMS = [
  hat('gat', '꼬마 갓', 1500, { season: true }),
  hat('jokduri', '꽃 족두리', 1500, { season: true }),
  hat('cone', '2027 고깔', 1500, { season: true }),
  caseItem('moon', '달밤 매화', 2900, moonCase),
  caseItem('hanbok', '설빔 한복', 2900, hanbokCase),
  charm('pouch', '복주머니', 1500, POUCH),
  charm('lamb', '2027 아기 양', 1500, LAMB),
  sticker('plum', '매화 가지', 1000, 46, [90, -14, 6], PLUM),
  season('greeting', 'sticker', '새해 인사', 1500, { thumb: `<span style="${shadow(1.5)}">${linesHtml(greeting('dog'), 0.72)}</span>`, art: '', pos: [24, 42, -6], die: shadow(2) }),
];
const HAT_ITEMS = [hat('beanie', '방울 털모자', 0), hat('crown', '꽃 화관', 1500)];

// Where each sticker goes on the 150 x 212 case. Every one has its own spot, so all of them can be on at once.
const SPOT = { postmark: [-6, 96, -10], heart: [74, 102, 10], sparkle: [116, 99, 0], letter: [0, 152, -5], bori: [90, 132, 6] };
export const ITEMS = [...BASE.filter((x) => !x.xmas).map((x) => ({ ...x, art: relabel(x.art, x.id), thumb: relabel(x.thumb, x.id), ...REDRAWN[x.id], ...(SPOT[x.id] && { pos: SPOT[x.id] }) })), ...HAT_ITEMS, ...SEASON_ITEMS];
// Whether an item is on in a look. A hat always comes with the face that wears it.
export const isOn = (it, d) => (it.kind === 'sticker' ? !!d.stickers[it.id] : d[it.kind] === it.id);
export const wearsFace = (d) => !!d.stickers.bori || (d.hat || 'none') !== 'none';
