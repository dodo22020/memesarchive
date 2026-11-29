// Validates local images in the browser. In collage mode they never leave the page.
// In AI mode, app.js sends a resized copy to the server only after the visitor agrees.
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;
const MAX_SOURCES = 4;
const MIME_FORMAT = new Map([
  ['image/png', 'png'], ['image/jpeg', 'jpeg'], ['image/webp', 'webp'],
]);
const ownedUrls = new Set();
let nextId = 1;

function filename(file) {
  return typeof file?.name === 'string' && file.name.trim() ? file.name : '이름 없는 이미지';
}
function extensionFormat(name) {
  const extension = name.match(/\.([^.]+)$/)?.[1]?.toLowerCase();
  return extension === 'jpg' || extension === 'jpeg' ? 'jpeg'
    : extension === 'png' || extension === 'webp' ? extension : null;
}
async function signatureFormat(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value)) return 'png';
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'jpeg';
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
    && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'webp';
  return null;
}
function decodeImage(path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => finish(new Error('이미지를 읽는 시간이 너무 오래 걸립니다. 다른 파일로 시도해주세요.')), 15_000);
    function finish(error) {
      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      if (error) reject(error);
      else resolve({ width: image.naturalWidth, height: image.naturalHeight });
    }
    image.onload = () => finish();
    image.onerror = () => finish(new Error('이미지를 읽지 못했습니다. 손상되지 않은 PNG, JPEG, WebP 파일을 골라주세요.'));
    image.decoding = 'async';
    image.src = path;
  });
}

/** Adds up to `remaining` inputs and reports per-file failures without throwing. */
export async function loadLocalImages(files, options = {}) {
  const accepted = [];
  const errors = [];
  const requested = Number(options?.remaining ?? MAX_SOURCES);
  const remaining = Number.isFinite(requested) ? Math.max(0, Math.min(MAX_SOURCES, Math.floor(requested))) : MAX_SOURCES;
  let inputs;
  try { inputs = Array.from(files ?? []); }
  catch { return { accepted, errors: ['추가할 이미지 파일을 선택해주세요.'] }; }

  for (const file of inputs) {
    const name = filename(file);
    let path;
    try {
      if (accepted.length >= remaining) {
        errors.push(`${name}: 이미지는 최대 4장까지 사용할 수 있습니다. 기존 이미지를 지운 뒤 추가해주세요.`);
        continue;
      }
      const format = extensionFormat(name);
      if (!format) throw new Error('PNG, JPEG, WebP 파일만 사용할 수 있습니다.');
      const type = typeof file?.type === 'string' ? file.type.toLowerCase() : '';
      if (type && MIME_FORMAT.get(type) !== format) throw new Error('파일 확장자와 이미지 형식이 일치하지 않습니다. PNG, JPEG, WebP 원본을 골라주세요.');
      if (!Number.isFinite(file?.size) || file.size <= 0) throw new Error('비어 있거나 읽을 수 없는 파일입니다.');
      if (file.size > MAX_BYTES) throw new Error('파일 하나의 크기는 10MB 이하여야 합니다.');
      if (await signatureFormat(file) !== format) throw new Error('실제 이미지 형식을 확인하지 못했습니다. PNG, JPEG, WebP 원본을 골라주세요.');
      path = URL.createObjectURL(file);
      ownedUrls.add(path);
      const { width, height } = await decodeImage(path);
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error('이미지 크기를 읽지 못했습니다. 다른 파일을 골라주세요.');
      if (width * height > MAX_PIXELS) throw new Error('이미지는 4,000만 화소 이하여야 합니다. 크기를 줄여 다시 추가해주세요.');
      accepted.push({
        id: `U${String(nextId++).padStart(3, '0')}`,
        title: name, description: '직접 추가한 이미지', path,
        category: 'upload', local: true, width, height,
      });
    } catch (error) {
      if (path) releaseLocalImage({ local: true, path });
      errors.push(`${name}: ${error instanceof Error ? error.message : '이미지를 추가하지 못했습니다. 다른 파일로 시도해주세요.'}`);
    }
  }
  return { accepted, errors };
}

/** Only revoke object URLs created by this module; catalogue assets stay intact. */
export function releaseLocalImage(item) {
  if (!item?.local || typeof item.path !== 'string' || !item.path.startsWith('blob:') || !ownedUrls.has(item.path)) return false;
  URL.revokeObjectURL(item.path);
  ownedUrls.delete(item.path);
  return true;
}
