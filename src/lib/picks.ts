import type { Condition, Phase, Weather } from './sky';

/**
 * 먹을거 · 할 일 후보
 *
 * 한 줄 = "이름|한 줄 이유|어울리는 조건|안 어울리는 조건"
 * 이유에 쓰는 자리표시: {f} 체감온도, {wind} 바람, {hum} 습도, {uv} 자외선, {hi} 최고, {lo} 최저, {gap} 일교차
 *
 * 조건 꼬리표
 *   날씨: rain snow fog clear cloudy storm windy calm humid dry uv
 *   기온: hot(27↑) warm(20~27) mild(12~20) chilly(4~12) cold(4↓) freeze(-5↓) swing(일교차 10↑)
 *   시간: dawn day dusk night   요일: weekend weekday
 *   계절: spring summer autumn winter   nice = 밖에 나가기 좋은 날
 */

export interface Pick {
  title: string;
  why: string;
}

const FOODS = `
김치전과 막걸리|비 오는 날엔 지글지글 전 부치는 소리가 제맛이에요.|rain|hot
해물파전|빗소리랑 기름 소리가 꼭 닮았어요.|rain cloudy|hot
감자전|비 오는 오후, 바삭한 감자전 한 장.|rain|
칼국수|빗소리 들으며 후루룩 칼국수 한 그릇.|rain chilly mild|hot
수제비|비 오는 날 쫀득한 수제비 한 그릇 어때요?|rain chilly|hot
얼큰한 짬뽕|눅눅한 날엔 뜨겁고 얼큰한 국물이 개운해요.|rain cold chilly|
부대찌개|비 오는 저녁, 보글보글 끓는 냄비 하나.|rain cold winter|hot
잔치국수|가볍게 따끈한 국물이 당기는 날이에요.|rain mild|cold hot
쌀국수|촉촉한 날엔 맑고 따뜻한 국물이 좋아요.|rain mild chilly cloudy|hot
우동|탱글한 면에 따끈한 국물, 창밖은 비.|rain snow cold|hot
오코노미야키|비 오는 날 철판 앞에 앉아 있고 싶어요.|rain night|
카레라이스|흐린 날엔 집 안 가득 카레 냄새가 포근해요.|rain cloudy mild|
피자 한 판|나가기 싫은 날엔 배달이 정답이에요.|rain storm night weekend|
라면 한 그릇|궂은 날 밤엔 집에서 끓여 먹는 라면이 최고예요.|night rain snow storm|
닭한마리|추적추적한 날, 칼국수 사리까지 든든하게.|rain cold|hot
어묵탕과 군고구마|체감 {f}°C, 손이 시릴 땐 따끈한 국물이에요.|cold snow winter|hot warm
뜨끈한 국밥|체감 {f}°C, 이런 날엔 든든한 국밥이 최고예요.|cold freeze winter|hot warm
설렁탕|뽀얀 국물에 김치 하나면 몸이 녹아요.|cold freeze|hot
육개장|얼큰하게 땀 한 번 쭉 빼요.|cold rain|hot
감자탕|추운 밤, 뼈 발라 먹는 재미까지.|cold winter night|hot
굴국밥|겨울에만 먹을 수 있는 시원한 맛이에요.|winter cold|summer hot
김치찌개|쌀쌀한 날엔 어떤 날씨에도 실패 없는 한 그릇.|chilly cold|hot
된장찌개|구수한 냄새에 하루가 차분해져요.|chilly mild cloudy|hot
순두부찌개|체감 {f}°C, 쌀쌀할 땐 보글보글 찌개예요.|chilly cold|hot
샤브샤브|찬 바람 부는 날엔 냄비 가운데 두고 둘러앉기.|cold chilly windy|hot
훠궈|체감 {f}°C, 얼얼하게 몸을 데워요.|cold freeze snow|hot
마라탕|으슬으슬한 날엔 얼얼한 국물이 당겨요.|cold chilly rain|hot
마라샹궈|바람 찬 날 매콤하게 기운 내요.|cold windy|hot
붕어빵|찬바람 부는 길에 하나씩 꺼내 먹기 좋아요.|cold chilly winter|hot warm summer
호떡|겨울 길거리의 달콤한 온기예요.|cold winter|hot summer
군밤|종이봉투 속 따끈한 군밤, 겨울 냄새예요.|winter cold|summer hot
호빵|김이 모락모락, 손난로 대신이에요.|winter cold snow|summer hot
오뎅바에서 따끈한 사케|추운 밤 김 서린 가게에 들어가고 싶어요.|night cold winter|hot dawn
방어회|지금이 제철, 기름 오른 방어예요.|winter cold|summer hot
과메기|찬 바람에 잘 마른 겨울 별미예요.|winter|summer
꽃게탕|가을 꽃게가 살이 꽉 찼어요.|autumn chilly|hot
대하구이|가을엔 소금 위에서 톡톡 튀는 대하.|autumn|
전어구이|집 나간 며느리도 돌아온다는 가을 전어.|autumn|
도다리쑥국|봄에만 맛보는 향긋한 국이에요.|spring|
주꾸미볶음|봄 주꾸미가 제일 쫄깃해요.|spring|
딸기 디저트|딸기 철엔 딸기로 가득한 디저트를.|spring winter|summer
물냉면|체감 {f}°C, 살얼음 동동 냉면으로 열을 식혀요.|hot summer|cold chilly winter
비빔냉면|더운 날 새콤달콤 매콤하게.|hot warm|cold
밀면|더위엔 시원한 밀면 한 그릇.|hot|cold
콩국수|더운 날 고소하고 시원한 한 그릇.|hot summer|cold
메밀소바|차갑게 쯔유에 콕 찍어 먹어요.|hot warm|cold
비빔국수|입맛 없는 더운 날엔 새콤한 비빔국수.|hot warm|cold
쫄면|쫄깃하고 새콤하게 기분 전환.|warm hot|cold
월남쌈|더운 날 가볍고 산뜻하게.|hot warm|cold
삼계탕|습도 {hum}%, 이열치열로 기운을 챙겨요.|hot humid summer|
장어덮밥|더위에 지친 몸에 든든한 보양.|hot summer|
팥빙수|후식은 무조건 시원하게요.|hot summer|cold winter
아이스크림|한낮 {hi}°C, 녹기 전에 얼른!|hot|cold
수박 한 통|여름엔 역시 차갑게 식힌 수박이죠.|hot summer|cold winter
치킨과 맥주|선선한 밤, 치맥 한잔 어때요?|night warm mild weekend|freeze dawn
삼겹살에 소주|하루 끝엔 지글지글 삼겹살.|night chilly mild|dawn
닭갈비|쌀쌀한 저녁 철판 위에서 볶아 먹어요.|chilly mild dusk night|
양꼬치|바람 부는 밤엔 숯불 앞이 따뜻해요.|night windy chilly|dawn
떡볶이와 튀김|선선한 밤엔 분식이 당기죠.|night chilly mild|dawn
타코야키|출출한 밤 동글동글 간식.|night chilly|dawn
비빔밥|날이 좋으니 산뜻하게 한 그릇.|clear mild warm spring|
김밥 들고 공원 점심|바람 {wind}m/s로 약해서 밖에서 먹기 좋아요.|nice day|rain snow windy cold night
샌드위치와 커피|가볍게 들고 다니며 먹기 좋아요.|nice clear day|rain snow
샐러드 볼|날이 좋은 날엔 가볍고 상큼하게.|warm mild clear|cold
포케|산뜻한 날 알록달록한 한 그릇.|warm hot clear|cold
타코|날씨 좋은 주말엔 가볍게 타코.|warm weekend|cold
팬케이크 브런치|느긋한 주말 아침엔 브런치예요.|weekend day mild|night
토마토 파스타|맑은 날엔 상큼한 토마토 파스타.|clear mild|
크림 파스타|흐린 날엔 부드럽고 꾸덕하게.|cloudy chilly|hot
따뜻한 라떼와 스콘|안개 낀 날엔 느긋한 카페 브런치가 어울려요.|fog cloudy chilly dawn|hot
뱅쇼|추운 밤엔 따뜻하게 끓인 와인 한 잔.|winter cold night|hot summer dawn
핫초코|눈 오는 날엔 달콤하고 따뜻하게.|snow cold|hot
유자차|찬 바람에 목이 칼칼할 땐 유자차.|cold winter windy|hot
고구마라떼|추운 날 달달하고 든든하게.|cold|hot
아이스 아메리카노|한낮 {hi}°C, 얼음 가득 채워서.|hot warm|cold
죽 한 그릇|이른 아침엔 속 편한 죽이 좋아요.|dawn fog chilly|hot dusk night
토스트와 따뜻한 우유|새벽엔 간단하고 포근하게.|dawn|dusk night
해장국|찬 새벽 공기엔 뜨끈한 해장국.|dawn cold|hot dusk night
누룽지 끓여 먹기|구수하게 속을 데우는 아침.|dawn cold|dusk night
`;

