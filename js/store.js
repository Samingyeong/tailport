// App state, kept in localStorage on the tester's own phone.
import { CONFIG } from './config.js?v=16';

const KEY = 'tailport.v1';

export const COATS = [
  { name: '황금빛·흰색', a: '#D9963F', b: '#FFFFFF' },
  { name: '크림', a: '#EBD3A8', b: '#EBD3A8' },
  { name: '블랙탄', a: '#2B2B2B', b: '#B5733A' },
  { name: '흰색', a: '#FFFFFF', b: '#FFFFFF' },
  { name: '회색', a: '#9AA3AD', b: '#9AA3AD' },
  { name: '갈색', a: '#7A4B2A', b: '#7A4B2A' },
];
export const JOBS = ['프로 산책러', '간식 감별사', '소파 지킴이', '택배 경비원', '낮잠 전문가'];
export const SKILLS = ['엉덩이 흔들기', '손 주기', '눈빛 애교', '공 물어오기', '빛의 속도 귀가'];
export const ALLERGIES = ['닭고기', '소고기', '밀가루', '유제품'];

const fresh = () => ({
  pet: { species: 'dog', name: '', breed: '', birth: '', sex: 'm', neut: true },
  guardian: '',
  photo: null,
  profile: { nick: '', coat: 0, customCoats: [], job: '', skill: '' },
  care: { allergies: [], allergyOther: '', meals: 2, gram: 60, meds: [], note: '' },
  issuedAt: null,
  passportNo: null,
  deco: { case: 'navy', charm: 'none', hat: 'none', hatFit: {}, stickers: {}, bought: {} },
  tester: null,
  stamps: {},
  survey: null,
  installHintClosed: false,
  events: [],
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    const base = fresh();
    return { ...base, ...s, pet: { ...base.pet, ...s.pet }, profile: { ...base.profile, ...s.profile }, care: { ...base.care, ...s.care }, deco: { ...base.deco, ...s.deco } };
  } catch { return fresh(); }
}

// Items from past seasons. Anyone still wearing one goes back to the plain passport.
const RETIRED = ['knit', 'tree', 'candy', 'santa', 'gift', 'merry', 'soup', 'gat'];
function dropRetired(s) {
  if (RETIRED.includes(s.deco.case)) s.deco.case = 'navy';
  if (RETIRED.includes(s.deco.charm)) s.deco.charm = 'none';
  if (s.deco.case === 'sunrise') s.deco.case = 'moon'; // redrawn New Year items
  if (s.deco.stickers.soup) s.deco.stickers.plum = true;
  if (s.deco.stickers.gat && s.deco.hat === 'none') s.deco.hat = 'gat'; // was a sticker, now a real hat
  RETIRED.forEach((id) => { delete s.deco.stickers[id]; });
  return s;
}

export const state = dropRetired(load());

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch {
    // Storage full (large photo). Drop the oldest events and try once more.
    state.events = state.events.slice(-40);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep going in memory */ }
  }
}

export function reset() {
  localStorage.removeItem(KEY);
  Object.assign(state, fresh());
}

// Anonymous funnel events for the pilot (sent along with the survey).
export function track(e, data) {
  state.events.push(data ? { e, t: Date.now(), ...data } : { e, t: Date.now() });
  if (state.events.length > 200) state.events = state.events.slice(-200);
  save();
}

export function stamp(id) {
  if (state.stamps[id]) return false;
  state.stamps[id] = Date.now();
  save();
  return true;
}

// ---------- tester benefit ----------
export const beforeDeadline = (now = Date.now()) => now <= new Date(CONFIG.deadline).getTime();
export const isTester = () => !!state.tester;
export function checkCode(raw) {
  const code = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!code) return { ok: false, msg: '초대 코드를 넣어 주세요' };
  const valid = CONFIG.codes.includes(code) || CONFIG.codePattern.test(code);
  if (!valid) return { ok: false, msg: '코드를 다시 확인해 주세요. 예: TAIL-SNS-0412' };
  if (!beforeDeadline()) return { ok: false, msg: `테스터 혜택은 ${CONFIG.deadlineLabel}까지였어요` };
  return { ok: true, code };
}

// ---------- names, dates ----------
const pad = (n) => String(n).padStart(2, '0');
export const fmtDate = (t) => { const d = new Date(t); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
export const fmtBirth = (b) => (b ? b.replaceAll('-', '.') : '');
export function age(b) {
  if (!b) return '';
  const [year, month, day] = b.split('-').map(Number), n = new Date();
  if (!month) return year + '년생';
  if (!day) return year + '년 ' + month + '월생';
  let y = n.getFullYear() - year;
  if (n.getMonth() + 1 < month || (n.getMonth() + 1 === month && n.getDate() < day)) y--;
  return y < 1 ? '아기' : `${y}살`;
}
// Picks the right particle: josa('보리', '이', '가') -> '가', josa('콩', '이', '가') -> '이'.
export function josa(word, withFinal, noFinal) {
  const c = String(word).trim().slice(-1).charCodeAt(0) - 0xac00;
  return c >= 0 && c < 11172 && c % 28 ? withFinal : noFinal;
}
export const petWord = () => (state.pet.species === 'cat' ? '고양이' : '강아지');
export const petName = () => state.pet.name.trim() || (state.pet.species === 'cat' ? '나비' : '보리');

// Korean name -> Latin letters (Revised Romanization, simplified) for the passport.
const CHO = ['G', 'KK', 'N', 'D', 'TT', 'R', 'M', 'B', 'PP', 'S', 'SS', '', 'J', 'JJ', 'CH', 'K', 'T', 'P', 'H'];
const JUNG = ['A', 'AE', 'YA', 'YAE', 'EO', 'E', 'YEO', 'YE', 'O', 'WA', 'WAE', 'OE', 'YO', 'U', 'WO', 'WE', 'WI', 'YU', 'EU', 'UI', 'I'];
const JONG = ['', 'K', 'K', 'K', 'N', 'N', 'N', 'T', 'L', 'K', 'M', 'L', 'L', 'L', 'P', 'L', 'M', 'P', 'P', 'T', 'T', 'NG', 'T', 'T', 'K', 'T', 'P', 'T'];
export function romanize(s) {
  let out = '';
  for (const ch of String(s)) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c >= 0 && c < 11172) out += CHO[Math.floor(c / 588)] + JUNG[Math.floor((c % 588) / 28)] + JONG[c % 28];
    else if (/[a-z0-9]/i.test(ch)) out += ch.toUpperCase();
  }
  return out;
}

export function ensurePassportNo() {
  if (state.passportNo) return state.passportNo;
  const md = (state.pet.birth || '').slice(5).replace('-', '').padEnd(4, '0');
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let tail = '';
  for (let i = 0; i < 4; i++) tail += abc[Math.floor(Math.random() * abc.length)];
  state.passportNo = `KR${md}${tail}`;
  return state.passportNo;
}

export function coatList() {
  return COATS.concat(state.profile.customCoats || []);
}
export function coatName() {
  const c = coatList()[state.profile.coat] || COATS[0];
  return c.name;
}
