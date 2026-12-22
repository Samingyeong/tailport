export const LOOKS = {
  santa: '산타 모자', deer: '루돌프 뿔', shroom: '눈꽃 버섯',
  parcel: '벨벳 리본', tree: '꼬마 트리', earmuffs: '딸기 귀마개',
};

const FACE = [80, 108, 6, 64, 80];

// Both the shop and export draw the stamp above ornaments, then the
// lettering over the lower edge of the cutout, even when it wears a hat.
export function coverLayers(items, d, dressed) {
  const rank = { bori: 1, postmark: 2, letter: 3 };
  return items.filter(it => it.kind === 'sticker' &&
    (d.stickers[it.id] || (dressed && it.id === 'bori')))
    .sort((a,b) => (rank[a.id] || 0) - (rank[b.id] || 0));
}

export function stickerBox(id, pos, d) {
  const hasFace = d.look || d.stickers.bori;
  if (id === 'letter') return [8, 181, -3, 134, 27];
  if (id === 'bori') return FACE;
  if (id === 'postmark' && hasFace) return [80, d.look ? 65 : 72, -12, 66, 44];
  if (id === 'merry' && (d.look || (hasFace && d.stickers.postmark))) return [20, 32, -7, 80, 42];
  if (id === 'sparkle' && d.stickers.letter) return [39, 148, 0];
  return pos;
}

// Match the bottom-aligned image in the preview after its box rotates.
export function faceFit(img) {
  const [x, y, angle, w, h] = FACE;
  const factor = Math.min(w/img.width, h/img.height);
  const width = img.width*factor, height = img.height*factor;
  const margin = (h-height)/2, rad = angle*Math.PI/180;
  return { cx:x+w/2-margin*Math.sin(rad), cy:y+h/2+margin*Math.cos(rad), width, height };
}

// The pet is centered at (120,188) in the 240 × 280 accessory editor.
// Give tall portraits room for headwear below the stamp, keeping the same baseline.
export function portraitBox(img, d) {
  const { cx, cy, height } = faceFit(img);
  const scale = d.stickers.postmark ? Math.min(1, 66/height) : 1;
  return [cx-60*scale, cy+height*(1-scale)/2-94*scale, 120*scale, 140*scale];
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

const WHITE = '#fff', cream = '#fff6da', cocoa = '#602e26';
const star = 'M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z';

function drawArt(canvas, id) {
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
  }
  if (id === 'shroom') {
    path('M14 82C-6 56 41 9 96 9C151 5 205 60 185 82Q167 99 153 87Q99 62 50 86Q31 100 14 82Z',red,WHITE,9);
    path('M18 80Q96 38 181 78Q169 100 145 86Q104 68 52 88Q28 97 18 80Z',fade('#ffd498',cream,60,88));
    for (const [x,y,r] of [[34,60,9],[60,37,12],[101,47,10],[135,30,10],[162,56,13],[82,18,5]]) oval(x,y,r,r*.83,cream);
    sparkle(130,57,.85);
  }
  if (id === 'parcel') bow(100,50,1.75);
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

// Cache only the six transparent accessories. Pet images stay separate.
const hats = new Map();
function trim(c, pad = 0) {
  const w = c.width, h = c.height;
  const data = c.getContext('2d').getImageData(0,0,w,h).data;
  let l = w, r = -1, t = h, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y*w+x)*4+3] < 2) continue;
    l = Math.min(l,x); r = Math.max(r,x);
    t = Math.min(t,y); b = Math.max(b,y);
  }
  if (r < l) return c;
  const out = makeCanvas(r-l+1+2*pad,b-t+1+2*pad);
  out.getContext('2d').drawImage(c,pad-l,pad-t);
  return out;
}

function accessory(id) {
  if (!hats.has(id)) {
    const c = makeCanvas(600,660);
    drawArt(c,id);
    hats.set(id,trim(c,2));
  }
  return hats.get(id);
}

export function drawThumb(canvas,id) {
  const hat = accessory(id), w = canvas.width, h = canvas.height;
  const k = Math.min(.92*w/hat.width,.85*h/hat.height);
  const x = hat.width*k, y = hat.height*k;
  canvas.getContext('2d').drawImage(hat,(w-x)/2,(h-y)/2,x,y);
}

// Estimate the crown from the middle of the cutout so tall ears don't
// lift a cap off the forehead. The saved pose always takes precedence.
function crown(img) {
  const ctx = makeCanvas(50,100).getContext('2d');
  ctx.drawImage(img,0,0,50,100);
  const pixels = ctx.getImageData(20,0,11,24).data;
  const tops = [];
  for (let x=0; x<11; x++) {
    let y=0;
    while (y<24 && pixels[(y*11+x)*4+3]<128) y++;
    tops.push(y);
  }
  return tops.sort((a,b)=>a-b)[5]/100;
}

// Editor and exports share a 240 × 280 stage. The pet stays at the same
// position, size and angle as the plain 64 × 80 face sticker on the cover.
export function placement(img, id, ratio, pose = {}, top = 0) {
  const k = Math.min(128/img.width,160/img.height);
  const pw = img.width*k, ph = img.height*k;
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  const scale = clamp(pose.scale ?? 1,.35,1.8);
  const angle = clamp(pose.angle ?? 0,-70,70);
  const rad = angle*Math.PI/180;
  const a = Math.abs(Math.cos(rad)), b = Math.abs(Math.sin(rad));
  const [size, depth, offset] = {
    santa:[.76,.19,.06], deer:[1.04,.26,.06], tree:[.68,.14,.06],
    parcel:[.52,.25,-.12], shroom:[.96,.20,.06], earmuffs:[.95,.41,.04],
  }[id];
  const w = Math.min(size*pw*scale,232/(a+b*ratio),272/(b+a*ratio));
  const h = w*ratio, rx = (a*w+b*h)/2, ry = (b*w+a*h)/2;
  const x = clamp(pose.x ?? 120+pw*offset,rx+4,236-rx);
  const inset = id === 'parcel' ? 0 : top*ph;
  const y = clamp(pose.y ?? 188-ph/2+inset+Math.min(ph,pw)*depth-h/2,ry+4,276-ry);
  return {x,y,scale,angle,rad,w,h,pw,ph};
}

export function drawLook(canvas,img,id,pose) {
  const hat = accessory(id), ctx = canvas.getContext('2d');
  const p = placement(img,id,hat.height/hat.width,pose,pose?.y == null ? crown(img) : 0);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save(); ctx.scale(canvas.width/240,canvas.height/280);
  ctx.save(); ctx.translate(120,188); ctx.rotate(Math.PI/30);
  ctx.drawImage(img,-p.pw/2,-p.ph/2,p.pw,p.ph);
  ctx.restore();
  ctx.translate(p.x,p.y); ctx.rotate(p.rad);
  ctx.shadowColor = '#40231645'; ctx.shadowBlur = canvas.width/90;
  ctx.shadowOffsetY = canvas.width/160;
  ctx.drawImage(hat,-p.w/2,-p.h/2,p.w,p.h);
  ctx.restore();
  return {x:p.x,y:p.y,scale:p.scale,angle:p.angle};
}

export function portrait(img, d, standalone = false) {
  const c = standalone ? makeCanvas(1440,1680) : makeCanvas(720,840);
  drawLook(c, img, d.look, d.hat);
  return standalone ? trim(c,16) : c;
}
