// Decoration layer for the eBay / Google-Video / LingsCars look.
// Purely visual: it reads the catalog and reuses the existing click handlers
// in app.js ([data-detail], [data-section-cat], [data-action]).
// Removing this file (and its <script> tag) leaves Finder/Maker working.
import { MEMES, CATEGORIES } from './catalog.js';

const $ = id => document.getElementById(id);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => [...a].sort(() => Math.random() - .5);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const label = m => (m.untitled ? m.id : m.title);

// LingsCars-style ad copy. Honest calls to action only — no fake prices or claims.
const AD_COPY = [
  ['짤 만들기 GAME!', '담고 · 오리고 · 붙이기', 'maker'],
  ['오늘의 짤', '지금 바로 크게 보기 ▶', 'detail'],
  ['말 대신 짤!', '내 상황에 맞는 짤 찾기', 'search'],
  ['무료!', '짤 담기는 언제나 공짜', 'detail'],
];
const BANNER_COPY = ['짤 대방출', '무료 담기', '지금 만들기', '오늘의 짤', '말 대신 짤', '새 짤 입고', '클릭!', '레전드 짤'];
const BANNER_BG = ['#ff3300', '#ffcc00', '#00aa44', '#0066ff', '#ff00aa', '#9900ff'];

function hotCats() {
  const host = $('hot-cats'); if (!host) return;
  host.innerHTML = CATEGORIES.filter(c => MEMES.some(m => m.category === c.id))
    .map(c => `<button data-section-cat="${esc(c.id)}">${esc(c.label)}</button>`).join('');
}
function featured() {
  const host = $('featured-links'); if (!host) return;
  const named = MEMES.filter(m => !m.untitled);
  host.innerHTML = shuffle(named.length ? named : MEMES).slice(0, 7)
    .map(m => `<button data-detail="${esc(m.id)}">${esc(label(m))}</button>`).join('');
}
function adBox(m, [big, small, kind], i) {
  const attr = kind === 'maker' ? 'data-action="maker"' : kind === 'search' ? 'data-action="search"' : `data-detail="${esc(m.id)}"`;
  return `<button class="ad-box ad-${i % 4}" tabindex="-1" ${attr}><b class="ad-big">${esc(big)}</b>`
    + `<img src="${esc(m.path)}" alt="" loading="lazy"><span class="ad-small">${esc(small)}</span><span class="ad-burst">${i % 2 ? 'NEW!' : 'GO!'}</span></button>`;
}
function adStack() {
  const host = $('ad-stack'); if (!host || !MEMES.length) return;
  const ms = shuffle(MEMES);
  host.innerHTML = AD_COPY.map((c, i) => adBox(ms[i % ms.length], c, i)).join('');
}
function sideAds() {
  const host = $('ads-right'); if (!host || !MEMES.length) return;
  host.innerHTML = shuffle(MEMES).slice(0, 3).map(m =>
    `<button class="ad" tabindex="-1" data-detail="${esc(m.id)}"><img src="${esc(m.path)}" alt="" loading="lazy"><span class="ad-id">${esc(label(m))}</span></button>`).join('');
}
function banner() {
  const host = $('ad-banner'); if (!host || !MEMES.length) return;
  const one = shuffle(MEMES).slice(0, 10).map((m, i) =>
    `<button class="banner" tabindex="-1" data-detail="${esc(m.id)}"><img src="${esc(m.path)}" alt="" loading="lazy"><b>${esc(BANNER_COPY[i % BANNER_COPY.length])}</b></button>`).join('');
  host.innerHTML = one + one; // doubled so the scroll loops seamlessly
  host.querySelectorAll('.banner').forEach((b, i) => b.style.setProperty('--bg', BANNER_BG[i % BANNER_BG.length]));
}
function stats() {
  const a = $('stat-memes'), b = $('stat-cats');
  if (a) a.textContent = MEMES.length.toLocaleString('ko-KR');
  if (b) b.textContent = CATEGORIES.filter(c => MEMES.some(m => m.category === c.id)).length;
}
function swapSideAd() {
  const all = document.querySelectorAll('#ads-right .ad'); if (!all.length) return;
  const el = pick([...all]); const m = pick(MEMES);
  el.classList.add('is-out');
  setTimeout(() => { el.dataset.detail = m.id; el.querySelector('img').src = m.path; el.querySelector('.ad-id').textContent = label(m); el.classList.remove('is-out'); }, 300);
}

let started = false;
function start() {
  if (started) return; started = true;
  hotCats(); featured(); adStack(); sideAds(); banner(); stats();
  if (!reduce) { setInterval(swapSideAd, 3000); setInterval(featured, 9000); }
}
const grid = $('meme-grid');
if (grid?.children.length) start();
else if (grid) new MutationObserver((_, o) => { if (grid.children.length) { o.disconnect(); setTimeout(start, 50); } }).observe(grid, { childList: true });
