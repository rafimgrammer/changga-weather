import { type Condition, type Weather } from './sky';

/* ---------- 한국어 조사 ---------- */
function hasBatchim(word: string) {
  const ch = word.trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return /[013678lmnr]$/i.test(ch); // 숫자·영문 대충
  return (code - 0xac00) % 28 !== 0;
}
export const eul = (w: string) => `${w}${hasBatchim(w) ? '을' : '를'}`;
export const iga = (w: string) => `${w}${hasBatchim(w) ? '이' : '가'}`;
export const eunneun = (w: string) => `${w}${hasBatchim(w) ? '은' : '는'}`;

const r = (n: number) => Math.round(n);

/* ---------- 옷차림 ---------- */

export type GarmentShape =
  | 'tank' | 'tee' | 'shirt' | 'knit' | 'cardigan' | 'sweat' | 'hoodie' | 'windbreaker' | 'denim' | 'jacket'
  | 'field' | 'trench' | 'leather' | 'fleece' | 'vest' | 'coat' | 'puffer' | 'padding';

/** 옷의 성질. 양수는 강점, 음수는 약점 (-1 ~ 2) */
export interface GarmentTags {
  wind?: number; // 바람 막는 정도
  rain?: number; // 비에 강한 정도
  snow?: number; // 눈·한파에 강한 정도
  sun?: number; // 햇볕 가리는 정도
  layer?: boolean; // 벗고 입기 쉬움 (일교차)
}

export interface Garment {
  name: string; // 옷걸이 이름표
  shape: GarmentShape;
  color: string;
  min: number; // 편한 체감온도 범위
  max: number;
  top: string;
  bottom: string;
  outer?: string;
  trait: string; // 이 옷의 특성 한 줄
  tags: GarmentTags;
}

