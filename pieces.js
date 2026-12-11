// Pieces are files the artist cut from a meme (dist/stickers, any name like "M 090 2.jpg").
// Two kinds, told apart by the image border:
//   cut-out  — the subject on white (or transparent) → white is keyed out, used as a sticker
//   scene    — the meme with its subject removed     → used as a background
// Pure pixel functions are exported for tests; prepare() runs them in the browser.

const isWhite = (d, i) => {
  const r = d[i], g = d[i + 1], b = d[i + 2];
  return Math.min(r, g, b) >= 232 && Math.max(r, g, b) - Math.min(r, g, b) <= 22;
};

/** Share of border pixels that are near-white or transparent. */
export function classifyBorder(data, width, height) {
  let white = 0, clear = 0, total = 0;
  const visit = (x, y) => {
    const i = (y * width + x) * 4;
    total++;
    if (data[i + 3] < 24) clear++;
    else if (isWhite(data, i)) white++;
  };
  for (let x = 0; x < width; x++) { visit(x, 0); visit(x, height - 1); }
  for (let y = 1; y < height - 1; y++) { visit(0, y); visit(width - 1, y); }
  const whiteRatio = white / total;
  const clearRatio = clear / total;
  return { whiteRatio, clearRatio, kind: clearRatio > 0.5 ? 'cutout-alpha' : whiteRatio >= 0.6 ? 'cutout-white' : 'scene' };
}

/**
 * Makes the white area connected to the border transparent (flood fill), with a
 * soft edge, then returns the bounding box of what is left.
 */
export function keyWhite(data, width, height) {
  const bg = new Uint8Array(width * height);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const p = y * width + x;
    if (bg[p] || !isWhite(data, p * 4)) return;
    bg[p] = 1; stack.push(p);
  };
  for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
  for (let y = 0; y < height; y++) { push(0, y); push(width - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % width, y = (p - x) / width;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x, i = p * 4;
      if (bg[p]) { data[i + 3] = 0; continue; }
      // Soften pale pixels right next to the removed background.
      const edge = (x > 0 && bg[p - 1]) || (x < width - 1 && bg[p + 1]) || (y > 0 && bg[p - width]) || (y < height - 1 && bg[p + width]);
      if (edge) {
        const lightness = Math.min(data[i], data[i + 1], data[i + 2]);
        if (lightness > 200) data[i + 3] = Math.round(data[i + 3] * (255 - lightness) / 55);
      }
      if (data[i + 3] > 16) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

const cache = new Map();
const MAX_SIDE = 1200; // px, longest side used for keying a piece

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('조각 이미지를 열지 못했어요.'));
    img.src = src;
  });
}

/** Browser only. Resolves { kind: 'cutout' | 'scene', path } and caches it per piece id. */
export function preparePiece(piece) {
  if (cache.has(piece.id)) return cache.get(piece.id);
  const job = (async () => {
    const img = await loadImg(piece.path);
    // Big pieces are scaled down first: Safari limits the total canvas memory and
    // returns no context (or throws) once that is used up.
    const s = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * s)), h = Math.max(1, Math.round(img.naturalHeight * s));
    const canvas = document.createElement('canvas'), out = document.createElement('canvas');
    const release = () => { canvas.width = canvas.height = 0; out.width = out.height = 0; };
    try {
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return { kind: 'cutout', path: piece.path };
      ctx.drawImage(img, 0, 0, w, h);
      let pixels;
      // A canvas the browser will not let us read (e.g. a page opened as a file) still works as a plain sticker.
      try { pixels = ctx.getImageData(0, 0, w, h); } catch { return { kind: 'cutout', path: piece.path }; }
      const { kind } = classifyBorder(pixels.data, w, h);
      if (kind === 'scene') return { kind: 'scene', path: piece.path };
      if (kind === 'cutout-alpha') return { kind: 'cutout', path: piece.path };
      const box = keyWhite(pixels.data, w, h);
      if (!box) return { kind: 'scene', path: piece.path };
      ctx.putImageData(pixels, 0, 0);
      out.width = box.w; out.height = box.h;
      const octx = out.getContext('2d');
      if (!octx) return { kind: 'cutout', path: piece.path };
      octx.drawImage(canvas, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
      const blob = await new Promise(resolve => { try { out.toBlob(resolve, 'image/png'); } catch { resolve(null); } });
      return { kind: 'cutout', path: blob ? URL.createObjectURL(blob) : piece.path, keyed: Boolean(blob) };
    } finally { release(); }
  })().catch(error => { cache.delete(piece.id); throw error; });
  cache.set(piece.id, job);
  return job;
}

/** Already-known result (or null) without starting work. */
export const knownPiece = id => cache.get(id)?.settled || null;
export function remember(id, result) { const job = cache.get(id); if (job) job.settled = result; }
