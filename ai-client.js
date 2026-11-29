// Browser side of AI composition. Sends real image bytes (never blob: URLs) to
// this site's server, which forwards them to the configured image-edit API.
import { AI_LIMITS, SLOT_NAMES, SCENE_SUBJECT_ROLES, defaultRoleFor } from './ai-roles.js';

export class AiError extends Error {
  constructor({ code = 'error', message, retryable = false, retryAfter = null, status = 0 }) {
    super(message);
    this.code = code;
    this.retryable = retryable;
    this.retryAfter = retryAfter;
    this.status = status;
  }
}

/** API base from <meta name="jjaljip-api-base">; empty means same origin. */
export function apiBase(doc = globalThis.document) {
  const value = doc?.querySelector?.('meta[name="jjaljip-api-base"]')?.content?.trim() || '';
  return value.replace(/\/$/, '');
}

export const DEFAULT_OPTIONS = Object.freeze({ combine: 'scene', sceneAction: 'replace', template: 'auto', style: 'auto', target: '' });

/**
 * Recipe for up to maxSources sources in display order (base image first = A).
 * In keep-scene mode A is always the scene; others may only be character/object.
 */
export function aiRecipe(items, roles = {}, options = DEFAULT_OPTIONS) {
  const scene = options.combine === 'scene';
  return items.slice(0, AI_LIMITS.maxSources).map((item, index) => {
    let role = roles[item.id]?.role || defaultRoleFor(index, options);
    if (scene) role = index === 0 ? 'scene' : (SCENE_SUBJECT_ROLES.includes(role) ? role : 'character');
    return { slot: SLOT_NAMES[index], item, role, take: roles[item.id]?.take || '' };
  });
}

/** Everything that changes the generation request. Used to flag stale results. */
export function inputSignature({ recipe, intent, keep, change, situation, aspect, options = DEFAULT_OPTIONS }) {
  return JSON.stringify({
    s: recipe.map(r => [r.item.id, r.role, r.take.trim()]),
    i: intent.trim(), k: keep.trim(), c: change.trim(), t: (situation || '').trim(),
    // Keep-scene output follows the scene photo, so the frame ratio does not change the request.
    a: options.combine === 'scene' ? 'auto' : aspect,
    o: [options.combine, options.combine === 'scene' ? options.sceneAction : '', options.combine === 'new' ? options.template : '', options.style,
      options.combine === 'scene' && options.sceneAction === 'replace' ? (options.target || '').trim() : ''],
  });
}

export async function checkHealth({ fetchImpl = globalThis.fetch, base = apiBase(), timeoutMs = 6000 } = {}) {
  try {
    const response = await fetchImpl(`${base}/api/health`, { cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) return { reachable: false };
    const body = await response.json();
    return { reachable: true, ...body.ai, usage: body.usage || null };
  } catch {
    return { reachable: false };
  }
}

/** Draws a source into a canvas no larger than maxEdge and returns a JPEG blob. */
export async function prepareSourceImage(item, { maxEdge = AI_LIMITS.maxEdge, doc = globalThis.document } = {}) {
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new AiError({ code: 'source_load', message: `${item.id} 이미지를 읽지 못했어요. 다시 추가해 주세요.` }));
    img.src = item.path;
  });
  const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = doc.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // Transparent PNGs become white, not black.
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  if (!blob) throw new AiError({ code: 'source_encode', message: '이미지를 전송용으로 변환하지 못했어요.' });
  if (blob.size > AI_LIMITS.maxFileBytes) throw new AiError({ code: 'source_too_large', message: '이미지가 너무 커서 보낼 수 없어요.' });
  return blob;
}

export function buildMakeForm({ recipe, blobs, intent, keep, change, situation, aspect, options = DEFAULT_OPTIONS }) {
  const form = new FormData();
  form.append('consent', 'yes');
  form.append('sources', JSON.stringify(recipe.map(r => ({
    id: r.item.id,
    title: r.item.local ? '' : (r.item.title || ''),       // Upload file names stay on the device.
    description: r.item.local ? '' : (r.item.description || ''),
    role: r.role,
    take: r.take.trim(),
  }))));
  recipe.forEach((r, index) => form.append('image', blobs[index], `${r.slot.toLowerCase()}.jpg`));
  form.append('intent', intent.trim());
  form.append('keep', keep.trim());
  form.append('change', change.trim());
  form.append('situation', (situation || '').trim());
  form.append('aspect', aspect);
  form.append('combine', options.combine);
  form.append('style', options.style);
  if (options.combine === 'scene') {
    form.append('sceneAction', options.sceneAction);
    if (options.sceneAction === 'replace') form.append('target', (options.target || '').trim());
  } else {
    form.append('template', options.template);
  }
  return form;
}

export async function requestMake(form, { fetchImpl = globalThis.fetch, base = apiBase(), signal, accessCode = '' } = {}) {
  let response;
  try {
    response = await fetchImpl(`${base}/api/make`, {
      method: 'POST', body: form, signal,
      headers: accessCode ? { 'X-Access-Code': accessCode } : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw new AiError({ code: 'cancelled', message: '합성을 취소했어요.', retryable: true });
    throw new AiError({ code: 'network', message: 'AI 서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.', retryable: true });
  }
  let body = null;
  try { body = await response.json(); } catch { body = null; }
  if (!response.ok || !body?.ok) {
    const e = body?.error || {};
    throw new AiError({
      status: response.status,
      code: e.code || `http_${response.status}`,
      message: e.message || 'AI 합성에 실패했어요. 다시 시도해 주세요.',
      retryable: e.retryable ?? response.status >= 500,
      retryAfter: e.retryAfter || Number(response.headers.get?.('Retry-After')) || null,
    });
  }
  if (!body.image?.base64) throw new AiError({ code: 'empty_result', message: '결과 이미지가 비어 있어요. 다시 시도해 주세요.', retryable: true });
  return body;
}

export function base64ToBlob(base64, mime = 'image/png') {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** Human-readable generation method for the receipt. Mock is never called AI. */
export function generationLabel(g) {
  if (!g) return '브라우저 콜라주 (AI 생성 미사용)';
  if (g.mock) return '모의 응답 — 실제 AI 합성 아님 (흐름 시험용)';
  return `${g.providerLabel || g.provider} · ${g.model} · 품질 ${g.quality} · ${g.size}`;
}