/** 가벼운 옷 → 따뜻한 옷 순서 */
export const GARMENTS: Garment[] = [
  { name: '민소매', shape: 'tank', color: '#E7D9B8', min: 27, max: 45, top: '민소매', bottom: '반바지',
    trait: '바람이 제일 잘 통해요. 대신 햇볕은 그대로 받아요.', tags: { sun: -1 } },
  { name: '린넨 셔츠', shape: 'shirt', color: '#EDE6D6', min: 25, max: 33, top: '린넨 셔츠', bottom: '린넨 바지',
    trait: '구김은 가도 통기성 최고. 긴 소매가 햇볕을 가려줘요.', tags: { sun: 2 } },
  { name: '반팔 티', shape: 'tee', color: '#D8DEE6', min: 22, max: 29, top: '반팔 티', bottom: '얇은 면바지',
    trait: '어디든 무난한 기본템. 땀 흡수가 잘 돼요.', tags: {} },
  { name: '얇은 셔츠', shape: 'shirt', color: '#C7D6CF', min: 19, max: 24, top: '얇은 긴팔 셔츠', bottom: '면바지',
    trait: '에어컨 바람도 막고, 소매 걷으면 반팔처럼 입어요.', tags: { sun: 1, layer: true } },
  { name: '가디건', shape: 'cardigan', color: '#D9B9A0', min: 17, max: 23, top: '반팔 티', bottom: '슬랙스', outer: '얇은 가디건',
    trait: '더우면 벗어서 가방에 쏙. 일교차 큰 날 딱이에요.', tags: { layer: true } },
  { name: '맨투맨', shape: 'sweat', color: '#9DAEC4', min: 15, max: 21, top: '맨투맨', bottom: '청바지',
    trait: '편하고 적당히 따뜻해요. 바람은 그대로 들어와요.', tags: { wind: -1 } },
  { name: '후드티', shape: 'hoodie', color: '#A7A9AC', min: 13, max: 20, top: '후드티', bottom: '조거 팬츠',
    trait: '모자가 바람과 가랑비를 살짝 막아줘요. 움직이기 편해요.', tags: { wind: 1 } },
  { name: '바람막이', shape: 'windbreaker', color: '#6E9C8E', min: 10, max: 18, top: '반팔 티', bottom: '면바지', outer: '바람막이',
    trait: '바람과 비를 막고 접으면 손바닥만 해져요. 보온은 약해요.', tags: { wind: 2, rain: 2, layer: true } },
  { name: '청자켓', shape: 'denim', color: '#6F8BB0', min: 14, max: 19, top: '반팔 티', bottom: '면바지', outer: '청자켓',
    trait: '캐주얼하고 튼튼해요. 비 맞으면 무겁고 잘 안 말라요.', tags: { wind: 1, rain: -1 } },
  { name: '블레이저', shape: 'jacket', color: '#4E5468', min: 13, max: 18, top: '셔츠', bottom: '슬랙스', outer: '블레이저',
    trait: '단정해서 출근·약속 자리에 좋아요.', tags: {} },
  { name: '야상', shape: 'field', color: '#7D8A6A', min: 9, max: 15, top: '맨투맨', bottom: '청바지', outer: '야상',
    trait: '주머니 많고 바람에 강해요. 막 입기 좋아요.', tags: { wind: 1 } },
  { name: '트렌치코트', shape: 'trench', color: '#B79B72', min: 9, max: 15, top: '얇은 니트', bottom: '슬랙스', outer: '트렌치코트',
    trait: '바람 막고 생활방수가 돼요. 간절기 대표 겉옷.', tags: { wind: 1, rain: 1 } },
  { name: '가죽 자켓', shape: 'leather', color: '#3B3236', min: 8, max: 14, top: '니트', bottom: '청바지', outer: '가죽 자켓',
    trait: '바람을 꽉 막아줘요. 대신 비에는 약해요.', tags: { wind: 2, rain: -1 } },
  { name: '플리스', shape: 'fleece', color: '#E4DCCB', min: 6, max: 13, top: '긴팔 티', bottom: '기모 바지', outer: '플리스',
    trait: '가볍고 포근해요. 바람은 숭숭 들어와요.', tags: { wind: -1, layer: true } },
  { name: '경량 패딩', shape: 'vest', color: '#8C6A8E', min: 4, max: 11, top: '니트', bottom: '청바지', outer: '경량 패딩 조끼',
    trait: '얇아서 코트 안에 껴입기 좋아요. 체감이 확 올라가요.', tags: { layer: true } },
  { name: '울 코트', shape: 'coat', color: '#5E5A6E', min: 2, max: 9, top: '니트에 히트텍', bottom: '슬랙스', outer: '울 코트',
    trait: '단정하고 따뜻해요. 비나 눈 맞으면 얼룩져요.', tags: { wind: 1, rain: -1, snow: -1 } },
  { name: '숏패딩', shape: 'puffer', color: '#C46A4E', min: -7, max: 5, top: '기모 후드', bottom: '기모 바지', outer: '숏패딩',
    trait: '가볍고 움직이기 편해요. 다리는 좀 추울 수 있어요.', tags: { wind: 1, rain: 1, snow: 1 } },
  { name: '롱패딩', shape: 'padding', color: '#2F3243', min: -40, max: 2, top: '두꺼운 니트', bottom: '기모 바지', outer: '롱패딩',
    trait: '무릎까지 덮는 최강 보온. 눈바람도 다 막아요.', tags: { wind: 2, rain: 1, snow: 2 } },
];

/** 옷 특성을 짧은 꼬리표로 */
export function tagLabels(g: Garment): { text: string; good: boolean }[] {
  const t = g.tags;
  const out: { text: string; good: boolean }[] = [];
  if ((t.wind ?? 0) >= 1) out.push({ text: '바람 막음', good: true });
  if ((t.wind ?? 0) < 0) out.push({ text: '바람 숭숭', good: false });
  if ((t.rain ?? 0) >= 2) out.push({ text: '방수', good: true });
  else if ((t.rain ?? 0) >= 1) out.push({ text: '생활방수', good: true });
  if ((t.rain ?? 0) < 0) out.push({ text: '비에 약함', good: false });
  if ((t.snow ?? 0) >= 1) out.push({ text: '눈·한파 OK', good: true });
  if ((t.snow ?? 0) < 0) out.push({ text: '눈에 약함', good: false });
  if ((t.sun ?? 0) >= 1) out.push({ text: '햇볕 가림', good: true });
  if ((t.sun ?? 0) < 0) out.push({ text: '햇볕 노출', good: false });
  if (t.layer) out.push({ text: '겹쳐 입기 좋음', good: true });
  return out;
}

