import { MEMES, CATEGORIES, EXAMPLES, GROUPS, findMemes, applyAssetList, matchesCategory, groupLabel, popularTags } from './catalog.js';
import { preparePiece, knownPiece, remember } from './pieces.js';
import { renderComposition, renderReceipt, downloadCanvas, releaseImageCache, getStickerGeometry, TONE_NAMES } from './composer.js';
import { loadLocalImages, releaseLocalImage } from './intake.js';
import { AI_LIMITS, AI_ROLES, roleById, COMBINE_MODES, SCENE_ACTIONS, AI_TEMPLATES, AI_STYLES, SCENE_SUBJECT_ROLES, templateById, styleById, modeById, sceneActionById } from './ai-roles.js';
import { loadLibrary } from './library.js';
import { initCommunity, rememberMade } from './community.js';
import { initSend } from './send.js';
import { initPopups } from './popups.js';
import { initScreensaver } from './screensaver.js';
import { initGuide } from './guide.js';
import { setLanguage, savedLanguage, initLanguageSwitch } from './lang.js';
import { attachStickerEditor } from './sticker-editor.js';
import { DEFAULT_OPTIONS, aiRecipe, inputSignature, checkHealth, prepareSourceImage, buildMakeForm, requestMake, base64ToBlob, generationLabel } from './ai-client.js';
// The meme list comes from the files actually in dist/assets (falls back to the drafted 27).
const bootLibrary=await loadLibrary().catch(()=>null);
if(bootLibrary?.memes?.length)applyAssetList(bootLibrary.memes);

const $=id=>document.getElementById(id);
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={readyId:null,mode:'sticker',roles:{},aiOpts:{...DEFAULT_OPTIONS},consent:false,accessCode:'',screen:'finder',query:'',category:'all',visibleCount:48,situation:'',items:[],baseId:null,layout:'grid',aspect:'square',tone:'paper',caption:'',intent:'',keep:'',change:'',receipt:null,detailId:null};
const localItems=new Map();
const ai={status:'idle',result:null,error:null,controller:null,timer:null,startedAt:0,health:null,healthPromise:null,notice:''};
let previewRevision=0,previewReady=false,captionTimer,toastTimer,intakeRevision=0,intakeBusy=false;
const categoryName=id=>CATEGORIES.find(c=>c.id===id)?.label||groupLabel(id)||'내 이미지';
const isSelected=id=>state.items.some(item=>item.id===id);
const selectedItems=()=>{const base=state.items.find(i=>i.id===state.baseId);return base?[base,...state.items.filter(i=>i.id!==base.id)]:[...state.items];};
const feedbackDefault='이 화면에서만 유지되며 연구 데이터로 전송되지 않습니다.';

