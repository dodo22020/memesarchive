// Screensaver (after 3 minutes with no one at the screen)
// 1. The memes on the start page fade out slowly, one by one.
// 2. ( Finder ) ( Maker ) ( Community ) glide from where they sit to the centre.
// 3. Pop-up windows with representative memes open one by one in a loose
//    cascade down the middle of the screen.
// 4. After a short pause, many pop-ups open over the whole screen; each one
//    slowly fades into a solid magenta window until the screen is all magenta.
// 5. The three words fade in again in white on the magenta.
// When someone comes back (moves, touches, types, scrolls), the cover splits at
// the middle line — the top half slides off to the right, the bottom half to
// the left — and the start page is shown again.
// Images are the original memes (never altered); the look comes from CSS.
// For testing, add ?idle=10 (or #idle-10) to wait 10 seconds instead of 180.
import { MEMES } from './catalog.js';

const COPY = [
  'This project picks, combines and re-speaks ‘jjal’ — the images people talk in.',
  'What’s your situation today?', 'Is this meme you today?', 'Still there?',
  'A meme instead of words.', 'Same meme, different reply.', 'How was today?',
  'The same image says something different depending on who sends it.',
];
const FEATURED = 7;
const CASCADE = [0.22, -0.18, 0.04, 0.2, -0.12, 0.16, -0.04]; // sideways steps, as a share of the window width
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
const MENU = '<nav class="saver-menu"><span>( Finder )</span><span>( Maker )</span><span>( Community )</span></nav>';
const PILLS = ['.home-pill.is-find', '.home-pill.is-make', '.home-pill.is-board'];

