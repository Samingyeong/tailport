// One 200 × 220 coordinate system for the editor, sticker PNG, passport and video.
export const LOOKS = {
  santa: '산타 모자', deer: '루돌프', shroom: '눈꽃 버섯',
  parcel: '깜짝 선물', tree: '꼬마 트리', earmuffs: '딸기 귀마개',
};

export function stickerBox(id, pos, d) {
  const hasFace = d.look || d.stickers.bori;
  if (id === 'letter') return [8, 181, -3, 134, 27];
  if (id === 'bori') return [82, 89, 6, 64, 80];
  if (id === 'postmark' && hasFace) return [5, 107, -10, 59, 39];
  if (id === 'merry' && d.look) return [16, 31, -7, 80, 42];
  return pos;
}

export function portraitBox(d) {
  // Reserve a strip for the travel lettering even if it is added later.
  if (d.stickers.merry) return [48, 76, 88];
  if (d.case === 'navy' || d.case === 'jelly') return [38, 61, 82];
  return [25, 49, 111];
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function drawLetter(canvas, name) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const text = name + ' 여행 중';
  ctx.font = '100px Jua, "Noto Sans KR", sans-serif';
  const measure = ctx.measureText(text);
  const factor = Math.min((w - 28) / (measure.width + 17), (h - 20) / (measure.actualBoundingBoxAscent + measure.actualBoundingBoxDescent + 17));
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(factor, factor);
  ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 17;
  const y = (measure.actualBoundingBoxAscent - measure.actualBoundingBoxDescent) / 2;
  ctx.strokeText(text, 0, y);
  ctx.fillStyle = '#df4b70'; ctx.fillText(text, 0, y);
  ctx.restore();
}

export function lettering(name) {
  const c = makeCanvas(804, 162);
  drawLetter(c, name);
  return c;
}

export function photoPlacement(img, crop = {}) {
  const zoom = Math.min(2.5, Math.max(1, crop.zoom || 1.12));
  const k = 146 * zoom / Math.min(img.width, img.height);
  const w = img.width * k, h = img.height * k;
  const dx = (w - 146) / 2, dy = (h - 146) / 2;
  const clip = (v, edge) => Math.max(-edge, Math.min(edge, v || 0));
  return { w, h, x: clip(crop.x, dx), y: clip(crop.y, dy), zoom };
}

const WHITE = '#fff', cream = '#fff6da', cocoa = '#602e26';
const star = 'M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z';

