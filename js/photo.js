// Safari may already decode HEIF or supply a JPEG from the camera.
async function isHeif(file) {
  if (/\.hei[cf]$/i.test(file.name) || /^image\/hei[cf](-sequence)?$/i.test(file.type)) return true;
  // Some photo pickers return a generic name and no MIME type.
  const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 64).arrayBuffer()));
  return head.slice(4, 8) === 'ftyp' && /hei[cxms]|hev[cxms]|mif1|msf1/.test(head.slice(8));
}

async function decodeHeif(file) {
  const worker = new Worker(new URL('./heic-worker.js', import.meta.url), { type: 'module' });
  let timer;
  try {
    return await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('HEIF timeout')), 60000);
      worker.onerror = () => reject(new Error('HEIF decoder unavailable'));
      worker.onmessage = ({ data }) => data ? resolve(data) : reject(new Error('Invalid HEIF'));
      worker.postMessage(file);
    });
  } finally {
    clearTimeout(timer);
    worker.terminate();
  }
}

export async function readPhoto(file, onConvert) {
  const url = URL.createObjectURL(file);
  let bitmap;
  try {
    const img = new Image();
    img.src = url;
    try { await img.decode(); }
    catch (err) {
      if (!await isHeif(file)) throw err;
      onConvert?.();
      bitmap = await decodeHeif(file);
    }
    const tw = 480, th = 600, c = document.createElement('canvas');
    c.width = tw; c.height = th;
    const width = bitmap?.width || img.naturalWidth, height = bitmap?.height || img.naturalHeight;
    const r = Math.max(tw / width, th / height), w = width * r, h = height * r;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, tw, th);
    ctx.drawImage(bitmap || img, (tw - w) / 2, (th - h) / 2, w, h);
    return c.toDataURL('image/jpeg', 0.84);
  } finally {
    bitmap?.close();
    URL.revokeObjectURL(url);
  }
}
