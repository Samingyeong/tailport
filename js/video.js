// Turns the story animation into a short MP4 on the phone (Instagram stories play MP4, not GIF).
// 1st choice: WebCodecs H.264 + mp4-muxer (fast, exact frames).
// 2nd: MediaRecorder on the canvas (real time, mp4 on Safari, webm/mp4 on Chrome).
// Last: a still PNG of the open passport.
import { buildScene, drawFrame, drawStory, canvasBlob, DURATION, FPS } from './story.js';

const MUXER = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/+esm';
const W = 720, H = 1280;

function frameCanvas() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.scale(W / 1080, H / 1920);
  return { c, ctx };
}

async function pickConfig() {
  if (!('VideoEncoder' in window)) return null;
  for (const codec of ['avc1.4d0028', 'avc1.42002a', 'avc1.640028', 'avc1.42001f']) {
    const config = { codec, width: W, height: H, bitrate: 3_500_000, framerate: FPS, avc: { format: 'avc' } };
    try { const r = await VideoEncoder.isConfigSupported(config); if (r.supported) return config; } catch { /* try next */ }
  }
  return null;
}

async function withWebCodecs(scene, config, onProgress) {
  const { Muxer, ArrayBufferTarget } = await import(MUXER);
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: FPS }, fastStart: 'in-memory' });
  let failure = null;
  const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (e) => { failure = e; } });
  enc.configure(config);
  const { c, ctx } = frameCanvas();
  const n = DURATION * FPS;
  for (let i = 0; i < n; i++) {
    if (failure) throw failure;
    drawFrame(ctx, scene, i / FPS);
    const frame = new VideoFrame(c, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    enc.encode(frame, { keyFrame: i % FPS === 0 });
    frame.close();
    if (enc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 0));
    if (i % 6 === 0) { onProgress(i / n); await new Promise((r) => setTimeout(r, 0)); }
  }
  await enc.flush();
  if (failure) throw failure;
  muxer.finalize();
  enc.close();
  return new Blob([muxer.target.buffer], { type: 'video/mp4' });
}

function recorderType() {
  if (!('MediaRecorder' in window)) return null;
  return ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t)) || null;
}

async function withRecorder(scene, type, onProgress) {
  const { c, ctx } = frameCanvas();
  drawFrame(ctx, scene, 0);
  const stream = c.captureStream(FPS);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3_500_000 });
  const parts = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const done = new Promise((r) => { rec.onstop = r; });
  rec.start(250);
  const t0 = performance.now();
  await new Promise((resolve) => {
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      drawFrame(ctx, scene, Math.min(t, DURATION));
      onProgress(Math.min(1, t / DURATION));
      if (t < DURATION + 0.1) requestAnimationFrame(tick); else resolve();
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  await done;
  stream.getTracks().forEach((tr) => tr.stop());
  return new Blob(parts, { type: type.split(';')[0] });
}

// Returns { blob, kind: 'video' | 'image', ext }.
export async function makeStoryVideo(onProgress = () => {}, theme) {
  const scene = await buildScene(theme);
  const config = await pickConfig();
  if (config) {
    try { return { blob: await withWebCodecs(scene, config, onProgress), kind: 'video', ext: 'mp4' }; }
    catch (e) { console.warn('WebCodecs video failed', e); }
  }
  const type = recorderType();
  if (type) {
    try { const blob = await withRecorder(scene, type, onProgress); if (blob.size) return { blob, kind: 'video', ext: type.includes('mp4') ? 'mp4' : 'webm' }; }
    catch (e) { console.warn('MediaRecorder video failed', e); }
  }
  return { blob: await canvasBlob(await drawStory(scene)), kind: 'image', ext: 'png' };
}
