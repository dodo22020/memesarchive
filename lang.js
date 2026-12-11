// Interface language for 3안 (the archive wall): English (default) or Korean.
// The page itself is written in Korean, with a few English-only labels.
// English: Korean interface text is swapped to English as it appears (DICT).
// Korean:  the English-only labels are swapped to Korean (KO), font = Noto Sans KR.
// Switching restores what was swapped before, so it works live without a reload.
// Hashtags and meme content stay as they are.
const DICT = {
  // header / home
  'About': 'About',
  // finder
  '전체': 'All', '방전된 날': 'Drained days', '미묘한 텐션': 'Subtle tension', '우리끼리 아는': 'Inside jokes', '분류 전': 'Unsorted',
  '보이는 것': 'What you see', '표정·몸짓': 'Faces & gestures', '물건·장면': 'Things & scenes', '상황 예시': 'Example situations',
  '강아지': 'Dogs', '고양이': 'Cats', '작은 동물': 'Small animals', '다른 동물': 'Other animals', '사람': 'People', '아이·아기': 'Kids & babies',
  '캐릭터·인형': 'Characters & dolls', '그림·이모지': 'Drawings & emoji', '우는': 'Crying', '놀람·비명': 'Shock & screams', '화남·짜증': 'Anger',
  '웃음·신남': 'Laughing', '멍·무표정': 'Blank stares', '의심·눈치': 'Side-eye', '뻗음·지침': 'Worn out', '셀카·클로즈업': 'Selfies & close-ups',
  '술·커피': 'Drinks & coffee', '휴대폰·컴퓨터': 'Phones & computers', '칼·도끼': 'Knives & axes', '신부·웨딩': 'Weddings', '드라마 장면': 'Drama scenes',
  '연결된 키워드가 없습니다. 아래에서 직접 고르거나 다른 단어로 찾아보세요.': 'No matching keywords. Pick below or try other words.',
  '만들기': 'Make',
  // detail
  '눌러서 같은 태그를 가진 다른 이미지 탐색하기': 'Tap a tag to explore other images with the same tag',
  '이 짤로 나만의 상황언어 만들기 ▶': 'Make my own with this ▶',
  // maker
  '스티커 합성': 'Sticker mix', '작가의 조합': "Artist's mixes", 'AI 합성': 'AI mix', '재료': 'Sources', '진열에서 추가': 'Add from the archive',
  '조각': 'Pieces', '담은 짤': 'Picked', '붙인 스티커': 'Stickers', '크기': 'Size', '회전': 'Rotate', '좌우 반전': 'Flip', '앞으로': 'Forward',
  '뒤로': 'Backward', '복제': 'Duplicate', '테두리': 'Outline', '떼기': 'Remove', '마무리': 'Finish', '문구': 'Caption', '완성': 'Done',
  '작가가 전시 전에 AI 도구로 만든 조합': 'Mixes the artist made with AI tools before the show',
  '배경 ✓': 'Base ✓', '배경으로': 'Set base', '기준 ✓': 'Base ✓', '기준으로': 'Use as base', '배경': 'Background', '사진': 'Photo',
  '불러오는 중': 'Loading', '불러오는 중…': 'Loading…', '이미지를 추가하면 여기에 나타납니다.': 'Add an image and it appears here.',
  '담은 짤에서 오린 조각이 아직 없어요. ‘전체’에서 골라보세요.': 'No pieces from your picked memes yet. Try ‘All’.',
  '짤을 담으면 그 짤에서 오린 조각이 여기에 모여요. ‘전체’에서도 고를 수 있어요.': 'Pieces cut from the memes you pick gather here. You can also pick from ‘All’.',
  '재료 추가': 'Add sources', '흰 테두리 켜기': 'Outline on', '흰 테두리 끄기': 'Outline off',
  '예: 커피를 들이부어도 정신이 안 돌아온다.': 'e.g. Still not awake after pouring in coffee.',
  '본문으로 건너뛰기': 'Skip to content', '상황 또는 이미지 키워드': 'Situation or image keyword', 'MEMEsARCHIVE 시작 페이지로': 'MEMEsARCHIVE home',
  '주 메뉴': 'Main menu', '디자인': 'Design', '검색과 설정': 'Search and settings', '분류': 'Categories', '담은 짤': 'Picked', '만들기 방식': 'How to make',
  '스티커 보기': 'Stickers', '미리보기': 'Preview', '보내기': 'Send', '보낼 곳': 'Where to send', '게시판 보드': 'Community board',
  '게시물 · 끌거나 화살표 키로 옮기기': 'Post · drag or use arrow keys to move', '확인': 'OK', '닫기': 'Close',
  // result / send
  '나만의 상황언어': 'My situational language', '내가 가져가기': 'Keep it', '교환일기': 'Exchange diary', '커뮤니티': 'Community',
  '출력하기': 'Print', '저장하기': 'Save', '처음으로': 'Start over',
  // community
  '붙이기': 'Post', '방금 만든 짤 붙이기': 'Post the one I just made',
  '만든 것들': 'Made here', '원본': 'Originals', '붙일 짤 목록': 'Memes to post', '관람객이 만든 짤': 'Made by a visitor',
  '아직 만든 짤이 없어요. Maker에서 만들어 보세요.': 'Nothing made yet. Try Maker.',
  'QR 만드는 중…': 'Making QR…', '휴대폰 카메라로 QR을 찍어 저장하세요': 'Scan the QR with your phone camera to save',
  '아이맥과 같은 와이파이에 연결되어 있어야 해요.': 'Your phone needs to be on the same Wi‑Fi as this iMac.',
  'QR을 만들 수 없어 이 컴퓨터에 저장했어요.': 'Could not make a QR, so it was saved on this computer.', '붙이는 중…': 'Posting…', '붙이지 못했어요.': 'Could not post.',
  // about
  '이 프로젝트는 이미지로 말하는 사람들의 언어, ‘짤’을 고르고 조합하며 다시 말해 보는 프로젝트입니다.': 'This project picks, combines and re‑speaks ‘jjal’ — the images people talk in.',
  '이미지로 소통하는 사람들에게서 시작되었습니다. 소통을 위해 고른 이미지는 또 다른 대화의 재료가 됩니다. Finder에서는 지금의 상황에 어울리는 표현을 고르고, Maker에서는 기존 이미지를 조합해 나의 상황에 맞는 표현을 찾아갑니다. 같은 이미지도 누가, 언제, 누구에게 보내느냐에 따라 다른 말이 됩니다. 지금 내가 보내는 이미지는 어떤 상황과 어떤 상대, 그리고 어떤 나를 담고 있나요?':
    'It began with people who talk in images. An image chosen to communicate becomes the material for another conversation. In Finder, pick an expression that fits the moment; in Maker, combine existing images to find one for your own situation. The same image says something different depending on who sends it, when, and to whom. What situation, which person, and which you does the image you send right now hold?',
  // toasts
  '상황이나 이미지 키워드를 적어주세요.': 'Type a situation or an image keyword.',
  '새로운 표현을 골라보세요.': 'Pick a new expression.',
  '배경을 고르거나 스티커를 하나 이상 붙여주세요.': 'Choose a background or add at least one sticker.',
  '붙였어요. 미리보기에서 끌어 옮기고, ↻ 로 크기·회전을 바꿔보세요.': 'Added. Drag it in the preview; use ↻ to resize and rotate.',
  '빈 배경을 깔았어요. 다른 짤에서 오린 대상을 붙여보세요.': 'Background set. Now add pieces cut from other memes.',
  '작가의 조합에서 하나 골라주세요.': "Pick one of the artist's mixes.",
  '먼저 한 장을 빼고 이 짤을 담아주세요.': 'Remove one first, then add this meme.',
  '한 번에 최대 4장까지 담을 수 있어요. 먼저 한 장을 빼주세요.': 'Up to 4 at a time. Remove one first.',
  '저장을 시작했어요.': 'Saving…', '게시판에 붙였어요.': 'Posted to the board.', '게시판에 붙였어요. 끌어서 원하는 자리로 옮겨보세요.': 'Pinned to the board. Drag it anywhere.', '위치를 저장하지 못했어요.': 'Could not save the position.',
  '커뮤니티에 붙이지 못했어요.': 'Could not post to Community.', '결과를 만들지 못했습니다. 다시 시도해 주세요.': 'Could not make the result. Please try again.',
  '오늘의 내 상황은?': 'How is your day?', '지금 이 기분?': 'This mood, right now?', '오늘 하루는?': 'Your day today?', '지금 내 마음은?': 'How do you feel?', '이 짤, 오늘의 나?': 'Is this meme you today?', '오늘의 나는?': 'You, today?',
};
const PATTERNS = [
  [/^(.+) 자세히 보기$/, 'View $1'], [/^선택 조각 (\d+)$/, 'Picked $1'], [/^(\d)번째 이미지 추가$/, 'Add image $1'],
  [/^조각 (\d+)개$/, '$1 pieces'], [/^(\d+)개 진열$/, '$1 on display'], [/^(\d+) \/ 4장$/, '$1 / 4'], [/^(\d+) \/ 4장 선택$/, '$1 / 4 picked'],
  [/^‘(.+)’ (\d+)장$/, '‘$1’ $2 memes'], [/^스티커는 (\d+)개까지예요\.$/, 'Up to $1 stickers.'], [/^스티커는 한 번에 (\d+)개까지 붙일 수 있어요\.$/, 'Up to $1 stickers at a time.'],
];

