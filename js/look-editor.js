import { state, petName } from './store.js';
import { LOOKS, drawLook, drawLetter, portrait, photoPlacement } from './festive.js';
import { openSheet, closeSheet, toast, icon, P } from './ui.js';

export function lookPicker(d) {
  const current = !!LOOKS[d.look];
  return `<section class="look-picker" aria-label="크리스마스 얼굴 꾸미기">
    <div class="look-head"><h2>얼굴 꾸미기</h2>
      ${!state.photo ? '<a href="#/photo?edit=1">사진 넣기</a>' : current
        ? `<button data-act="adjust-look">${icon(P.edit,16)} 얼굴 맞추기</button>` : '<span>모두 무료</span>'}
    </div>
    <div class="look-grid">${Object.entries(LOOKS).map(([id,name]) => `
      <button data-act="choose-look" data-v="${id}" aria-pressed="${d.look === id}">
        <canvas data-look="${id}" width="200" height="220" aria-hidden="true"></canvas>
        <span>${name}</span>${d.look === id ? icon(P.check,15,'#fff',3) : ''}
      </button>`).join('')}
    </div>
    <p class="hint">${!state.photo ? '예시 사진이에요. 여권 사진을 넣으면 우리 아이 얼굴로 바뀌어요.' : current ? '표지와 속지에 함께 적용돼요. 한 번 더 누르면 벗겨져요.' : '한 가지를 골라 보세요. 표지와 속지에 함께 적용돼요.'}</p>
  </section>`;
}

async function loadPhoto() {
  const img = new Image();
  img.src = state.photo || 'sample-pet.jpg';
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
  const looks = [...root.querySelectorAll('[data-look]')];
  if (looks.length) loadPhoto().then(img => {
    for (const c of looks) if (c.isConnected) drawLook(c, img, c.dataset.look, draft.crop || { zoom: 1.12 });
  }).catch(() => toast('사진을 열 수 없어요. 여권 사진을 확인해 주세요.'));
}

export async function editLook(d, refresh) {
  const img = await loadPhoto();
  const crop = { x: 0, y: 0, zoom: 1.12, ...d.crop };
  openSheet(`<h2>얼굴 맞추기</h2>
    <p class="sub">사진을 끌어서 얼굴을 맞춰 주세요.</p>
    <canvas class="face-crop" width="600" height="660" tabindex="0" aria-label="사진 위치 조절. 방향키로도 옮길 수 있어요."></canvas>
    <div class="zoom-row"><label for="face-zoom">확대</label>
      <input type="range" id="face-zoom" min="1" max="2.5" step="0.01" value="${crop.zoom}">
      <button type="button" data-center>초기화</button>
    </div>
    <div class="btns"><button class="btn primary" data-apply>위치 적용</button>
    <button class="btn text" data-act="sheet-close">취소</button></div>`, { label:'얼굴 맞추기' });
  const sheet = document.getElementById('sheet-root');
  const canvas = sheet.querySelector('.face-crop'), slider = sheet.querySelector('#face-zoom');
  const paint = () => {
    const { x, y } = photoPlacement(img, crop);
    Object.assign(crop, { x, y });
    drawLook(canvas, img, d.look, crop);
  };
  let start;
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    start = { x:e.clientX, y:e.clientY, cropX:crop.x, cropY:crop.y };
  };
  canvas.onpointermove = e => {
    if (!start || !canvas.hasPointerCapture(e.pointerId)) return;
    const unit = 200 / canvas.getBoundingClientRect().width;
    crop.x = start.cropX + (e.clientX - start.x) * unit;
    crop.y = start.cropY + (e.clientY - start.y) * unit;
    paint();
  };
  canvas.onlostpointercapture = () => { start = null; };
  canvas.onkeydown = e => {
    const dir = {ArrowLeft:[-3,0], ArrowRight:[3,0], ArrowUp:[0,-3], ArrowDown:[0,3]}[e.key];
    if (!dir) return;
    e.preventDefault(); crop.x += dir[0]; crop.y += dir[1]; paint();
  };
  slider.oninput = () => { crop.zoom = +slider.value; paint(); };
  sheet.querySelector('[data-center]').onclick = () => {
    Object.assign(crop, {x:0, y:0, zoom:1.12}); slider.value = crop.zoom; paint();
  };
  sheet.querySelector('[data-apply]').onclick = () => { d.crop = crop; closeSheet(); refresh(); };
  paint();
}

export async function facePng() {
  const img = await loadPhoto();
  const c = portrait(img, state.deco, 1000);
  return new Promise((resolve, reject) => c.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG')), 'image/png'));
}
