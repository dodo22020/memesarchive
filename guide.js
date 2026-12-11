// How-to guide (the A5 printed guide, as a web page). It covers the screen right
// after the screensaver: the click that wakes the screen shows it, the next click
// (or key) closes it and the site is ready to use. Shown in the current language
// (EN / 한글 switch stays on top). Add ?guide to the address to open it for testing.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const COPY = {
  ko: {
    gbHead: '#01 Gamebook', gbTitle: '게임북 — 짤을 골라 보내는 책',
    gbLead: '5권 모두 대화 상대가 다릅니다. 이야기를 읽다가 보낼 짤을 직접 고르고, 고른 짤 아래 적힌 페이지로 넘어갑니다.',
    books: ['자격증 불합격한 친구에게', '잔소리 하는 엄마에게', '싸우고 난 다음 날 연인에게', '대타 공지가 올라온 단톡방에', '처음 보는 판매자에게'],
    steps: ['p.03부터 읽기 시작합니다.', '분홍 글씨의 선택지가 나오면 짤 하나를 고르고, 적힌 페이지(→ p.07)로 넘어갑니다.', '분홍빛이 덮인 짤은 방금 내가 보낸 짤입니다. 상대가 어떻게 읽었는지 다음 대화에서 확인할 수 있습니다.', '고른 짤에 따라 엔딩 A · B · C · D 중 하나에 도착합니다. 엔딩마다 픽셀 그림이 있습니다.', '다른 짤을 골라 다시 읽어 볼 수 있습니다. p.22에서 그 책에 쓰인 짤을 한눈에 볼 수 있습니다.'],
    common: '공통 짤', commonText: '다섯 권 모두에 나오는 짤 3장입니다. 상대가 바뀌면 같은 짤이 어떻게 다르게 읽히는지 비교해 볼 수 있습니다.',
    webHead: '#02 Website', webTitle: 'MEMEsARCHIVE.com — 이 화면에서 할 수 있는 것',
    chain: ['찾기', '만들기', '내가 가져가기', '저장하기', 'QR'],
    rows: [
      ['( 찾기 )', '상황이나 단어를 검색하거나, 분류 · 태그를 눌러 짤을 찾습니다. 짤을 누르면 태그가 보이고, 마음에 드는 짤을 4장까지 담을 수 있습니다.'],
      ['( 만들기 )', '담은 짤로 나만의 짤을 만듭니다. 배경을 고르고, 짤에서 오린 조각(스티커)을 붙여 크기 · 회전 · 좌우 반전을 바꾼 뒤, 문구를 넣고 ( 완성 )을 누릅니다.'],
      ['내가 가져가기 → 저장하기', '완성 화면에서 ‘내가 가져가기’를 고르고 ‘저장하기’를 누르면 QR 코드가 나타납니다. 휴대폰 카메라로 찍으면 만든 짤을 저장할 수 있습니다. 휴대폰이 아이맥과 같은 와이파이에 연결되어 있어야 합니다.'],
      ['( 커뮤니티 )', '‘만든 것들’ 또는 ‘원본’에서 짤을 골라 게시판에 붙이고, 끌어서 원하는 자리로 옮깁니다. 다른 관람객이 붙인 짤도 볼 수 있습니다.'],
      ['KOR / ENG', '첫 화면의 ( KOR / ENG ) 버튼으로 한글과 영어를 바꿀 수 있습니다.'],
    ],
    start: '화면을 누르면 시작합니다',
  },
  en: {
    gbHead: '#01 Gamebook', gbTitle: 'Gamebook — pick a meme, send it',
    gbLead: 'Each of the five books has a different person on the other side of the chat. Read the story, choose the meme you would send, and turn to the page written under it.',
    books: ['To a friend who failed the exam', 'To my nagging mom', 'To my partner, the day after', 'To the part-time group chat', 'To a seller I’ve never met'],
    steps: ['Start reading from p.03.', 'When a choice appears in pink, pick one meme and turn to the page given (→ p.07).', 'A meme covered in pink is the one you just sent. See how the other person read it in the next part of the chat.', 'Your picks lead to one of four endings, A · B · C · D. Each ending has a pixel picture.', 'Read again with other memes. Page 22 shows every meme used in the book.'],
    common: 'Shared memes', commonText: 'These three memes appear in all five books. Compare how the same meme reads differently when the person changes.',
    webHead: '#02 Website', webTitle: 'MEMEsARCHIVE.com — what you can do on this screen',
    chain: ['Finder', 'Maker', 'Keep it', 'Save', 'QR'],
    rows: [
      ['( Finder )', 'Search for a situation or a word, or tap a category or a tag. Tap a meme to see its tags; you can pick up to 4 memes.'],
      ['( Maker )', 'Make your own meme from the ones you picked. Choose a background, add pieces (stickers) cut from memes, change size, rotation and flip, add a caption and press ( Done ).'],
      ['Keep it → Save', 'On the finished screen, choose Keep it and press Save — a QR code appears. Scan it with your phone camera to save your meme. Your phone must be on the same Wi‑Fi as this iMac.'],
      ['( Community )', 'Pick a meme from ‘Made here’ or ‘Originals’, post it on the board and drag it anywhere. You can see memes other visitors posted, too.'],
      ['KOR / ENG', 'Switch between Korean and English with ( KOR / ENG ) on the start page.'],
    ],
    start: 'Tap anywhere to start',
  },
};
const COMMON = [['M043', './assets/M%20043%201.jpg'], ['M130', './assets/M%20130%201.jpg'], ['M143', './assets/M%20143%201.jpg']];

