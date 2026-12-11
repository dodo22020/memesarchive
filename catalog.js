/**
 * Graduation exhibition prototype — curated draft, not survey findings.
 * Visible elements describe supplied images. Titles, interpretations and search
 * associations are temporary artist-authored settings, replaceable after study.
 * Finder uses local keyword matching; no model inference or network collection.
 */
export const PROVENANCE = Object.freeze({
  status: 'artist-draft',
  label: '작가가 설정한 시연용 분류',
  description: '제목과 해석은 프로토타입을 위한 임시 설정입니다. 캡챠 응답에서 도출한 문법·세계관이 아닙니다.',
  finder: '로컬 키워드 매칭',
  version: 'prototype-01',
});

export const CATEGORIES = Object.freeze([
  { id: 'fatigue', label: '방전된 날', short: '방전' },
  { id: 'tension', label: '미묘한 텐션', short: '텐션' },
  { id: 'shared', label: '우리끼리 아는', short: '눈빛' },
  { id: 'unsorted', label: '분류 전', short: '분류 전' },
].map(Object.freeze));

export const EXAMPLES = Object.freeze([
  { id: 'after-exam', category: 'tension', text: '시험은 끝났는데 신나기보다 멍하고 뭘 해야 할지 모르겠어.' },
  { id: 'no-battery', category: 'fatigue', text: '너무 지쳐서 답장은 내일 할게. 네 연락이 싫은 건 아니야.' },
  { id: 'friday', category: 'tension', text: '금요일 퇴근 직전. 아직 자리에 있지만 마음은 이미 주말이야.' },
  { id: 'knowing', category: 'shared', text: '우리 둘 다 같은 생각이지? 굳이 말 안 해도 알지.' },
  { id: 'secret', category: 'shared', text: '이건 우리끼리 비밀이야. 다른 사람한테는 말하지 마.' },
  { id: 'overload', category: 'fatigue', text: '몸은 괜찮은데 머리가 과부하라서 아무것도 결정하고 싶지 않아.' },
].map(Object.freeze));