function toast(message){const host=document.querySelector('dialog[open]')||document.body;if($('toast').parentElement!==host)host.appendChild($('toast'));clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>{$('toast').hidden=true;},4400);}
function showScreen(screen){state.screen=screen;document.documentElement.dataset.screen=screen;document.querySelectorAll('[data-screen]').forEach(el=>el.hidden=el.dataset.screen!==screen);document.querySelectorAll('.nav-link').forEach(el=>el.classList.toggle('active',screen!=='home'&&el.dataset.action===(screen==='finder'?'finder':screen==='community'?'community':'maker')));if(screen==='community')community?.open();if(screen!=='home'&&screen!=='finder')popups?.clear();if(screen==='home')renderHome();renderTray();$('main').focus({preventScroll:true});$('main').scrollTop=0;document.querySelector('.side-panel').scrollTop=0;window.scrollTo({top:0,behavior:'auto'});}
// Start page: scattered original memes around the headline (BannerDepot home).
const HOME_SPOTS=[[6,12,150,-4],[70,6,170,3],[86,30,130,-6],[3,40,120,5],[4,70,170,-3],[36,78,140,4],[66,74,150,-5],[86,58,120,6],[46,4,110,2]];
function renderHome(){
  $('home-count').textContent=MEMES.length.toLocaleString('ko-KR');
  const skin=document.documentElement.dataset.skin,wall=skin==='wall',pile=skin==='flyer';const pool=[...MEMES].sort(()=>Math.random()-.5).slice(0,wall?MEMES.length:pile?36:HOME_SPOTS.length);
  $('home-floaters').innerHTML=pool.map(m=>`<span class="home-floater" aria-hidden="true">${sourceImage(m,'loading="lazy" draggable="false"')}</span>`).join('');
  [...$('home-floaters').children].forEach((el,i)=>{const spot=pile?[Math.random()*92-4,Math.random()*88-4,90+Math.random()*120,Math.random()*30-15]:HOME_SPOTS[i];if(!spot)return;const [x,y,w,r]=spot;el.style.setProperty('--x',`${x}%`);el.style.setProperty('--y',`${y}%`);el.style.setProperty('--w',`${w}px`);el.style.setProperty('--r',`${r}deg`);el.style.setProperty('--d',`${(i%4)*-1.7}s`);});
}
// Design switch (start page): each extra skin is a stylesheet laid over the default look.
const SKINS=['nekos','flyer','wall'];
function setSkin(name){if(!SKINS.includes(name))name='nekos';for(const k of SKINS){const l=$('skin-'+k);if(l)l.media=name===k?'all':'not all';}document.documentElement.dataset.skin=name;document.querySelectorAll('[data-skin]').forEach(b=>{if(b!==document.documentElement)b.setAttribute('aria-pressed',String(b.dataset.skin===name));});try{localStorage.setItem('jjal-skin',name);}catch{}if(typeof state!=='undefined'&&state.screen==='home'&&typeof MEMES!=='undefined'&&MEMES.length)renderHome();}
function savedSkin(){try{return localStorage.getItem('jjal-skin')||'nekos';}catch{return 'nekos';}}
function showDialog(id){if(!$(id).open)$(id).showModal();}
function sourceImage(item,extra=''){return `<img src="${escape(item.path)}" alt="${escape(item.description)}" ${extra}>`;}
function renderShelf(){
  const result=findMemes(state.query,state.category),shown=result.items.slice(0,state.visibleCount);
  const catButton=c=>{const n=MEMES.filter(m=>matchesCategory(m,c.id)).length;return n?`<button class="category-tab" data-category="${c.id}" aria-pressed="${state.category===c.id}">${escape(c.label)}<span>${n}</span></button>`:'';};
  $('category-tabs').innerHTML=[{id:'all',label:'전체'},...CATEGORIES.filter(c=>c.id!=='unsorted')].map(catButton).join('')
    +[['subject','보이는 것'],['look','표정·몸짓'],['thing','물건·장면']].map(([kind,title])=>`<p class="side-sub">${title}</p>`+GROUPS.filter(g=>g.kind===kind).map(catButton).join('')).join('');
  $('search-status').hidden=!state.query;
  $('search-status').textContent=result.matched?`‘${result.terms.slice(0,4).join(' · ')}’ ${result.items.length}장`:'연결된 키워드가 없습니다. 아래에서 직접 고르거나 다른 단어로 찾아보세요.';
  const tile=m=>`<button class="meme-tile ${isSelected(m.id)?'selected':''}" data-detail="${m.id}" aria-label="${escape(m.untitled?m.id:m.title)} 자세히 보기">${sourceImage(m,'loading="lazy"')}<span class="tile-cap" aria-hidden="true">${(m.tags||[]).slice(0,2).map(t=>'#'+escape(t)).join(' ')}</span></button>`;
  $('meme-grid').innerHTML=shown.map(tile).join('');
  $('load-more').hidden=shown.length>=result.items.length;$('load-more').textContent=`Loading… (${result.items.length-shown.length})`;
}
function doSearch(query){query=query.trim();if(!query){toast('상황이나 이미지 키워드를 적어주세요.');$('situation').focus();return;}state.query=query;state.category='all';state.visibleCount=48;$('situation').value=query;renderShelf();$('main').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function renderTray(){const show=state.screen==='finder'&&state.items.length>0;$('selection-tray').hidden=!show;document.body.classList.toggle('has-tray',show);$('tray-count').textContent=`${state.items.length} / 4`;$('tray-items').innerHTML=state.items.map(m=>`<div class="tray-thumb">${sourceImage(m)}<button data-remove="${m.id}" aria-label="${escape(m.title)} 빼기">×</button></div>`).join('');}
function renderSources(){
  if(state.items.length>=3&&state.layout==='split')state.layout='grid';
  document.querySelectorAll('[data-layout]').forEach(b=>{b.disabled=b.dataset.layout==='split'&&state.items.length>=3;b.setAttribute('aria-pressed',b.dataset.layout===state.layout);});
  if(!isSelected(state.baseId))state.baseId=state.items[0]?.id||null;
  $('source-count').textContent=`${state.items.length} / 4장`;
  $('source-slots').innerHTML=Array.from({length:4},(_,i)=>{const item=state.items[i];return item?`<div class="source-slot ${item.id===state.baseId?'is-base':''}"><div class="source-thumb">${sourceImage(item)}<button class="source-remove" data-remove="${item.id}" aria-label="${escape(item.title)} 빼기">×</button></div><button class="source-base" data-base="${item.id}" aria-pressed="${item.id===state.baseId}">${state.mode==='sticker'?(item.id===state.baseId?'배경 ✓':'배경으로'):(item.id===state.baseId?'기준 ✓':'기준으로')}</button></div>`:`<button class="source-slot empty" data-empty-slot="${i}" aria-label="${i+1}번째 이미지 추가"><span>＋</span></button>`;}).join('');
  renderRecipe();renderAiControls();renderDrawer();renderReadyShelf();
}
function syncControls(){
  for(const key of ['layout','tone','aspect','mode'])document.querySelectorAll(`[data-${key}]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===state[key]));
  for(const key of ['caption','intent','keep','change'])$(key).value=state[key];
  $('maker-situation').textContent=state.situation||'자유롭게 고른 재료로 나의 상태 표현하기';
  $('ai-consent').checked=state.consent;$('access-code').value=state.accessCode;
  renderSources();renderMode();
}
function refreshSelection(){renderShelf();renderTray();renderSources();if($('catalog-dialog').open)renderCatalogPicker();if($('detail-dialog').open)renderDetail();if(state.screen==='maker')updatePreview();}
function toggleSource(id){const existing=state.items.find(i=>i.id===id);if(existing){state.items=state.items.filter(i=>i.id!==id);}else{if(state.items.length>=4){toast('한 번에 최대 4장까지 담을 수 있어요. 먼저 한 장을 빼주세요.');return;}const item=MEMES.find(m=>m.id===id);if(!item)return;state.items.push(item);}if(!isSelected(state.baseId))state.baseId=state.items[0]?.id||null;previewRevision++;previewReady=false;refreshSelection();}
function releaseUnusedLocal(){const retained=new Set([...state.items,...(state.receipt?.items||[]),...(ai.result?.items||[])].map(i=>i.id));for(const [id,item] of localItems){if(!retained.has(id)){releaseImageCache([item]);releaseLocalImage(item);localItems.delete(id);}}}
function removeSource(id){if(isSelected(id)){const before=sticker.layers.length;sticker.layers=sticker.layers.filter(l=>l.stickerId!==`${id}-photo`);if(before!==sticker.layers.length){sticker.selected=null;renderLayerPanel();}toggleSource(id);releaseUnusedLocal();}}
function goMaker(){if(state.screen==='finder')state.situation=$('situation').value.trim();syncControls();showScreen('maker');updatePreview();refreshLibrary();
  // Live AI is an operator option: its tab appears only when a real provider is configured (or with ?dev=ai).
  ensureHealth().then(h=>{const show=Boolean(h?.available&&!h.mock)||new URLSearchParams(location.search).get('dev')==='ai';$('mode-ai-button').hidden=!show;if(!show&&state.mode==='ai'){state.mode='sticker';syncControls();updatePreview();}});}
function renderCatalogPicker(){$('catalog-picker').innerHTML=MEMES.map(m=>`<button class="catalog-option ${isSelected(m.id)?'selected':''}" data-add="${m.id}" aria-pressed="${isSelected(m.id)}">${sourceImage(m,'loading="lazy"')}</button>`).join('');$('picker-count').textContent=`${state.items.length} / 4장 선택`;}
function renderDetail(){const m=MEMES.find(i=>i.id===state.detailId);if(!m)return;
  // The meme number stays in data-* for the maker; visitors only see the image and its tags.
  $('detail-content').innerHTML=`<button class="detail-x icon-button" data-close="detail-dialog" aria-label="닫기">×</button><div class="detail-image" data-meme="${escape(m.id)}">${sourceImage(m)}</div>`
  +`<section class="detail-box detail-tag-box"><h3 id="detail-title">Tags</h3>${m.tags.length?`<div class="detail-tags">${m.tags.map(t=>`<button class="tag-pill" data-tag="${escape(t)}">#${escape(t)}</button>`).join('')}</div>`:''}<p class="detail-hint">눌러서 같은 태그를 가진 다른 이미지 탐색하기</p></section>`
  +`<button class="primary detail-cta" id="detail-to-maker">이 짤로 나만의 상황언어 만들기 ▶</button>`;}
function openDetail(id){state.detailId=id;renderDetail();showDialog('detail-dialog');}
async function updatePreview(){
  clearTimeout(captionTimer);const revision=++previewRevision;previewReady=false;$('finish-button').disabled=true;$('maker-error').hidden=true;
  if(state.mode==='ai')return updateAiPreview(revision);
  if(state.mode==='sticker')return updateStickerPreview(revision);
  if(state.mode==='ready')return updateReadyPreview(revision);
  $('ai-pair').hidden=true;
  const items=selectedItems();$('maker-canvas').hidden=!items.length;$('preview-empty').hidden=!!items.length;
  if(!items.length){$('preview-loading').hidden=true;$('source-line').textContent='원본을 골라 조합을 시작하세요.';return false;}
  $('preview-loading').hidden=false;
  try{const buffer=document.createElement('canvas');await renderComposition(buffer,{items,primary:items[0],layout:state.layout,aspect:state.aspect,caption:state.caption,tone:state.tone});if(revision!==previewRevision)return false;const canvas=$('maker-canvas');canvas.width=buffer.width;canvas.height=buffer.height;canvas.getContext('2d').drawImage(buffer,0,0);$('source-line').textContent=`${items.map(i=>i.id).join(' + ')} · ${canvas.width} × ${canvas.height}px · ${state.layout==='inset'&&items.length>1?'이미지를 겹쳐 배치':'원본 비율 유지'}`;previewReady=true;$('finish-button').disabled=intakeBusy;return true;}catch(error){if(revision===previewRevision){$('maker-error').textContent=error.message||'조합을 만들지 못했습니다. 이미지를 다시 추가해 주세요.';$('maker-error').hidden=false;}return false;}finally{if(revision===previewRevision)$('preview-loading').hidden=true;}
}
async function acceptFiles(files){
  if(intakeBusy)return;if(state.items.length>=4){toast('최대 4장까지 추가할 수 있어요. 먼저 한 장을 빼주세요.');return;}
  const revision=++intakeRevision;intakeBusy=true;$('finish-button').disabled=true;renderSources();$('upload-status').textContent='이미지 파일을 확인하는 중…';
  try{const result=await loadLocalImages(files,{remaining:4-state.items.length});if(revision!==intakeRevision){result.accepted.forEach(releaseLocalImage);return;}let added=0;for(const item of result.accepted){if(state.items.length>=4){releaseLocalImage(item);result.errors.push('최대 4장 제한으로 추가 이미지는 제외했어요.');continue;}localItems.set(item.id,item);state.items.push(item);added++;}if(!state.baseId)state.baseId=state.items[0]?.id||null;$('upload-status').textContent=[added?`${added}장을 추가했어요.`:'',...result.errors].filter(Boolean).join(' ');refreshSelection();}catch{if(revision===intakeRevision)$('upload-status').textContent='파일을 읽지 못했습니다. 다른 이미지로 다시 시도해 주세요.';}finally{if(revision===intakeRevision){intakeBusy=false;renderSources();if(previewReady&&state.items.length)$('finish-button').disabled=false;}}
}
function openFiles(){if(intakeBusy||state.items.length>=4){toast(state.items.length>=4?'먼저 한 장을 빼고 추가해 주세요.':'이미지를 확인하고 있어요.');return;}$('file-input').click();}
function receiptRow(label,value){return `<div class="receipt-row"><span>${escape(label)}</span><strong>${escape(value)}</strong></div>`;}
function renderReceiptText(r){if(r.scene)return renderStickerReceiptText(r);if(r.generation?.ready)return renderReadyReceiptText(r);if(r.generation)return renderAiReceiptText(r);const mode=r.items.length===1?'한 장 배치':{grid:'격자로 모으기',split:'위아래 이어붙이기',inset:'작게 겹치기'}[r.layout];const color=(TONE_NAMES[r.tone]||'흰색');$('receipt-content').innerHTML=receiptRow('NO.',r.receiptId)+`<div class="receipt-context"><small>전하고 싶었던 말</small><p>${escape(r.situation||'자유롭게 고른 재료로 나의 상태 표현하기')}</p></div>`+receiptRow('사용 원본',r.items.map(i=>i.id).join(' + '))+receiptRow('기준 이미지',r.items[0].id)+receiptRow('실제 적용',`${mode} / ${color} / ${r.imageCanvas.width}×${r.imageCanvas.height}`)+(r.caption?receiptRow('더한 한마디',r.caption):'')+(r.intent?receiptRow('조합 의도',r.intent):'')+(r.keep?receiptRow('유지 메모',r.keep):'')+(r.change?receiptRow('변경 메모',r.change):'')+`<p class="receipt-memo-note">조합 의도와 메모는 기록용이며 이미지에 자동 적용되지 않습니다.</p>`;}
function finish(){if(state.mode==='ai')return finishAi();if(state.mode==='sticker')return finishSticker();if(state.mode==='ready')return finishReady();if(intakeBusy){toast('이미지를 모두 읽은 뒤 완성해 주세요.');return;}if(!previewReady||!state.items.length)return;const current=$('maker-canvas'),canvas=document.createElement('canvas');canvas.width=current.width;canvas.height=current.height;canvas.getContext('2d').drawImage(current,0,0);const items=selectedItems();const r={receiptId:`JJ-${String(Date.now()).slice(-8)}`,imageCanvas:canvas,items,primary:items[0],secondary:items[1]||null,situation:state.situation,layout:state.layout,aspect:state.aspect,tone:state.tone,caption:state.caption,intent:state.intent,keep:state.keep,change:state.change};try{$('result-image').src=canvas.toDataURL('image/png');}catch{toast('결과를 만들지 못했습니다. 다시 시도해 주세요.');return;}state.receipt=r;releaseUnusedLocal();renderReceiptText(r);$('original-comparison').innerHTML='<span>사용한 원본</span>'+items.map(m=>`<figure>${sourceImage(m)}<figcaption>${m.id} · ${escape(m.title)}</figcaption></figure>`).join('');showResultChrome(r);showScreen('result');}
async function saveResult(receipt=false){const result=state.receipt;if(!result)return;if(receipt==='raw')return saveRaw(result);const button=$(receipt?'download-receipt':'download-image');button.disabled=true;try{const canvas=receipt?await renderReceipt(document.createElement('canvas'),result):result.imageCanvas;await downloadCanvas(canvas,`${result.receiptId}-${receipt?'receipt':'jjal'}.png`);toast('저장을 시작했어요.');}catch(error){toast(error.message||'다운로드하지 못했습니다.');}finally{button.disabled=false;}}
function reset(to='finder'){clearTimeout(captionTimer);previewRevision++;intakeRevision++;intakeBusy=false;resetAi();releaseImageCache([...localItems.values()]);localItems.forEach(releaseLocalImage);localItems.clear();sticker.layers=[];sticker.selected=null;sticker.drawerChosen=false;Object.assign(state,{readyId:null,mode:'sticker',roles:{},aiOpts:{...DEFAULT_OPTIONS},query:'',category:'all',visibleCount:48,situation:'',items:[],baseId:null,layout:'grid',aspect:'square',tone:'paper',caption:'',intent:'',keep:'',change:'',receipt:null});previewReady=false;$('situation').value='';renderShelf();syncControls();showScreen(to);if(to==='finder')toast('새로운 표현을 골라보세요.');}
// ---------- AI composition (2 sources → one generated scene) ----------
const MODE_COPY={
  sticker:{ribbonTitle:'스티커 합성 모드',ribbon:'짤에서 오린 스티커를 다른 짤(배경) 위에 직접 붙여 새 장면을 만들어요. 기준 이미지가 배경이 되고, 스티커는 끌어서 옮기고 돌릴 수 있어요. AI를 쓰지 않아 기다림도 비용도 없어요.',privacy:'이미지는 이 브라우저 안에서만 처리됩니다.',mixTitle:'마무리',intentLabel:'전하고 싶은 말',intentSub:'',intentHint:'',intentPh:'예: 커피를 들이부어도 정신이 안 돌아온다.',notesSummary:'메모',keepLabel:'유지하고 싶은 요소',changeLabel:'나중에 더 바꾸고 싶은 요소',notesHint:'',captionSub:'',finish:'완성',flow:''},
  ready:{ribbonTitle:'작가의 조합',ribbon:'작가가 전시 전에 AI 도구로 만들어 고른 합성 짤이에요. 마음에 드는 걸 골라 문구와 색상으로 포장하세요. 관람 중에는 AI를 부르지 않아요.',privacy:'이미지는 이 브라우저 안에서만 처리됩니다.',mixTitle:'마무리',intentLabel:'전하고 싶은 말',intentSub:'',intentHint:'',intentPh:'예: 오늘의 내 상태, 이걸로 할게요.',notesSummary:'메모',keepLabel:'마음에 드는 점',changeLabel:'아쉬운 점',notesHint:'',captionSub:'',finish:'완성',flow:''},
  collage:{ribbonTitle:'콜라주 모드',ribbon:'고른 원본을 그대로 격자·위아래·겹치기로 배치합니다. AI가 그림을 새로 그리지 않아요.',privacy:'이미지는 이 브라우저 안에서만 처리됩니다.',mixTitle:'마무리',intentLabel:'만들고 싶은 장면',intentSub:'',intentHint:'',intentPh:'예: 첫 번째 짤의 무기력한 표정과 두 번째 짤의 신나는 상황을 대비시키고 싶어요.',notesSummary:'메모',keepLabel:'유지하고 싶은 요소',changeLabel:'나중에 더 바꾸고 싶은 요소',notesHint:'',captionSub:'',finish:'완성',flow:''},
  ai:{ribbonTitle:'AI 합성 모드',ribbon:'원본 2–4장으로 ‘장면 유지하기’(A의 장면에 다른 사진의 대상을 넣거나 바꾸기) 또는 ‘새 장면 만들기’(요소를 골라 템플릿·설명대로 새로 그리기)를 할 수 있어요. 나란히 붙이지 않고 한 장면으로 그립니다. 문구와 색상 프레임은 그 위에 브라우저에서 더해요.',privacy:'AI 합성 모드: ‘AI로 합성하기’를 누를 때만 고른 원본 2–4장(긴 변 1536px로 축소)과 입력한 문장이 짤집 서버를 거쳐 OpenAI로 전송됩니다. 짤집 서버는 이미지와 문장을 저장하지 않습니다.',mixTitle:'마무리',intentLabel:'전달 의도',intentSub:'필수 · 생성 요청에 반영',intentHint:'이 문장이 AI 생성 요청에 그대로 들어갑니다. “누가, 어떤 기분인지”를 적어주세요.',intentPh:'예: 다들 들떠 있는데 나만 기력이 없다.',notesSummary:'유지·변경 요소 지정하기',keepLabel:'꼭 유지할 요소',changeLabel:'바꾸거나 더할 요소',notesHint:'적은 내용은 실제 생성 요청에 들어갑니다. AI가 모두 정확히 지킨다고 보장하지는 않아요.',captionSub:'AI 결과 위에 추가',finish:'완성',flow:''},
};
const TAKE_PLACEHOLDER={character:'예: 무표정한 얼굴과 늘어진 자세',scene:'예: 사람들이 신나게 춤추는 파티 분위기',style:'예: 오래된 필름 사진 같은 색감',object:'예: 손에 든 커피잔'};
const recipe=()=>aiRecipe(selectedItems(),state.roles,state.aiOpts);
const currentSignature=()=>inputSignature({recipe:recipe(),intent:state.intent,keep:state.keep,change:state.change,situation:state.situation,aspect:state.aspect,options:state.aiOpts});
function renderMode(){
  const isAi=state.mode==='ai',c=MODE_COPY[state.mode];
  document.querySelectorAll('[data-show]').forEach(el=>el.hidden=!el.dataset.show.split(' ').includes(state.mode));
  $('maker-canvas').classList.toggle('is-editable',state.mode==='sticker');document.querySelector('.maker-workspace').classList.toggle('is-sticker',state.mode==='sticker');
  $('mode-ribbon').classList.toggle('is-ai',isAi);document.querySelector('.maker-workspace').classList.toggle('is-ai',isAi);$('mode-ribbon-title').textContent=c.ribbonTitle;$('mode-ribbon-text').textContent=c.ribbon;$('privacy-hint').textContent=c.privacy;
  $('mix-step').textContent={sticker:'04',ready:'03',ai:'03',collage:'02'}[state.mode];$('mix-title').textContent=c.mixTitle;$('intent-label').textContent=c.intentLabel;$('intent-sub').textContent=c.intentSub;$('intent-hint').textContent=c.intentHint;$('intent').placeholder=isAi&&state.aiOpts.combine==='new'?(templateById(state.aiOpts.template)?.intent||c.intentPh):c.intentPh;
  $('notes-summary').textContent=c.notesSummary;$('keep-label').textContent=c.keepLabel;$('change-label').textContent=c.changeLabel;$('notes-hint').textContent=c.notesHint;$('caption-sub').textContent=c.captionSub;$('finish-label').textContent=c.finish;$('footnote-flow').innerHTML=c.flow;
  if(isAi)$('creative-notes').open=true;
  $('ai-controls').hidden=!isAi;
  renderRecipe();renderAiControls();renderDrawer();renderLayerPanel();renderReadyShelf();
}
function renderAiOptions(){
  const o=state.aiOpts,scene=o.combine==='scene';
  const group=(name,key,list,cls='')=>`<div class="opt-group ${cls}" role="group" aria-label="${name}">${list.map(x=>`<button type="button" data-${key}="${x.id}" aria-pressed="${o[key==='scene-action'?'sceneAction':key]===x.id}">${escape(x.label)}${x.desc?`<small>${escape(x.desc)}</small>`:''}</button>`).join('')}</div>`;
  let html=`<p class="opt-label">합성 방식</p>${group('합성 방식','combine',COMBINE_MODES,'opt-modes')}`;
  if(scene){
    html+=`<p class="opt-label">A 장면에서 무엇을 할까요?</p>${group('장면 유지 방식','scene-action',SCENE_ACTIONS,'opt-actions')}`;
    if(o.sceneAction==='replace')html+=`<label class="field-label" for="scene-target">A에서 바뀔 대상 <span>선택 · 비우면 A의 주인공</span></label><input id="scene-target" maxlength="${AI_LIMITS.text.target}" value="${escape(o.target)}" placeholder="예: 책상에 엎드린 남자">`;
    html+=`<p class="field-hint opt-hint">A(기준 이미지)가 장면 사진입니다. 다른 사진을 장면으로 쓰려면 아래 카드의 ‘장면으로 쓰기’를 누르세요. 결과 크기는 장면 사진 비율을 따르고, 아래 ‘결과 비율’은 짤집 프레임에만 적용돼요.</p>`;
  }else{
    html+=`<p class="opt-label">템플릿 <span>작가 임시 설정</span></p><div class="template-grid" role="group" aria-label="템플릿">${AI_TEMPLATES.map(t=>`<button type="button" data-template="${t.id}" aria-pressed="${o.template===t.id}"><b>${escape(t.label)}</b><small>${escape(t.hint)}</small></button>`).join('')}</div>`;
  }
  html+=`<p class="opt-label">결과 화풍</p>${group('결과 화풍','style',AI_STYLES,'opt-styles')}`;
  $('ai-options').innerHTML=html;
}
function renderRecipe(){
  if(state.mode!=='ai')return;
  renderAiOptions();
  const n=selectedItems().length,{minSources:min,maxSources:max}=AI_LIMITS,r=recipe(),scene=state.aiOpts.combine==='scene';
  $('ai-count-note').textContent=n<min?`AI 합성에는 원본 ${min}–${max}장이 필요해요. ${min-n}장을 더 추가해 주세요.`:scene?`A가 장면, ${r.slice(1).map(x=>x.slot).join('·')}가 넣을 대상입니다. 사진이 많을수록 결과가 덜 정확하고 비용이 늘어요.`:`${r.map(x=>x.slot).join('·')} 각 사진에서 가져올 요소를 고르세요. 사진이 많을수록 결과가 덜 정확하고 비용이 늘어요.`;
  $('ai-count-note').classList.toggle('is-warning',n<min);
  $('ai-recipe').innerHTML=r.map((x,i)=>{
    const isScene=scene&&i===0;
    const roles=scene?AI_ROLES.filter(o=>SCENE_SUBJECT_ROLES.includes(o.id)):AI_ROLES;
    const ph=isScene?'예: 책상, 커피잔, 어두운 조명':(TAKE_PLACEHOLDER[x.role]||'');
    return `<article class="recipe-card ${isScene?'is-scene':''}"><div class="recipe-thumb"><span class="slot-badge" aria-hidden="true">${x.slot}</span>${sourceImage(x.item)}</div><div class="recipe-body"><p class="recipe-id"><b>${x.slot}</b> ${escape(x.item.id)} · ${escape(x.item.title)}</p>${isScene?'<p class="scene-tag">장면 사진 · 배경·구도·분위기 유지</p>':`<fieldset><legend>${scene?'이 사진에서 넣을 것':'이 이미지에서 가져올 것'}</legend><div class="role-options">${roles.map(o=>`<button type="button" data-role-for="${escape(x.item.id)}" data-role="${o.id}" aria-pressed="${o.id===x.role}">${escape(o.label)}</button>`).join('')}</div></fieldset>${scene?`<button type="button" class="make-scene" data-base="${escape(x.item.id)}">이 사진을 장면으로 쓰기 ↺</button>`:''}`}<label class="field-label" for="take-${x.slot}">${isScene?'특히 지킬 것':'구체적으로'} <span>선택 · ${AI_LIMITS.text.take}자</span></label><input id="take-${x.slot}" data-take-for="${escape(x.item.id)}" maxlength="${AI_LIMITS.text.take}" value="${escape(x.take)}" placeholder="${escape(ph)}"></div></article>`;
  }).join('')||'<p class="recipe-empty">원본을 추가하면 여기서 이미지별 역할을 정할 수 있어요.</p>';
}
function aiProblems(){
  const problems=[],n=selectedItems().length;
  if(n<AI_LIMITS.minSources)problems.push(`원본 ${AI_LIMITS.minSources}장 이상 (지금 ${n}장)`);
  if(Array.from(state.intent.trim()).length<2)problems.push('전달 의도');
  if(!state.consent)problems.push('전송 안내 동의');
  if(ai.health?.requiresAccessCode&&!state.accessCode.trim())problems.push('전시 현장 코드');
  return problems;
}
function renderAiControls(){
  if(state.mode!=='ai')return;
  const h=ai.health,loading=ai.status==='loading';
  const server=!h?['checking','AI 서버 확인 중…']
    :!h.reachable?['off','AI 서버에 연결되지 않았어요. 지금 주소는 화면 파일만 제공 중일 수 있어요. 콜라주 모드는 그대로 쓸 수 있습니다.']
    :!h.available?['off',h.reason==='missing_api_key'?'서버에 AI API 키가 설정되지 않아 AI 합성을 쓸 수 없어요. (운영자 설정 필요)':'이 서버에서는 AI 합성이 꺼져 있어요. 콜라주 모드를 이용해 주세요.']
    :h.budgetExhausted?['off','준비된 AI 합성 예산을 모두 사용했어요. 콜라주 모드는 계속 쓸 수 있습니다.']
    :h.mock?['mock','모의 응답 서버 — 실제 AI를 호출하지 않고 자리표시 이미지로 흐름만 시험해요.']
    :['on',`AI 합성 준비됨 · ${h.label} · ${h.model}`];
  $('ai-server').textContent=server[1];$('ai-server').dataset.state=server[0];
  $('consent-text').innerHTML=h?.mock?'고른 원본과 입력한 문장을 <b>모의 응답 서버</b>로 보내는 데 동의합니다. (외부 AI로 전송되지 않음)':'고른 원본 2–4장(긴 변 1536px로 축소)과 입력한 문장이 짤집 서버를 거쳐 <b>OpenAI</b>로 전송되는 데 동의합니다. 짤집 서버는 저장하지 않고, OpenAI는 API 정책상 최대 30일 보관할 수 있어요. <button type="button" class="inline-link" data-action="about">자세히</button>';
  $('access-code-row').hidden=!h?.requiresAccessCode;
  const problems=aiProblems();
  $('ai-generate').disabled=!h?.available||h?.budgetExhausted||problems.length>0||loading;
  $('ai-generate').innerHTML=loading?'AI 합성 중… <span>✷</span>':ai.result?'새로 합성하기 (1회 더 사용) <span>✷</span>':'AI로 한 장면 합성하기 <span>✷</span>';
  $('ai-generate').setAttribute('aria-busy',String(loading));
  const err=ai.status==='error'?ai.error:null;$('ai-error-box').hidden=!err||loading;
  if(err){$('ai-error').textContent=err.message+(err.retryAfter&&err.retryAfter<3600?` (약 ${Math.ceil(err.retryAfter)}초 후 권장)`:'');$('ai-retry').textContent=err.retryable?'같은 입력으로 다시 시도 ↻':'입력을 고친 뒤 다시 시도 ↻';$('ai-retry').disabled=!h?.available||problems.length>0;}
  $('ai-stale').hidden=!ai.result||loading||ai.result.signature===currentSignature();
  const usage=h?.usage;
  $('ai-quota').textContent=problems.length&&h?.available?`합성 전에 필요한 것: ${problems.join(' · ')}`:usage?`남은 횟수 · 이 기기 ${usage.clientRemaining}회 / 오늘 전체 ${usage.dailyRemaining}회`:'';
}
function ensureHealth(force=false){
  if(ai.healthPromise&&!force)return ai.healthPromise;
  ai.healthPromise=checkHealth().then(h=>{ai.health=h;renderAiControls();return h;});
  return ai.healthPromise;
}
function releaseAiResult(res){if(!res)return;releaseImageCache([res.item]);URL.revokeObjectURL(res.url);}
function discardAiResult(){if(ai.result&&state.receipt?.aiResult!==ai.result)releaseAiResult(ai.result);ai.result=null;}
function resetAi(){ai.controller?.abort();clearInterval(ai.timer);releaseAiResult(ai.result);if(state.receipt?.aiResult&&state.receipt.aiResult!==ai.result)releaseAiResult(state.receipt.aiResult);Object.assign(ai,{status:'idle',result:null,error:null,controller:null});$('ai-loading').hidden=true;}
async function generateAi(){
  if(ai.status==='loading')return; // One request at a time from this page.
  const problems=aiProblems();
  if(!ai.health?.available||problems.length){toast(problems.length?`먼저 확인해 주세요: ${problems.join(' · ')}`:'지금은 AI 서버를 사용할 수 없어요.');return;}
  const r=recipe(),signature=currentSignature();
  const inputs={intent:state.intent.trim(),keep:state.keep.trim(),change:state.change.trim(),situation:state.situation,aspect:state.aspect};
  const controller=new AbortController();
  Object.assign(ai,{status:'loading',error:null,controller,startedAt:Date.now()});
  $('ai-loading').hidden=false;$('ai-elapsed').textContent='0';clearInterval(ai.timer);
  ai.timer=setInterval(()=>{$('ai-elapsed').textContent=String(Math.floor((Date.now()-ai.startedAt)/1000));},1000);
  $('finish-button').disabled=true;renderAiControls();
  try{
    const blobs=await Promise.all(r.map(x=>prepareSourceImage(x.item)));
    if(controller.signal.aborted)throw Object.assign(new Error('cancelled'),{code:'cancelled'});
    const options={...state.aiOpts};
    const body=await requestMake(buildMakeForm({recipe:r,blobs,...inputs,options}),{signal:controller.signal,accessCode:state.accessCode.trim()});
    const blob=base64ToBlob(body.image.base64,body.image.mime),url=URL.createObjectURL(blob);
    const sourceIds=r.map(x=>`${x.slot} ${x.item.id}`).join(' + ');
    const generation={options,optionsLabel:optionsLabel(options),mock:Boolean(body.mock),provider:body.provider,providerLabel:body.providerLabel,model:body.model,quality:body.quality,size:body.size,requestId:body.requestId,createdAt:body.createdAt,sourceIds,prompt:body.prompt,
      recipe:r.map(x=>({slot:x.slot,id:x.item.id,role:x.role,roleLabel:roleById(x.role)?.label||x.role,take:x.take.trim()}))};
    const item={id:`${generation.mock?'MOCK':'AI'}-${body.requestId}`,title:generation.mock?'모의 응답 이미지':'AI 합성 결과',description:`${sourceIds}를 참고한 ${generation.mock?'모의 응답 자리표시 이미지':'AI 합성 이미지'}`,path:url,generated:true};
    discardAiResult();
    ai.result={item,url,blob,generation,signature,items:r.map(x=>x.item),inputs};
    ai.status='done';
    if(body.remaining&&ai.health)ai.health.usage=body.remaining;
    toast(generation.mock?'모의 응답을 받았어요. 실제 AI 합성 결과가 아닙니다.':'AI 합성이 끝났어요. 이제 문구와 색상을 더해보세요.');
  }catch(error){
    ai.status='error';
    ai.error=error?.code==='cancelled'?{code:'cancelled',message:'합성을 취소했어요. 필요하면 다시 시도해 주세요.',retryable:true}
      :{code:error?.code||'error',message:error?.message||'AI 합성에 실패했어요. 다시 시도해 주세요.',retryable:error?.retryable!==false,retryAfter:error?.retryAfter||null};
    if(['ai_unavailable','provider_auth','provider_forbidden','provider_quota','daily_limit','client_limit','budget_exhausted'].includes(error?.code))ensureHealth(true);
  }finally{
    clearInterval(ai.timer);ai.controller=null;$('ai-loading').hidden=true;
    renderAiControls();
    await updatePreview();
    // Move focus to the outcome so keyboard and screen-reader users hear it.
    const target=ai.status==='error'?$('ai-error'):$('finish-button');
    if(state.mode==='ai'&&state.screen==='maker'){if(target.id==='ai-error')target.tabIndex=-1;target.focus({preventScroll:false});}
  }
}
function renderPair(){
  const r=recipe();
  return `<div class="pair-row">${r.map((x,i)=>`${i?'<b class="pair-op" aria-hidden="true">+</b>':''}<figure class="pair-item"><span class="slot-badge" aria-hidden="true">${x.slot}</span>${sourceImage(x.item)}<figcaption>${x.slot} · ${escape(x.role==='scene'&&state.aiOpts.combine==='scene'?'장면 유지':roleById(x.role)?.short||'')}</figcaption></figure>`).join('')}<b class="pair-op" aria-hidden="true">=</b><div class="pair-result"><span aria-hidden="true">?</span><small>AI가 그릴<br>새 장면</small></div></div><p class="pair-note">재료 확인용 미리보기예요. 나란히 놓인 이 모습은 결과가 아닙니다.</p>`;
}
async function updateAiPreview(revision){
  const res=ai.result,items=selectedItems();
  $('preview-loading').hidden=true;
  if(!res){
    $('maker-canvas').hidden=true;$('preview-empty').hidden=items.length>0;$('ai-pair').hidden=!items.length;$('ai-pair').innerHTML=items.length?renderPair():'';
    $('source-line').textContent=items.length?'아직 AI 합성 전입니다. 아래 버튼을 눌러야 새 장면이 생성돼요.':'원본 2–4장을 골라 AI 합성을 시작하세요.';
    return false;
  }
  $('ai-pair').hidden=true;$('preview-empty').hidden=true;$('maker-canvas').hidden=false;$('preview-loading').hidden=false;
  try{
    const buffer=document.createElement('canvas');
    await renderComposition(buffer,{items:[res.item],aspect:state.aspect,caption:state.caption,tone:state.tone,kind:res.generation.mock?'mock':'ai',generation:res.generation});
    if(revision!==previewRevision)return false;
    const canvas=$('maker-canvas');canvas.width=buffer.width;canvas.height=buffer.height;canvas.getContext('2d').drawImage(buffer,0,0);
    canvas.setAttribute('aria-label',`${res.generation.sourceIds}를 참고한 ${res.generation.mock?'모의 응답':'AI 합성'} 이미지 미리보기`);
    $('source-line').textContent=`${res.generation.sourceIds} → ${res.generation.mock?'모의 응답 (실제 AI 아님)':'AI 합성'} · ${res.generation.size} · 문구·프레임은 브라우저에서 추가`;
    previewReady=true;$('finish-button').disabled=ai.status==='loading';return true;
  }catch(error){if(revision===previewRevision){$('maker-error').textContent=error.message||'합성 결과를 표시하지 못했습니다.';$('maker-error').hidden=false;}return false;}
  finally{if(revision===previewRevision)$('preview-loading').hidden=true;}
}
function finishAi(){
  const res=ai.result;
  if(!res||!previewReady||ai.status==='loading'){toast('먼저 AI 합성 결과를 받아주세요.');return;}
  const current=$('maker-canvas'),canvas=document.createElement('canvas');canvas.width=current.width;canvas.height=current.height;canvas.getContext('2d').drawImage(current,0,0);
  const r={receiptId:`JJ-${String(Date.now()).slice(-8)}`,imageCanvas:canvas,items:res.items,primary:res.items[0],secondary:res.items[1]||null,situation:res.inputs.situation,layout:'single',aspect:state.aspect,tone:state.tone,caption:state.caption,intent:res.inputs.intent,keep:res.inputs.keep,change:res.inputs.change,generation:res.generation,aiResult:res};
  try{$('result-image').src=canvas.toDataURL('image/png');}catch{toast('결과를 만들지 못했습니다. 다시 시도해 주세요.');return;}
  if(state.receipt?.aiResult&&state.receipt.aiResult!==res)releaseAiResult(state.receipt.aiResult);
  state.receipt=r;releaseUnusedLocal();renderReceiptText(r);
  $('original-comparison').innerHTML='<span>사용한 원본</span>'+res.generation.recipe.map((g,i)=>`<figure>${sourceImage(res.items[i])}<figcaption>${g.slot} ${escape(g.id)} · ${escape(g.roleLabel)}</figcaption></figure>`).join('')+`<figure class="raw-figure">${sourceImage(res.item)}<figcaption>${res.generation.mock?'모의 응답 원본 (AI 아님)':'AI 생성 원본 · 문구 추가 전'}</figcaption></figure>`;
  showResultChrome(r);
  showScreen('result');
}
function showResultChrome(r){
  rememberMade(r.imageCanvas);sender?.reset(r);$('edit-result').disabled=false;$('edit-result').title='';
  const g=r.generation,kind=r.scene?'sticker':g?.ready?'ready':g?(g.mock?'mock':'ai'):'collage';
  $('result-kind').textContent={collage:'브라우저 콜라주',ai:'AI 합성',mock:'MOCK · 실제 AI 아님',sticker:'스티커 합성',ready:'작가 제작 기성품'}[kind];$('result-kind').dataset.kind=kind;
  $('download-raw').hidden=kind!=='ai'&&kind!=='mock';$('download-raw').textContent=g?.mock?'모의 원본 저장':'AI 원본 저장';
  $('result-image').alt=kind==='sticker'?'짤에서 오린 스티커를 붙여 만든 결과':kind==='ready'?`작가의 조합 ‘${g.title}’에 문구와 프레임을 더한 결과`:g?`${g.sourceIds}를 참고해 ${g.mock?'모의 응답으로 만든 시험':'AI가 합성한'} 이미지에 문구와 프레임을 더한 결과`:'선택한 이미지로 완성한 조합 결과';
  $('receipt-disclaimer').textContent={sticker:'브라우저 스티커 합성 · AI 미사용',ready:'작가 제작 AI 합성 기성품 · 관람 중 AI 호출 없음',collage:'브라우저 콜라주 · AI 미사용',ai:`AI 이미지 편집 API · ${g?.model||''}`,mock:'모의 응답 · 실제 AI 합성 아님'}[kind];
  $('result-save-note').textContent=kind==='sticker'||kind==='ready'?'완성 이미지는 이 브라우저 안에서 만들어졌고 어디에도 업로드되지 않았어요. 새로고침하면 사라지니 필요하면 지금 저장하세요.':g?'완성 이미지와 AI 원본은 이 브라우저 메모리에만 있고 짤집 서버에 남지 않아요. 필요하면 지금 저장하세요. 새로고침하면 사라집니다.':'완성 이미지는 이 브라우저 안에서 만들어졌고 어디에도 업로드되지 않았어요. 새로고침하면 사라집니다.';
}
function renderAiReceiptText(r){
  const g=r.generation,color=(TONE_NAMES[r.tone]||'흰색');
  $('receipt-content').innerHTML=receiptRow('NO.',r.receiptId)+`<div class="receipt-context"><small>전하고 싶었던 말 · 전달 의도</small><p>${escape(r.intent)}</p></div>`+(r.situation?receiptRow('검색한 상황',r.situation):'')+receiptRow('사용 원본',g.sourceIds)+(g.optionsLabel?receiptRow('합성 방식',g.optionsLabel):'')+g.recipe.map(x=>receiptRow(`${x.slot} 역할`,`${x.roleLabel}${x.take?` / ${x.take}`:''}`)).join('')+receiptRow('유지할 요소',r.keep||'지정 없음')+receiptRow('바꿀 요소',r.change||'지정 없음')+receiptRow('생성 방식',generationLabel(g))+receiptRow('브라우저 마무리',`${color} 프레임${r.caption?' / 문구 추가':''} / ${r.imageCanvas.width}×${r.imageCanvas.height}`)+(r.caption?receiptRow('더한 한마디',r.caption):'')+receiptRow('요청 번호',g.requestId)+`<p class="receipt-memo-note">${g.mock?'모의 응답으로 흐름만 시험했습니다. 이미지는 AI가 합성하지 않았습니다.':'의도·역할·유지·변경 요소는 실제 생성 요청에 들어갔습니다. AI가 원본을 참고해 새로 그린 장면이라 원본과 다를 수 있어요.'}</p>`;
}
function saveRaw(result){
  const res=result.aiResult;if(!res)return;
  const a=document.createElement('a');a.href=res.url;a.download=`${result.receiptId}-${res.generation.mock?'mock':'ai'}-original.${res.blob.type.split('/')[1]||'png'}`;
  document.body.appendChild(a);a.click();a.remove();toast(`${res.generation.mock?'모의 원본':'AI 원본'} 이미지 다운로드를 시작했습니다.`);
}
$('mode-options').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b||b.dataset.mode===state.mode)return;if(ai.status==='loading'){toast('AI 합성이 끝난 뒤 바꿀 수 있어요.');return;}state.mode=b.dataset.mode;if(state.mode==='ai')ensureHealth(Boolean(ai.health&&!ai.health.reachable));if(state.mode==='sticker'||state.mode==='ready')refreshLibrary();syncControls();updatePreview();});
function optionsLabel(o){
  const parts=[modeById(o.combine)?.label||o.combine];
  if(o.combine==='scene'){parts.push(sceneActionById(o.sceneAction)?.label||'');if(o.sceneAction==='replace'&&o.target?.trim())parts.push(`바뀔 대상: ${o.target.trim()}`);}
  else parts.push(`템플릿: ${templateById(o.template)?.label||o.template}`);
  parts.push(`화풍: ${styleById(o.style)?.label||o.style}`);
  return parts.filter(Boolean).join(' · ');
}
function afterOptionChange(){renderMode();renderAiControls();if(!ai.result)updatePreview();}
$('ai-options').addEventListener('click',e=>{
  const b=e.target.closest('[data-combine],[data-scene-action],[data-template],[data-style]');if(!b)return;
  if(b.dataset.combine)state.aiOpts.combine=b.dataset.combine;
  else if(b.dataset.sceneAction)state.aiOpts.sceneAction=b.dataset.sceneAction;
  else if(b.dataset.style)state.aiOpts.style=b.dataset.style;
  else if(b.dataset.template){
    state.aiOpts.template=b.dataset.template;const t=templateById(b.dataset.template);
    for(const id of Object.keys(state.roles))state.roles[id]={take:state.roles[id].take||''}; // Let the template's default roles apply.
    if(t?.aspect){state.aspect=t.aspect;document.querySelectorAll('[data-aspect]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.aspect===state.aspect));}
    if(t&&t.id!=='auto')toast(`‘${t.label}’ 템플릿: 역할 기본값과 비율을 맞췄어요. 바꿔도 돼요.`);
  }
  afterOptionChange();
});
$('ai-options').addEventListener('input',e=>{if(e.target.id==='scene-target'){state.aiOpts.target=e.target.value;renderAiControls();}});
function setRole(id,patch){if(!recipe().some(x=>x.item.id===id))return;state.roles[id]={...state.roles[id],...patch};}
$('ai-recipe').addEventListener('click',e=>{const b=e.target.closest('[data-role-for]');if(!b)return;setRole(b.dataset.roleFor,{role:b.dataset.role});renderRecipe();renderAiControls();if(!ai.result)updatePreview();});
$('ai-recipe').addEventListener('input',e=>{const input=e.target.closest('[data-take-for]');if(!input)return;setRole(input.dataset.takeFor,{take:input.value});renderAiControls();});
$('ai-consent').addEventListener('change',e=>{state.consent=e.target.checked;renderAiControls();});
$('access-code').addEventListener('input',e=>{state.accessCode=e.target.value;renderAiControls();});
$('ai-generate').addEventListener('click',generateAi);$('ai-retry').addEventListener('click',generateAi);$('ai-cancel').addEventListener('click',()=>ai.controller?.abort());
// ---------- Sticker Maker + ready-made shelf (no AI calls, no cost) ----------
const library={stickers:bootLibrary?.stickers||[],readyMade:bootLibrary?.readyMade||[],source:bootLibrary?.source||'none',loaded:Boolean(bootLibrary)};
const sticker={layers:[],selected:null,drawer:'all',drawerChosen:false,seq:0};
let stickerFrame=0,libraryPromise=null;
const MAX_LAYERS=12;
function refreshLibrary(){
  libraryPromise=loadLibrary().then(l=>{Object.assign(library,l,{loaded:true});if(l.memes?.length){const before=MEMES.map(m=>m.path).join();applyAssetList(l.memes);if(before!==MEMES.map(m=>m.path).join()){renderShelf();renderTagList();}}renderDrawer();renderReadyShelf();if(state.screen==='maker'&&(state.mode==='sticker'||state.mode==='ready'))updatePreview();return library;});
  return libraryPromise;
}
function uploadStickers(){return state.items.filter(i=>i.local).map(i=>({id:`${i.id}-photo`,source:i.id,title:i.title,path:i.path,photo:true}));}
function stickerById(id){return library.stickers.find(s=>s.id===id)||uploadStickers().find(s=>s.id===id)||null;}
const stickerItem=s=>({id:s.id,path:knownPiece(s.id)?.path||s.path,title:s.title||s.id,description:`${s.source} 스티커`});
function memeById(id){return MEMES.find(m=>m.id===id)||state.items.find(i=>i.id===id)||null;}
function stickerLabel(s){return `${s.id.replace(/t$/,'')}${s.title?` · ${s.title}`:''}`;}
function renderDrawer(){
  if(!$('sticker-drawer'))return;
  const picked=new Set(state.items.map(i=>i.id));
  const lists={picked:library.stickers.filter(s=>picked.has(s.source)),all:library.stickers,mine:uploadStickers()};
  // Until the visitor picks a tab: show the pieces of the picked memes if there are any, otherwise all pieces (never an empty drawer).
  if(!sticker.drawerChosen)sticker.drawer=lists.picked.length?'picked':'all';
  document.querySelectorAll('[data-drawer]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.drawer===sticker.drawer);b.querySelector('i')?.remove();b.insertAdjacentHTML('beforeend',`<i>${lists[b.dataset.drawer].length}</i>`);});
  const list=lists[sticker.drawer];
  $('sticker-count').textContent=library.loaded?`조각 ${library.stickers.length}개`:'불러오는 중';
  const empty={picked:state.items.length?'담은 짤에서 오린 조각이 아직 없어요. ‘전체’에서 골라보세요.':'짤을 담으면 그 짤에서 오린 조각이 여기에 모여요. ‘전체’에서도 고를 수 있어요.',all:'stickers 폴더에 조각이 없어요. (안내: dist/stickers/README.txt)',mine:'‘내 이미지 추가’로 올린 사진을 네모난 사진 스티커로 붙일 수 있어요. (자동으로 오려지지는 않아요)'}[sticker.drawer];
  $('sticker-drawer').innerHTML=list.length?list.map(s=>{const k=knownPiece(s.id);return `<button class="sticker-option ${k?.kind==='scene'?'is-scene':''}" data-add-sticker="${escape(s.id)}" aria-label="${k?.kind==='scene'?'배경으로 깔기':'스티커 붙이기'}"><img class="sticker-img" src="${escape(k?.path||s.path)}" alt="" width="120" height="120">${s.photo?'<em>사진</em>':''}</button>`;}).join(''):`<p class="drawer-empty">${empty}</p>`;
  markPickedPiece();analyzePieces(list.filter(s=>!s.photo&&!knownPiece(s.id)));
}
// Classify pieces a few at a time so the drawer can mark backgrounds and show keyed cut-outs.
let pieceQueue=[],pieceWorkers=0;
function analyzePieces(list){pieceQueue=[...list];for(let i=pieceWorkers;i<3;i++){pieceWorkers++;(async()=>{while(pieceQueue.length){const s=pieceQueue.shift();try{const r=await preparePiece(s);remember(s.id,r);updatePieceButton(s.id,r);}catch{}}pieceWorkers--;})();}}
function updatePieceButton(id,r){const b=document.querySelector(`[data-add-sticker="${CSS.escape(id)}"]`);if(!b)return;b.classList.toggle('is-scene',r.kind==='scene');const img=b.querySelector('img');if(img&&r.path&&img.getAttribute('src')!==r.path)img.src=r.path;b.querySelector('em')?.remove();b.setAttribute('aria-label',r.kind==='scene'?'배경으로 깔기':'스티커 붙이기');}
async function usePiece(id){
  const s=stickerById(id);if(!s)return;
  if(s.photo){addSticker(id);return;}
  let r;try{r=await preparePiece(s);remember(id,r);updatePieceButton(id,r);}catch(error){toast(error.message||'조각을 열지 못했어요.');return;}
  if(r.kind==='scene')useAsBackground(s);else addSticker(id);
}
function useAsBackground(s){
  const base=memeById(s.source);
  const item={id:s.id,path:s.path,title:`${base&&!base.untitled?base.title:s.source} · 빈 배경`,description:`${s.source}에서 대상을 지운 배경`,piece:true};
  if(!state.items.some(i=>i.id===item.id)){if(state.items.length>=4){toast('재료는 4장까지예요. 하나를 빼고 다시 눌러주세요.');return;}state.items.push(item);}
  state.baseId=item.id;renderSources();updatePreview();
  toast('빈 배경을 깔았어요. 다른 짤에서 오린 대상을 붙여보세요.');
}
// Number pieces in the order they were stuck on (01, 02 …) and dim the selected one in the drawer.
function pieceNum(l){return String(sticker.layers.indexOf(l)+1).padStart(2,'0');}
function markPickedPiece(){const l=selectedLayer();document.querySelectorAll('#sticker-drawer .sticker-option').forEach(b=>{const on=!!l&&b.dataset.addSticker===l.stickerId;b.classList.toggle('is-picked',on);if(on)b.dataset.label=`선택 조각 ${pieceNum(l)}`;else delete b.dataset.label;});}
function selectedLayer(){return sticker.layers.find(l=>l.uid===sticker.selected)||null;}
function renderLayerPanel(){
  if(!$('layer-list'))return;
  $('layer-list').innerHTML=sticker.layers.length?[...sticker.layers].reverse().map(l=>{const s=stickerById(l.stickerId);return `<button class="layer-chip" aria-label="스티커 고르기" data-select-layer="${l.uid}" data-num="${pieceNum(l)}" aria-pressed="${l.uid===sticker.selected}">${s?`<img src="${escape(s.path)}" alt="">`:''}</button>`;}).join(''):'';
  const l=selectedLayer();$('layer-controls').hidden=!l;markPickedPiece();
  if(l){$('layer-scale').value=l.scale;$('layer-rotate').value=l.rotation;$('layer-scale-value').textContent=`${Math.round(l.scale*100)}%`;$('layer-rotate-value').textContent=`${l.rotation}°`;$('layer-outline').setAttribute('aria-pressed',String(l.outline!==false));$('layer-outline').textContent=l.outline===false?'흰 테두리 켜기':'흰 테두리 끄기';}
}
function addSticker(id){
  const s=stickerById(id);if(!s)return;
  if(sticker.layers.length>=MAX_LAYERS){toast(`스티커는 한 번에 ${MAX_LAYERS}개까지 붙일 수 있어요.`);return;}
  const n=sticker.layers.length,uid=`L${++sticker.seq}`;
  sticker.layers.push({uid,stickerId:id,x:0.5+((n%3)-1)*0.12,y:0.55+((n%2)?-0.08:0.04),scale:s.photo?0.38:0.46,rotation:[-5,4,-2,6][n%4],flip:false,outline:!s.photo});
  sticker.selected=uid;renderLayerPanel();scheduleSticker();
  if(sticker.seq===1)toast('붙였어요. 미리보기에서 끌어 옮기고, ↻ 로 크기·회전을 바꿔보세요.');
}
function updateLayer(uid,patch){const l=sticker.layers.find(x=>x.uid===uid);if(!l)return;Object.assign(l,patch);scheduleSticker();}
function layerAction(action){
  const i=sticker.layers.findIndex(l=>l.uid===sticker.selected);if(i<0)return;const l=sticker.layers[i];
  if(action==='flip')l.flip=!l.flip;
  else if(action==='outline')l.outline=l.outline===false;
  else if(action==='forward'&&i<sticker.layers.length-1)sticker.layers.splice(i+1,0,sticker.layers.splice(i,1)[0]);
  else if(action==='backward'&&i>0)sticker.layers.splice(i-1,0,sticker.layers.splice(i,1)[0]);
  else if(action==='duplicate'){if(sticker.layers.length>=MAX_LAYERS){toast(`스티커는 ${MAX_LAYERS}개까지예요.`);return;}const copy={...l,uid:`L${++sticker.seq}`,x:Math.min(1.1,l.x+0.06),y:Math.min(1.1,l.y+0.06)};sticker.layers.splice(i+1,0,copy);sticker.selected=copy.uid;}
  else if(action==='delete'){sticker.layers.splice(i,1);sticker.selected=null;}
  renderLayerPanel();scheduleSticker();
}
function scheduleSticker(){if(stickerFrame)return;stickerFrame=requestAnimationFrame(()=>{stickerFrame=0;updatePreview();});}
function stickerLayersForRender(){return sticker.layers.map(l=>{const s=stickerById(l.stickerId);return s?{...l,item:stickerItem(s)}:null;}).filter(Boolean);}
function stickerSourceIds(){const bg=selectedItems()[0];const ids=[...new Set(sticker.layers.map(l=>stickerById(l.stickerId)?.source).filter(Boolean))];return [bg?`배경 ${bg.id}`:'',ids.length?`스티커 ${ids.join('·')}`:''].filter(Boolean).join(' + ');}
async function updateStickerPreview(revision,{selected=sticker.selected,target=$('maker-canvas')}={}){
  $('ai-pair').hidden=true;$('preview-empty').hidden=true;$('maker-canvas').hidden=false;
  const bg=selectedItems()[0]||null,layers=stickerLayersForRender();
  try{
    await renderComposition(target,{bare:true,items:bg?[bg]:[],kind:'sticker',layers,selected,aspect:state.aspect,caption:state.caption,tone:state.tone,generation:{count:layers.length,sourceIds:stickerSourceIds()}});
    if(revision!==previewRevision)return false;
    $('source-line').textContent=`${bg?`배경 ${bg.id}`:'빈 배경'} · 스티커 ${layers.length}개 · 끌어서 옮기기 / ↻ 로 크기·회전`;
    previewReady=true;$('finish-button').disabled=intakeBusy||(!bg&&!layers.length);return true;
  }catch(error){if(revision===previewRevision){$('maker-error').textContent=error.message||'미리보기를 그리지 못했어요.';$('maker-error').hidden=false;}return false;}
}
function readyItem(r){return r?{id:r.id,path:r.path,title:r.title,description:`${r.title} (작가가 미리 만든 AI 합성 조합)`,sources:r.sources}:null;}
function renderReadyShelf(){
  if(!$('ready-shelf'))return;
  const picked=new Set(state.items.map(i=>i.id));
  const score=r=>r.sources.filter(id=>picked.has(id)).length;
  const list=[...library.readyMade].sort((a,b)=>score(b)-score(a));
  $('ready-count').textContent=library.loaded?`${list.length}개 진열`:'불러오는 중…';
  $('ready-shelf').innerHTML=list.length?list.map(r=>`<button class="ready-card ${score(r)?'is-match':''}" data-ready="${escape(r.id)}" aria-pressed="${state.readyId===r.id}"><span class="ready-art"><img src="${escape(r.path)}" alt="" loading="lazy"></span><b>${escape(r.title)}</b>${score(r)?'<em>담은 짤</em>':''}</button>`).join(''):'<div class="drawer-empty ready-empty"><b>아직 진열된 조합이 없어요.</b><br>작가가 만든 AI 합성 이미지를 <code>dist/ready-made</code> 폴더에 <code>M090+M113__제목.png</code> 형식으로 넣으면 여기에 놓여요.</div>';
}
async function updateReadyPreview(revision){
  const r=readyItem(library.readyMade.find(x=>x.id===state.readyId));
  $('ai-pair').hidden=true;
  if(!r){$('maker-canvas').hidden=true;$('preview-empty').hidden=false;$('source-line').textContent='작가의 조합에서 하나 골라주세요.';return false;}
  $('preview-empty').hidden=true;$('maker-canvas').hidden=false;
  try{
    const buffer=document.createElement('canvas');
    await renderComposition(buffer,{bare:true,items:[r],kind:'ready',aspect:state.aspect,caption:state.caption,tone:state.tone,generation:{sourceIds:r.sources.join(' + ')||'원본 미기재'}});
    if(revision!==previewRevision)return false;
    const canvas=$('maker-canvas');canvas.width=buffer.width;canvas.height=buffer.height;canvas.getContext('2d').drawImage(buffer,0,0);
    $('source-line').textContent=`${r.title} · ${r.sources.join(' + ')||'원본 미기재'} · 작가 제작 기성품 · 문구·프레임은 브라우저에서 추가`;
    previewReady=true;$('finish-button').disabled=false;return true;
  }catch(error){if(revision===previewRevision){$('maker-error').textContent=error.message||'조합을 표시하지 못했어요.';$('maker-error').hidden=false;}return false;}
}
function openResult(r,comparisonHtml){
  try{$('result-image').src=r.imageCanvas.toDataURL('image/png');}catch{toast('결과를 만들지 못했습니다. 다시 시도해 주세요.');return;}
  state.receipt=r;releaseUnusedLocal();renderReceiptText(r);$('original-comparison').innerHTML=comparisonHtml;showResultChrome(r);
  showScreen('result');
}
async function finishSticker(){
  const bg=selectedItems()[0]||null;
  if(!bg&&!sticker.layers.length){toast('배경을 고르거나 스티커를 하나 이상 붙여주세요.');return;}
  const canvas=document.createElement('canvas');
  await renderComposition(canvas,{bare:true,items:bg?[bg]:[],kind:'sticker',layers:stickerLayersForRender(),selected:null,aspect:state.aspect,caption:state.caption,tone:state.tone,generation:{count:sticker.layers.length,sourceIds:stickerSourceIds()}});
  const used=sticker.layers.map(l=>stickerById(l.stickerId)).filter(Boolean);
  const sourceItems=[...new Set(used.map(s=>s.source))].map(memeById).filter(Boolean);
  const items=[...(bg?[bg]:[]),...sourceItems.filter(i=>i.id!==bg?.id)];
  const r={receiptId:`JJ-${String(Date.now()).slice(-8)}`,imageCanvas:canvas,items,primary:items[0],situation:state.situation,layout:'single',aspect:state.aspect,tone:state.tone,caption:state.caption,intent:state.intent,keep:state.keep,change:state.change,
    scene:{background:bg,layers:sticker.layers.map(l=>{const s=stickerById(l.stickerId);return {id:(s?.id||l.stickerId).replace(/t$/,''),source:s?.source||'',temp:Boolean(s?.temp),photo:Boolean(s?.photo),flip:l.flip,path:s?.path};})}};
  openResult(r,'<span>사용한 원본</span>'+(bg?`<figure>${sourceImage(bg)}<figcaption>배경 ${bg.id} · ${escape(bg.title)}</figcaption></figure>`:'')+used.map(s=>`<figure class="sticker-figure"><img src="${escape(s.path)}" alt="${escape(stickerLabel(s))} 스티커"><figcaption>스티커 ${escape(stickerLabel(s))}${s.temp?' · 임시':''}</figcaption></figure>`).join(''));
}
function finishReady(){
  const r0=readyItem(library.readyMade.find(x=>x.id===state.readyId));
  if(!r0||!previewReady){toast('작가의 조합에서 하나 골라주세요.');return;}
  const current=$('maker-canvas'),canvas=document.createElement('canvas');canvas.width=current.width;canvas.height=current.height;canvas.getContext('2d').drawImage(current,0,0);
  const sources=r0.sources.map(memeById).filter(Boolean);
  const r={receiptId:`JJ-${String(Date.now()).slice(-8)}`,imageCanvas:canvas,items:sources.length?sources:[r0],situation:state.situation,layout:'single',aspect:state.aspect,tone:state.tone,caption:state.caption,intent:state.intent,keep:state.keep,change:state.change,
    generation:{ready:true,title:r0.title,sourceIds:r0.sources.join(' + ')||'원본 미기재',recipe:[]},readyItem:r0};
  openResult(r,'<span>사용한 원본</span>'+sources.map(m=>`<figure>${sourceImage(m)}<figcaption>${m.id} · ${escape(m.title)}</figcaption></figure>`).join('')+`<figure class="raw-figure">${sourceImage(r0)}<figcaption>작가 제작 기성품 · ${escape(r0.title)}</figcaption></figure>`);
}
function renderStickerReceiptText(r){
  const color=(TONE_NAMES[r.tone]||'흰색');
  $('receipt-content').innerHTML=receiptRow('NO.',r.receiptId)+`<div class="receipt-context"><small>전하고 싶었던 말</small><p>${escape(r.intent||r.situation||'자유롭게 고른 재료로 나의 상태 표현하기')}</p></div>`+receiptRow('배경',r.scene.background?r.scene.background.id:'빈 배경')+r.scene.layers.map((l,i)=>receiptRow(`스티커 ${i+1}`,`${l.id}${l.temp?' (임시 자동 누끼)':l.photo?' (사진 그대로)':''}${l.flip?' · 반전':''}`)).join('')+receiptRow('실제 적용',`스티커 ${r.scene.layers.length}개 직접 배치 / ${color} / ${r.imageCanvas.width}×${r.imageCanvas.height}`)+(r.caption?receiptRow('더한 한마디',r.caption):'')+(r.keep?receiptRow('유지 메모',r.keep):'')+(r.change?receiptRow('변경 메모',r.change):'')+`<p class="receipt-memo-note">원본 짤에서 오린 스티커를 브라우저에서 직접 배치했습니다. AI를 쓰지 않았고, 원본 파일은 바뀌지 않습니다.</p>`;
}
function renderReadyReceiptText(r){
  const g=r.generation,color=(TONE_NAMES[r.tone]||'흰색');
  $('receipt-content').innerHTML=receiptRow('NO.',r.receiptId)+`<div class="receipt-context"><small>고른 기성품</small><p>${escape(g.title)}</p></div>`+(r.intent?receiptRow('전하고 싶은 말',r.intent):'')+receiptRow('사용 원본',g.sourceIds)+receiptRow('만든 방식','작가가 전시 전에 AI 도구로 제작·선별')+receiptRow('브라우저 마무리',`${color} 프레임${r.caption?' / 문구 추가':''} / ${r.imageCanvas.width}×${r.imageCanvas.height}`)+(r.caption?receiptRow('더한 한마디',r.caption):'')+`<p class="receipt-memo-note">관람 중에는 AI를 호출하지 않았습니다. 해석과 분류는 작가의 임시 설정입니다.</p>`;
}
$('drawer-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-drawer]');if(b){sticker.drawer=b.dataset.drawer;sticker.drawerChosen=true;renderDrawer();}});
$('sticker-drawer').addEventListener('click',e=>{const b=e.target.closest('[data-add-sticker]');if(b)usePiece(b.dataset.addSticker);});
$('layer-list').addEventListener('click',e=>{const b=e.target.closest('[data-select-layer]');if(b){sticker.selected=b.dataset.selectLayer;renderLayerPanel();scheduleSticker();}});
$('layer-actions').addEventListener('click',e=>{const b=e.target.closest('[data-layer-action]');if(b)layerAction(b.dataset.layerAction);});
$('layer-scale').addEventListener('input',e=>{const l=selectedLayer();if(l){updateLayer(l.uid,{scale:Number(e.target.value)});$('layer-scale-value').textContent=`${Math.round(l.scale*100)}%`;}});
$('layer-rotate').addEventListener('input',e=>{const l=selectedLayer();if(l){updateLayer(l.uid,{rotation:Number(e.target.value)});$('layer-rotate-value').textContent=`${l.rotation}°`;}});
$('ready-shelf')?.addEventListener('click',e=>{const b=e.target.closest('[data-ready]');if(b){state.readyId=b.dataset.ready;renderReadyShelf();updatePreview();}});
attachStickerEditor($('maker-canvas'),{
  getGeometry:()=>state.mode==='sticker'?getStickerGeometry($('maker-canvas')):null,
  getLayer:uid=>sticker.layers.find(l=>l.uid===uid),
  getSelected:()=>state.mode==='sticker'?sticker.selected:null,
  select:uid=>{if(state.mode!=='sticker')return;if(sticker.selected!==uid){sticker.selected=uid;renderLayerPanel();scheduleSticker();}},
  update:(uid,patch)=>{updateLayer(uid,patch);},
  commit:()=>renderLayerPanel(),
});
$('maker-canvas').addEventListener('keydown',e=>{if(state.mode==='sticker'&&sticker.selected&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();layerAction('delete');}});
refreshLibrary();
const community=initCommunity({toast,showScreen,getResultCanvas:()=>state.receipt?.imageCanvas||null});
const sender=initSend({$,toast,getReceipt:()=>state.receipt,downloadCanvas,onCommunity:()=>{showScreen('community');toast('게시판에 붙였어요. 끌어서 원하는 자리로 옮겨보세요.');},onSent:()=>{$('edit-result').disabled=true;$('edit-result').title='보낸 짤은 다시 편집할 수 없어요';}});
const popups=initPopups({getScreen:()=>state.screen});
const guide=initGuide();
{const toHome=()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());popups?.clear();if(state.screen!=='home')showScreen('home');};initScreensaver({onStart:()=>{guide.hide();toHome();},onWake:()=>{guide.hide({swallow:true});toHome();},onEnd:()=>guide.show(),holdMove:()=>guide.isOpen()});if(new URLSearchParams(location.search).has('guide'))guide.show();}
const exampleLabels={'after-exam':'#시험끝 #멍함','no-battery':'#방전 #답장은내일',friday:'#금요일 #텐션',knowing:'#눈빛교환',secret:'#우리끼리비밀',overload:'#머리과부하'};
function renderTagList(){$('examples').innerHTML=popularTags(40).map(({tag,count})=>`<button class="example-chip tag-chip" data-tag="${escape(tag)}">#${escape(tag)}<span>${count}</span></button>`).join('')
  +'<p class="side-sub">상황 예시</p>'+EXAMPLES.map(e=>`<button class="example-chip" data-example="${e.id}" title="${escape(e.text)}">${escape(exampleLabels[e.id])}</button>`).join('');}
