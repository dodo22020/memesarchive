// Artist-supplied stickers and ready-made images (see dist/stickers, dist/ready-made).
// The Node server lists the folders live; static hosting falls back to library.json.
import { apiBase } from './ai-client.js';

export async function loadLibrary({ fetchImpl = globalThis.fetch, base = apiBase() } = {}) {
  for (const url of [`${base}/api/library`, './library.json']) {
    try {
      const response = await fetchImpl(url, { cache: 'no-store' });
      if (!response.ok) continue;
      const body = await response.json();
      if (Array.isArray(body?.stickers)) return { memes: body.memes || [], stickers: body.stickers, readyMade: body.readyMade || [], source: url.includes('/api/') ? 'server' : 'file' };
    } catch { /* try the next source */ }
  }
  return { memes: [], stickers: [], readyMade: [], source: 'none' };
}
