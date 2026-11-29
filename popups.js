// Pop-up "ad" windows: now and then a meme pops up in a small window on the
// start page and Finder, the way old web pages threw ads at visitors.
// The window only shows an original meme image (never altered) and opens its
// detail window when clicked. The look comes from the active design (CSS).
import { MEMES } from './catalog.js';

const COPY = ['오늘의 내 상황은?', '지금 이 기분?', '오늘 하루는?', '지금 내 마음은?', '이 짤, 오늘의 나?', '오늘의 나는?'];
const SCREENS = new Set(['home', 'finder']);
const MAX_OPEN = 3, LIFETIME = 15000;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rand = (a, b) => a + Math.random() * (b - a);

export function initPopups({ getScreen }) {
  const layer = document.getElementById('popup-layer');
  if (!layer) return { clear() {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0;

  function close(win) { win.classList.add('is-closing'); setTimeout(() => win.remove(), reduce ? 0 : 160); }
  function clear() { layer.querySelectorAll('.meme-popup').forEach(w => w.remove()); }

  function spawn() {
    if (!SCREENS.has(getScreen()) || document.hidden || document.querySelector('dialog[open]') || innerWidth < 760) return;
    if (!MEMES.length || layer.querySelectorAll('.meme-popup').length >= MAX_OPEN) return;
    const m = MEMES[Math.floor(Math.random() * MEMES.length)];
    const win = document.createElement('div');
    win.className = 'meme-popup';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', '오늘의 내 상황은?');
    win.innerHTML = `<div class="meme-popup-bar"><span></span><button type="button" class="meme-popup-x" aria-label="창 닫기">×</button></div>`
      + `<button type="button" class="meme-popup-body" data-detail="${esc(m.id)}"><b class="meme-popup-copy">${esc(COPY[Math.floor(Math.random() * COPY.length)])}</b>`
      + `<img src="${esc(m.path)}" alt="${esc(m.description || '짤')}"></button>`;
    const w = 210, h = 290;
    win.style.setProperty('--x', `${Math.round(rand(16, Math.max(17, innerWidth - w - 16)))}px`);
    win.style.setProperty('--y', `${Math.round(rand(90, Math.max(91, innerHeight - h - 16)))}px`);
    win.style.setProperty('--tilt', `${rand(-4, 4).toFixed(1)}deg`);
    layer.appendChild(win);
    setTimeout(() => { if (win.isConnected) close(win); }, LIFETIME);
  }

  function schedule(first = false) {
    clearTimeout(timer);
    timer = setTimeout(() => { spawn(); schedule(); }, first ? 3500 : rand(7000, 13000));
  }

  layer.addEventListener('click', e => {
    const win = e.target.closest('.meme-popup'); if (!win) return;
    if (e.target.closest('.meme-popup-x')) { e.stopPropagation(); close(win); return; }
    if (e.target.closest('.meme-popup-body')) setTimeout(() => win.remove(), 0); // app.js opens the detail window
  });

  // Drag a window by its title bar.
  layer.addEventListener('pointerdown', e => {
    const bar = e.target.closest('.meme-popup-bar'); if (!bar || e.target.closest('button')) return;
    const win = bar.parentElement, r = win.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    layer.appendChild(win); // bring to front
    bar.setPointerCapture(e.pointerId);
    const move = ev => { win.style.setProperty('--x', `${Math.round(ev.clientX - dx)}px`); win.style.setProperty('--y', `${Math.round(ev.clientY - dy)}px`); };
    const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
    bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
  });

  schedule(true);
  return { clear };
}