// The final entry in each tuple is a draft search association, not an image fact.
const entries = [
  ['M174', '답장은 내일', '소파에 기대 바닥에 팔다리를 펼친 사람', 'fatigue', ['방전', '답장', '지침'], '지금은 짧은 답장 하나도 힘들다는 뜻으로 보내볼 수 있어요.', { fatigue: 4, quiet: 3 }],
  ['M011', '눈만 잠깐 감을게', '눈을 감은 주황 고양이', 'fatigue', ['피곤', '잠', '휴식'], '대화는 듣고 있지만 잠깐 쉬고 싶다는 표현으로 읽어볼 수 있어요.', { fatigue: 3, rest: 2 }],
  ['M035', '말할 기력은 남았어', '소파에 누워 손짓하는 사람과 클립보드 앞 고양이', 'fatigue', ['상담', '누워서', '대화'], '누워 있고 싶지만 누군가에게 이야기는 하고 싶은 상태로 쓸 수 있어요.', { fatigue: 2, overload: 1 }],
  ['M069', '오늘도 무사히 귀가', '수건에 싸인 젖은 작은 동물', 'fatigue', ['귀가', '지침', '수고'], '밖에서 지친 하루를 보내고 겨우 돌아온 느낌에 붙여볼 수 있어요.', { fatigue: 3, quiet: 1 }],
  ['M090', '커피로는 부족해', '큰 커피잔 옆 책상에 얼굴을 댄 사람', 'fatigue', ['커피', '업무', '피곤'], '할 일이 남았는데 몸이 따라주지 않는 상태로 사용할 수 있어요.', { fatigue: 4, overload: 2 }],
  ['M113', '생각은 내일 할게', '컴퓨터 앞에서 머리를 괸 선화 캐릭터', 'fatigue', ['과부하', '생각', '멈춤'], '생각하거나 결정할 여유가 남지 않았다는 뜻으로 읽어볼 수 있어요.', { overload: 4, fatigue: 1 }],
  ['M148', '자세까지 방전', '소파에 다리를 걸치고 몸을 늘어뜨린 사람', 'fatigue', ['방전', '누움', '기력'], '온몸에 힘이 풀려 잠깐 정지하고 싶은 기분을 표현할 수 있어요.', { fatigue: 4, quiet: 2 }],
  ['M164', '결정권 잠시 반납', '책상 앞에서 얼굴과 안경 주변을 누른 사람', 'fatigue', ['결정', '과부하', '머리'], '선택지를 더 보고 싶지 않을 만큼 생각이 꽉 찬 상태로 쓸 수 있어요.', { overload: 4, fatigue: 1 }],
  ['M177', '할 일은 그대로', '설거짓거리 사이의 파란 캐릭터', 'fatigue', ['할일', '과부하', '산더미'], '해야 할 일이 쌓여 어디서 시작할지 막막하다는 표현으로 볼 수 있어요.', { overload: 4, fatigue: 2 }],
  ['M015', '끝났는데 왜 멍하지', '앞발을 뒤로 모으고 창밖을 보는 고양이', 'tension', ['시험', '허무', '멍함'], '큰일이 끝난 뒤 마음이 바로 기쁨으로 바뀌지 않는 순간에 쓸 수 있어요.', { hollow: 4, rest: 1 }],
  ['M016', '기대가 눈에 보여', '눈이 반짝이는 둥근 캐릭터', 'tension', ['기대', '설렘', '주말'], '다가올 일이 좋아서 기대를 숨기기 어려운 상태로 읽어볼 수 있어요.', { excited: 4 }],
  ['M033', '마음은 먼저 퇴근', '풀밭에서 발을 내딛는 어린 올빼미', 'tension', ['금요일', '퇴근', '주말'], '겉으로는 평온하지만 이미 다음 일정으로 마음이 가 있는 느낌에 어울려요.', { excited: 3, rest: 1 }],
  ['M050', '기쁨이 몸 밖으로', '앞발을 벌리고 공중에 뜬 개', 'tension', ['신남', '기쁨', '해방'], '좋은 소식에 반응이 몸 전체로 튀어나오는 순간에 써볼 수 있어요.', { excited: 4 }],
  ['M068', '다 끝나고 나만 남음', '수많은 빈 의자 가운데 혼자 앉은 사람', 'tension', ['허전', '끝난뒤', '혼자'], '큰 일정이 지나간 뒤 비어버린 듯한 느낌을 전달할 수 있어요.', { hollow: 4 }],
  ['M071', '아무것도 안 할 권리', '휴양 의자에서 선글라스를 쓰고 잔을 든 개', 'tension', ['휴식', '쉬는날', '여유'], '이제 마음 놓고 쉬겠다는 느긋한 태도로 사용해볼 수 있어요.', { rest: 4, excited: 1 }],
  ['M105', '오늘 일정: 누워 있기', '배를 보이고 누운 작은 개', 'tension', ['휴식', '누움', '해방'], '해야 할 일을 마치고 긴장이 풀린 상태로 읽을 수도 있어요.', { rest: 4, fatigue: 2 }],
  ['M115', '기쁜 건 맞는데', '팔을 내리고 정면을 보는 초록 캐릭터', 'tension', ['멍함', '허무', '시험'], '기뻐해야 할 것 같은데 표정과 마음이 아직 따라오지 않는 순간에 쓸 수 있어요.', { hollow: 4 }],
  ['M171', '내 텐션은 별도 운영', '뒤의 소란 속에서 헤드폰을 쓰고 춤추는 사람', 'tension', ['신남', '금요일', '내세상'], '주변과 상관없이 혼자 좋은 기분을 즐기는 태도로 읽어볼 수 있어요.', { excited: 4, rest: 1 }],
  ['M029', '방금 그 말 들었지', '고개가 기울어진 회색 조각상', 'shared', ['눈빛', '의심', '확인'], '방금 들은 말을 상대도 이상하게 느꼈는지 확인하는 표현으로 써볼 수 있어요.', { knowing: 3, awkward: 2 }],
  ['M032', '눈빛으로 확인 완료', '시선이 달라지는 원숭이 인형 두 컷', 'shared', ['눈치', '같은생각', '공모'], '말을 꺼내지 않고도 상대와 생각이 통하는지 살피는 뜻으로 읽을 수 있어요.', { knowing: 4, secret: 2 }],
  ['M037', '아, 이 얘기였구나', '종이를 읽으며 눈매가 달라지는 곰 두 컷', 'shared', ['맥락', '알지', '뒤늦게'], '둘만 알고 있는 맥락을 뒤늦게 알아차린 반응으로 써볼 수 있어요.', { knowing: 3, awkward: 1 }],
  ['M047', '굳이 말 안 해도', '눈꺼풀이 내려온 양 캐릭터', 'shared', ['알지', '눈빛', '같은생각'], '상대도 이미 알고 있으리라는 태도를 담아볼 수 있어요.', { knowing: 4, secret: 1 }],
  ['M103', '너도 그렇게 봤지', '뺨을 받치고 옆을 보는 사람', 'shared', ['눈빛', '확인', '공모'], '옆 사람에게 조용히 동의를 구하는 표정으로 읽어볼 수 있어요.', { knowing: 4, awkward: 1 }],
  ['M108', '이 얘긴 여기까지만', '양손으로 입 주변을 가린 사람', 'shared', ['비밀', '입조심', '쉿'], '더 말하고 싶지만 입을 다물겠다는 태도로 사용할 수 있어요.', { secret: 4, awkward: 2 }],
  ['M129', '나만 당황한 거 아니지', '카메라 가까이 눈을 크게 뜬 얼굴', 'shared', ['당황', '확인', '눈치'], '예상치 못한 상황에서 상대 반응을 확인하고 싶을 때 써볼 수 있어요.', { awkward: 4, knowing: 2 }],
  ['M132', '우리끼리만 알고 있자', '웃으며 입술 앞에 검지를 댄 사람', 'shared', ['비밀', '우리끼리', '쉿'], '같이 알고 있는 이야기를 밖에 꺼내지 말자는 뜻으로 써볼 수 있어요.', { secret: 5, knowing: 1 }],
  ['M173', '설명은 생략할게', '눈썹을 올리고 고개를 돌린 사람', 'shared', ['알지', '의심', '눈빛'], '상대가 뒷이야기를 안다는 전제에서 짧게 반응하는 표현으로 볼 수 있어요.', { knowing: 4, awkward: 2 }],
];

/**
 * Visual search tags for every source image (M001–M214, M133 absent).
 * M001–M003: written by the artist. M004–M177: AI first pass from what is visible in each image,
 * then reviewed and marked 완료 by the artist in the tagging sheet (2026-11-20).
 * Real people are tagged generically (사람/남자/여자); no one is identified by face.
 * Used only for local keyword matching in Finder.
 */
