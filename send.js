// "보내기" — 완성한 나만의 상황언어를 보낼 곳 하나를 고른다 (전시용).
// 내가 가져가기 / 커뮤니티(게시판에 붙음). 고른 뒤에는 저장하기(QR로 휴대폰에 받기)만.

export const DESTS = Object.freeze([
  { id: 'keep', label: '내가 가져가기' },
  { id: 'community', label: '커뮤니티' },
]);

/** One choice, nothing to fill in. Pure (no DOM) so it can be tested. */
export function buildRecord({ dest, receiptId, memeIds = [], kind = '', now = new Date() }) {
  if (!DESTS.some(d => d.id === dest)) throw new Error('보낼 곳을 골라 주세요.');
  return {
    no: String(receiptId ?? '').trim().slice(0, 20), dest,
    // kept for the maker's own records (never shown on screen)
    memeIds: [...new Set(memeIds.filter(id => /^M\d{3}$/.test(id)))].slice(0, 4), kind, at: now.toISOString(),
  };
}

const pad = n => String(n).padStart(2, '0');
export function stampText(iso) { const d = new Date(iso); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }

// ---------- slip (출력지) : 80mm 감열지 = 576px 폭 ----------
const FONT = "'Apple SD Gothic Neo','Noto Sans KR','Noto Sans CJK KR','Malgun Gothic',sans-serif";
function wrapLines(ctx, text, width) {
  const out = []; let line = '';
  for (const ch of String(text)) { if (ctx.measureText(line + ch).width > width && line) { out.push(line); line = ch; } else line += ch; }
  if (line) out.push(line); return out;
}
export function renderSlip(rec, image) {
  const W = 576, M = 28, inner = W - M * 2;
  const c = document.createElement('canvas'); const ctx = c.getContext('2d');
  const imgH = image ? Math.round(inner * image.height / image.width) : 0;
  const ops = []; let y = 26;
  const text = (s, size, weight = 700, color = '#111', gap = 8) => { ctx.font = `${weight} ${size}px ${FONT}`; for (const l of wrapLines(ctx, s, inner)) { ops.push(['t', l, size, weight, color, M, y + size]); y += Math.round(size * 1.35); } y += gap; };
  const en = typeof document !== 'undefined' && document.documentElement.lang === 'en';
  const destLabel = en ? { keep: 'Keep it', community: 'Community' }[rec.dest] : DESTS.find(d => d.id === rec.dest).label;
  text(en ? 'My situational language' : '나만의 상황언어', 26, 900, '#111', 2); text(`${destLabel} · ${stampText(rec.at)}`, 18, 500, '#555', 12);
  if (image) { ops.push(['i', y]); y += imgH + 18; }
  y += 12;
  c.width = W; c.height = y; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, y); ctx.textBaseline = 'alphabetic';
  for (const op of ops) {
    if (op[0] === 't') { const [, s, size, weight, color, x, yy] = op; ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.fillText(s, x, yy); }
    else if (op[0] === 'i') { ctx.filter = 'grayscale(1) contrast(1.15)'; ctx.drawImage(image, M, op[1], inner, imgH); ctx.filter = 'none'; }
    else if (op[0] === 'box') { ctx.strokeStyle = '#bbb'; ctx.lineWidth = 2; for (let k = op[1] + 38; k < op[1] + op[2]; k += 38) { ctx.beginPath(); ctx.moveTo(M, k); ctx.lineTo(W - M, k); ctx.stroke(); } }
  }
  return c;
}

