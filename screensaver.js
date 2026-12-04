// Screensaver: after 3 minutes with no one at the screen, meme pop-up windows
// start appearing and keep appearing until they cover the whole screen.
// When someone comes back (moves the mouse, touches, types, scrolls), the
// windows above the middle line slide off to the right, the ones below slide
// off to the left, and the start page is shown again.
// Images are the original memes (never altered); the look comes from CSS.
// For testing, add ?idle=10 to the address to wait 10 seconds instead of 180.
import { MEMES } from './catalog.js';

const COPY = ['( what’s your situation today? )', '( this mood, right now? )', '( how was today? )', '( is this meme you today? )', '( still there? )', '( a meme instead of words )', '( same meme, different reply )'];
const MAX_WINDOWS = 220;      // oldest windows are recycled after this
const LEAVE_MS = 700;         // slide-away time
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];

export function initScreensaver({ onWake = () => {} } = {}) {
  const layer = document.getElementById('saver-layer');
  if (!layer) return { stop() {} };
  const param = Number(new URLSearchParams(location.search).get('idle'));
  const IDLE_MS = (param > 0 ? param : 180) * 1000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idleTimer = 0, spawnTimer = 0, active = false, leaving = false, count = 0;

  function spawn() {
    if (!active || !MEMES.length) return;
    const m = pick(MEMES);
    const win = document.createElement('div');
    win.className = 'meme-popup is-saver';
    const w = Math.round(rand(170, 300));
    win.innerHTML = `<div class="meme-popup-bar"><span>MEMEsARCHIVE.com</span><span class="meme-popup-x" aria-hidden="true">×</span></div>`
      + `<div class="meme-popup-body"><b class="meme-popup-copy">${esc(pick(COPY))}</b><img src="${esc(m.path)}" alt=""></div>`;
    win.style.setProperty('--w', `${w}px`);
    win.style.setProperty('--x', `${Math.round(rand(-w * 0.3, innerWidth - w * 0.7))}px`);
    win.style.setProperty('--y', `${Math.round(rand(-60, innerHeight - 120))}px`);
    win.style.setProperty('--tilt', `${rand(-3, 3).toFixed(1)}deg`);
    layer.appendChild(win);
    count += 1;
    const extra = layer.children.length - MAX_WINDOWS;
    for (let i = 0; i < extra; i++) layer.firstElementChild?.remove();
    // fast at first, then a steady stream once the screen is mostly covered
    const delay = count < 25 ? 700 - count * 20 : count < 120 ? 140 : 900;
    spawnTimer = setTimeout(spawn, delay);
  }

  function start() {
    if (active || leaving || document.hidden) return;
    active = true; count = 0;
    layer.replaceChildren();
    layer.hidden = false;
    document.documentElement.classList.add('saver-on');
    spawn();
  }

  function wake() {
    if (!active || leaving) return;
    active = false; leaving = true;
    clearTimeout(spawnTimer);
    onWake(); // the start page is ready underneath before the windows leave
    const mid = innerHeight / 2;
    for (const win of layer.children) {
      const r = win.getBoundingClientRect();
      win.classList.add(r.top + r.height / 2 < mid ? 'leave-right' : 'leave-left');
      win.style.setProperty('--delay', `${Math.round(rand(0, 160))}ms`);
    }
    setTimeout(() => {
      layer.replaceChildren(); layer.hidden = true; leaving = false;
      document.documentElement.classList.remove('saver-on');
      arm();
    }, reduce ? 0 : LEAVE_MS + 200);
  }

  function arm() { clearTimeout(idleTimer); idleTimer = setTimeout(start, IDLE_MS); }

  function activity() { if (active) wake(); else if (!leaving) arm(); }

  for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) {
    addEventListener(type, activity, { passive: true, capture: true });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) activity(); });
  arm();
  return { stop() { clearTimeout(idleTimer); clearTimeout(spawnTimer); active = false; layer.replaceChildren(); layer.hidden = true; } };
}
