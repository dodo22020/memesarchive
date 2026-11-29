// Canvas framing for the Maker. Collage mode arranges originals in the browser.
// AI mode receives an image the server already generated and only adds the
// 짤집 frame, caption and labels here, so caption edits never call the API again.
const INK = '#161616';
const RED = '#161616'; // Monotone: former accent colour is ink now.
const MUTED = '#737373';
const FONT = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
const PALETTES = {
  paper: { background: '#ffffff', panel: '#ffffff', accent: INK, foreground: INK, muted: MUTED, line: INK },
  gray: { background: '#ececec', panel: '#ffffff', accent: INK, foreground: INK, muted: '#5f5f5f', line: INK },
  ink: { background: '#161616', panel: '#ffffff', accent: '#ffffff', foreground: '#ffffff', muted: '#bdbdbd', line: '#161616' },
};
export const TONE_NAMES = Object.freeze({ paper: '흰색', gray: '회색', ink: '검정' });
const images = new Map();
const renderRequests = new WeakMap();

// Release decoded image references; URL ownership remains with the intake module.
export function releaseImageCache(items) {
  let released = 0;
  for (const item of items || []) {
    if (!item?.path) continue;
    try {
      const key = new URL(item.path, document.baseURI).href;
      if (images.delete(key)) released++;
    } catch { /* Ignore incomplete source records during cleanup. */ }
  }
  return released;
}

function textValue(value) {
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(' · ');
  return String(value ?? '').trim();
}

function canvasContext(canvas) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) throw new Error('이미지를 그릴 수 없습니다. 다른 브라우저에서 다시 시도해주세요.');
  return ctx;
}

function loadImage(item) {
  if (!item?.path) return Promise.reject(new Error('선택한 짤의 이미지 경로가 없습니다.'));
  const url = new URL(item.path, document.baseURI);
  const local = url.origin === window.location.origin && ['http:', 'https:', 'blob:'].includes(url.protocol);
  const imageData = url.protocol === 'data:' && /^data:image\//i.test(url.href);
  if (!local && !imageData) {
    return Promise.reject(new Error('내보내기에는 이 사이트에 저장된 이미지가 필요합니다.'));
  }
  if (!images.has(url.href)) {
    const pending = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => img.naturalWidth && img.naturalHeight
        ? resolve(img)
        : reject(new Error('이미지의 크기를 읽지 못했습니다.'));
      img.onerror = () => reject(new Error(`${item.id || '선택한 짤'} 이미지를 불러오지 못했습니다. 다시 시도해주세요.`));
      img.src = url.href;
    }).catch(error => { images.delete(url.href); throw error; });
    images.set(url.href, pending);
  }
  return images.get(url.href);
}