// ---------- DOM ----------
// Save → the image is handed to the exhibition server (iMac), which keeps it for a
// while and answers with a QR code. A phone on the same Wi‑Fi scans it to download.
// Without that server (e.g. static hosting) Save falls back to a normal download.
async function shareImage(canvas) {
  const s = Math.min(1, 1600 / Math.max(canvas.width, canvas.height));
  const c = document.createElement('canvas'); c.width = Math.round(canvas.width * s); c.height = Math.round(canvas.height * s);
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
  const res = await fetch('./api/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: c.toDataURL('image/png') }) });
  if (!res.ok) { const e = new Error('share_failed'); e.status = res.status; throw e; }
  return res.json(); // { url, qr }
}

export function initSend({ $, toast, getReceipt, downloadCanvas, onSent, onCommunity }) {
  const root = $('send-panel'); if (!root) return { reset() {} };
  let sent = null, busy = false, shared = null;
  root.innerHTML = `
    <div class="send-dests" role="group" aria-label="보낼 곳">${DESTS.map(d => `<button type="button" data-dest="${d.id}" aria-pressed="false">${d.label}</button>`).join('')}</div>
    <div class="send-actions" id="send-actions" hidden><button type="button" id="send-save">저장하기</button></div>
    <div class="send-qr" id="send-qr" hidden><div class="send-qr-code" id="send-qr-code"></div><div class="send-qr-text"><b>휴대폰 카메라로 QR을 찍어 저장하세요</b><p class="send-qr-hint">아이맥과 같은 와이파이에 연결되어 있어야 해요.</p><p class="send-qr-hint send-qr-url" id="send-qr-url"></p></div></div>`;
  const q = id => root.querySelector('#' + id);
  async function postToBoard(r) {
    const small = document.createElement('canvas'); const s = Math.min(1, 900 / Math.max(r.imageCanvas.width, r.imageCanvas.height));
    small.width = Math.round(r.imageCanvas.width * s); small.height = Math.round(r.imageCanvas.height * s); small.getContext('2d').drawImage(r.imageCanvas, 0, 0, small.width, small.height);
    const body = { image: small.toDataURL('image/jpeg', 0.85), text: '', x: Math.round(200 + Math.random() * 1700), y: Math.round(120 + Math.random() * 1100) };
    try {
      const res = await fetch('./api/community', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) return true;
      // 404/405/501: static hosting (e.g. GitHub Pages) with no exhibition server
      if (![404, 405, 501].includes(res.status)) return false;
    } catch { /* no exhibition server: keep it in this browser */ }
    try { const key = 'jjal-community-local'; const list = JSON.parse(localStorage.getItem(key) || '[]'); localStorage.setItem(key, JSON.stringify([{ ...body, id: String(Date.now()), createdAt: new Date().toISOString() }, ...list].slice(0, 60))); return true; } catch { return false; }
  }
  root.querySelector('.send-dests').addEventListener('click', async e => {
    const b = e.target.closest('[data-dest]'); const r = getReceipt(); if (!b || sent || busy || !r) return;
    busy = true;
    const rec = buildRecord({ dest: b.dataset.dest, receiptId: r.receiptId, memeIds: (r.items || []).map(i => i.id), kind: r.scene ? 'sticker' : r.generation?.ready ? 'ready' : r.generation ? 'ai' : 'collage' });
    root.querySelectorAll('[data-dest]').forEach(x => { x.setAttribute('aria-pressed', String(x === b)); x.disabled = x !== b; });
    let posted = false;
    if (rec.dest === 'community') { posted = await postToBoard(r); if (!posted) toast('커뮤니티에 붙이지 못했어요.'); }
    sent = rec; busy = false;
    root.classList.add('is-sent'); q('send-actions').hidden = false; onSent?.(rec);
    // Saved to Community: go straight to the board so the visitor sees it pinned there.
    if (posted) onCommunity?.(rec);
  });
  q('send-save').addEventListener('click', async () => {
    const r = getReceipt(); if (!r || busy) return;
    if (shared) { q('send-qr').hidden = false; return; }
    busy = true; const btn = q('send-save'); btn.disabled = true; const label = btn.textContent; btn.textContent = 'QR 만드는 중…';
    try {
      shared = await shareImage(r.imageCanvas);
      q('send-qr-code').innerHTML = shared.qr; q('send-qr-url').textContent = shared.url; q('send-qr').hidden = false;
      btn.hidden = true;
    } catch {
      // No exhibition server: save on this computer instead.
      downloadCanvas(r.imageCanvas, '나만의-상황언어.png'); toast('QR을 만들 수 없어 이 컴퓨터에 저장했어요.');
    } finally { busy = false; btn.disabled = false; btn.textContent = label; }
  });
  return {
    reset() {
      sent = null; busy = false; shared = null; root.classList.remove('is-sent'); q('send-actions').hidden = true;
      q('send-qr').hidden = true; q('send-qr-code').innerHTML = ''; q('send-qr-url').textContent = ''; q('send-save').hidden = false;
      root.querySelectorAll('[data-dest]').forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
    },
    isSent: () => !!sent,
  };
}