const TODOS = `
한강 따라 자전거|바람 {wind}m/s에 비 소식도 없어요.|nice weekend day|rain snow windy hot cold night
동네 한 바퀴 산책|크게 궂은 날씨가 아니에요. 가볍게 걸어요.|nice mild|rain snow storm freeze
퇴근길 한 정거장 먼저 내려 걷기|오늘 같은 날엔 조금 걸어도 좋아요.|nice weekday dusk|rain snow
공원 피크닉|체감 {f}°C, 돗자리 펴기 딱 좋은 날이에요.|nice day weekend|rain snow windy cold night
사진 찍으러 나가기|하늘이 예쁜 날엔 기록을 남겨요.|clear day|rain snow storm night
그늘길 산책|자외선 지수 {uv}로 높아서 그늘로 다녀요.|uv day warm|rain night
드라이브|창문 조금 내리고 좋아하는 노래 틀기.|clear mild warm|rain fog snow
바다 보러 가기|맑은 날의 바다는 색이 달라요.|clear warm hot|rain cold windy night
등산|선선해서 오르기 좋은 날이에요.|nice autumn spring|rain hot cold windy night
단풍 구경|가을 볕에 단풍이 제일 예뻐요.|autumn clear|rain night
꽃구경|봄꽃 보러 가기 딱 좋은 날이에요.|spring clear|rain night
캠핑 가서 불멍|선선한 밤, 장작 타는 소리 들어요.|nice chilly weekend|rain snow windy
테니스·배드민턴|바람이 잔잔해서 공이 똑바로 날아가요.|nice calm|windy rain night
연날리기|바람 {wind}m/s, 연이 잘 뜨는 날이에요.|windy clear|rain storm night
이불 빨래|볕 좋고 바람 잘 드는 날엔 빨래가 잘 말라요.|clear dry day|rain humid snow night
노을 보러 옥상·강변으로|지금이 해 지는 시간이에요.|dusk clear cloudy|rain snow dawn day night
별 보러 가기|구름 없는 맑은 밤이에요.|night clear|cloudy rain snow fog dawn day dusk
야경 드라이브|맑은 밤엔 불빛이 또렷해요.|night clear|fog rain dawn day
한강에서 라면|선선한 밤 강바람 맞으며 한 그릇.|night mild warm|rain cold
야시장 구경|더운 날은 밤 시장이 활기차요.|night warm hot summer|rain
루프탑 바|따뜻한 밤엔 하늘 가까이서 한잔.|night warm|cold rain
창가에서 영화 한 편|하루를 마무리하기 좋은 시간이에요.|night rain snow cloudy|
일기 쓰기|오늘 하루를 한 줄로 남겨요.|night|
반신욕|체감 {f}°C, 뜨끈하게 몸을 풀어요.|cold night|hot
이불 속 드라마 정주행|추운 밤엔 이불 밖은 위험해요.|cold night snow|hot
동네 책방 구경|실내에서 빗소리 들으며 쉬어요.|rain cloudy|
빗소리 틀어 놓고 책 읽기|창밖 빗소리가 최고의 배경음이에요.|rain|
우산 쓰고 빗길 산책|가는 비 오는 날의 산책은 또 달라요.|rain mild warm|storm windy cold
전시 보러 가기|궂은 날엔 실내 나들이가 좋아요.|rain hot cold|
미술관 산책|시야가 짧은 날엔 실내 나들이가 안전해요.|fog rain|
방 정리하고 차 한 잔|나가기 애매한 날엔 집을 정돈해요.|rain cloudy|
사진첩 정리하기|비 오는 날 옛날 사진 꺼내 보기.|rain cloudy|
플레이리스트 만들기|오늘 같은 날씨에 맞는 노래를 모아요.|cloudy rain night|
손편지 쓰기|흐린 날엔 마음이 차분해져요.|cloudy autumn winter|
홈베이킹|오븐 온기로 집 안을 데워요.|rain snow weekend cold|
보드게임 카페|날씨 궂은 날 친구들이랑 실내에서.|rain windy weekend|
코인노래방|비 오는 밤엔 목청껏 한 곡.|rain night|
퍼즐 맞추기|밖이 궂은 날 천천히 한 조각씩.|rain snow cold|
제습기 틀고 옷장 정리|습도 {hum}%, 눅눅해지기 전에 정리해요.|humid rain|
눈사람 만들기|눈이 내리는 날만 할 수 있어요.|snow day|night
눈 오는 거리 걷기|소복소복 눈 밟는 소리 들어요.|snow|storm
따뜻한 카페에서 창밖 구경|느긋하게 창밖을 보는 날이에요.|snow cold fog cloudy|hot
아이스링크 스케이트|겨울에만 할 수 있는 거예요.|winter cold|
찜질방|체감 {f}°C, 몸을 지져요.|freeze cold|hot
동네 목욕탕|추운 날 뜨거운 탕에 쏙.|cold winter|hot
뜨개질 시작하기|긴 겨울밤 손이 심심할 때.|cold winter night|hot summer
온천 여행 계획 세우기|추울 땐 따끈한 온천 생각이 나요.|cold winter|
차 우려 마시기|천천히 차 한 잔 우리는 시간.|cold fog rain chilly|
안개 사진 찍기|몽환적인 사진이 나오는 날이에요.|fog|
명상하기|조용한 날엔 마음도 가라앉혀요.|fog dawn cloudy|
실내 클라이밍|바람이 {wind}m/s로 세서 실내가 좋아요.|windy rain|
볼링 한 판|밖이 궂은 날엔 실내에서 스트라이크.|windy rain night|
영화관 가기|날씨 피해서 시원하고 어두운 곳으로.|hot cold rain|
쇼핑몰 구경|궂은 날엔 실내에서 걷기.|hot cold rain windy|
도서관에서 더위 피하기|체감 {f}°C, 한낮엔 시원한 곳에 있어요.|hot day|cold night
워터파크·수영장|더운 날엔 물이 최고예요.|hot summer day|rain cold night
계곡 물놀이|발 담그고 수박 먹기.|hot summer weekend|rain cold night
에어컨 아래 낮잠|한낮 {hi}°C, 잠깐 쉬어 가요.|hot day|cold night mild chilly
새벽 산책|고요한 새벽 공기가 맑아요.|dawn calm|rain snow freeze day dusk night
해돋이 보기|맑은 새벽이라 해가 잘 보여요.|dawn clear|cloudy rain fog day dusk night
아침 러닝|선선한 새벽, 달리기 좋은 온도예요.|dawn mild chilly|rain hot freeze day dusk night
스트레칭·요가|하루를 천천히 시작해요.|dawn|
조깅|체감 {f}°C, 뛰기 딱 좋아요.|mild chilly nice|rain hot
겉옷 하나 챙겨 나들이|일교차가 {gap}도예요. 벗고 입기 편하게.|swing nice|rain
`;