export function wrapText(ctx, value, maxWidth) {
  const text = textValue(value);
  if (!text) return [];
  const lines = [];
  for (const paragraph of text.split('\n')) {
    if (!paragraph) { lines.push(''); continue; }
    let line = '';
    for (const character of Array.from(paragraph)) {
      const next = line + character;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line.trimEnd());
        line = character.trimStart();
      } else {
        line = next;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

function fitCaption(ctx, value, width) {
  let size = 38;
  let lines;
  do {
    ctx.font = `600 ${size}px ${FONT}`;
    lines = wrapText(ctx, value, width);
    if (lines.length <= 5 || size <= 25) break;
    size -= 2;
  } while (size >= 25);
  if (lines.length > 6) {
    lines = lines.slice(0, 6);
    let last = lines[5];
    while (last && ctx.measureText(`${last}…`).width > width) last = last.slice(0, -1);
    lines[5] = `${last}…`;
  }
  return { lines, size, lineHeight: Math.round(size * 1.38) };
}

function drawImageContained(ctx, img, box, zoom = 1) {
  const safeZoom = Math.max(0.65, Math.min(1.35, Number(zoom) || 1));
  // Zoom changes inner margin only; original image edges are always retained.
  const padding = Math.max(4, 28 - (safeZoom - 1) * 65);
  const availableWidth = Math.max(1, box.w - padding * 2);
  const availableHeight = Math.max(1, box.h - padding * 2);
  const ratio = Math.min(availableWidth / img.naturalWidth, availableHeight / img.naturalHeight);
  const w = img.naturalWidth * ratio;
  const h = img.naturalHeight * ratio;
  ctx.drawImage(img, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
}

function panel(ctx, img, box, palette, zoom) {
  ctx.fillStyle = palette.panel;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  drawImageContained(ctx, img, box, zoom);
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
}

function selectedSources({ items, primary, secondary, layout }) {
  const selected = Array.isArray(items)
    ? items.filter(Boolean)
    : [primary, layout !== 'single' ? secondary : null].filter(Boolean);
  if (!selected.length) throw new Error('먼저 조합할 이미지를 한 장 이상 골라주세요.');
  if (selected.length > 4) throw new Error('한 번에 최대 네 장까지 조합할 수 있습니다.');
  return selected;
}

function effectiveLayout(layout, count) {
  if (count === 1) return 'single';
  if (layout === 'inset') return 'inset';
  if (count > 2 || layout === 'grid') return 'grid';
  return 'split';
}

function gridBoxes(box, count) {
  const gap = 18;
  const halfW = (box.w - gap) / 2;
  const halfH = (box.h - gap) / 2;
  if (count === 2) return [
    { ...box, w: halfW },
    { ...box, x: box.x + halfW + gap, w: halfW },
  ];
  if (count === 3) return [
    { ...box, w: halfW },
    { x: box.x + halfW + gap, y: box.y, w: halfW, h: halfH },
    { x: box.x + halfW + gap, y: box.y + halfH + gap, w: halfW, h: halfH },
  ];
  return [
    { x: box.x, y: box.y, w: halfW, h: halfH },
    { x: box.x + halfW + gap, y: box.y, w: halfW, h: halfH },
    { x: box.x, y: box.y + halfH + gap, w: halfW, h: halfH },
    { x: box.x + halfW + gap, y: box.y + halfH + gap, w: halfW, h: halfH },
  ];
}


function frameLabels(kind, sources, generation) {
  const ids = sources.map(item => textValue(item.id) || 'UPLOAD').join(' + ');
  if (kind === 'mock') return { badge: 'MOCK 시험', ids: `${textValue(generation?.sourceIds) || ids} → 모의`, footer: '모의 응답 · 실제 AI 합성 아님' };
  if (kind === 'ai') return { badge: 'AI 합성 한 장!', ids: `${textValue(generation?.sourceIds) || ids} → AI`, footer: `AI 합성 · ${textValue(generation?.model) || '이미지 편집 API'}` };
  if (kind === 'ready') return { badge: '기성품 한 장!', ids: `${textValue(generation?.sourceIds) || ids} → 기성품`, footer: '작가가 미리 만든 AI 합성 기성품' };
  if (kind === 'sticker') return { badge: generation?.count ? `스티커 ${generation.count}개 붙여, 한 장!` : '스티커 합성 한 장!', ids: textValue(generation?.sourceIds) || ids || '빈 배경', footer: '브라우저 스티커 합성 · AI 생성 미사용' };
  return { badge: `${sources.length}장 골라, 한 장!`, ids, footer: '브라우저 콜라주 · AI 생성 미사용' };
}

// ---- Sticker composition -------------------------------------------------
const stickerGeometry = new WeakMap();
const outlineCache = new Map();
/** Last drawn sticker layout of a canvas: box + each layer's center/size/rotation/handle (canvas px). */
export const getStickerGeometry = canvas => stickerGeometry.get(canvas) || null;

function makeCanvas(w, h) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h);
  const c = globalThis.document?.createElement?.('canvas');
  if (!c) return null;
  c.width = w; c.height = h;
  return c;
}

/** White die-cut border around a transparent sticker. Returns { image, pad } in natural px. */
function outlined(img) {
  const key = img.src || img.currentSrc;
  if (key && outlineCache.has(key)) return outlineCache.get(key);
  const pad = Math.max(4, Math.round(Math.max(img.naturalWidth, img.naturalHeight) * 0.022));
  const c = makeCanvas(img.naturalWidth + pad * 2, img.naturalHeight + pad * 2);
  const ctx = c?.getContext?.('2d');
  if (!ctx) return { image: img, pad: 0 };
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.drawImage(img, pad + Math.cos(a) * pad, pad + Math.sin(a) * pad);
  }
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(img, pad, pad);
  const result = { image: c, pad };
  if (key) outlineCache.set(key, result);
  return result;
}