// English-only labels (in index.html, the screensaver, etc.) → Korean.
const KO = {
  'Finder': '찾기', 'Maker': '만들기', 'Community': '커뮤니티', 'About': '소개',
  'an interactive archive of': '짤', 'memes,': '개를 모은', 'the digital situational language': '디지털 상황언어 인터랙티브 아카이브',
  'Find your Meme →': '내 짤 찾기 →', 'Make your own →': '나만의 짤 만들기 →', 'Community →': '커뮤니티 →',
  'Search...': '검색...', 'GO!': '찾기', 'categorieS': '분류', 'tags': '태그',
  '( Finder )': '( 찾기 )', '( Maker )': '( 만들기 )', '( Community )': '( 커뮤니티 )',
  'This project picks, combines and re-speaks ‘jjal’ — the images people talk in.': '이미지로 말하는 사람들의 언어, ‘짤’을 고르고 조합해 다시 말해 보는 프로젝트입니다.',
  'What’s your situation today?': '오늘 당신의 상황은?', 'Is this meme you today?': '이 짤, 오늘의 나?', 'Still there?': '아직 거기 있나요?',
  'A meme instead of words.': '말 대신 짤 하나.', 'Same meme, different reply.': '같은 짤, 다른 대답.', 'How was today?': '오늘 하루 어땠나요?',
  'The same image says something different depending on who sends it.': '같은 이미지도 누가 보내느냐에 따라 다른 말이 됩니다.',
};
const KO_PATTERNS = [[/^Loading… \((\d+)\)$/, '더 보기 ($1)']];
const LANGS = { en: { dict: DICT, patterns: PATTERNS }, ko: { dict: KO, patterns: KO_PATTERNS } };
const LANG_KEY = 'jjal-lang';
let active = null, observer = null;
const swappedText = new Map(); // text node -> { orig, now }
const swappedAttr = new Map(); // element -> { [attr]: { orig, now } }

