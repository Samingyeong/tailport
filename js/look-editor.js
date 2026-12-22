import { state, petName } from './store.js';
import { LOOKS, drawLook, drawLetter, portrait, portraitBox, drawThumb } from './festive.js';
import { openSheet, closeSheet, toast, icon, P } from './ui.js';

export function lookPicker(d, busy) {
  const ready = state.sticker?.cut;
  const current = ready && LOOKS[d.look];
  return `<section class="look-picker" aria-label="크리스마스 머리 스티커">
    <div class="look-head"><h2>머리 스티커</h2>
      ${!state.photo ? '<a href="#/photo?edit=1">사진 넣기</a>' : busy ? '<span>배경 지우는 중…</span>'
        : !ready ? '<button data-act="retry-cut">배경 다시 지우기</button>' : current
        ? `<button data-act="adjust-look">${icon(P.edit,16)} 위치 맞추기</button>` : '<span>모두 무료</span>'}
    </div>
    <div class="look-grid">${Object.entries(LOOKS).map(([id,name]) => `
      <button data-act="choose-look" data-v="${id}" aria-pressed="${d.look === id}">
        <canvas data-hat="${id}" width="300" height="225" aria-hidden="true"></canvas>
        <span>${name}</span>${d.look === id ? icon(P.check,15,'#fff',3) : ''}
      </button>`).join('')}
    </div>
    <p class="hint">${!state.photo ? '여권 사진을 넣고 머리 위에 스티커를 붙여 보세요.' : busy ? '얼굴 스티커를 만들고 있어요.' : !ready ? '배경을 지우지 못했어요. 다시 시도하거나 사진을 바꿔 주세요.' : current ? '위치 맞추기로 조절하세요. 같은 스티커를 누르면 떼어져요.' : '하나를 골라 표지에 있는 우리 아이에게 씌워 보세요.'}</p>
  </section>`;
}

async function loadPhoto() {
  const img = new Image();
  img.src = state.sticker.src;
  await img.decode();
  return img;
}

export function paintDecorations(root, draft) {
  const letters = [...root.querySelectorAll('[data-letter]')];
  if (letters.length) {
    const name = petName();
    const paint = () => letters.forEach(c => { if (c.isConnected) drawLetter(c, name); });
    paint();
    document.fonts.load('100px Jua', name + ' 여행 중').then(paint).catch(() => {});
  }
  for (const c of root.querySelectorAll('[data-hat]')) drawThumb(c,c.dataset.hat);
  const looks = [...root.querySelectorAll('[data-look]')];
  if (looks.length) loadPhoto().then(img => {
    const [x, y, w] = portraitBox(img, draft);
    for (const c of looks) if (c.isConnected) {
      Object.assign(c.style, { left:x+'px', top:y+'px', width:w+'px' });
      drawLook(c, img, c.dataset.look, draft.hat);
    }
  }).catch(() => toast('사진을 열 수 없어요. 여권 사진을 확인해 주세요.'));
}

export async function editLook(d, refresh) {
  const img = await loadPhoto();
  let pose = d.hat;
  openSheet(`<div class="look-head"><h2>${LOOKS[d.look]} 맞추기</h2>
    <button type="button" data-center>초기화</button></div>
    <p class="sub">스티커를 드래그해 머리 위로 옮겨 주세요.</p>
    <div class="hat-stage"><canvas class="face-crop" width="720" height="840" tabindex="0" aria-label="스티커 위치 조절. 방향키로도 옮길 수 있어요."></canvas></div>
    <div class="zoom-row"><label for="hat-size">크기</label>
      <input type="range" id="hat-size" min=".35" max="1.8" step=".01"><output for="hat-size"></output>
    </div>
    <div class="zoom-row"><label for="hat-angle">기울기</label>
      <input type="range" id="hat-angle" min="-70" max="70" step="1"><output for="hat-angle"></output>
    </div>
    <div class="btns"><button class="btn primary" data-apply>위치 적용</button>
    <button class="btn text" data-act="sheet-close">취소</button></div>`, { label:'스티커 맞추기' });
  const sheet = document.getElementById('sheet-root');
  const canvas = sheet.querySelector('.face-crop');
  const size = sheet.querySelector('#hat-size'), angle = sheet.querySelector('#hat-angle');
  const paint = () => {
    pose = drawLook(canvas,img,d.look,pose);
    size.value = pose.scale;
    angle.value = pose.angle;
    size.nextElementSibling.value = Math.round(pose.scale*100) + '%';
    angle.nextElementSibling.value = pose.angle + '°';
  };
  let start;
  canvas.onpointerdown = e => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    start = { x:e.clientX, y:e.clientY, initial:{...pose} };
  };
  canvas.onpointermove = e => {
    if (!start || !canvas.hasPointerCapture(e.pointerId)) return;
    const unit = 240 / canvas.getBoundingClientRect().width;
    pose.x = start.initial.x + (e.clientX - start.x) * unit;
    pose.y = start.initial.y + (e.clientY - start.y) * unit;
    paint();
  };
  canvas.onlostpointercapture = () => { start = null; };
  canvas.onkeydown = e => {
    const dir = {ArrowLeft:[-3,0], ArrowRight:[3,0], ArrowUp:[0,-3], ArrowDown:[0,3]}[e.key];
    if (!dir) return;
    e.preventDefault(); pose.x += dir[0]; pose.y += dir[1]; paint();
  };
  size.oninput = () => { pose.scale = +size.value; paint(); };
  angle.oninput = () => { pose.angle = +angle.value; paint(); };
  sheet.querySelector('[data-center]').onclick = () => { pose = undefined; paint(); };
  sheet.querySelector('[data-apply]').onclick = () => { d.hat = pose; closeSheet(); refresh(); };
  paint();
}

export async function facePng() {
  const img = await loadPhoto();
  const c = portrait(img, state.deco, true);
  return new Promise((resolve, reject) => c.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG')), 'image/png'));
}