const VISUAL_TAGS = Object.freeze({
  M001: ["강아지", "개", "멀뚱", "서있는", "억울한", "멍", "멍 때리는"],
  M002: ["햄스터", "칼", "니죽이는생각", "식탁", "칼위에", "햄스터칼"],
  M003: ["농담곰", "전기톱", "공격하는", "웃고있는", "농담곰전기톱"],
  M004: ["강아지", "개", "치와와", "우는", "울먹이는", "눈물", "슬픈"],
  M005: ["사람", "여자", "종이", "서류", "쪼그려앉은", "바닥", "멍", "과제", "서류더미"],
  M006: ["강아지", "개", "치와와", "셀카", "메롱", "혀", "가까이", "왕눈"],
  M007: ["사람", "두 사람", "휴대폰", "손사래", "거절", "됐어", "책상", "카페"],
  M008: ["쥐", "칼", "칼든쥐", "위협", "서있는"],
  M009: ["까마귀", "새", "칼", "칼문까마귀", "위협"],
  M010: ["악어", "술", "술병", "술잔", "담배", "취함", "바닥", "뻗음"],
  M011: ["고양이", "주황고양이", "눈감은", "만족", "졸려", "셀카"],
  M012: ["고양이", "담배", "고양이무리", "건달", "패거리", "셀카"],
  M013: ["공룡", "운석", "멸망", "노을", "바다", "끝났다"],
  M014: ["햄스터", "먹는", "풀", "볼빵빵", "냠냠", "먹방"],
  M015: ["고양이", "주황고양이", "서있는", "뒷짐", "창밖", "기다림", "멍"],
  M016: ["치이카와", "캐릭터", "반짝이는눈", "기대", "설렘", "볼터치"],
  M017: ["하치와레", "캐릭터", "고양이", "놀람", "소리지르는", "흔들리는", "충격"],
  M018: ["강아지", "개", "바닥", "뻗음", "누운", "흔들림", "잔상", "기절"],
  M019: ["사람", "두 사람", "발차기", "나무", "장난", "싸움", "날아차기"],
  M020: ["이모지", "키스", "입술", "속눈썹", "손톱", "쪽", "사랑"],
  M021: ["이모지", "어둠", "그림자", "무서운", "쳐다보는", "손", "어둠속"],
  M022: ["이모지", "우는", "눈물", "손가락하트", "감동", "오열"],
  M023: ["사람", "여자", "담배", "불", "라이터", "여러개", "무표정"],
  M024: ["강아지", "개", "손가락", "깨무는", "앙", "물기"],
  M025: ["사람", "여자", "타조", "놀람", "비명", "차안", "웃는"],
  M026: ["사람", "남자", "손가락", "가리키는", "가죽재킷", "너"],
  M027: ["사람", "남자", "놀람", "머리감싸기", "충격", "헉", "경악"],
  M028: ["사람", "여자", "담배", "여러개", "털코트", "무표정", "셀카"],
  M029: ["조각상", "석상", "여자", "갸우뚱", "의심", "곁눈질", "회색"],
  M030: ["사람", "남자", "신부", "웨딩드레스", "도망", "뛰는", "쫓기는", "무리"],
  M031: ["소닉", "캐릭터", "고슴도치", "파란색", "저화질", "멍"],
  M032: ["원숭이", "인형", "곁눈질", "눈치", "모른척", "두컷"],
  M033: ["올빼미", "새", "아기새", "걷는", "풀밭", "출발"],
  M034: ["캐릭터", "고양이", "병아리", "강강술래", "둘러싸인", "손잡은", "따돌림"],
  M035: ["사람", "고양이", "소파", "상담", "누운", "클립보드", "의자"],
  M036: ["사람", "남자", "강아지", "소파", "점프", "놀람", "피하는"],
  M037: ["곰돌이푸", "캐릭터", "곰", "종이", "읽는", "두컷", "정색"],
  M038: ["사람", "남자", "무릎꿇은", "머리감싸기", "절규", "비명", "방"],
  M039: ["고양이", "흰고양이", "놀람", "빛", "깨달음", "충격", "왕눈"],
  M040: ["치이카와", "캐릭터", "소리지르는", "흔들림", "신남", "흥분", "놀람"],
  M041: ["강아지", "개", "하품", "입벌린", "소리지르는", "졸려"],
  M042: ["사람", "두 여자", "비명", "놀람", "머리끄덩이", "싸움", "드라마"],
  M043: ["강아지", "개", "시바", "이빨", "으르렁", "화남", "가까이"],
  M044: ["햄스터", "손", "잡힌", "들린", "웃는", "대롱대롱"],
  M045: ["사람", "여자", "종이", "서류", "바닥", "쓰러진", "뻗음", "기절", "과제"],
  M046: ["이모지", "웃음", "입가리기", "손가락", "가리키는", "물음표", "비웃음"],
  M047: ["숀더쉽", "양", "캐릭터", "실눈", "의심", "턱괴기", "생각"],
  M048: ["사람", "남자", "비명", "입벌린", "늘어난입", "절규", "집중선"],
  M049: ["강아지", "개", "치와와", "이빨", "으르렁", "화남", "왕눈"],
  M050: ["강아지", "개", "서있는", "두발", "춤", "신남", "목줄"],
  M051: ["고양이", "베레모", "피자", "이모지손", "콧수염", "이탈리아", "셰프키스"],
  M052: ["고릴라", "물속", "잠수", "가라앉는", "파란색", "저화질"],
  M053: ["사람", "이불", "이불더미", "깔린", "누운", "잠", "숨기"],
  M054: ["인형", "바비", "담배", "머그컵", "머리감싸기", "지침", "부스스", "출근"],
  M055: ["고양이", "흰고양이", "우는", "눈물", "슬픈", "컴퓨터"],
  M056: ["아기", "우는", "오열", "콧물", "눈물", "서러운"],
  M057: ["고양이", "턱시도고양이", "우는", "눈물", "손모은", "감동", "부탁"],
  M058: ["햄스터", "입벌린", "소리지르는", "비명", "가까이"],
  M059: ["사람", "여자", "술", "와인병", "병나발", "노트북", "드라마"],
  M060: ["애니", "남자캐릭터", "소년", "눈물", "턱괴기", "생각"],
  M061: ["사람", "여자", "노트북", "선글라스", "웃는", "당황", "엥"],
  M062: ["거북이", "서있는", "두발", "손들기", "인사", "노란색"],
  M063: ["고양이", "메롱", "혀", "가까이", "왕눈", "셀카"],
  M064: ["인형", "바비", "두 인형", "춤", "점프", "신남", "핑크"],
  M065: ["사람", "남자", "요리사", "칼", "칼여러개", "앞치마", "무장", "위협"],
  M066: ["애니", "남자캐릭터", "의자", "고개숙인", "좌절", "우울", "웅크린"],
  M067: ["사람", "남자", "귀막기", "비명", "소리지르는", "정장", "사원증", "회사"],
  M068: ["사람", "혼자", "의자", "빈의자", "많은의자", "외로움", "텅빈"],
  M069: ["고슴도치", "수건", "젖은", "목욕", "손", "작은동물"],
  M070: ["강아지", "개", "차안", "배볼록", "통통", "멍", "곁눈질"],
  M071: ["강아지", "개", "치와와", "선글라스", "샴페인", "선베드", "여유", "휴가"],
  M072: ["사람", "비니", "눈가리기", "자막", "소라게", "부끄러움"],
  M073: ["이모지", "생각", "턱괴기", "머리긁기", "고민", "곁눈질"],
  M074: ["사람", "남자", "이마짚기", "웃는", "우는", "웃픈", "셀카"],
  M075: ["강아지", "개", "고양이", "새끼고양이", "물고있는", "밥그릇", "깨무는"],
  M076: ["강아지", "개", "치와와", "눈감은", "턱들기", "거만", "아래에서찍은"],
  M077: ["사람", "여자", "손가락", "브이", "이빨", "짜증", "따옴표손"],
  M078: ["사람", "남자", "찡그린", "역겨움", "싫은", "표정"],
  M079: ["사람", "남자", "입벌린", "소리지르는", "크게웃는", "차안", "가까이"],
  M080: ["아이", "여자아이", "우는", "이마짚기", "그림", "크레파스", "숙제"],
  M081: ["사람", "여자", "세제통", "컵", "따르는", "웃는"],
  M082: ["사람", "남자", "휴대폰", "화면", "우는", "안경", "이어폰"],
  M083: ["사람", "남자", "눈물", "곰인형", "옆모습", "슬픈"],
  M084: ["사람", "남자", "우는", "휴지", "눈물자국", "오열", "입벌린"],
  M085: ["아이", "여자아이", "우는", "손모은", "부탁", "머리띠", "드라마"],
  M086: ["사람", "남자", "손엑스", "거절", "안돼", "고개숙인", "정장"],
  M087: ["강아지", "개", "치와와", "침대", "애니", "3D", "홀로", "방"],
  M088: ["아이", "누운", "우는", "눈물", "종이", "쪽지", "서운함"],
  M089: ["냉장고", "소주", "소주병", "초록병", "가득", "술"],
  M090: ["사람", "남자", "커피", "큰컵", "엎드린", "책상", "졸음", "피곤"],
  M091: ["사람", "커피", "큰컵", "머리넣기", "잠수", "카페인"],
  M092: ["사람", "남자", "커피", "큰컵", "정장", "웃는", "들고있는"],
  M093: ["사람", "여자", "커피", "큰머그", "마시는", "원샷"],
  M094: ["사람", "남자", "손티", "타임", "잠깐", "멈춰", "무표정"],
  M095: ["아이", "남자아이", "우는", "연필", "공책", "숙제", "공부"],
  M096: ["사람", "남자", "상자", "박스", "숨기", "무표정", "들어간"],
  M097: ["젓가락", "휴대폰", "음식사진", "신문", "밥", "가난", "상상먹방"],
  M098: ["사람", "계단", "쓰러진", "엎드린", "뻗음", "기절", "등산화"],
  M099: ["손", "손바닥", "뻗는", "잡기", "주세요", "가까이"],
  M100: ["사람", "여자", "비둘기", "빛", "깨달음", "놀람", "감동", "영광"],
  M101: ["펭귄", "애니", "캐릭터", "놀람", "당황", "겹친화면"],
  M102: ["강아지", "개", "치와와", "말", "승마", "맥도날드", "배달", "손들기"],
  M103: ["사람", "남자", "의사", "가운", "턱괴기", "볼짚기", "곁눈질", "드라마"],
  M104: ["강아지", "개", "치와와", "모자", "서있는", "놀람", "입벌린"],
  M105: ["강아지", "개", "누운", "뒤집힌", "배보이기", "귀여운", "멍"],
  M106: ["사람", "여자", "쭈그려앉은", "문앞", "우는", "쫓겨남", "드라마"],
  M107: ["강아지", "개", "메롱", "혀", "가까이", "코", "장난"],
  M108: ["사람", "남자", "머리띠", "안경", "손모은", "설렘", "감격", "웃는"],
  M109: ["아이", "남자아이", "손가락", "아이디어", "깨달음", "놀람", "그거다"],
  M110: ["아이", "남자아이", "턱괴기", "생각", "고민", "위를보는", "음"],
  M111: ["사람", "남자", "마이크", "노래", "소리지르는", "주먹", "신남", "무대"],
  M112: ["그림", "선화", "머리감싸기", "당황", "멘붕", "쭈그린"],
  M113: ["그림", "선화", "컴퓨터", "키보드", "턱괴기", "멍", "과부하", "책상"],
  M114: ["그림", "선화", "화남", "분노", "김", "콧김", "소리지르는"],
  M115: ["마이크와조스키", "몬스터주식회사", "캐릭터", "합성", "무표정", "서있는"],
  M116: ["강아지", "캐릭터", "손가락", "입", "곁눈질", "의심", "생각"],
  M117: ["강아지", "개", "치와와", "가까이", "왕눈", "곁눈질", "쳐다보는"],
  M118: ["사람", "남자", "무릎꿇은", "팔벌린", "절규", "하늘", "감격"],
  M119: ["그림", "선화", "휴대폰", "전화", "째려보는", "짜증"],
  M120: ["사람", "남자", "귀마개", "귀막기", "못들은척", "드라마", "응답하라1997"],
  M121: ["사람", "남자", "안경", "나비넥타이", "소리지르는", "크게웃는", "차안"],
  M122: ["사람", "여자", "팔벌린", "달려오는", "웃는", "신남", "공원"],
  M123: ["사람", "남자", "배잡고", "폭소", "크게웃는", "웃겨"],
  M124: ["사람", "남자", "마트", "찡그린", "입삐죽", "당황", "엥"],
  M125: ["그림", "선화", "캐릭터", "팔짱", "째려보는", "삐짐", "흥"],
  M126: ["그림", "곰", "땀", "식은땀", "긴장", "당황", "흑백"],
  M127: ["사람", "남자", "바다", "흔들림", "손뻗는", "다급", "화남"],
  M128: ["아이", "여자아이", "멍", "무표정", "똥그란눈", "쳐다보는"],
  M129: ["사람", "남자", "비니", "가까이", "셀카", "멀뚱", "쳐다보는"],
  M130: ["강아지", "개", "귀막기", "눈감은", "안들림", "듣기싫어"],
  M131: ["사람", "여자", "무릎꿇은", "손모은", "빌기", "부탁", "제발"],
  M132: ["사람", "남자", "쉿", "손가락", "비밀", "정장", "웃는"],
  M134: ["사람", "남자", "폭포", "손들기", "토하는", "웩", "역겨움"],
  M135: ["사람", "여자", "할머니", "안경", "무표정", "쳐다보는", "황당"],
  M136: ["사람", "남자", "종이", "그림", "안경", "무표정", "빨간옷"],
  M137: ["그림", "선화", "휴대폰", "우는", "눈물", "보는", "슬픈"],
  M138: ["사람", "남자", "지하철", "술", "소주병", "혼술", "정장", "퇴근"],
  M139: ["사람", "여자", "도끼", "긴머리", "무표정", "위협", "드라마"],
  M140: ["사람", "불", "난장판", "부엌", "소화기", "사고", "혼돈"],
  M141: ["개구리", "커밋", "인형", "놀람", "입벌린", "멍"],
  M142: ["사람", "남자", "손가락", "가리키는", "나", "놀람", "셀카"],
  M143: ["강아지", "개", "닥스훈트", "서있는", "두발", "멀뚱", "왕눈"],
  M144: ["미니언", "캐릭터", "숲", "밤", "혼자", "무서운", "쳐다보는"],
  M145: ["사람", "남자", "휴대폰", "폴더폰", "안경", "모자", "보는", "확인"],
  M146: ["사람", "여자", "그릇", "내미는", "사극", "드라마", "한잔해"],
  M147: ["사람", "강아지", "개", "셀카", "웃는", "이빨", "같이"],
  M148: ["사람", "소파", "빨간소파", "뻗음", "누운", "늘어진", "방전"],
  M149: ["소", "사람", "누운", "기댄", "낮잠", "풀밭", "평화"],
  M150: ["강아지", "개", "시바", "코", "메롱", "가까이", "셀카"],
  M151: ["고양이", "주황고양이", "찡그린", "이빨", "짜증", "싫은", "통통"],
  M152: ["사람", "여자", "우는", "하늘보는", "입삐죽", "서러운", "울컥"],
  M153: ["사람", "연꽃", "꽃", "털모자", "목도리", "평온", "해탈"],
  M154: ["고양이", "이모지손", "어깨으쓱", "몰라", "어쩌라고", "멀뚱"],
  M155: ["사람", "남자", "장미", "꽃", "손가락", "가리키는", "고백"],
  M156: ["사람", "여자", "신부", "웨딩드레스", "오토바이", "질주", "웃는"],
  M157: ["사람", "여자", "신부", "웨딩드레스", "인라인", "꽃다발", "질주", "도망"],
  M158: ["사람", "남자", "스쿠터", "장미", "큰꽃", "배달", "도로"],
  M159: ["사람", "신부", "웨딩드레스", "뛰는", "달리기", "무리", "경주"],
  M160: ["사람", "여자", "신부", "웨딩드레스", "자전거", "꽃다발", "웃는"],
  M161: ["로켓", "발사", "신부", "웨딩드레스", "합성", "연기", "날아가는", "탈출"],
  M162: ["사람", "여자", "신부", "웨딩드레스", "자전거", "메롱", "윙크", "신남"],
  M163: ["사람", "남자", "울먹이는", "웃픈", "어색한웃음", "옆모습"],
  M164: ["사람", "여자", "얼굴감싸기", "안경", "책상", "공부", "지침", "절망"],
  M165: ["고양이", "턱시도고양이", "아래에서찍은", "핑크", "쳐다보는", "가까이"],
  M166: ["강아지", "개", "사자", "두발", "락앤롤", "손모양", "CCTV", "흑백", "밤"],
  M167: ["사람", "여자", "차안", "눈감은", "무표정", "뒤에서소리지르는", "해탈"],
  M168: ["사람", "남자", "곁눈질", "찡그린", "불안", "의심", "눈치"],
  M169: ["사람", "남자", "안경", "귀걸이", "무표정", "정색", "쳐다보는"],
  M170: ["사람", "남자", "땀", "식은땀", "긴장", "당황", "진땀"],
  M171: ["사람", "여자", "헤드폰", "춤", "신남", "손가락", "사무실", "소란"],
  M172: ["사람", "여자", "찡그린", "역겨움", "싫은", "우웩"],
  M173: ["사람", "여자", "곁눈질", "갸우뚱", "의심", "엥", "뭐"],
  M174: ["사람", "남자", "바닥", "매트", "뻗음", "누운", "방전", "안경"],
  M175: ["사람", "남자", "머리감싸기", "비명", "소리지르는", "멘붕", "절규"],
  M176: ["사람", "여자", "머리감싸기", "비명", "소리지르는", "흥분", "신남"],
  M177: ["곰인형", "파란곰", "캐릭터", "설거지", "그릇더미", "주방", "산더미"],
  // M178–M214: added 2026-12-11, AI first pass from what is visible (not yet reviewed by the artist).
  M178: ["햄스터",  "파",  "대파",  "합성",  "뛰어오는",  "도로",  "떼거리",  "몰려옴"],
  M179: ["사람",  "남자",  "천수관음",  "팔여러개",  "선글라스",  "바구니",  "합장",  "술",  "병"],
  M180: ["사람",  "남자",  "팔여러개",  "맥주",  "술",  "컵",  "웃는",  "건배"],
  M181: ["사람",  "남자",  "손가락욕",  "째려보는",  "넥타이",  "도발",  "뭐"],
  M182: ["사람",  "남자",  "머리감싸기",  "비명",  "소리지르는",  "멘붕",  "절규"],
  M183: ["사람",  "남자",  "셀카",  "연기",  "고깔",  "허세",  "멍"],
  M184: ["해골",  "총",  "쌍권총",  "공격하는",  "분노",  "화남"],
  M185: ["사람",  "남자",  "안경",  "빛나는안경",  "안경올리기",  "허세",  "간파"],
  M186: ["사람",  "남자",  "거울셀카",  "휴대폰",  "흰자",  "눈뒤집기",  "어이없음",  "해탈"],
  M187: ["강아지",  "개",  "치와와",  "만세",  "누운",  "배",  "항복",  "귀여운"],
  M188: ["사람",  "남자아이",  "아이",  "우는",  "눈물",  "이마짚기",  "슬픈",  "현타"],
  M189: ["사람",  "남자",  "산발",  "부스스",  "태블릿",  "작업중",  "방전",  "피곤"],
  M190: ["사람",  "남자",  "셀카",  "흔들림",  "팔들기",  "신남",  "공격하는"],
  M191: ["사람",  "남자아이",  "아이",  "셀카",  "흔들림",  "주먹",  "신남",  "춤"],
  M192: ["아기",  "아이",  "손가락욕",  "누운",  "베개",  "건방",  "도발"],
  M193: ["사람",  "남자",  "셀카",  "우는",  "눈물",  "웃는",  "락앤롤",  "괜찮은척"],
  M194: ["사람",  "남자",  "셀카",  "드라이기",  "머리말리기",  "무표정",  "멍"],
  M195: ["사람",  "남자",  "창문",  "침입",  "손내밀기",  "무서운",  "들어옴"],
  M196: ["사람",  "남자",  "기타",  "일렉기타",  "무릎꿇기",  "웃는",  "화보",  "허세"],
  M197: ["사람",  "남자",  "모자",  "나비넥타이",  "화보",  "인사",  "춤",  "허세"],
  M198: ["사람",  "남자",  "풍선옷",  "라텍스",  "레드카펫",  "패션",  "당당"],
  M199: ["아이",  "여자아이",  "눈알스티커",  "우는",  "비명",  "오열",  "왕눈"],
  M200: ["사람",  "여자",  "코피",  "누운",  "기절",  "뻗음",  "방전"],
  M201: ["사람",  "남자",  "바닥",  "웅크린",  "누운",  "뻗음",  "방전",  "지침"],
  M202: ["사람",  "여자",  "휴대폰",  "환호",  "크게웃는",  "신남",  "설렘",  "드라마"],
  M203: ["아이",  "여자아이",  "침대",  "누운",  "우는",  "떼쓰기",  "드라마"],
  M204: ["사람",  "남자",  "요리사",  "칼",  "칼갈기",  "웃는",  "공격하는"],
  M205: ["캐릭터",  "인형",  "바나나",  "컵",  "음료",  "무표정",  "멍",  "혼자"],
  M206: ["사람",  "남자",  "합성",  "바닷가",  "생각",  "고민",  "우울",  "현타"],
  M207: ["사람",  "남자",  "크게웃는",  "폭소",  "비",  "광기",  "드라마"],
  M208: ["사람",  "단체",  "찡그린",  "역겨움",  "싫은",  "째려보는",  "드라마"],
  M209: ["아이",  "여자아이",  "우는",  "오열",  "소리지르는",  "드라마"],
  M210: ["사람",  "남자",  "우는",  "오열",  "절규",  "드라마"],
  M211: ["사람",  "남자",  "총",  "겨누는",  "분노",  "협박",  "드라마"],
  M212: ["캐릭터",  "그림",  "복숭아",  "선화",  "머리긁기",  "능글",  "뿌듯"],
  M213: ["사람",  "남자",  "손가락질",  "너",  "지목",  "웃는",  "가까이"],
  M214: ["사람",  "남자",  "셀카",  "장미",  "입에물기",  "허세",  "느끼한",  "무표정"],
});