function block(lang) {
  const c = COPY[lang];
  return `<div class="guide-lang" data-guide-lang="${lang}" lang="${lang}">
    <section class="guide-col">
      <p class="guide-head">${esc(c.gbHead)}</p><h2 class="guide-title">${esc(c.gbTitle)}</h2>
      <p class="guide-lead">${esc(c.gbLead)}</p>
      <ol class="guide-books">${c.books.map((b, i) => `<li><span>${i + 1} / 5</span>${esc(b)}</li>`).join('')}</ol>
      <p class="guide-sub">how to read</p>
      <ol class="guide-steps">${c.steps.map((s, i) => `<li><span>0${i + 1}</span><p>${esc(s)}</p></li>`).join('')}</ol>
      <div class="guide-common"><div class="guide-common-imgs">${COMMON.map(([id, src]) => `<figure><img src="${src}" alt="" loading="lazy"><figcaption>${id}</figcaption></figure>`).join('')}</div>
        <div><b>${esc(c.common)}</b><p>${esc(c.commonText)}</p></div></div>
    </section>
    <section class="guide-col">
      <p class="guide-head">${esc(c.webHead)}</p><h2 class="guide-title">${esc(c.webTitle)}</h2>
      <p class="guide-chain">${c.chain.map((s, i) => `<span class="${i === c.chain.length - 1 ? 'is-ink' : ''}">${esc(s)}</span>`).join('<i>→</i>')}</p>
      <dl class="guide-rows">${c.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </section>
    <p class="guide-start">( ${esc(c.start)} )</p>
  </div>`;
}

export function initGuide() {
  const el = document.createElement('div');
  el.id = 'guide-layer'; el.className = 'guide-layer'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'How to use · 이용 방법');
  el.setAttribute('translate', 'no');
  el.innerHTML = `<div class="guide-inner"><p class="guide-top"><b>MEME</b><span></span><b class="guide-langs">( <button type="button" data-set-lang="ko" aria-pressed="false" lang="ko">KOR</button> / <button type="button" data-set-lang="en" aria-pressed="false" lang="en">ENG</button> )</b></p>${block('ko')}${block('en')}</div>`;
  document.body.appendChild(el);
  let shownAt = 0;
  const show = () => { el.hidden = false; shownAt = Date.now(); el.scrollTop = 0; document.documentElement.classList.add('guide-on'); };
  const hide = () => { el.hidden = true; document.documentElement.classList.remove('guide-on'); };
  // The click (or touch) that woke the screen must not close the guide straight away.
  el.addEventListener('click', e => { e.stopPropagation(); if (Date.now() - shownAt > 600) hide(); });
  document.addEventListener('keydown', e => { if (!el.hidden && ['Enter', ' ', 'Escape'].includes(e.key) && Date.now() - shownAt > 600) { e.preventDefault(); hide(); } });
  return { show, hide, isOpen: () => !el.hidden };
}