export function drawLook(canvas, img, id, crop) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.scale(canvas.width / 200, canvas.height / 220);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  function path(d, fill, outline = null, width = 2) {
    const p = new Path2D(d);
    if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = width; ctx.stroke(p); }
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  }
  function oval(x, y, rx, ry, fill, stroke = null, width = 1) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    if (stroke) {ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();}
    ctx.fillStyle = fill; ctx.fill();
  }
  function fade(a,b,y1,y2) {
    const g = ctx.createLinearGradient(0,y1,0,y2);
    g.addColorStop(0,a); g.addColorStop(1,b); return g;
  }
  function sparkle(x,y,s) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    path(star,'#ffd451','#bb782b',2);
    path('M0 -8L0 1L-8 -3L-2 -3Z',cream); ctx.restore();
  }
  function puff(x,y,r,color) {
    for (let i=0; i<10; i++) {
      const a = i*Math.PI/5;
      oval(x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68,r*.42,r*.42,color,WHITE,3);
    }
    oval(x,y,r*.92,r*.92,color);
    oval(x-r*.3,y-r*.35,r*.28,r*.15,'#ffffffbe');
  }
  function bow(x,y,s) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      path('M0 0Q14 14 32 15L24 22L25 31Q8 24 0 6Z','#ae2136',WHITE,6);
      path('M2 -3Q36 -32 36 -9L36 7Q33 22 1 6Z',fade('#ff6964','#cb1c39',-12,11),WHITE,6);
      path('M6 0Q17 -6 24 -5Q20 0 6 2Z','#a61932');
      ctx.restore();
    }
    oval(0,1,10,11,'#e92e43','#9c192d',3); oval(-2,-3,4,2,'#ffaca0');
    ctx.restore();
  }
  const red = fade('#ff6251','#c61034',15,80);
  const gold = fade('#ffed8e','#eb9533',0,85);
  if (id === 'deer') {
    for (const side of [-1,1]) {
      ctx.save(); ctx.translate(100,0); ctx.scale(side,1);
      const horn = 'M38 75Q69 45 60 14M60 40Q77 37 78 21M57 52Q38 42 39 27';
      path(horn,null,WHITE,23); path(horn,null,cocoa,15); path(horn,null,'#b66c38',11);
      path('M48 87Q66 53 94 60Q95 94 54 97Z','#c68142',WHITE,8);
      path('M58 86Q74 66 86 69Q84 86 58 90Z','#ffa694');
      ctx.restore();
    }
  }
  if (id === 'earmuffs') {
    path('M23 128C9 3 191 3 177 128',null,WHITE,26);
    path('M23 128C9 3 191 3 177 128',null,'#aa3157',17);
    path('M23 128C9 3 191 3 177 128',null,'#ff89ac',12);
  }
  if (id === 'parcel') {
    path('M13 55L187 48L193 202L16 211Z',fade('#ef414d','#a71034',50,210),WHITE,9);
    for (let j=0;j<7;j++) for(let i=0;i<8;i++) {
      const x=23+i*22, y=66+j*22;
      if((i+j)%2) oval(x,y,2,2,cream); else sparkle(x,y,.45);
    }
    path('M87 52L104 51L109 206L92 207Z M14 115L190 109L191 124L15 129Z',gold);
    const tear = new Path2D();
    for(let i=0;i<44;i++) {
      const a=i*Math.PI/22, r=i%2?76:85;
      tear.lineTo(100+Math.cos(a)*r,130+Math.sin(a)*r*.94);
    }
    tear.closePath(); ctx.fillStyle=cream; ctx.fill(tear);
  }
  oval(100,130,76,76,WHITE);
  const fit = photoPlacement(img, crop);
  ctx.save(); ctx.beginPath(); ctx.arc(100,130,72,0,2*Math.PI); ctx.clip();
  ctx.drawImage(img,100-fit.w/2+fit.x,130-fit.h/2+fit.y,fit.w,fit.h);
  ctx.restore();

  if (id === 'santa') {
    ctx.save();ctx.translate(99,75);ctx.rotate(-.11);ctx.translate(-99,-75);
    path('M37 79Q45 13 101 12Q141 3 174 59L154 69L132 51L162 86Z',red,WHITE,9);
    path('M123 27Q145 37 151 70L127 60Z','#ae1831');
    path('M57 49Q75 23 96 24',null,'#ff9580',5);
    puff(171,66,17,cream);
    path('M35 72Q99 42 163 72Q176 78 166 94Q100 66 34 94Q24 81 35 72Z',fade('#fffcee','#ffdfba',68,97),WHITE,8);
    ctx.setLineDash([2,5]);path('M36 84Q97 58 164 84',null,'#daae83',2);ctx.setLineDash([]);
    sparkle(53,77,.89);ctx.restore();
  }
  if (id === 'deer') {
    path('M46 79Q98 42 151 79',null,WHITE,16);
    path('M46 79Q98 42 151 79',null,'#13805d',10);
    oval(93,59,7,7,'#e62842');oval(105,62,6,6,'#c21b31');oval(91,57,2,2,WHITE);
    bow(100,190,.8);
  }
  if (id === 'shroom') {
    path('M14 82C-6 56 41 9 96 9C151 5 205 60 185 82Q167 99 153 87Q99 62 50 86Q31 100 14 82Z',red,WHITE,9);
    path('M18 80Q96 38 181 78Q169 100 145 86Q104 68 52 88Q28 97 18 80Z',fade('#ffd498',cream,60,88));
    for (const [x,y,r] of [[34,60,9],[60,37,12],[101,47,10],[135,30,10],[162,56,13],[82,18,5]]) oval(x,y,r,r*.83,cream);
    sparkle(130,57,.85);bow(100,190,.7);
  }
  if (id === 'parcel') bow(100,41,1.22);
  if (id === 'tree') {
    path('M100 18L143 51L131 53L167 83Q100 66 33 83L68 53L56 51Z','#116644',WHITE,9);
    path('M100 18L144 51Q118 60 57 51Z','#16a46b');
    path('M69 46Q101 68 130 44M54 68Q101 86 145 63',null,'#ffda6b',3);
    for (const [x,y] of [[76,49],[106,54],[127,68],[62,72],[96,77],[145,57]]) oval(x,y,5,5,'#fc4b46',cream,2);
    sparkle(100,21,1.55);
  }
  if (id === 'earmuffs') {
    for (const x of [32,168]) {
      puff(x,126,24,'#ff96b3'); oval(x,126,17,17,'#df4c7c');
      ctx.save();ctx.translate(x,127);
      path('M0 10C-28 -9 -4 -17 0 -7C5 -17 27 -9 0 10Z',cream);
      ctx.restore();
    }
    bow(139,54,.85);
  }
  ctx.restore();
}

export function portrait(img, d, width = 600) {
  const c = makeCanvas(width, Math.round(width * 1.1));
  drawLook(c, img, d.look, d.crop);
  return c;
}
