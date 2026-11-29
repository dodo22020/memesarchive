// Shared by the browser (Maker UI) and the server (validation + prompt).
// Roles, combine modes, templates and styles are the artist's working vocabulary
// for this prototype. They are not a grammar learned from the captcha study.

export const AI_LIMITS = Object.freeze({
  minSources: 2,
  maxSources: 4,         // Like imagy: 2–4 photos. More photos = more cost and less control.
  maxFileBytes: 10 * 1024 * 1024,
  maxEdge: 1536,         // Browser downsizes before upload to reduce traffic and tokens.
  text: Object.freeze({ intent: 400, keep: 200, change: 200, situation: 500, take: 120, target: 120, id: 40, title: 80, description: 200 }),
});

export const AI_ROLES = Object.freeze([
  { id: 'character', label: '캐릭터·표정·자세', short: '캐릭터', prompt: 'the character or subject — keep its identity cues, facial expression and body pose' },
  { id: 'scene', label: '배경·상황', short: '배경', prompt: 'the background, setting and situation — the place, the people around and what is happening' },
  { id: 'style', label: '화풍·색감', short: '화풍', prompt: 'the visual style — color palette, lighting, texture and photographic or drawing style' },
  { id: 'object', label: '소품·사물', short: '소품', prompt: 'a specific object or prop that should appear in the new scene' },
].map(Object.freeze));

/** How the sources are combined. Mirrors imagy's "keep scene" / "new scene". */
export const COMBINE_MODES = Object.freeze([
  { id: 'scene', label: '장면 유지하기', desc: 'A 사진의 배경·구도·분위기는 그대로, 다른 사진의 대상을 넣거나 바꿔요.' },
  { id: 'new', label: '새 장면 만들기', desc: '각 사진에서 고른 요소로 배경까지 새로 그려요. 템플릿을 고를 수 있어요.' },
].map(Object.freeze));

export const SCENE_ACTIONS = Object.freeze([
  { id: 'replace', label: '대상 바꾸기', desc: 'A 속 대상을 다른 사진의 대상으로 교체' },
  { id: 'add', label: '대상 추가하기', desc: 'A 장면에 다른 사진의 대상을 함께 등장' },
].map(Object.freeze));

/** Roles a subject photo may take in keep-scene mode (the scene photo is fixed). */
export const SCENE_SUBJECT_ROLES = Object.freeze(['character', 'object']);

/**
 * Artist's provisional templates for "new scene". Prompts live here, on both sides,
 * but the server only accepts the template id and builds the prompt itself.
 */
export const AI_TEMPLATES = Object.freeze([
  { id: 'auto', label: '자동 · 직접 설정', short: '자동', roles: null, aspect: null,
    hint: '역할과 전달 의도만으로 장면을 만들어요.', intent: '예: 다들 들떠 있는데 나만 기력이 없다.', prompt: '' },
  { id: 'party-drained', label: '모두 신남, 나만 방전', short: '나만 방전', roles: ['character', 'scene'], aspect: 'landscape',
    hint: 'A의 대상이 신난 사람들 한가운데서 혼자 기력이 없어요.', intent: '예: 다들 들떠 있는데 나만 기력이 없다.',
    prompt: 'A lively, crowded celebration — people dancing, cheering and moving with high energy, festive lighting. Right in the middle, the main subject is completely drained: slumped, blank-faced, motionless, clearly out of battery. The contrast between the excited crowd and the exhausted subject is the whole joke.' },
  { id: 'desk-burnout', label: '책상 위 방전', short: '책상 방전', roles: ['character', 'object'], aspect: 'square',
    hint: '늦은 밤 책상, 모니터 불빛 아래 늘어진 대상.', intent: '예: 몸은 자리에 있는데 정신은 이미 퇴근했다.',
    prompt: 'A late-night desk scene lit mostly by a monitor glow: scattered papers, a mug, a keyboard. The main subject is melting onto the desk or chair, staring blankly, utterly burnt out but still technically "at work".' },
  { id: 'awkward-tension', label: '미묘한 텐션', short: '텐션', roles: ['character', 'character'], aspect: 'portrait',
    hint: '좁은 공간에 함께 있지만 어색한 두 대상.', intent: '예: 같이 있긴 한데 누가 먼저 말할지 눈치만 보는 중.',
    prompt: 'A small shared space such as an elevator, a narrow hallway or a quiet waiting room. The subjects stand close but avoid eye contact; stiff postures, side glances, a held breath. The air feels awkward and tense, slightly funny.' },
  { id: 'side-glance', label: '눈빛 교환', short: '눈빛', roles: ['character', 'character'], aspect: 'landscape',
    hint: '두 대상이 말없이 같은 생각을 주고받는 순간.', intent: '예: 우리 둘 다 같은 생각이지? 굳이 말 안 해도 알지.',
    prompt: 'Two subjects in the same everyday setting exchange a knowing, conspiratorial look — eyebrows slightly raised, tiny smirks — while the world around them carries on unaware. Frame it so both faces and the shared glance read instantly.' },
  { id: 'flyer-product', label: '전단지 특가 상품', short: '특가 상품', roles: ['character', 'object'], aspect: 'square',
    hint: '대상을 마트 전단지 속 특가 상품처럼 진열해요.', intent: '예: 오늘의 내 상태, 특가로 팝니다.',
    prompt: 'A bright supermarket-flyer product shot: the main subject presented like a featured product on a clean shelf or plinth, bold saturated yellow, red and blue backdrop, cheerful commercial lighting, a few starburst sticker shapes WITHOUT any letters or numbers.' },
].map(Object.freeze));

export const AI_STYLES = Object.freeze([
  { id: 'auto', label: '자동', prompt: '' },
  { id: 'photo', label: '실사 사진', prompt: 'Render everything as one consistent realistic photograph — convert any drawn or cartoon subject into a believable photographic version.' },
  { id: 'drawing', label: '손그림', prompt: 'Render everything as one consistent loose hand-drawn sketch with simple flat colors — convert any photographic subject into the same drawing style.' },
  { id: 'comic', label: '만화 컷', prompt: 'Render everything as one consistent comic-panel illustration with clean ink outlines and flat colors.' },
].map(Object.freeze));

export const DEFAULT_ROLES = Object.freeze(['character', 'scene']);
export const SLOT_NAMES = Object.freeze(['A', 'B', 'C', 'D']);

export const roleById = id => AI_ROLES.find(role => role.id === id) || null;
export const templateById = id => AI_TEMPLATES.find(t => t.id === id) || null;
export const styleById = id => AI_STYLES.find(s => s.id === id) || null;
export const modeById = id => COMBINE_MODES.find(m => m.id === id) || null;
export const sceneActionById = id => SCENE_ACTIONS.find(a => a.id === id) || null;

/** Default role for a source given the combine mode and template. */
export function defaultRoleFor(index, { combine = 'new', template = 'auto' } = {}) {
  if (combine === 'scene') return index === 0 ? 'scene' : 'character';
  const t = templateById(template);
  if (t?.roles) return t.roles[index] || 'character';
  return DEFAULT_ROLES[index] || 'object';
}
