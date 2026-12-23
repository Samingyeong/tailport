// Turns the passport photo into a die-cut sticker, on the phone itself (the photo never leaves it).
// 1. DeepLab finds where the dog / cat / person is.  2. Magic Touch cuts that subject out cleanly.
// 3. A thick white border and soft edge are baked in, like a real die-cut sticker.
// If anything fails (offline, old phone), it falls back to a round photo sticker.
const VISION = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
const MODELS = 'https://storage.googleapis.com/mediapipe-models';
const DEEPLAB = `${MODELS}/image_segmenter/deeplab_v3/float32/1/deeplab_v3.tflite`;
const MAGIC = `${MODELS}/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite`;
const PET_CLASSES = new Set([8, 12, 15]); // Pascal VOC: cat, dog, person

let tasks = null;
function loadTasks() {
  if (!tasks) {
    tasks = (async () => {
      const { FilesetResolver, ImageSegmenter, InteractiveSegmenter } = await import(`${VISION}/vision_bundle.mjs`);
      const files = await FilesetResolver.forVisionTasks(`${VISION}/wasm`);
      const [finder, cutter] = await Promise.all([
        ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: DEEPLAB }, runningMode: 'IMAGE', outputCategoryMask: true, outputConfidenceMasks: false }),
        InteractiveSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: MAGIC }, outputCategoryMask: false, outputConfidenceMasks: true }),
      ]);
      return { finder, cutter };
    })();
    tasks.catch(() => { tasks = null; });
  }
  return tasks;
}
// Start downloading the models early (e.g. when the photo screen opens).
export const warmUp = () => loadTasks().catch(() => {});

const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

// Where the pet is: centre of the dog/cat/person pixels, plus that mask (0/1) for a fallback.
function findPet(finder, img) {
  const r = finder.segment(img);
  const m = r.categoryMask, w = m.width, h = m.height, cls = m.getAsUint8Array();
  const mask = new Uint8Array(w * h);
  let sx = 0, sy = 0, n = 0;
  for (let i = 0; i < cls.length; i++) {
    if (PET_CLASSES.has(cls[i])) { mask[i] = 1; sx += i % w; sy += (i / w) | 0; n++; }
  }
  r.close?.();
  return n ? { x: sx / n / w, y: sy / n / h, area: n / (w * h), mask, w, h } : null;
}

function cutAt(cutter, img, x, y) {
  const r = cutter.segment(img, { keypoint: { x, y } });
  const cm = r.confidenceMasks[r.confidenceMasks.length > 1 ? 1 : 0];
  const out = { data: Float32Array.from(cm.getAsFloat32Array()), w: cm.width, h: cm.height };
  r.close?.();
  return out;
}

// Alpha mask (0..1, size of the image) of the subject.
async function subjectAlpha(img) {
  const { finder, cutter } = await loadTasks();
  const pet = findPet(finder, img);
  const px = pet ? pet.x : 0.5, py = pet ? pet.y : 0.45;
  let a = cutAt(cutter, img, px, py);
  const area = (m) => m.data.reduce((s, v) => s + (v > 0.5), 0) / m.data.length;
  // Magic Touch sometimes grabs only the face or the whole background: check it against DeepLab.
  const cutArea = area(a);
  if (pet && (cutArea < pet.area * 0.45 || cutArea > Math.max(0.9, pet.area * 1.8))) {
    a = { data: Float32Array.from(pet.mask), w: pet.w, h: pet.h };
  } else if (!pet && (cutArea < 0.05 || cutArea > 0.92)) {
    throw new Error('no subject');
  }
  // Magic Touch reports confidence of the selected object; flip if the keypoint reads as background.
  const at = a.data[Math.min(a.h - 1, Math.round(py * a.h)) * a.w + Math.min(a.w - 1, Math.round(px * a.w))];
  if (at < 0.5 && cutArea > 0.5) for (let i = 0; i < a.data.length; i++) a.data[i] = 1 - a.data[i];
  return a;
}

function maskCanvas(a, w, h) {
  // Mask -> canvas the size of the photo, softened a little at the edge.
  const small = document.createElement('canvas');
  small.width = a.w; small.height = a.h;
  const sctx = small.getContext('2d'), id = sctx.createImageData(a.w, a.h);
  for (let i = 0; i < a.data.length; i++) { id.data[i * 4 + 3] = Math.max(0, Math.min(255, (a.data[i] - 0.25) * 2 * 255)); }
  sctx.putImageData(id, 0, 0);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.filter = `blur(${Math.max(1, w / 320)}px)`;
  ctx.drawImage(small, 0, 0, w, h);
  return c;
}

