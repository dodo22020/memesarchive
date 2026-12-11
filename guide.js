// How-to guide (onboarding), Korean only. It is the last screen of the screensaver:
// 5 seconds after the magenta screen with the three words, it comes up and stays
// until someone presses the screen (or a key). Add ?guide to the address to open it for testing.
const A = n => `./assets/M%20${n}%201.jpg`;
const PX = ['0110011001100110', '1001011001101001', '0000111111110000', '1111100110011111'];
const step = (n, vis, title, desc) => `<li class="og-step"><span class="og-num">${n}</span><div class="og-vis">${vis}</div><b class="og-t">${title}</b><p class="og-d">${desc}</p></li>`;
const GAMEBOOK = [
  step(1, `<div class="og-books">${[1, 2, 3, 4, 5].map(i => `<i class="${i === 2 ? 'on' : ''}">${i}</i>`).join('')}</div>`, '책 한 권 고르기', '권마다 대화 상대가 다릅니다.'),
  step(2, '<div class="og-page"><small>p.03</small><i></i><i class="me"></i><i class="s"></i></div>', 'p.03부터 읽기', '이야기 속 대화를 따라갑니다.'),
  step(3, `<div class="og-choice"><figure class="on"><img src="${A('043')}" alt=""><figcaption>→ p.07</figcaption></figure><figure><img src="${A('130')}" alt=""><figcaption>→ p.11</figcaption></figure></div>`, '보낼 짤 고르기', '고른 짤 아래 적힌 페이지로 넘어갑니다.'),
  step(4, `<div class="og-ends">${PX.map((p, k) => `<div><b>${'ABCD'[k]}</b><span class="og-px">${[...p].map(c => `<i class="${c === '1' ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div>`, '엔딩 A–D 보기', '고른 짤에 따라 결말이 달라집니다.'),
];
const WEBSITE = [
  step(1, `<div class="og-grid">${['069', '024', '070', '041', '033', '043'].map((n, i) => `<img class="${i === 1 || i === 4 ? 'on' : ''}" src="${A(n)}" alt="">`).join('')}</div>`, '짤 찾기', '첫 화면 ( 찾기 )에서 검색하거나 태그를 눌러 찾고, 4장까지 담습니다.'),
  step(2, '<div class="og-maker"><img src="./stickers/_temp/M%20001%202.jpg" alt="" style="left:12%;top:14%;width:40%;transform:rotate(-6deg)"><img src="./stickers/_temp/M%20007%202.jpg" alt="" style="right:10%;top:8%;width:40%;transform:rotate(6deg)"><span>문구</span></div>', '짤 만들기', '( 만들기 )에서 짤의 조각을 붙이고 문구를 넣어 완성합니다.'),
  step(3, `<div class="og-board">${['024', '041', '033', '070'].map((n, i) => `<img src="${A(n)}" alt="" style="left:${6 + i * 22}%;top:${12 + (i % 2) * 34}%;transform:rotate(${[6, -4, 2, -7][i]}deg)">`).join('')}</div>`, '게시판에 붙이기', '( 커뮤니티 )에서 만든 짤이나 원본을 붙이고, 끌어서 옮깁니다.'),
];
const HTML = `<div class="og">
  <h1 class="og-title g-mono">( guide )</h1>
  <p class="og-intro">처음이라면 테이블 위의 게임북과 이 화면, 두 가지를 차례로 즐길 수 있습니다.</p>
  <div class="og-cols">
    <section class="og-panel">
      <header><h2 class="g-mono">#01 Gamebook</h2><span>짤을 골라 보내는 책</span></header>
      <p class="og-where"><em>테이블 위</em>게임북 5권</p>
      <ol class="og-steps n4">${GAMEBOOK.join('')}</ol>
      <p class="og-tip"><em class="g-mono">TIP</em>공통 짤 3장이 다섯 권 모두에 나옵니다 ${['043', '130', '143'].map(n => `<img src="${A(n)}" alt="">`).join('')} 상대마다 다르게 읽힙니다</p>
    </section>
    <section class="og-panel">
      <header><h2 class="g-mono">#02 Website</h2><span>MEMEsARCHIVE.com</span></header>
      <p class="og-where"><em>이 화면</em>아이맥에서 직접 해 보기</p>
      <ol class="og-steps n3">${WEBSITE.join('')}</ol>
      <p class="og-tip"><em class="g-mono">TIP</em>언어는 첫 화면 <span class="og-k">( KOR / ENG )</span> 버튼에서 전환 가능합니다.</p>
    </section>
  </div>
  <p class="og-cta">( 화면을 누르면 시작합니다 )<small>Tap anywhere to start</small></p>
</div>`;

export function initGuide() {
  const el = document.createElement('div');
  el.id = 'guide-layer'; el.className = 'guide-layer'; el.hidden = true;
  el.lang = 'ko'; el.setAttribute('data-no-translate', ''); el.setAttribute('translate', 'no');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '이용 안내');
  el.innerHTML = HTML;
  document.body.appendChild(el);
  let swallowUntil = 0;
  const show = () => { el.hidden = false; el.scrollTop = 0; document.documentElement.classList.add('guide-on'); };
  const hide = ({ swallow = false } = {}) => {
    const was = !el.hidden;
    el.hidden = true; document.documentElement.classList.remove('guide-on');
    // The press that closed the guide must not also click whatever is underneath.
    if (was && swallow) swallowUntil = Date.now() + 700;
  };
  addEventListener('click', e => { if (Date.now() < swallowUntil) { e.stopPropagation(); e.preventDefault(); } }, true);
  el.addEventListener('click', () => hide()); // opened with ?guide (outside the screensaver)
  return { show, hide, isOpen: () => !el.hidden };
}