function tr(value) {
  if (!active) return null;
  const t = value.trim(); if (!t) return null;
  if (Object.prototype.hasOwnProperty.call(active.dict, t)) return value.replace(t, active.dict[t]);
  for (const [re, rep] of active.patterns) if (re.test(t)) return value.replace(t, t.replace(re, rep));
  return null;
}
function fixText(node) {
  if (node.parentElement?.closest('[data-no-translate]')) return;
  const cur = node.nodeValue, v = tr(cur); if (v === null || v === cur) return;
  const rec = swappedText.get(node);
  swappedText.set(node, { orig: rec && rec.now === cur ? rec.orig : cur, now: v });
  node.nodeValue = v;
}
function fixAttr(el, a) {
  if (el.closest?.('[data-no-translate]')) return;
  const cur = el.getAttribute?.(a); if (!cur) return;
  const v = tr(cur); if (v === null || v === cur) return;
  const recs = swappedAttr.get(el) || {}; const rec = recs[a];
  recs[a] = { orig: rec && rec.now === cur ? rec.orig : cur, now: v }; swappedAttr.set(el, recs);
  el.setAttribute(a, v);
}
const ATTRS = ['placeholder', 'title', 'aria-label', 'data-label'];
function walk(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) fixText(n);
  const els = root.querySelectorAll ? [root, ...root.querySelectorAll('[placeholder],[title],[aria-label],[data-label]')] : [];
  for (const el of els) for (const a of ATTRS) fixAttr(el, a);
}
function restore() {
  for (const [node, { orig, now }] of swappedText) if (node.isConnected && node.nodeValue === now) node.nodeValue = orig;
  for (const [el, recs] of swappedAttr) if (el.isConnected) for (const [a, { orig, now }] of Object.entries(recs)) if (el.getAttribute(a) === now) el.setAttribute(a, orig);
  swappedText.clear(); swappedAttr.clear();
}

export function savedLanguage() { try { return localStorage.getItem(LANG_KEY) === 'ko' ? 'ko' : 'en'; } catch { return 'en'; } }

/** Switch the interface language live ('en' | 'ko'). */
export function setLanguage(lang) {
  lang = lang === 'ko' ? 'ko' : 'en';
  if (observer && active === LANGS[lang]) return; // already on: nothing to redo (avoids flicker)
  observer?.disconnect(); observer = null; restore();
  active = LANGS[lang];
  document.documentElement.lang = lang; document.documentElement.dataset.lang = lang;
  walk(document.body);
  observer = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixAttr(m.target, m.attributeName);
      else m.addedNodes.forEach(n => { if (n.nodeType === 3) fixText(n); else if (n.nodeType === 1) walk(n); });
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
  document.querySelectorAll('[data-toggle-lang]').forEach(b => { b.dataset.cur = lang; });
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* storage blocked */ }
}
export function startEnglish() { setLanguage('en'); }

/** One toggle button ( KOR / ENG ): each click switches to the other language.
 *  Nothing changes on press, only on click, so the button never moves under the pointer. */
export function initLanguageSwitch() {
  if (initLanguageSwitch.done) return; initLanguageSwitch.done = true;
  document.getElementById('lang-switch')?.remove();
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toggle-lang],[data-set-lang]'); if (!t) return;
    e.stopPropagation(); e.preventDefault();
    const cur = document.documentElement.dataset.lang === 'ko' ? 'ko' : 'en';
    setLanguage(t.hasAttribute('data-toggle-lang') ? (cur === 'ko' ? 'en' : 'ko') : t.dataset.setLang);
  }, true);
}