/**
 * Browse groups built only from the reviewed visual tags above (what is visible / the
 * expression shown). A meme belongs to a group when it carries any of the group's tags.
 */
export const GROUPS = Object.freeze([
  { id: 'g-dog', kind: 'subject', label: '강아지', tags: ['강아지', '개'] },
  { id: 'g-cat', kind: 'subject', label: '고양이', tags: ['고양이'] },
  { id: 'g-small', kind: 'subject', label: '작은 동물', tags: ['햄스터', '쥐', '고슴도치', '거북이'] },
  { id: 'g-animal', kind: 'subject', label: '다른 동물', tags: ['새', '까마귀', '올빼미', '악어', '공룡', '원숭이', '고릴라', '소', '사자', '타조', '비둘기', '펭귄', '개구리', '양'] },
  { id: 'g-person', kind: 'subject', label: '사람', tags: ['사람'] },
  { id: 'g-kid', kind: 'subject', label: '아이·아기', tags: ['아이', '아기', '여자아이', '남자아이'] },
  { id: 'g-character', kind: 'subject', label: '캐릭터·인형', tags: ['캐릭터', '인형', '애니', '곰인형', '바비'] },
  { id: 'g-drawing', kind: 'subject', label: '그림·이모지', tags: ['그림', '선화', '이모지'] },
  { id: 'g-cry', kind: 'look', label: '우는', tags: ['우는', '눈물', '오열', '울먹이는', '슬픈'] },
  { id: 'g-scream', kind: 'look', label: '놀람·비명', tags: ['놀람', '비명', '소리지르는', '충격', '경악', '절규'] },
  { id: 'g-angry', kind: 'look', label: '화남·짜증', tags: ['화남', '짜증', '분노', '으르렁', '째려보는', '역겨움'] },
  { id: 'g-happy', kind: 'look', label: '웃음·신남', tags: ['웃는', '크게웃는', '폭소', '신남', '춤'] },
  { id: 'g-blank', kind: 'look', label: '멍·무표정', tags: ['멍', '무표정', '멀뚱', '해탈'] },
  { id: 'g-side', kind: 'look', label: '의심·눈치', tags: ['의심', '곁눈질', '눈치', '갸우뚱'] },
  { id: 'g-tired', kind: 'look', label: '뻗음·지침', tags: ['뻗음', '지침', '방전', '기절', '졸려', '피곤', '졸음'] },
  { id: 'g-close', kind: 'thing', label: '셀카·클로즈업', tags: ['셀카', '가까이'] },
  { id: 'g-drink', kind: 'thing', label: '술·커피', tags: ['술', '소주', '소주병', '커피'] },
  { id: 'g-phone', kind: 'thing', label: '휴대폰·컴퓨터', tags: ['휴대폰', '폴더폰', '노트북', '컴퓨터'] },
  { id: 'g-blade', kind: 'thing', label: '칼·도끼', tags: ['칼', '도끼', '전기톱'] },
  { id: 'g-bride', kind: 'thing', label: '신부·웨딩', tags: ['신부', '웨딩드레스'] },
  { id: 'g-drama', kind: 'thing', label: '드라마 장면', tags: ['드라마', '사극'] },
].map(group => Object.freeze({ ...group, tags: Object.freeze(group.tags) })));

