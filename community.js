// Community board (browser side). Posts go to /api/community on the exhibition
// server so every device sees the same board. Posts sit freely on a large board
// (like stickies on FigJam): drag a post to move it; the position is saved for
// everyone. Without that API (plain static hosting) everything stays in this browser.
import { MEMES } from './catalog.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LOCAL_KEY = 'jjal-community-local';
const BOARD_W = 2400, BOARD_H = 1600, CARD_W = 220; // keep in step with server/community.js
const clamp = (x, y) => ({ x: Math.round(Math.min(Math.max(x, 0), BOARD_W - CARD_W)), y: Math.round(Math.min(Math.max(y, 0), BOARD_H - 120)) });
const pad = n => String(n).padStart(2, '0');
export function formatStamp(iso) {
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Memes made in Maker on this computer, newest first, for the "만든 것들" list.
const MADE_KEY = 'jjal-made', MADE_MAX = 24;
export function readMade() { try { return JSON.parse(localStorage.getItem(MADE_KEY) || '[]'); } catch { return []; } }
export function rememberMade(canvas) {
  if (!canvas) return;
  try {
    const max = 700, scale = Math.min(1, max / Math.max(canvas.width, canvas.height));
    const c = document.createElement('canvas'); c.width = Math.round(canvas.width * scale); c.height = Math.round(canvas.height * scale);
    c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
    const image = c.toDataURL('image/jpeg', 0.85);
    const list = readMade().filter(m => m.image !== image);
    let next = [{ id: String(Date.now()), image }, ...list].slice(0, MADE_MAX);
    // If storage is full, drop the oldest until it fits.
    while (next.length) { try { localStorage.setItem(MADE_KEY, JSON.stringify(next)); break; } catch { next = next.slice(0, -1); } }
  } catch { /* canvas or storage blocked */ }
}

export function initCommunity({ toast, showScreen, getResultCanvas }) {
  let mode = 'server';
  let draft = null; // { memeId } | { image }
  const memePath = id => MEMES.find(m => m.id === id)?.path;

  function readLocal() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch { return []; } }
  function writeLocal(list) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 60))); } catch { /* storage full or blocked */ } }

  // Positions kept on this computer when the server can't store a move
  // (for example an older server that is still running without the move route).
  const SPOT_KEY = 'jjal-community-spots';
  function readSpots() { try { return JSON.parse(localStorage.getItem(SPOT_KEY) || '{}'); } catch { return {}; } }
  function writeSpot(id, pos) { try { const s = readSpots(); if (pos) s[id] = pos; else delete s[id]; localStorage.setItem(SPOT_KEY, JSON.stringify(s)); } catch { /* storage blocked */ } }
  function withSavedSpots(list) { const s = readSpots(); return list.map(p => (s[p.id] ? { ...p, ...s[p.id] } : p)); }

  async function fetchPosts() {
    if (mode === 'server') {
      try {
        const res = await fetch('./api/community', { headers: { Accept: 'application/json' } });
        if (res.ok) return withSavedSpots((await res.json()).posts || []);
        if ([404, 405, 501].includes(res.status)) mode = 'local';
      } catch { mode = 'local'; }
    }
    return readLocal();
  }

  // Old posts (from before the board) have no position: lay them out in rows.
  const fallbackPos = i => ({ x: 40 + (i % 8) * 270, y: 40 + Math.floor(i / 8) * 330 });
  let posts = [], dragging = false, topZ = 1, pollTimer = 0;

  function postHtml(p, i) {
    const src = p.memeId ? memePath(p.memeId) : p.image;
    if (!src) return '';
    const pos = Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : fallbackPos(i);
    const img = `<img src="${esc(src)}" alt="${p.memeId ? '짤' : '관람객이 만든 짤'}" loading="lazy" draggable="false">`;
    return `<li class="board-post" tabindex="0" data-post="${esc(p.id)}" data-x="${pos.x}" data-y="${pos.y}" aria-label="게시물 · 끌거나 화살표 키로 옮기기">`
      + `<div class="post-image">${p.memeId ? `<button class="post-open" data-detail="${esc(p.memeId)}" tabindex="-1">${img}</button>` : img}</div>`
      + `</li>`;
  }
  function place(li) { li.style.setProperty('--x', `${li.dataset.x}px`); li.style.setProperty('--y', `${li.dataset.y}px`); }

  async function render() {
    if (dragging) return;
    posts = await fetchPosts();
    const ordered = [...posts].reverse(); // oldest first, so newer posts sit on top
    $('board-list').innerHTML = ordered.length ? ordered.map(postHtml).join('') : '';
    $('board-list').querySelectorAll('.board-post').forEach(place);
    if ($('board-count')) $('board-count').textContent = '';
  }

  async function savePosition(id, x, y) {
    const pos = clamp(x, y);
    if (mode === 'server') {
      try {
        const res = await fetch('./api/community/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...pos }) });
        if (res.ok) { writeSpot(id, null); return; }
        const err = await res.json().catch(() => ({}));
        const known = posts.some(p => p.id === id);
        // The post exists but the server could not take the move: keep it here instead of showing an error.
        if (known && res.status !== 429) { writeSpot(id, pos); return; }
        toast(err.error?.message || err.message || '위치를 저장하지 못했어요.');
        if (res.status === 404) render();
      } catch { writeSpot(id, pos); }
    }
    if (mode === 'local') writeLocal(readLocal().map(p => (p.id === id ? { ...p, ...pos } : p)));
  }

  // Drag a post: pointer drag (with a small threshold so a plain click still opens the meme).
  $('board-list').addEventListener('pointerdown', e => {
    const li = e.target.closest('.board-post'); if (!li || e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY, ox = Number(li.dataset.x), oy = Number(li.dataset.y);
    let moved = false;
    li.style.setProperty('--z', String(++topZ));
    const move = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; dragging = true; li.classList.add('is-dragging'); li.setPointerCapture(e.pointerId); }
      const p = clamp(ox + dx, oy + dy); li.dataset.x = p.x; li.dataset.y = p.y; place(li);
    };
    const up = () => {
      li.removeEventListener('pointermove', move); li.removeEventListener('pointerup', up); li.removeEventListener('pointercancel', up);
      if (!moved) return;
      li.classList.remove('is-dragging'); dragging = false;
      li.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
      savePosition(li.dataset.post, Number(li.dataset.x), Number(li.dataset.y));
    };
    li.addEventListener('pointermove', move); li.addEventListener('pointerup', up); li.addEventListener('pointercancel', up);
  });
  // Keyboard: arrow keys move the focused post (Shift = bigger steps), Enter opens the meme.
  $('board-list').addEventListener('keydown', e => {
    const li = e.target.closest('.board-post'); if (!li) return;
    if (e.key === 'Enter') { li.querySelector('.post-open')?.click(); return; }
    const step = e.shiftKey ? 80 : 20, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    const p = clamp(Number(li.dataset.x) + d[0], Number(li.dataset.y) + d[1]); li.dataset.x = p.x; li.dataset.y = p.y; place(li);
    clearTimeout(li._save); li._save = setTimeout(() => savePosition(li.dataset.post, p.x, p.y), 400);
  });

  // A new post lands in the middle of what is on screen now.
  function dropPoint() {
    const view = $('main');
    const x = view.scrollLeft + view.clientWidth / 2 - CARD_W / 2 + (Math.random() * 120 - 60);
    const y = view.scrollTop + view.clientHeight / 2 - 150 + (Math.random() * 120 - 60);
    return clamp(x, y);
  }

  function setDraft(next, label) {
    draft = next;
    const src = next?.memeId ? memePath(next.memeId) : next?.image;
    $('compose-preview').innerHTML = src ? `<img src="${esc(src)}" alt="${esc(label || '붙일 짤')}">` : '';
    $('compose-submit').disabled = !draft;
    document.querySelectorAll('#compose-strip button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick ? b.dataset.pick === next?.memeId : b.dataset.made === next?.madeId)));
  }

  // Two lists to pick from: what visitors made here (만든 것들) and the archive originals (원본).
  let list = 'made';
  function renderStrip() {
    document.querySelectorAll('#compose-tabs [data-list]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.list === list)));
    if (list === 'made') {
      const made = readMade();
      $('compose-strip').innerHTML = made.length
        ? made.map(m => `<button type="button" data-made="${esc(m.id)}" aria-pressed="${draft?.madeId === m.id}" draggable="true"><img src="${esc(m.image)}" alt="관람객이 만든 짤" loading="lazy"></button>`).join('')
        : '<p class="note compose-empty">아직 만든 짤이 없어요. Maker에서 만들어 보세요.</p>';
    } else {
      $('compose-strip').innerHTML = MEMES.map(m => `<button type="button" data-pick="${esc(m.id)}" aria-pressed="${draft?.memeId === m.id}" title="" draggable="true"><img src="${esc(m.path)}" alt="${esc(m.description || '짤')}" loading="lazy"></button>`).join('');
    }
  }
  const madeById = id => readMade().find(m => m.id === id);

  function resultDataUrl() {
    const canvas = getResultCanvas(); if (!canvas) return null;
    const max = 900, scale = Math.min(1, max / Math.max(canvas.width, canvas.height));
    const c = document.createElement('canvas');
    c.width = Math.round(canvas.width * scale); c.height = Math.round(canvas.height * scale);
    c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  }

  async function submit(e) {
    e.preventDefault(); if (!draft) return;
    const { madeId, ...body } = draft;
    await post({ ...body, text: '', ...dropPoint() });
  }

  // Attach a meme anywhere: drag it from the strip (or the preview) and drop it on the board.
  async function post(body) {
    $('compose-submit').disabled = true; $('compose-status').textContent = '붙이는 중…';
    try {
      if (mode === 'server') {
        const res = await fetch('./api/community', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if ([404, 405, 501].includes(res.status)) mode = 'local';
        else if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error?.message || err.message || '붙이지 못했어요.'); }
      }
      if (mode === 'local') writeLocal([{ ...body, text: body.text.trim().slice(0, 200), id: String(Date.now()), createdAt: new Date().toISOString() }, ...readLocal()]);
      setDraft(null); $('compose-status').textContent = '';
      toast('게시판에 붙였어요.');
      await render();
    } catch (error) {
      $('compose-status').textContent = error.message; $('compose-submit').disabled = false;
    }
  }

  function open() {
    if (readMade().length === 0 && list === 'made' && !open.seen) list = 'original';
    open.seen = true;
    renderStrip();
    render();
    // See other visitors' posts and moves while the board is open.
    clearInterval(pollTimer);
    pollTimer = setInterval(() => { if ($('community-screen').hidden) clearInterval(pollTimer); else if (!document.hidden && !$('board-list').contains(document.activeElement)) render(); }, 10000);
  }

  $('board-form').addEventListener('submit', submit);
  $('compose-strip').addEventListener('dragstart', e => {
    const b = e.target.closest('[data-pick],[data-made]'); if (!b) return;
    const data = b.dataset.pick ? { memeId: b.dataset.pick } : { image: madeById(b.dataset.made)?.image };
    if (!data.memeId && !data.image) { e.preventDefault(); return; }
    e.dataTransfer.setData('text/x-jjal', JSON.stringify(data)); e.dataTransfer.effectAllowed = 'copy';
  });
  $('compose-tabs').addEventListener('click', e => { const b = e.target.closest('[data-list]'); if (b && b.dataset.list !== list) { list = b.dataset.list; renderStrip(); } });
  $('compose-preview').addEventListener('dragstart', e => { if (!draft) { e.preventDefault(); return; } e.dataTransfer.setData('text/x-jjal', JSON.stringify(draft)); e.dataTransfer.effectAllowed = 'copy'; });
  const boardArea = $('board-canvas');
  boardArea.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('text/x-jjal')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; boardArea.classList.add('is-drop'); } });
  boardArea.addEventListener('dragleave', e => { if (!boardArea.contains(e.relatedTarget)) boardArea.classList.remove('is-drop'); });
  boardArea.addEventListener('drop', e => {
    boardArea.classList.remove('is-drop');
    let data; try { data = JSON.parse(e.dataTransfer.getData('text/x-jjal')); } catch { return; }
    if (!data?.memeId && !data?.image) return;
    delete data.madeId;
    e.preventDefault();
    const r = $('board-list').getBoundingClientRect();
    post({ ...data, text: '', ...clamp(e.clientX - r.left - CARD_W / 2, e.clientY - r.top - 80) });
  });
  $('compose-strip').addEventListener('click', e => {
    const b = e.target.closest('[data-pick],[data-made]'); if (!b) return;
    if (b.dataset.pick) { setDraft({ memeId: b.dataset.pick }, b.title); return; }
    const m = madeById(b.dataset.made); if (m) setDraft({ image: m.image, madeId: m.id }, '관람객이 만든 짤');
  });
  $('post-result')?.addEventListener('click', () => {
    const image = resultDataUrl(); if (!image) return;
    list = 'made'; showScreen('community'); setDraft({ image }, '방금 만든 짤');
  });
  return { open };
}