renderTagList();
$('search-form').addEventListener('submit',e=>{e.preventDefault();if(state.screen!=='finder')showScreen('finder');doSearch($('situation').value);});
$('category-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b){state.query='';$('situation').value='';state.category=b.dataset.category;state.visibleCount=48;renderShelf();}});
$('load-more').addEventListener('click',loadMore);
function loadMore(){if($('load-more').hidden)return;state.visibleCount+=48;renderShelf();}
if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&state.screen==='finder'){loadMore();requestAnimationFrame(()=>{io.unobserve($('load-more'));io.observe($('load-more'));});}},{root:$('main'),rootMargin:'0px 0px 400px 0px'});io.observe($('load-more'));}
$('situation').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('search-form').requestSubmit();}});
$('pick-catalog').addEventListener('click',()=>{renderCatalogPicker();showDialog('catalog-dialog');});
for(const key of ['layout','tone','aspect'])$(`${key}-options`).addEventListener('click',e=>{const b=e.target.closest(`[data-${key}]`);if(b){state[key]=b.dataset[key];syncControls();updatePreview();}});
$('caption').addEventListener('input',e=>{state.caption=e.target.value;previewRevision++;previewReady=false;$('finish-button').disabled=true;clearTimeout(captionTimer);captionTimer=setTimeout(updatePreview,100);});for(const key of ['intent','keep','change'])$(key).addEventListener('input',e=>{state[key]=e.target.value;renderAiControls();});
$('presets').addEventListener('click',e=>{const b=e.target.closest('[data-preset]');if(!b)return;const presets={reaction:{layout:'inset',caption:'나의 반응 / 지금 상황',intent:'기준 이미지의 반응과 다른 이미지의 상황을 함께 보여주고 싶어요.'},contrast:{layout:'split',caption:'겉마음 / 속마음',intent:'겉으로 보이는 반응과 실제 속마음을 두 장으로 대비시키고 싶어요.'},mood:{layout:'grid',caption:'오늘의 나, 한 장으로는 부족해',intent:'여러 짤의 서로 다른 기분을 한 화면에 모으고 싶어요.'}};Object.assign(state,presets[b.dataset.preset]);syncControls();updatePreview();toast('배치와 문구를 적용했어요. 제작 의도는 메모로 남습니다.');});
$('finish-button').addEventListener('click',finish);$('download-image').addEventListener('click',()=>saveResult());$('download-receipt').addEventListener('click',()=>saveResult(true));$('edit-result').addEventListener('click',()=>{syncControls();showScreen('maker');updatePreview();});$('download-raw').addEventListener('click',()=>saveResult('raw'));$('tray-to-maker').addEventListener('click',goMaker);
document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]');if(add){toggleSource(add.dataset.add);return;}
  const remove=e.target.closest('[data-remove]');if(remove){removeSource(remove.dataset.remove);return;}
  const detail=e.target.closest('[data-detail]');if(detail){openDetail(detail.dataset.detail);return;}
  const tag=e.target.closest('[data-tag]');if(tag){if($('detail-dialog').open)$('detail-dialog').close();showScreen('finder');doSearch(tag.dataset.tag);return;}
  const base=e.target.closest('[data-base]');if(base){state.baseId=base.dataset.base;renderSources();updatePreview();return;}
  const empty=e.target.closest('[data-empty-slot]');if(empty){renderCatalogPicker();showDialog('catalog-dialog');return;}
  const example=e.target.closest('[data-example]');if(example){if(state.screen!=='finder')showScreen('finder');doSearch(EXAMPLES.find(x=>x.id===example.dataset.example).text);return;}
  const sec=e.target.closest('[data-section-cat]');if(sec){if(state.screen!=='finder')showScreen('finder');state.query='';$('situation').value='';state.category=sec.dataset.sectionCat;state.visibleCount=sec.dataset.sectionCat==='all'?48:MEMES.length;renderShelf();$('meme-grid').scrollIntoView({block:'start'});return;}
  const close=e.target.closest('[data-close]');if(close){$(close.dataset.close).close();return;}
  if(e.target.closest('#detail-to-maker')){const item=MEMES.find(m=>m.id===state.detailId);if(!isSelected(item.id)){if(state.items.length>=4){toast('먼저 한 장을 빼고 이 짤을 담아주세요.');return;}state.items.push(item);if(!state.baseId)state.baseId=item.id;renderShelf();}$('detail-dialog').close();goMaker();return;}
  const skinBtn=e.target.closest('button[data-skin]');if(skinBtn){const next=skinBtn.dataset.skin;if((next==='wall')!==(document.documentElement.dataset.skin==='wall')){try{localStorage.setItem('jjal-skin',next);}catch{}location.reload();return;}setSkin(next);return;}
  const action=e.target.closest('[data-action]')?.dataset.action;if(action==='home')showScreen('home');else if(action==='finder')showScreen('finder');else if(action==='maker')goMaker();else if(action==='about')showDialog('about-dialog');else if(action==='community')showScreen('community');else if(action==='search'){if(state.screen!=='finder')showScreen('finder');$('situation').focus();$('situation').scrollIntoView({block:'center'});}else if(action==='reset')reset();
});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
window.addEventListener('pagehide',e=>{if(!e.persisted){releaseImageCache([...localItems.values()]);localItems.forEach(releaseLocalImage);resetAi();}});
window.addEventListener('beforeunload',e=>{if(ai.status==='loading'){e.preventDefault();e.returnValue='';}});
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{if(dialog.contains($('toast')))document.body.appendChild($('toast'));});
{const ck=$('fly-clock');const tick=()=>{if(ck)ck.textContent=new Date().toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'});};tick();setInterval(tick,30000);}
/* 디자인은 3안(짤 벽)으로 고정 */setSkin('wall');if(document.documentElement.dataset.skin==='wall'){initLanguageSwitch();setLanguage(savedLanguage());}renderShelf();syncControls();showScreen('home');
$('boot-warning')?.remove(); // Scripts are running; the file:// warning is not needed.