function layerFrame(box, layer, img) {
  const w = Math.max(8, layer.scale * box.w);
  const h = w * img.naturalHeight / img.naturalWidth;
  return { cx: box.x + layer.x * box.w, cy: box.y + layer.y * box.h, w, h, rot: (layer.rotation || 0) * Math.PI / 180 };
}

function drawLayers(ctx, box, layers, images, selected) {
  ctx.save();
  ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
  const geometry = [];
  layers.forEach((layer, i) => {
    const img = images[i];
    const f = layerFrame(box, layer, img);
    const art = layer.outline === false ? { image: img, pad: 0 } : outlined(img);
    const k = f.w / img.naturalWidth;
    ctx.save();
    ctx.translate(f.cx, f.cy);
    ctx.rotate(f.rot);
    ctx.scale(layer.flip ? -1 : 1, 1);
    ctx.shadowColor = 'rgba(0,0,0,.28)';
    ctx.shadowOffsetX = 4 * (layer.flip ? -1 : 1);
    ctx.shadowOffsetY = 4;
    ctx.drawImage(art.image, -f.w / 2 - art.pad * k, -f.h / 2 - art.pad * k, f.w + art.pad * 2 * k, f.h + art.pad * 2 * k);
    ctx.restore();
    const cos = Math.cos(f.rot), sin = Math.sin(f.rot);
    geometry.push({ uid: layer.uid, ...f, handle: { x: f.cx + (f.w / 2) * cos - (f.h / 2) * sin, y: f.cy + (f.w / 2) * sin + (f.h / 2) * cos } });
  });
  ctx.restore();
  const g = geometry.find(item => item.uid === selected);
  if (g) {
    ctx.save();
    ctx.translate(g.cx, g.cy); ctx.rotate(g.rot);
    ctx.setLineDash?.([10, 7]);
    ctx.lineWidth = 2; ctx.strokeStyle = INK;
    ctx.strokeRect(-g.w / 2 - 6, -g.h / 2 - 6, g.w + 12, g.h + 12);
    ctx.setLineDash?.([]);
    ctx.restore();
    ctx.beginPath?.(); ctx.arc?.(g.handle.x, g.handle.y, 17, 0, Math.PI * 2);
    ctx.fillStyle = RED; ctx.fill?.(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke?.();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('↻', g.handle.x, g.handle.y + 1);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }
  return geometry;
}

function mockStamp(ctx, box) {
  ctx.save();
  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  ctx.rotate(-0.18);
  const w = Math.min(box.w * 0.9, 640);
  ctx.fillStyle = RED;
  ctx.fillRect(-w / 2, -58, w, 116);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(-w / 2 + 9, -49, w - 18, 98);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `900 46px ${FONT}`;
  ctx.fillText('MOCK · 모의 응답', 0, -42, w - 40);
  ctx.font = `800 24px ${FONT}`;
  ctx.fillText('실제 AI 합성 결과가 아닙니다', 0, 12, w - 40);
  ctx.restore();
  ctx.textAlign = 'left';
}

export async function renderComposition(canvas, {
  primary, secondary = null, items, layout = 'single', aspect = 'square', caption = '', tone = 'paper', zoom = 1,
  kind = 'collage', generation = null, layers = [], selected = null, bare = false,
} = {}) {
  if (!canvas || typeof canvas !== 'object') throw new Error('짤 미리보기 영역을 찾지 못했습니다.');
  const request = (renderRequests.get(canvas) || 0) + 1;
  renderRequests.set(canvas, request);
  const sticker = kind === 'sticker';
  // Sticker scenes may have no background (blank paper) — the other kinds need an image.
  const sources = sticker ? (items || []).filter(Boolean).slice(0, 1) : selectedSources({ items, primary, secondary, layout });
  const layerList = sticker ? (layers || []).filter(layer => layer?.item?.path) : [];
  const mode = kind === 'collage' ? effectiveLayout(layout, sources.length) : 'single';
  const labels = frameLabels(kind, sources, generation);
  let loaded;
  let layerImages = [];
  try {
    [loaded, layerImages] = await Promise.all([Promise.all(sources.map(loadImage)), Promise.all(layerList.map(layer => loadImage(layer.item)))]);
  } catch (error) {
    if (renderRequests.get(canvas) !== request) return canvas;
    throw error;
  }
  // Rapid edits can load different images out of order. Only the latest edit paints.
  if (renderRequests.get(canvas) !== request) return canvas;
  if (bare && mode === 'single') return paintBare(canvas, { img: loaded[0], sticker, layerList, layerImages, selected, caption, tone });
  canvas.width = aspect === 'landscape' ? 1200 : 900;
  canvas.height = aspect === 'portrait' ? 1200 : 900;
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvasContext(canvas);
  const palette = PALETTES[tone] || PALETTES.paper;
  ctx.textBaseline = 'top';
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = palette.foreground;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('짤집', 30, 33);
  ctx.fillStyle = palette.muted;
  ctx.font = `400 16px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(labels.ids, width - 30, 38, width - 160);
  ctx.textAlign = 'left';
  const captionInfo = fitCaption(ctx, caption, width - 110);
  const captionHeight = captionInfo.lines.length ? captionInfo.lines.length * captionInfo.lineHeight + 42 : 0;
  const box = { x: 30, y: 87, w: width - 60, h: height - 145 - captionHeight };
  if (mode === 'split') {
    const gap = 18;
    panel(ctx, loaded[0], { ...box, h: (box.h - gap) / 2 }, palette, zoom);
    panel(ctx, loaded[1], { ...box, y: box.y + (box.h + gap) / 2, h: (box.h - gap) / 2 }, palette, zoom);
  } else if (mode === 'grid') {
    const boxes = gridBoxes(box, sources.length);
    loaded.forEach((img, index) => panel(ctx, img, boxes[index], palette, zoom));
  } else {
    if (loaded[0]) panel(ctx, loaded[0], box, palette, kind === 'collage' ? zoom : 1.35);
    else { ctx.fillStyle = palette.panel; ctx.fillRect(box.x, box.y, box.w, box.h); ctx.strokeStyle = palette.line; ctx.lineWidth = 1.5; ctx.strokeRect(box.x, box.y, box.w, box.h); }
    if (sticker) stickerGeometry.set(canvas, { box, layers: drawLayers(ctx, box, layerList, layerImages, selected) });
    if (kind === 'mock') mockStamp(ctx, box);
    if (mode === 'inset') {
      const count = sources.length - 1;
      const gap = 18;
      const insetW = Math.min(286, (box.w - gap * (count + 1)) / count);
      const insetH = Math.min(270, box.h * 0.38);
      const startX = box.x + box.w - gap - count * insetW - (count - 1) * gap;
      for (let index = 0; index < count; index++) {
        const inset = { x: startX + index * (insetW + gap), y: box.y + box.h - insetH - gap - (index % 2) * 18, w: insetW, h: insetH };
        panel(ctx, loaded[index + 1], inset, palette, 1.25);
      }
    }
  }
  if (captionInfo.lines.length) {
    const captionY = box.y + box.h + 14;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, captionY, width - 60, captionHeight - 14);
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(30, captionY, width - 60, captionHeight - 14);
    ctx.fillStyle = INK;
    ctx.font = `600 ${captionInfo.size}px ${FONT}`;
    ctx.textAlign = 'center';
    for (let index = 0; index < captionInfo.lines.length; index++) {
      ctx.fillText(captionInfo.lines[index], width / 2, captionY + 13 + index * captionInfo.lineHeight);
    }
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = palette.muted;
  ctx.font = `400 15px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(labels.footer, width - 30, height - 33, width - 260);
  ctx.textAlign = 'left';
  return canvas;
}

// "나만의 상황언어": only the meme itself — no 짤집 frame, labels or footer.
// The canvas takes the background meme's own proportions; a caption sits on the
// image the way meme captions do (white letters, dark outline).
function paintBare(canvas, { img, sticker, layerList, layerImages, selected, caption, tone }) {
  const long = 1000;
  const k = img ? long / Math.max(img.naturalWidth, img.naturalHeight) : 1;
  canvas.width = img ? Math.max(1, Math.round(img.naturalWidth * k)) : 900;
  canvas.height = img ? Math.max(1, Math.round(img.naturalHeight * k)) : 900;
  const width = canvas.width, height = canvas.height;
  const ctx = canvasContext(canvas);
  const palette = PALETTES[tone] || PALETTES.paper;
  ctx.textBaseline = 'top';
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, width, height);
  const box = { x: 0, y: 0, w: width, h: height };
  if (img) ctx.drawImage(img, 0, 0, width, height);
  if (sticker) stickerGeometry.set(canvas, { box, layers: drawLayers(ctx, box, layerList, layerImages, selected) });
  const text = textValue(caption);
  if (text) {
    let size = Math.round(width / 11);
    let lines;
    do { ctx.font = `900 ${size}px ${FONT}`; lines = wrapText(ctx, text, width * 0.9); if (lines.length <= 3) break; size -= 4; } while (size > 24);
    lines = lines.slice(0, 3);
    const lh = Math.round(size * 1.15);
    let y = height - lines.length * lh - Math.round(height * 0.04);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, size / 7);
    ctx.strokeStyle = '#111111';
    ctx.fillStyle = '#ffffff';
    for (const line of lines) { ctx.strokeText?.(line, width / 2, y); ctx.fillText(line, width / 2, y); y += lh; }
    ctx.textAlign = 'left';
  }
  return canvas;
}