function bbox(c) {
  const { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 > x0 ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : { x: 0, y: 0, w, h };
}

// Cut-out subject + white border, trimmed and scaled to at most `max` px.
function dieCut(img, mask, max = 360) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const cut = document.createElement('canvas');
  cut.width = W; cut.height = H;
  const cctx = cut.getContext('2d');
  cctx.drawImage(mask, 0, 0);
  cctx.globalCompositeOperation = 'source-in';
  cctx.drawImage(img, 0, 0, W, H);
  const b = bbox(mask);
  const k = Math.min(1, (max - 40) / Math.max(b.w, b.h));
  const bw = Math.round(b.w * k), bh = Math.round(b.h * k), border = Math.round(Math.max(bw, bh) * 0.045) + 4;
  const pad = border + 4;
  const out = document.createElement('canvas');
  out.width = bw + pad * 2; out.height = bh + pad * 2;
  const octx = out.getContext('2d');
  // white silhouette, grown by `border` in every direction
  const sil = document.createElement('canvas');
  sil.width = out.width; sil.height = out.height;
  const sctx = sil.getContext('2d');
  for (let t = 0; t < 32; t++) {
    const ang = (t / 32) * Math.PI * 2;
    sctx.drawImage(mask, b.x, b.y, b.w, b.h, pad + Math.cos(ang) * border, pad + Math.sin(ang) * border, bw, bh);
  }
  sctx.drawImage(mask, b.x, b.y, b.w, b.h, pad, pad, bw, bh);
  sctx.globalCompositeOperation = 'source-in';
  sctx.fillStyle = '#FFFFFF';
  sctx.fillRect(0, 0, sil.width, sil.height);
  octx.drawImage(sil, 0, 0);
  octx.drawImage(cut, b.x, b.y, b.w, b.h, pad, pad, bw, bh);
  return out;
}

// Round photo sticker, used when the cut-out cannot be made.
function roundSticker(img, size = 300) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d'), b = Math.round(size * 0.05), r = size / 2 - b;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2); ctx.clip();
  const s = Math.max((r * 2) / img.naturalWidth, (r * 2) / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  ctx.drawImage(img, size / 2 - w / 2, size / 2 - h * 0.45, w, h);
  ctx.restore();
  return c;
}

// Returns { src: PNG data URL, cut: true when the background was removed }.
export async function makeSticker(photoDataUrl) {
  const img = await loadImage(photoDataUrl);
  try {
    const a = await subjectAlpha(img);
    const mask = maskCanvas(a, img.naturalWidth, img.naturalHeight);
    return { src: dieCut(img, mask).toDataURL('image/png'), cut: true };
  } catch (e) {
    console.warn('cut-out failed, using a round sticker', e);
    return { src: roundSticker(img).toDataURL('image/png'), cut: false };
  }
}

// Where the head is on a finished sticker, as fractions of its size, so a hat can sit on it.
// x: middle of the head · y: top of the skull there (between the ears, not the ear tips) · w: head width.
export async function headOf(sticker) {
  const img = await loadImage(sticker.src), W = 120, H = Math.max(1, Math.round((120 * img.naturalHeight) / img.naturalWidth));
  const ar = img.naturalHeight / img.naturalWidth;
  if (!sticker.cut) return { ar, x: 0.5, y: 0.03, w: 0.62 };
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, W, H);
  const a = ctx.getImageData(0, 0, W, H).data, solid = (x, y) => a[(y * W + x) * 4 + 3] > 128;
  const rows = [];
  for (let y = Math.round(H * 0.16); y < H * 0.34; y++) {
    let l = -1, r = -1;
    for (let x = 0; x < W; x++) if (solid(x, y)) { if (l < 0) l = x; r = x; }
    if (l >= 0) rows.push({ mid: (l + r) / 2, w: r - l });
  }
  if (!rows.length) return { ar, x: 0.5, y: 0.05, w: 0.6 };
  const med = (k) => rows.map((v) => v[k]).sort((p, q) => p - q)[rows.length >> 1];
  const x = Math.round(med('mid')), border = 0.045 * Math.max(W, H) + 2;
  let y = 0;
  while (y < H * 0.4 && !solid(x, y)) y++;
  return { ar, x: x / W, y: (y + border) / H, w: Math.max(0.3, (med('w') - border * 2) / W) };
}