interface Conditions { wet: boolean; windy: boolean; snowy: boolean; swing: boolean; sunny: boolean }

function conditionsOf(w: Weather): Conditions {
  return {
    wet: w.condition === 'rain' || w.condition === 'storm' || w.popMax >= 60,
    windy: w.windSpeed >= 7,
    snowy: w.condition === 'snow',
    swing: w.hi - w.lo >= 10,
    sunny: w.uv >= 6 && (w.condition === 'clear' || w.condition === 'cloudy') && w.feels >= 22,
  };
}

function scoreOf(g: Garment, w: Weather, k: Conditions) {
  const f = w.feels;
  const t = g.tags;
  let s =
    f < g.min ? 3 - (g.min - f) * 0.6 :
    f > g.max ? 3 - (f - g.max) * 0.6 :
    3 - Math.abs(f - (g.min + g.max) / 2) / (g.max - g.min);
  if (k.windy) s += (t.wind ?? 0) * 1.2;
  if (k.wet) s += (t.rain ?? 0) * 1.5;
  if (k.snowy) s += (t.snow ?? 0) * 1.2;
  if (k.swing && t.layer) s += 1;
  if (k.sunny) s += (t.sun ?? 0) * 0.8;
  return s;
}

/** 오늘 날씨에 어울리는 옷 (variant로 "다른 걸로"를 돌림) */
export function bestGarment(w: Weather, variant = 0): number {
  const k = conditionsOf(w);
  const ranked = GARMENTS.map((g, i) => ({ i, s: scoreOf(g, w, k) })).sort((a, b) => b.s - a.s);
  const pool = ranked.filter((x) => x.s >= ranked[0].s - 1).slice(0, 4);
  return pool[variant % pool.length].i;
}

export interface Outfit {
  garment: number;
  headline: string; // 메모에 쓰는 짧은 말
  pieces: { label: string; value: string }[];
  accessories: string[];
  layering: boolean;
  why: string;
}

export function outfitFor(w: Weather, picked: number = bestGarment(w)): Outfit {
  const idx = Math.min(GARMENTS.length - 1, Math.max(0, picked));
  const g = GARMENTS[idx];
  const k = conditionsOf(w);
  const t = g.tags;

  const acc: string[] = [];
  if (k.wet || w.hours.slice(0, 12).some((h) => h.pop >= 50)) acc.push('우산');
  if (w.uv >= 6 && (w.condition === 'clear' || w.condition === 'cloudy')) acc.push('선글라스');
  if (w.feels <= 3) acc.push('목도리');
  if (w.feels <= -3) acc.push('장갑');
  if (k.snowy) acc.push('미끄럼 덜한 신발');

  const main = g.outer ?? g.top;
  const headline = g.outer ? `${g.top} + ${g.outer}` : `${g.top} + ${g.bottom}`;

  const reason =
    k.wet && (t.rain ?? 0) > 0 ? '비 소식이 있어서' :
    k.snowy && (t.snow ?? 0) > 0 ? '눈이 와서' :
    k.windy && (t.wind ?? 0) > 0 ? `바람이 ${r(w.windSpeed)}m/s로 세서` :
    k.swing && t.layer ? `일교차가 ${r(w.hi - w.lo)}도라` :
    k.sunny && (t.sun ?? 0) > 0 ? '햇볕이 강해서' : '';
  let why = `체감 ${r(w.feels)}°C${reason ? `에 ${reason}` : '라'} ${eul(main)} 골랐어요.`;
  if (k.swing && !t.layer) why += ` 일교차가 ${r(w.hi - w.lo)}도라 얇게 겹쳐 입어요.`;

  return {
    garment: idx,
    headline,
    pieces: [
      { label: '상의', value: g.top },
      { label: '하의', value: g.bottom },
      { label: '겉옷', value: g.outer ?? '없어도 돼요' },
    ],
    accessories: acc,
    layering: k.swing,
    why,
  };
}