const GROUP_BY_ID = new Map(GROUPS.map(group => [group.id, group]));
export const groupLabel = id => GROUP_BY_ID.get(id)?.label;
/** 'all', a drafted mood category, or a tag group. */
export function matchesCategory(meme, category) {
  if (category === 'all' || meme.category === category) return true;
  const group = GROUP_BY_ID.get(category);
  return Boolean(group && meme.tags.some(tag => group.tags.includes(tag)));
}

/** Most used reviewed tags with counts, for the Finder tag list. */
export function popularTags(limit = 40, list = MEMES) {
  const counts = new Map();
  for (const meme of list) for (const tag of new Set(meme.tags)) counts.set(tag, (counts.get(tag) || 0) + 1);
  return [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'))
    .slice(0, limit).map(([tag, count]) => ({ tag, count }));
}

const profiles = new Map(entries.map(([id, , , , , , profile]) => [id, profile]));
/** Drafted association tags first, then the reviewed visual tags from tags.js (no duplicates). */
const mergeTags = (id, own = []) => Object.freeze([...new Set([...own, ...(VISUAL_TAGS[id] || [])])]);
const DRAFT = new Map(entries.map(([id, title, description, category, tags, interpretation]) => [id, Object.freeze({
  id, title, description, category, tags: mergeTags(id, tags), interpretation,
  path: `./assets/${id}.jpeg`, provisional: true,
})]));
/** Live list. Starts with the 27 drafted entries; applyAssetList() replaces it with the files really in dist/assets. */
export const MEMES = [...DRAFT.values()];

/**
 * Rebuilds MEMES from the scanned asset files ({ id, path }). Drafted titles and
 * interpretations are kept for matching IDs; other images are listed as unsorted.
 */
export function applyAssetList(list) {
  if (!Array.isArray(list) || !list.length) return MEMES;
  const next = list.map(({ id, path }) => {
    const draft = DRAFT.get(id);
    return Object.freeze(draft
      ? { ...draft, path }
      : { id, title: id, description: `${id} 원본`, category: 'unsorted', tags: mergeTags(id), interpretation: '', path, provisional: true, untitled: true });
  });
  MEMES.splice(0, MEMES.length, ...next);
  return MEMES;
}

const lexicon = Object.freeze({
  fatigue: ['방전', '피곤', '피로', '지쳐', '지친', '지침', '지쳤', '힘들', '기력', '번아웃', '녹초', '기진맥진', '쓰러', '졸려', '졸린', '잠와', '잠온', '귀가', '커피', '누워', '누웠'],
  quiet: ['답장', '연락', '말걸지', '조용히있', '혼자있고', '내일할게', '대화하기싫'],
  overload: ['과부하', '결정', '생각하기', '생각하고싶지', '머리가', '머리속', '머릿속', '할일', '일이쌓', '막막', '업무', '마감', '시험공부', '공부중'],
  hollow: ['허무', '허전', '공허', '멍하', '멍해', '멍한', '멍함', '시험끝', '시험은끝', '시험이끝', '끝났는데', '끝난뒤', '뭘해야', '뭐해야', '다끝나', '텅빈', '텅비', '기쁘기보다', '신나기보다'],
  excited: ['금요일', '주말', '퇴근', '설레', '설렘', '신나', '신난', '신남', '기대', '기쁨', '행복', '해방', '두근', '좋은소식'],
  rest: ['휴식', '쉬고', '쉬겠', '쉬는날', '쉰다', '여유', '편안', '느긋', '긴장풀', '아무것도안할'],
  knowing: ['같은생각', '너도', '우리둘', '알지', '알잖', '눈빛', '눈치', '공모', '뒷이야기', '뒷얘기', '맥락', '굳이말', '말안해도', '말하지않아도', '그말', '들었지'],
  secret: ['비밀', '우리끼리', '둘만', '쉿', '말하지마', '말하면안', '말하지말', '입조심', '여기까지만', '숨기자'],
  awkward: ['당황', '어색', '민망', '이상하', '이상한', '의심', '뭐지', '들킨', '들켰'],
});

function normalize(value) {
  return String(value ?? '').toLocaleLowerCase('ko-KR').replace(/[\s\p{P}]/gu, '');
}

// Short animal names need whole-word matching: “개” must not match “고개”.
// These terms refer to visible source descriptions, not inferred meanings.
const subjects = [
  { name: '고양이', aliases: ['고양이', '냥이'], source: /고양이/u },
  { name: '개', aliases: ['개', '강아지'], source: /(?:^|\s)개(?:\s|$)/u },
  { name: '양', aliases: ['양'], source: /(?:^|\s)양(?:\s|$)/u },
  { name: '곰', aliases: ['곰'], source: /(?:^|\s)곰(?:\s|$)/u },
];
const particles = ['가', '이', '은', '는', '을', '를', '도', '와', '과', '의', '로', '랑', '짤'];

function searchTerms(value) {
  return String(value ?? '').toLocaleLowerCase('ko-KR').match(/[\p{L}\p{N}]+/gu) ?? [];
}

function directMatches(meme, normalized, tokens) {
  const idMatch = tokens.includes(meme.id.toLowerCase());
  const fields = [meme.title, meme.description, ...meme.tags].map(normalize);
  const subjectHits = subjects.filter(subject => (subject.source.test(meme.description) ||
    meme.tags.some(tag => subject.aliases.includes(tag))) &&
    subject.aliases.some(alias => tokens.some(token => token === alias ||
      particles.some(particle => token === alias + particle))));
  const subjectsInQuery = subjects.filter(subject => subject.aliases.some(alias =>
    tokens.some(token => token === alias || particles.some(particle => token === alias + particle))));
  const exactSubject = subjectsInQuery.length > 0 && tokens.length === 1;
  const isSubjectToken = token => subjectsInQuery.some(subject => subject.aliases.some(alias =>
    token === alias || particles.some(particle => token === alias + particle)));
  // A complete phrase, title, tag or source identifier is a direct lookup.
  const phraseMatch = !exactSubject && normalized.length >= 2 && fields.some(field => field.includes(normalized));
  // One-letter words (칼, 술, 꽃…) only match a tag that is exactly that word.
  const tagWords = meme.tags.map(normalize);
  const tokenHits = [...new Set(tokens.filter(token => !isSubjectToken(token) && !/^m\d+$/u.test(token) &&
    (token.length >= 2 ? fields.some(field => field.includes(token)) : tagWords.includes(token))))];
  const exactTag = tokens.length === 1 && !exactSubject && tokenHits.length > 0;
  const terms = [...new Set([
    ...(idMatch ? [meme.id] : []),
    ...subjectHits.map(subject => subject.name),
    ...tokenHits,
    ...(phraseMatch && tokens.length > 1 ? [String(normalized)] : []),
  ])];
  return {
    exact: idMatch || phraseMatch || exactTag || (exactSubject && subjectHits.length > 0),
    score: idMatch ? 1000 : (phraseMatch ? 12 : 0) + subjectHits.length * 8 + tokenHits.length * 2,
    terms,
  };
}

/**
 * Source IDs, visual subjects, titles and tags support direct text lookup.
 * Longer situation phrases also use the provisional intent associations above.
 * Unknown/empty queries return transparent browse fallbacks; this is not AI.
 */
export function findMemes(query = '', category = 'all') {
  const normalized = normalize(query);
  const tokens = searchTerms(query);
  const pool = MEMES.filter(meme => matchesCategory(meme, category));
  if (!normalized) return { items: [...pool], matched: false, terms: [] };

  const hits = Object.fromEntries(Object.entries(lexicon).map(([intent, words]) => [
    intent,
    words.filter(word => normalized.includes(normalize(word))),
  ]));
  // Do not read “신나기보다 멍하다” as straightforward excitement.
  if (/안신나|신나지않|신나기보다|기쁘기보다/.test(normalized)) {
    hits.excited = hits.excited.filter(word => !['신나', '신난', '신남', '기쁨'].includes(word));
  }

  const candidates = pool.map((meme, index) => {
    const profile = profiles.get(meme.id) || {};
    const relevant = Object.keys(profile).filter(intent => hits[intent].length > 0);
    const direct = directMatches(meme, normalized, tokens);
    const terms = [...new Set([...direct.terms, ...relevant.flatMap(intent => hits[intent])])];
    const intentScore = relevant.reduce((sum, intent) => sum + profile[intent] * Math.min(2, hits[intent].length), 0);
    return { meme, index, direct, score: intentScore + Math.min(3, direct.score), terms };
  });
  // “커피” finds coffee-containing sources, rather than every tired character.
  // Explicit titles/IDs similarly stay precise; longer contexts keep intent ranking.
  const hasDirectLookup = candidates.some(entry => entry.direct.exact);
  const ranked = (hasDirectLookup
    ? candidates.filter(entry => entry.direct.exact).map(entry => ({ ...entry, score: entry.direct.score, terms: entry.direct.terms }))
    : candidates.filter(entry => entry.score > 0)
  ).sort((a, b) => b.score - a.score || b.direct.score - a.direct.score || a.index - b.index);

  if (!ranked.length) return { items: [...pool], matched: false, terms: [] };
  return {
    items: ranked.map(entry => entry.meme),
    matched: true,
    terms: [...new Set(ranked.flatMap(entry => entry.terms))],
  };
}
