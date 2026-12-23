// Every decorating item: the base set exported from the canvas (art.js) plus the current season's hidden items.
// To change the season, swap SEASON and SEASON_ITEMS here. Both the app and the story video draw from this file.
import { ITEMS as BASE } from './art.js';
import { PAW } from './ui.js';

export const SEASON = { tab: '새해', name: '새해 히든', stamp: '2027' };

const svg = (size, body) => `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;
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

// First sunrise of the year over the sea.
const sunrise = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 150 212" preserveAspectRatio="none" aria-hidden="true" style="display:block">
<defs><linearGradient id="nySky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2B66"/><stop offset=".42" stop-color="#B9466B"/><stop offset=".72" stop-color="#FF9A5C"/></linearGradient><linearGradient id="nySea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9576A"/><stop offset="1" stop-color="#2A2B66"/></linearGradient></defs>
<rect width="150" height="212" fill="url(#nySky)"/>
<g fill="#FFE9B8"><circle cx="30" cy="22" r="1.4"/><circle cx="58" cy="38" r="1"/><circle cx="96" cy="18" r="1.2"/><circle cx="128" cy="34" r="1.5"/><circle cx="116" cy="58" r="1"/><circle cx="26" cy="60" r="1"/></g>
<circle cx="80" cy="116" r="46" fill="#FFD98A" opacity=".35"/><circle cx="80" cy="116" r="35" fill="#FFE3A0"/>
<g transform="translate(62 90) scale(1.5)" fill="#E8604C">${PAW}</g>
<path d="M22 84h26a5 5 0 0 0 0-10h-4a8 8 0 0 0-15 0h-7a5 5 0 0 0 0 10zM112 72h22a4 4 0 0 0 0-8h-3a7 7 0 0 0-13 0h-6a4 4 0 0 0 0 8z" fill="#FFFFFF" opacity=".75"/>
<rect y="140" width="150" height="72" fill="url(#nySea)"/>
<path d="M0 140V122l16-13 15 14 11-7 20 24zM150 140v-24l-14-12-16 17-8-6-18 25z" fill="#3B2A5E"/>
<g stroke="#FFE3A0" stroke-width="3" stroke-linecap="round"><path d="M56 150h48M64 160h32M70 170h20M75 180h10"/></g>
<rect width="10" height="212" fill="#000000" opacity=".14"/></svg>`;
const caseBox = (w, h, r) => `<div style="width: ${w}px; height: ${h}px; border-radius: ${r}; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.08), 0 16px 32px rgba(0,0,0,0.14)">${sunrise(w, h)}</div>`;