export function downloadCanvas(canvas, filename = 'jjaljip.png') {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(blob => {
        if (!blob) { reject(new Error('이미지를 저장하지 못했습니다. 다시 시도해주세요.')); return; }
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename.endsWith('.png') ? filename : `${filename}.png`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 20000);
        resolve();
      }, 'image/png');
    } catch (error) {
      reject(new Error('이미지를 저장하지 못했습니다. 페이지를 새로고침하고 다시 시도해주세요.', { cause: error }));
    }
  });
}

export async function renderReceipt(canvas, {
  imageCanvas, situation = '', primary, secondary = null, items, caption = '', keep = '',
  change = '', intent = '', layout = 'single', aspect = 'square', tone = 'paper', receiptId = 'DEMO',
  generation = null, scene = null,
} = {}) {
  if (!imageCanvas?.width || !imageCanvas?.height) throw new Error('먼저 짤 조합을 완성해주세요.');
  const sources = scene && !(items || []).length ? [] : selectedSources({ items, primary, secondary, layout });
  const ctx = canvasContext(canvas);
  const mode = generation ? 'single' : effectiveLayout(layout, sources.length);
  const colorName = TONE_NAMES[tone] || '흰색';
  const actualLayout = mode === 'single' ? '한 이미지 배치'
    : mode === 'split' ? '두 이미지 위아래 배치'
    : mode === 'inset' ? `${sources.length}장 겹쳐 배치` : `${sources.length}장 격자 배치`;
  const actualAspect = imageCanvas.width === imageCanvas.height ? '정사각형 1:1'
    : imageCanvas.width > imageCanvas.height ? '가로형 4:3' : '세로형 3:4';
  const kind = scene ? 'sticker' : generation ? (generation.ready ? 'ready' : generation.mock ? 'mock' : 'ai') : 'collage';
  const fields = [
    ['표현하고 싶었던 상황', textValue(situation) || '자유롭게 짤을 둘러봤어요.'],
    ['선택한 원본', textValue(generation?.sourceIds) || sources.map(item => textValue(item.id) || 'UPLOAD').join(' + ')],
  ];
  if (kind !== 'collage' && textValue(generation?.optionsLabel)) fields.push(['합성 방식 · 생성 요청에 반영', textValue(generation.optionsLabel)]);
  if (kind !== 'collage' && generation?.recipe?.length) {
    fields.push(['이미지별 역할 · 생성 요청에 반영', generation.recipe.map(r => `${r.slot} ${r.id} → ${r.roleLabel}${textValue(r.take) ? ` / ${textValue(r.take)}` : ''}`).join('\n')]);
  }
  const descriptions = sources.filter(item => textValue(item.description || item.title));
  if (descriptions.length) fields.push(['원본 설명 · 참고 기록', descriptions.map(item => `${textValue(item.id) || 'UPLOAD'} · ${textValue(item.description || item.title)}`).join('\n')]);
  if (kind === 'sticker') {
    fields[1] = ['배경 원본', scene.background ? [textValue(scene.background.id), textValue(scene.background.description || scene.background.title)].filter(Boolean).join(' · ') : '빈 배경 (흰 종이)'];
    fields.push(['붙인 스티커', scene.layers.length ? scene.layers.map((l, i) => `${i + 1}. ${textValue(l.id)} — ${textValue(l.source) || '내 이미지'}에서 ${l.temp ? '자동으로 오린 임시 스티커' : l.photo ? '그대로 붙인 사진' : '작가가 오린 스티커'}${l.flip ? ' · 좌우 반전' : ''}`).join('\n') : '붙인 스티커 없음']);
    if (textValue(intent)) fields.push(['조합 의도 · 기록', textValue(intent)]);
    if (textValue(keep)) fields.push(['유지하고 싶은 요소 · 기록', textValue(keep)]);
    if (textValue(change)) fields.push(['바꾸고 싶은 요소 · 기록', textValue(change)]);
    fields.push(['실제로 적용된 편집', `${scene.background ? '배경 1장' : '빈 배경'} + 스티커 ${scene.layers.length}개 (위치·크기·회전 직접 배치) · ${colorName} 배경${textValue(caption) ? ' · 문구 추가' : ''}`]);
  } else if (kind === 'ready') {
    fields.splice(1, 0, ['고른 기성품', textValue(generation.title)]);
    if (textValue(intent)) fields.push(['전하고 싶은 의도 · 기록', textValue(intent)]);
    fields.push(['실제로 적용된 편집', `작가 제작 AI 합성 기성품 1장 + 짤집 프레임 · ${colorName} 배경${textValue(caption) ? ' · 문구 추가(브라우저)' : ''}`]);
  } else if (kind === 'collage') {
    if (textValue(intent)) fields.push(['조합 의도 · 요청 기록', textValue(intent)]);
    fields.push(
      ['유지하고 싶은 요소', textValue(keep) || '별도 유지 메모 없음'],
      ['바꾸고 싶은 요소 · 요청 기록', textValue(change) || '별도의 변경 요청 없음'],
      ['실제로 적용된 편집', `${actualLayout} · ${colorName} 배경${textValue(caption) ? ' · 문구 추가' : ''}`],
    );
  } else {
    fields.push(
      ['전달 의도 · 생성 요청에 반영', textValue(intent)],
      ['유지할 요소 · 생성 요청에 반영', textValue(keep) || '별도 지정 없음'],
      ['바꿀 요소 · 생성 요청에 반영', textValue(change) || '별도 지정 없음'],
      ['실제 생성 방식', kind === 'mock' ? '모의 응답 — 실제 AI 합성 아님 (흐름 시험용 자리표시 이미지)'
        : `${textValue(generation.providerLabel) || 'AI 이미지 편집 API'} · ${textValue(generation.model)} · 품질 ${textValue(generation.quality)} · ${textValue(generation.size)}`],
      ['실제로 적용된 편집', `${kind === 'mock' ? '모의 이미지' : 'AI 생성 이미지'} 1장 + 짤집 프레임 · ${colorName} 배경${textValue(caption) ? ' · 문구 추가(브라우저)' : ''}`],
    );
    if (textValue(generation.requestId)) fields.push(['생성 요청 번호', `${textValue(generation.requestId)} · ${textValue(generation.createdAt).replace('T', ' ').slice(0, 16)} UTC`]);
  }
  fields.push(['완성 이미지 크기', `${actualAspect} · ${imageCanvas.width} × ${imageCanvas.height}px`]);
  if (textValue(caption)) fields.push(['추가한 문구', textValue(caption)]);
  ctx.font = `500 25px ${FONT}`;
  const rows = fields.map(([label, value]) => ({ label, lines: wrapText(ctx, value, 740) }));
  const fieldsHeight = rows.reduce((total, row) => total + 47 + row.lines.length * 35 + 23, 0);
  const previewHeight = 740 * imageCanvas.height / imageCanvas.width;
  const fieldsY = 245 + previewHeight + 50;
  canvas.width = 900;
  canvas.height = Math.ceil(fieldsY + fieldsHeight + 150);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `500 40px ${FONT}`;
  ctx.fillText('표현 영수증', 450, 62);
  ctx.font = `400 21px ${FONT}`;
  ctx.fillText('짤집', 450, 126);
  ctx.font = `500 18px ${FONT}`;
  ctx.fillText(String(receiptId).slice(0, 60), 450, 164);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#d9d9d9';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(80, 211); ctx.lineTo(820, 211); ctx.stroke();
  ctx.drawImage(imageCanvas, 80, 245, 740, previewHeight);
  let y = fieldsY;
  for (const row of rows) {
    ctx.fillStyle = MUTED;
    ctx.font = `400 21px ${FONT}`;
    ctx.fillText(row.label, 80, y);
    y += 39;
    ctx.fillStyle = INK;
    ctx.font = `400 25px ${FONT}`;
    for (const line of row.lines) { ctx.fillText(line, 80, y); y += 35; }
    y += 31;
  }
  ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(820, y); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `500 19px ${FONT}`;
  ctx.fillText({
    collage: '졸업전시 프로토타입 · 브라우저 콜라주 / AI 생성 미사용',
    ai: '졸업전시 프로토타입 · AI 이미지 편집 API로 생성',
    mock: '졸업전시 프로토타입 · 모의 응답 / 실제 AI 합성 아님',
    sticker: '졸업전시 프로토타입 · 브라우저 스티커 합성 / AI 생성 미사용',
    ready: '졸업전시 프로토타입 · 작가가 미리 만든 AI 합성 기성품',
  }[kind], 80, y + 31);
  ctx.fillStyle = MUTED;
  ctx.font = `400 18px ${FONT}`;
  const footer = wrapText(ctx, {
    collage: '조합 의도와 변경 요청은 기록용입니다. 문장을 해석해 캐릭터·표정·배경을 자동으로 바꾸지는 않습니다.',
    ai: 'AI가 원본을 참고해 새로 그린 장면입니다. 원본의 정체성·표정이 그대로 보존된다고 보장하지 않습니다. 해석·분류·템플릿은 작가의 임시 설정입니다.',
    mock: '모의 응답으로 흐름만 시험한 결과입니다. 이미지는 AI가 합성한 것이 아닌 자리표시 그림입니다.',
    sticker: '스티커는 원본 짤에서 오려 낸 것이며, 배치는 이 브라우저에서 직접 했습니다. 원본 파일은 바뀌지 않습니다. 해석과 분류는 작가의 임시 설정입니다.',
    ready: '전시 전에 작가가 AI 도구로 만들어 고른 이미지입니다. 관람 중에는 AI를 호출하지 않습니다. 해석과 분류는 작가의 임시 설정입니다.',
  }[kind], 740);
  footer.forEach((line, index) => ctx.fillText(line, 80, y + 64 + index * 25));
  return canvas;
}
