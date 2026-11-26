import { localMs, type RawForecast } from './openMeteo';

export type Condition = 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog' | 'storm';
export type Phase = 'dawn' | 'day' | 'dusk' | 'night';

export const CONDITION_LABEL: Record<Condition, string> = {
  clear: '맑음',
  cloudy: '구름',
  rain: '비',
  snow: '눈',
  fog: '안개',
  storm: '뇌우',
};
export const PHASE_LABEL: Record<Phase, string> = { dawn: '새벽', day: '낮', dusk: '노을', night: '밤' };

/** WMO weather_code → 6가지 묶음 */
export function wmoToCondition(code: number): Condition {
  if (code <= 1) return 'clear';
  if (code <= 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'rain'; // 51–67, 80–82 (이슬비·비·소나기·어는 비)
}

/** 일출·일몰 기준 시간대 */
export function phaseAt(now: number, sunrise: number, sunset: number): Phase {
  const H = 3600_000;
  if (now >= sunrise - H && now < sunrise + 0.75 * H) return 'dawn';
  if (now >= sunset - H && now < sunset + 0.75 * H) return 'dusk';
  if (now >= sunrise + 0.75 * H && now < sunset - H) return 'day';
  return 'night';
}

export interface Hour {
  t: number;
  temp: number;
  feels: number;
  pop: number;
  precip: number;
  condition: Condition;
  wind: number;
}

export interface Weather {
  now: number; // 현지 기준 ms
  weekday: number;
  temp: number;
  feels: number;
  humidity: number;
  precip: number;
  code: number;
  condition: Condition;
  windSpeed: number; // m/s
  windDir: number; // 바람이 불어오는 방향(°)
  hi: number;
  lo: number;
  uv: number;
  popMax: number;
  sunrise: number;
  sunset: number;
  phase: Phase;
  hours: Hour[]; // 지금부터 24시간
}

export function toWeather(r: RawForecast): Weather {
  const now = Date.now() + r.utc_offset_seconds * 1000;
  const c = r.current;
  const d = r.daily;
  const todayIdx = Math.max(0, d.time.findIndex((t) => localMs(t) + 86400_000 > now));
  const sunrise = localMs(d.sunrise[todayIdx]);
  const sunset = localMs(d.sunset[todayIdx]);

  const hourStart = now - (now % 3600_000);
  const hours: Hour[] = [];
  r.hourly.time.forEach((t, i) => {
    const ms = localMs(t);
    if (ms >= hourStart && hours.length < 24) {
      hours.push({
        t: ms,
        temp: r.hourly.temperature_2m[i],
        feels: r.hourly.apparent_temperature[i],
        pop: r.hourly.precipitation_probability[i] ?? 0,
        precip: r.hourly.precipitation[i] ?? 0,
        condition: wmoToCondition(r.hourly.weather_code[i]),
        wind: r.hourly.wind_speed_10m[i] ?? 0,
      });
    }
  });

  return {
    now,
    weekday: new Date(now).getUTCDay(),
    temp: c.temperature_2m,
    feels: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    precip: c.precipitation,
    code: c.weather_code,
    condition: wmoToCondition(c.weather_code),
    windSpeed: c.wind_speed_10m,
    windDir: c.wind_direction_10m,
    hi: d.temperature_2m_max[todayIdx],
    lo: d.temperature_2m_min[todayIdx],
    uv: d.uv_index_max[todayIdx] ?? 0,
    popMax: d.precipitation_probability_max[todayIdx] ?? 0,
    sunrise,
    sunset,
    phase: phaseAt(now, sunrise, sunset),
    hours,
  };
}

/* ---------- 하늘 색 (날씨 × 시간대) ---------- */

export interface Palette {
  skyTop: string;
  skyBottom: string;
  wall: string;
  wallDeep: string;
  ink: string;
  inkSoft: string;
  glassInk: string;
  accent: string;
  accentInk: string;
}

const PHASE_BASE: Record<Phase, Palette> = {
  dawn: { skyTop: '#5D6EA6', skyBottom: '#F1C3A6', wall: '#E9E0DC', wallDeep: '#D8CBC6', ink: '#2C2A44', inkSoft: '#5E586E', glassInk: '#FBF4EC', accent: '#4B5A9C', accentInk: '#F8F3EA' },
  day: { skyTop: '#6FAEDD', skyBottom: '#D2E8F3', wall: '#EFE6D6', wallDeep: '#DFD2BD', ink: '#2B2A3A', inkSoft: '#62584E', glassInk: '#1F2A44', accent: '#2E4A7A', accentInk: '#F8F3EA' },
  dusk: { skyTop: '#4A4683', skyBottom: '#F0956A', wall: '#EEDFD2', wallDeep: '#DEC8B7', ink: '#33263A', inkSoft: '#6A5560', glassInk: '#FFF3E6', accent: '#A8482A', accentInk: '#FFF6EE' },
  night: { skyTop: '#0D142C', skyBottom: '#2C3762', wall: '#1E2338', wallDeep: '#151A2B', ink: '#EDE6D8', inkSoft: '#A9A3B6', glassInk: '#F4EEDD', accent: '#E2B65C', accentInk: '#1E2338' },
};

/** 날씨가 하늘에 덧씌우는 색과 세기 */
const CONDITION_VEIL: Record<Condition, { color: string; amount: number; wall: number }> = {
  clear: { color: '#000000', amount: 0, wall: 0 },
  cloudy: { color: '#9AA3AC', amount: 0.45, wall: 0.1 },
  rain: { color: '#56636F', amount: 0.62, wall: 0.16 },
  snow: { color: '#B9C3D0', amount: 0.5, wall: 0.1 },
  fog: { color: '#C6C9C8', amount: 0.7, wall: 0.12 },
  storm: { color: '#2F3542', amount: 0.74, wall: 0.2 },
};

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function paletteFor(condition: Condition, phase: Phase): Palette {
  const base = PHASE_BASE[phase];
  const veil = CONDITION_VEIL[condition];
  const night = phase === 'night';
  const skyAmt = night ? veil.amount * 0.45 : veil.amount;
  const veilColor = night ? mix(veil.color, '#141A30', 0.6) : veil.color;
  const skyTop = mix(base.skyTop, veilColor, skyAmt);
  const skyBottom = mix(base.skyBottom, veilColor, skyAmt * 0.9);
  // 흐린 낮에는 유리 위 글자를 밝게 (하늘이 어두워지므로)
  const darkSky = !night && (condition === 'rain' || condition === 'storm');
  return {
    ...base,
    skyTop,
    skyBottom,
    wall: mix(base.wall, veilColor, veil.wall),
    wallDeep: mix(base.wallDeep, veilColor, veil.wall),
    glassInk: darkSky ? '#F6F2EA' : base.glassInk,
  };
}