const POUCH = '<path d="M13 15C6 20 4 27 6 32c2 5 26 5 28 0 2-5 0-12-7-17z" fill="#D93A3F"/><path d="M12 6c3 2 5 2 8 0 3 2 5 2 8 0l-2 9H14z" fill="#E85A5F"/><path d="M12 15h16" stroke="#F2C14E" stroke-width="3" stroke-linecap="round"/><path d="M20 15l-4 6M20 15l4 6" stroke="#F2C14E" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="27" r="5" fill="#F2C14E"/><circle cx="20" cy="28.2" r="1.9" fill="#D93A3F"/><circle cx="17.6" cy="25.8" r=".9" fill="#D93A3F"/><circle cx="20" cy="24.8" r=".9" fill="#D93A3F"/><circle cx="22.4" cy="25.8" r=".9" fill="#D93A3F"/>';
const LAMB = '<path d="M14 31v5M26 31v5" stroke="#5B4636" stroke-width="3" stroke-linecap="round"/><g fill="#FFFFFF" stroke="#E3D9CC" stroke-width="1"><circle cx="11" cy="24" r="6"/><circle cx="29" cy="24" r="6"/><circle cx="15" cy="29" r="6"/><circle cx="25" cy="29" r="6"/><circle cx="14" cy="14" r="5.5"/><circle cx="26" cy="14" r="5.5"/><circle cx="20" cy="11" r="6"/></g><circle cx="20" cy="25" r="8" fill="#FFFFFF"/><ellipse cx="10" cy="18" rx="4" ry="2.3" fill="#F3C9B0" transform="rotate(-18 10 18)"/><ellipse cx="30" cy="18" rx="4" ry="2.3" fill="#F3C9B0" transform="rotate(18 30 18)"/><ellipse cx="20" cy="19.5" rx="7.5" ry="7" fill="#FFE6D6"/><circle cx="17" cy="19" r="1.2" fill="#3A2E28"/><circle cx="23" cy="19" r="1.2" fill="#3A2E28"/><path d="M18.4 22.2q1.6 1.4 3.2 0" fill="none" stroke="#3A2E28" stroke-width="1.1" stroke-linecap="round"/><circle cx="14.8" cy="21.6" r="1.3" fill="#F7A8A0"/><circle cx="25.2" cy="21.6" r="1.3" fill="#F7A8A0"/>';
const GAT = '<path d="M10 28q-2 7 3 9M30 28q2 7-3 9" fill="none" stroke="#D93A3F" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="20" cy="26" rx="18" ry="5" fill="#2B2B33"/><path d="M12.5 26L14 9q6-3 12 0l1.5 17q-7.5 3-15 0z" fill="#3B3B46"/><path d="M12.7 23q7.3 3 14.6 0l.3 3q-7.6 3-15.2 0z" fill="#D93A3F"/><circle cx="20" cy="25.5" r="1.9" fill="#F2C14E"/><path d="M17 11.500l-.8 9" stroke="#5C5C6B" stroke-width="1.4" stroke-linecap="round"/>';
const SOUP = '<path d="M15 9q-2-2.5 0-5M21 9q-2-2.5 0-5M27 9q-2-2.5 0-5" fill="none" stroke="#C9B8A6" stroke-width="1.6" stroke-linecap="round"/><path d="M4 18h32c0 10-6 17-16 17S4 28 4 18z" fill="#3F78B5"/><path d="M7.5 25q12.5 5 25 0" fill="none" stroke="#FFFFFF" stroke-width="1.6"/><rect x="14" y="34" width="12" height="3" rx="1.5" fill="#2E5C8A"/><ellipse cx="20" cy="18" rx="16" ry="5.5" fill="#FFF3DC" stroke="#2E5C8A" stroke-width="1.4"/><g fill="#FFFFFF" stroke="#E2D3BC" stroke-width=".8"><ellipse cx="12" cy="18" rx="3.6" ry="2"/><ellipse cx="19" cy="20.5" rx="3.6" ry="2"/><ellipse cx="27" cy="19" rx="3.6" ry="2"/></g><path d="M16 15.500l5 1.5" stroke="#F2B632" stroke-width="2.2" stroke-linecap="round"/><path d="M23 15.500l4-.5" stroke="#3E9B64" stroke-width="2" stroke-linecap="round"/>';

// Lettering is drawn twice (HTML in the app, canvas in the video), so its words live here.
export const greeting = (species) => [['새해 복', '#D93A3F'], [species === 'cat' ? '많이 받냥' : '많이 받개', '#C27A00']];
export const greetingHtml = (species, size) => `<span style="display: block; font-family: Jua, 'Noto Sans KR', sans-serif; font-weight: 400; font-size: ${size}px; line-height: 1.05; white-space: nowrap; text-align: center">${greeting(species).map(([t, c]) => `<span style="color: ${c}">${t}</span>`).join('<br>')}</span>`;

const SEASON_ITEMS = [
  season('sunrise', 'case', '첫 해돋이', 2900, { thumb: caseBox(52, 72, '6px 14px 14px 6px'), art: caseBox(150, 212, '6px 14px 14px 6px'), svg: sunrise(150, 212) }),
  charm('pouch', '복주머니', 1500, POUCH),
  charm('lamb', '2027 아기 양', 1500, LAMB),
  sticker('gat', '꼬마 갓', 1500, 62, [94, -12, 14], GAT),
  sticker('soup', '떡국 한 그릇', 1000, 42, [2, 99, -8], SOUP),
  season('greeting', 'sticker', '새해 인사', 1500, { thumb: `<span style="${shadow(1.5)}">${greetingHtml('dog', 18)}</span>`, art: greetingHtml('dog', 25), pos: [8, 40, -8], die: shadow(2) }),
];

export const ITEMS = [...BASE.filter((x) => !x.xmas), ...SEASON_ITEMS];
