// Draws the 1080 x 1920 Instagram story image of the open passport.
import { state, petName, fmtBirth, fmtDate, coatName, romanize, josa } from './store.js';
import { CONFIG } from './config.js';

const SANS = "'Noto Sans KR', sans-serif";
const MONO = "'IBM Plex Mono', monospace";
const JUA = 'Jua';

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
  ctx.fill(new Path2D('M7.5 17.2c0-3.3 2.6-6.4 5.2-6.4s5.4 3.1 4.9 6.4c-.3 2.1-2.6 2.6-4.8 1.6-2.1 1-5.3 1-5.3-1.6z'));
  for (const [x, y] of [[6.5, 9], [10.5, 5.5], [15.5, 6], [18.5, 10.5]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function fitText(ctx, text, maxW) {
  let t = text;
  while (t.length > 1 && ctx.measureText(t).width > maxW) t = t.slice(0, -1);
  return t === text ? t : t.slice(0, -1) + '…';
}

function wrap(ctx, text, x, y, maxW, lh) {
  // Breaks at spaces so Korean words stay whole.
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = word; }
    else line = next;
  }
  if (line) ctx.fillText(line, x, y);
}

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

export async function drawStory() {
  await Promise.all([`48px ${JUA}`, `700 30px 'Noto Sans KR'`, `600 30px 'Noto Sans KR'`, `500 30px 'IBM Plex Mono'`].map((f) => document.fonts.load(f).catch(() => {})));
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1920;
  const ctx = c.getContext('2d');
  const name = petName();

  // background
  ctx.fillStyle = '#E3F1E9'; ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = 'rgba(20,117,80,0.10)';
  for (let y = 18; y < 1920; y += 44) for (let x = (y / 44) % 2 ? 40 : 18; x < 1080; x += 44) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }

  // header
  ctx.fillStyle = '#147550'; ctx.font = `60px ${JUA}`; ctx.textAlign = 'center';
  ctx.fillText('Tailport', 540, 210);
  ctx.fillStyle = '#191F28';
  const title = `${name}의 첫 여권이 나왔어요!`;
  ctx.font = `${title.length > 14 ? 64 : 76}px ${JUA}`;
  ctx.fillText(title, 540, 320);

  // open passport: top = inside page, bottom = data page (330 x 226 each, scaled)
  const k = 900 / 330, X = 90, Y = 420, W = 900, H = 226 * k;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
  rr(ctx, X, Y, W, H * 2, 34); ctx.fillStyle = '#FBF9F3'; ctx.fill();
  ctx.restore();

  // inside page
  ctx.save(); rr(ctx, X, Y, W, H, [34, 34, 0, 0]); ctx.clip();
  ctx.fillStyle = '#FBF9F3'; ctx.fillRect(X, Y, W, H);
  ctx.strokeStyle = 'rgba(30,44,90,0.05)'; ctx.lineWidth = 3;
  for (let r = 20; r < 1200; r += 19) { ctx.beginPath(); ctx.arc(X + W, Y + H, r, 0, Math.PI * 2); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, Y + H - 28, 0, Y + H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = g; ctx.fillRect(X, Y + H - 28, W, 28);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1E2C5A'; ctx.font = `44px ${JUA}`; ctx.fillText('부탁드려요 · REQUEST', X + 55, Y + 100);
  ctx.fillStyle = '#2B3550'; ctx.font = `500 33px ${SANS}`;
  wrap(ctx, `이 여권을 지닌 ${name}${josa(name, '이', '가')} 어디서든 평소처럼 지낼 수 있도록 따뜻하게 돌봐 주세요.`, X + 55, Y + 170, 480, 52);
  if (state.guardian.trim()) { ctx.fillStyle = '#5F6B78'; ctx.font = `500 30px ${SANS}`; ctx.fillText(`보호자 ${state.guardian.trim()}`, X + 55, Y + 380); }
  ctx.fillStyle = '#147550'; ctx.font = `41px ${JUA}`; ctx.fillText('Tailport', X + 55, Y + H - 55);
  // red FIRST stamp
  ctx.save(); ctx.translate(X + W - 185, Y + 230); ctx.rotate(-12 * Math.PI / 180);
  ctx.strokeStyle = '#B42318'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 136, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 116, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#B42318'; ctx.textAlign = 'center';
  ctx.font = `700 30px ${SANS}`; ctx.fillText('F I R S T', 0, -46);
  ctx.font = `52px ${JUA}`; ctx.fillText('첫 여권', 0, 16);
  ctx.font = `700 30px ${SANS}`; ctx.fillText(fmtDate(state.issuedAt || Date.now()), 0, 66);
  ctx.restore();
  ctx.restore();

  // data page
  const DY = Y + H;
  ctx.save(); rr(ctx, X, DY, W, H, [0, 0, 34, 34]); ctx.clip();
  ctx.fillStyle = '#E6F1F9'; ctx.fillRect(X, DY, W, H);
  ctx.strokeStyle = 'rgba(47,95,138,0.07)'; ctx.lineWidth = 3;
  for (let r = 10; r < 900; r += 19) { ctx.beginPath(); ctx.arc(X + W * 0.32, DY + H * 0.54, r, 0, Math.PI * 2); ctx.stroke(); }
  const g2 = ctx.createLinearGradient(0, DY, 0, DY + 28); g2.addColorStop(0, 'rgba(0,0,0,0.12)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(X, DY, W, 28);
  ctx.textAlign = 'center'; ctx.fillStyle = '#12355B'; ctx.font = `500 37px ${MONO}`;
  ctx.fillText('PET PASSPORT · 반려동물 여권', X + W / 2, DY + 72);
  ctx.textAlign = 'left'; ctx.font = `500 29px ${MONO}`; ctx.fillStyle = '#2F5F8A';
  ctx.fillText('TYPE P', X + 60, DY + 128);
  ctx.textAlign = 'right'; ctx.fillText(`PASSPORT NO. ${state.passportNo || ''}`, X + W - 44, DY + 128);
  // photo
  const px = X + 60, py = DY + 158, pw = 224, ph = 273;
  ctx.fillStyle = '#DCE6EE'; ctx.fillRect(px, py, pw, ph);
  if (state.photo) {
    try {
      const img = await loadImg(state.photo);
      const r = Math.max(pw / img.width, ph / img.height), w = img.width * r, h = img.height * r;
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
      ctx.drawImage(img, px + (pw - w) / 2, py + (ph - h) / 2, w, h); ctx.restore();
    } catch { paw(ctx, px + pw / 2, py + ph / 2, 4, '#9DB7CC'); }
  } else paw(ctx, px + pw / 2, py + ph / 2, 4, '#9DB7CC');
  // fields
  const p = state.pet, pr = state.profile;
  const fields = [['이름 NAME', name, true], ['생일 D.O.B', fmtBirth(p.birth) || '-'], ['별명 NICK', pr.nick || '-'], ['털 색 COAT', coatName()], ['직업 JOB', pr.job || '-'], ['특기 SKILL', pr.skill || '-']];
  ctx.textAlign = 'left';
  fields.forEach(([l, v, big], i) => {
    const fx = X + 318 + (i % 2) * 290, fy = DY + 172 + Math.floor(i / 2) * 96;
    ctx.fillStyle = '#2F5F8A'; ctx.font = `500 26px ${MONO}`; ctx.fillText(l, fx, fy);
    ctx.fillStyle = '#191F28'; ctx.font = big ? `44px ${JUA}` : `600 33px ${SANS}`;
    ctx.fillText(fitText(ctx, v, 270), fx, fy + (big ? 48 : 44));
  });
  // wave + MRZ
  ctx.fillStyle = '#6FA8DC';
  for (let x = X + 8; x < X + W; x += 17) { ctx.beginPath(); ctx.arc(x, DY + 465 + Math.sin(x / 9) * 8, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#12355B'; ctx.font = `500 29px ${MONO}`; ctx.textAlign = 'center';
  ctx.fillText(`P<TPT${(romanize(name) || 'PET').slice(0, 14)}<<${state.passportNo || ''}`.padEnd(32, '<'), X + W / 2, DY + 525);
  for (let i = 0; i < 14; i++) paw(ctx, X + 40 + i * 63, DY + H - 26, 1.3, '#9DB7CC');
  // blue paw stamp
  ctx.save(); ctx.translate(X + W - 105, DY + 485); ctx.rotate(-14 * Math.PI / 180); ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#2C5A8A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.stroke();
  paw(ctx, 0, 0, 2.4, '#2C5A8A');
  ctx.restore();
  ctx.restore();

  // fold line
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(X, DY - 2, W, 4);

  // footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#147550'; ctx.font = `58px ${JUA}`;
  ctx.fillText(CONFIG.hashtag, 540, 1760);
  ctx.fillStyle = '#4E5968'; ctx.font = `600 32px ${SANS}`;
  ctx.fillText('테일포트에서 우리 아이 여권 만들기', 540, 1824);
  return c;
}

export const canvasBlob = (c) => new Promise((res) => c.toBlob(res, 'image/png'));
