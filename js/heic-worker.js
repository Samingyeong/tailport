// Loaded only for photos the browser couldn't decode natively.
import { heicTo } from 'https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/next/heic-to.js';

self.onmessage = async ({ data }) => {
  try {
    const bitmap = await heicTo({ blob: data, type: 'bitmap' });
    self.postMessage(bitmap, [bitmap]);
  } catch {
    self.postMessage(null);
  }
};