interface Item {
  title: string;
  why: string;
  like: string[];
  avoid: string[];
}

const parse = (raw: string): Item[] =>
  raw
    .trim()
    .split('\n')
    .map((l) => {
      const [title, why, like = '', avoid = ''] = l.split('|');
      return { title, why, like: like.split(/\s+/).filter(Boolean), avoid: avoid.split(/\s+/).filter(Boolean) };
    });

const FOOD_ITEMS = parse(FOODS);
const TODO_ITEMS = parse(TODOS);

const r = (n: number) => Math.round(n);

function tagsOf(w: Weather, c: Condition, p: Phase) {
  const t = new Set<string>();
  const f = w.feels;
  const wet = c === 'rain' || c === 'storm' || w.popMax >= 60;
  if (wet) t.add('rain');
  if (c === 'storm') t.add('storm');
  if (c === 'snow') t.add('snow');
  if (c === 'fog') t.add('fog');
  if (c === 'clear') t.add('clear');
  if (c === 'cloudy') t.add('cloudy');
  if (w.windSpeed >= 7) t.add('windy');
  if (w.windSpeed < 4) t.add('calm');
  if (w.humidity >= 75) t.add('humid');
  if (w.humidity < 45) t.add('dry');
  if (w.uv >= 6 && (c === 'clear' || c === 'cloudy')) t.add('uv');
  if (f >= 27) t.add('hot');
  else if (f >= 20) t.add('warm');
  else if (f >= 12) t.add('mild');
  else if (f >= 4) t.add('chilly');
  else t.add('cold');
  if (f <= -5) t.add('freeze'), t.add('cold');
  if (w.hi - w.lo >= 10) t.add('swing');
  t.add(p);
  t.add(w.weekday === 0 || w.weekday === 6 ? 'weekend' : 'weekday');
  const m = new Date(w.now).getUTCMonth() + 1;
  t.add(m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter');
  if ((c === 'clear' || c === 'cloudy') && w.windSpeed < 6 && f >= 8 && f <= 27 && w.popMax < 40) t.add('nice');
  return t;
}

function fill(why: string, w: Weather) {
  return why
    .replace('{f}', String(r(w.feels)))
    .replace('{wind}', String(r(w.windSpeed)))
    .replace('{hum}', String(r(w.humidity)))
    .replace('{uv}', String(r(w.uv)))
    .replace('{hi}', String(r(w.hi)))
    .replace('{lo}', String(r(w.lo)))
    .replace('{gap}', String(r(w.hi - w.lo)));
}

/** 하루 안에서는 같은 순서, 날이 바뀌면 살짝 다른 순서 */
function jitter(s: string, seed: number) {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/** 시간대·요일은 덤으로만 */
const SOFT = new Set(['dawn', 'day', 'dusk', 'night', 'weekend', 'weekday']);

function rank(items: Item[], w: Weather, c: Condition, p: Phase, count: number): Pick[] {
  const t = tagsOf(w, c, p);
  const day = Math.floor(w.now / 86400000);
  const scored = items
    .filter((it) => !it.avoid.some((a) => t.has(a)))
    .map((it) => {
      const hit = it.like.filter((l) => t.has(l));
      const hard = hit.filter((l) => !SOFT.has(l)).length;
      return { it, hard, s: hard * 2 + (hit.length - hard) + jitter(it.title, day) * 1.5 };
    })
    .filter((x) => x.hard >= 1) // 날씨·기온·계절 조건이 하나는 맞아야 (시간대만 맞는 건 제외)
    .sort((a, b) => b.s - a.s)
    .slice(0, count);
  return scored.map(({ it }) => ({ title: it.title, why: fill(it.why, w) }));
}

export function foodsFor(w: Weather, c: Condition, p: Phase): Pick[] {
  const list = rank(FOOD_ITEMS, w, c, p, 8);
  return list.length ? list : [{ title: '따끈한 김치찌개', why: '어떤 날씨에도 실패 없는 한 그릇.' }];
}

export function todosFor(w: Weather, c: Condition, p: Phase): Pick[] {
  const list = rank(TODO_ITEMS, w, c, p, 8);
  return list.length ? list : [{ title: '가볍게 산책', why: '크게 궂은 날씨는 아니에요.' }];
}

export const pickCounts = () => ({ foods: FOOD_ITEMS.length, todos: TODO_ITEMS.length });