/** 옷장에서 다른 옷을 골랐을 때의 반응 */
export function wardrobeReaction(w: Weather, picked: number, best: number): string {
  const g = GARMENTS[picked];
  const k = conditionsOf(w);
  const f = w.feels;
  if (picked === best) return `좋아요! 오늘은 ${iga(g.name)} 딱이에요.`;
  if (f < g.min) {
    return g.min - f >= 5
      ? `${eunneun(g.name)} 오늘 너무 추울 거예요. 체감 ${r(f)}°C예요.`
      : `그건 오늘 좀 추울 거예요. 체감 ${r(f)}°C라 하나 더 걸쳐요.`;
  }
  if (f > g.max) {
    return f - g.max >= 5
      ? `${eunneun(g.name)} 오늘 꽤 더울 거예요. 한낮엔 ${r(w.hi)}°C까지 올라요.`
      : `그건 좀 더울 수 있어요. 한낮엔 ${r(w.hi)}°C예요. 벗기 편하면 괜찮아요.`;
  }
  const t = g.tags;
  if (k.wet && (t.rain ?? 0) < 0) return `온도는 맞는데 ${eunneun(g.name)} 비에 약해요. 우산 꼭 챙겨요.`;
  if (k.windy && (t.wind ?? 0) < 0) return `온도는 맞는데 바람이 ${r(w.windSpeed)}m/s라 숭숭 들어와요.`;
  if (k.snowy && (t.snow ?? 0) < 0) return '온도는 맞는데 눈 맞으면 얼룩질 수 있어요.';
  return `${iga(g.name)} 괜찮아요. 오늘 온도에 잘 맞아요.`;
}

/* ---------- 사람이 말하듯 한 줄 ---------- */

function hourLabel(ms: number) {
  const h = new Date(ms).getUTCHours();
  const ampm = h < 12 ? (h < 6 ? '새벽' : '오전') : h < 18 ? '오후' : '저녁';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${hh}시`;
}

export function weatherLine(w: Weather, c: Condition): string {
  const wetNow = c === 'rain' || c === 'storm';
  const soon = w.hours.slice(1, 13);
  if (!wetNow && c !== 'snow') {
    const start = soon.find((h) => h.pop >= 50 || h.precip >= 0.3);
    if (start) {
      const what = start.condition === 'snow' ? '눈' : '비';
      return `오늘은 우산 챙기세요, ${hourLabel(start.t)}쯤부터 ${what}가 와요.`.replace('눈가', '눈이');
    }
  }
  if (wetNow) {
    const stop = soon.find((h) => h.pop < 30 && h.precip < 0.1);
    return stop ? `비는 ${hourLabel(stop.t)}쯤 그쳐요. 그때까진 우산 꼭 챙기세요.` : '비가 하루 종일 이어져요. 우산 꼭 챙기세요.';
  }
  if (c === 'snow') return w.feels <= 0 ? '눈이 와요. 길이 미끄러우니 천천히 걸어요.' : '눈이 오지만 금방 녹아요. 발밑만 조심해요.';
  if (c === 'fog') return '안개가 짙어요. 운전하거나 자전거 탈 땐 천천히요.';
  if (w.hi - w.lo >= 10) return `아침저녁 ${Math.round(w.lo)}°, 한낮 ${Math.round(w.hi)}°. 일교차가 커요.`;
  if (w.windSpeed >= 8) return `바람이 ${Math.round(w.windSpeed)}m/s로 세요. 모자는 꽉 붙잡아요.`;
  if (w.uv >= 7) return '햇볕이 강해요. 선크림 꼭 바르세요.';
  const peak = w.hours.slice(0, 12).reduce((a, b) => (b.temp > a.temp ? b : a), w.hours[0]);
  if (peak && peak.temp - w.temp >= 2) return `${hourLabel(peak.t)}쯤 ${Math.round(peak.temp)}°까지 올라요. 창문 열어도 좋은 날이에요.`;
  return c === 'clear' ? '오늘은 창문 활짝 열어도 좋아요.' : '구름이 많지만 비 소식은 없어요.';
}