export function initScreensaver({ onWake = () => {}, onStart = () => {}, onEnd = () => {}, holdMove = () => false } = {}) {
  const layer = document.getElementById('saver-layer');
  if (!layer) return { stop() {} };
  const param = Number(new URLSearchParams(location.search).get('idle')) || Number((location.hash.match(/idle-(\d+)/) || [])[1]);
  const IDLE_MS = (param > 0 ? param : 180) * 1000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = ms => (reduce ? 0 : ms);
  let idleTimer = 0, timers = [], pageAnims = [], active = false, leaving = false, stack = null;

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function popup({ x, y, w, copy, featured = false, tint = 0 }) {
    const m = pick(MEMES);
    const win = document.createElement('div');
    win.className = 'saver-pop' + (featured ? ' is-featured' : '');
    win.innerHTML = `<div class="saver-pop-head"><p>( ${esc(copy || pick(COPY))} )</p><span aria-hidden="true">×</span></div>`
      + `<div class="saver-pop-img"><img src="${esc(m.path)}" alt=""></div><i class="saver-pop-tint"></i>`;
    win.style.setProperty('--w', `${Math.round(w)}px`);
    win.style.setProperty('left', `${Math.round(x)}px`);
    win.style.setProperty('top', `${Math.round(y)}px`);
    stack.appendChild(win);
    win.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: T(featured ? 420 : 220), easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (tint) { // the window slowly fades into a solid magenta window
      win.querySelector('.saver-pop-tint').animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: T(tint), delay: T(260), easing: 'ease-in-out', fill: 'forwards' });
    }
  }

  // 1) memes fade out one by one
  function fadeMemes() {
    const items = shuffle([...document.querySelectorAll('.home-screen .home-floater')]);
    const step = items.length ? Math.min(70, 3600 / items.length) : 0;
    items.forEach((el, i) => pageAnims.push(el.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: T(800), delay: T(i * step), easing: 'ease-out', fill: 'forwards' })));
    return T(items.length * step + 800);
  }

  // 2) the three words glide from their place on the page to the centre
  function gatherWords() {
    const spans = [...layer.querySelectorAll('.saver-ground .saver-menu span')];
    spans.forEach((span, i) => {
      const pill = document.querySelector(PILLS[i]);
      const to = span.getBoundingClientRect();
      if (!pill || !to.width) return;
      const from = pill.getBoundingClientRect();
      const s = (parseFloat(getComputedStyle(pill, '::before').fontSize) || 60) / parseFloat(getComputedStyle(span).fontSize);
      const x = from.left + (from.width - to.width * s) / 2, y = from.top + (from.height - to.height * s) / 2;
      span.animate([{ transform: `translate(${x - to.left}px, ${y - to.top}px) scale(${s})` }, { transform: 'none' }],
        { duration: T(1300), easing: 'cubic-bezier(.65,0,.25,1)', fill: 'backwards' });
      pill.classList.add('saver-hide');
    });
    layer.querySelector('.saver-ground').classList.add('is-on');
  }

  // 3) featured windows: a loose cascade from the top of the screen to the bottom
  function featuredAt(i) {
    const w = Math.min(innerWidth * 0.42, 640), h = w * 0.5625 + 90;
    const x = innerWidth / 2 - w / 2 + CASCADE[i % CASCADE.length] * w;
    const y = innerHeight * 0.04 + i * (innerHeight * 1.06 - h) / (FEATURED - 1);
    return { x, y, w, copy: i === 0 ? COPY[0] : undefined, featured: true };
  }

  // 4) flood: spread over a jittered grid so the whole screen ends up covered
  function floodSpots() {
    const cols = Math.ceil(innerWidth / 260), rows = Math.ceil(innerHeight / 220), spots = [];
    for (let pass = 0; pass < 2; pass++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const w = rand(300, 460);
      spots.push({ w, x: (c + 0.5) * innerWidth / cols - w / 2 + rand(-60, 60), y: (r + 0.5) * innerHeight / rows - w * 0.45 + rand(-50, 50) });
    }
    return [...shuffle(spots.slice(0, spots.length / 2)), ...shuffle(spots.slice(spots.length / 2))];
  }

  function start() {
    if (active || leaving || document.hidden) return;
    active = true;
    onStart();
    layer.className = 'saver-layer';
    layer.innerHTML = `<div class="saver-paper"></div><div class="saver-ground">${MENU}</div><div class="saver-stack"></div><div class="saver-end">${MENU}</div>`;
    stack = layer.querySelector('.saver-stack');
    layer.hidden = false;
    document.documentElement.classList.add('saver-on');
    document.querySelectorAll('.meme-popup').forEach(w => w.remove());

    let t = fadeMemes() + T(200);
    later(() => {
      layer.querySelector('.saver-paper').animate([{ opacity: 0 }, { opacity: 1 }], { duration: T(600), fill: 'forwards' });
      gatherWords();
    }, t);
    t += T(1300) + T(1400);
    for (let i = 0; i < FEATURED; i++) { later(() => popup(featuredAt(i)), t); t += T(700); }
    t += T(2600);
    const spots = floodSpots();
    spots.forEach((spot, i) => {
      const k = i / spots.length;
      later(() => popup({ ...spot, tint: 1800 - k * 900 }), t);
      t += T(k < 0.15 ? 90 : 45);
    });
    t += T(2200);
    later(() => {
      layer.classList.add('is-magenta');
      const end = layer.querySelector('.saver-end');
      end.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T(500), fill: 'forwards' });
      end.querySelector('.saver-menu').animate([{ opacity: 0 }, { opacity: 1 }], { duration: T(1600), delay: T(600), easing: 'ease-out', fill: 'backwards' });
      later(() => stack.replaceChildren(), T(520));
      // 5 seconds after the three words are fully in: the how-to guide comes up and stays.
      later(() => onEnd(), T(500) + T(2200) + 5000);
    }, t);
  }

  function restorePage() {
    pageAnims.forEach(a => a.cancel()); pageAnims = [];
    document.querySelectorAll('.saver-hide').forEach(el => el.classList.remove('saver-hide'));
  }

  function wake() {
    if (!active || leaving) return;
    active = false; leaving = true;
    clearTimers();
    onWake(); // the start page is ready underneath before the cover leaves
    restorePage();
    const D = T(650);
    const mid = innerHeight / 2;
    if (layer.classList.contains('is-magenta')) {
      // split the magenta sheet into two halves
      const end = layer.querySelector('.saver-end');
      end.getAnimations({ subtree: true }).forEach(a => a.finish());
      [...layer.children].forEach(el => { if (el !== end) el.remove(); });
      const top = end.cloneNode(true); top.classList.add('half-top'); end.classList.add('half-bottom');
      layer.appendChild(top);
      if (D) {
        top.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100vw)' }], { duration: D, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
        end.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100vw)' }], { duration: D, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
      }
    } else {
      for (const sel of ['.saver-paper', '.saver-ground']) {
        const el = layer.querySelector(sel);
        el?.getAnimations({ subtree: true }).forEach(a => a.cancel());
        el?.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: D * 0.6, fill: 'forwards' });
      }
      for (const win of [...stack.children]) {
        const r = win.getBoundingClientRect();
        const dx = r.top + r.height / 2 < mid ? innerWidth - r.left + 40 : -(r.right + 40);
        if (D) win.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${Math.round(dx)}px)` }],
          { duration: D, delay: rand(0, 140), easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
      }
    }
    setTimeout(() => {
      layer.replaceChildren(); layer.hidden = true; layer.className = 'saver-layer'; leaving = false;
      document.documentElement.classList.remove('saver-on');
      arm();
    }, D + 220);
  }

  function arm() { clearTimeout(idleTimer); idleTimer = setTimeout(start, IDLE_MS); }
  function activity(e) {
    // While the guide is up, only a press / key / touch starts the site (moving the mouse does not).
    if (active && e && (e.type === 'pointermove' || e.type === 'wheel') && holdMove()) return;
    if (active) wake(); else if (!leaving) arm();
  }

  for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) {
    addEventListener(type, activity, { passive: true, capture: true });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) activity(); });
  arm();
  return { stop() { clearTimeout(idleTimer); clearTimers(); restorePage(); active = false; layer.replaceChildren(); layer.hidden = true; } };
}
