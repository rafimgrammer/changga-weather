import { cachedJson } from './fetcher';

/** 날씨 정보: Open-Meteo (https://open-meteo.com, CC BY 4.0). API 키 없이 브라우저에서 바로 호출합니다. */
const FORECAST = 'https://api.open-meteo.com/v1/forecast';
const GEO = 'https://geocoding-api.open-meteo.com/v1';

export interface Place {
  id?: number;
  /** 국내 행정구역 키 ("경기도 수원시"). 있으면 지오코딩 없이 좌표를 씀 */
  kr?: string;
  name: string;
  admin1?: string;
  country?: string;
  countryCode?: string;
  lat: number;
  lon: number;
}

interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
  country_code?: string;
}

const toPlace = (r: GeoResult): Place => ({
  id: r.id,
  name: r.name,
  admin1: r.admin1,
  country: r.country,
  countryCode: r.country_code,
  lat: r.latitude,
  lon: r.longitude,
});

export async function searchPlaces(q: string, signal?: AbortSignal): Promise<Place[]> {
  const url = `${GEO}/search?name=${encodeURIComponent(q)}&count=8&language=ko&format=json`;
  const data = await cachedJson<{ results?: GeoResult[] }>(url, signal);
  // 국내 시·군·구·읍·면·동은 korea.ts에서 먼저 찾으므로, 여기선 검색 API의 관련도 순서를 그대로 씀
  // (예전엔 한국 결과를 무조건 앞으로 올려서 "Tokyo"에 전남의 작은 마을이 먼저 나왔음)
  return (data.results ?? []).map(toPlace);
}

export async function getPlaceById(id: number, signal?: AbortSignal): Promise<Place | null> {
  const url = `${GEO}/get?id=${id}&language=ko`;
  try {
    const r = await cachedJson<GeoResult & { error?: boolean }>(url, signal);
    return r && !r.error && typeof r.latitude === 'number' ? toPlace(r) : null;
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    return null;
  }
}

export async function resolvePlaceByName(name: string, signal?: AbortSignal): Promise<Place | null> {
  const list = await searchPlaces(name, signal);
  return list[0] ?? null;
}

/* ---------- 예보 ---------- */

export interface RawForecast {
  utc_offset_seconds: number;
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    wind_speed_10m: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
  };
}

export async function fetchForecast(lat: number, lon: number, signal?: AbortSignal) {
  const p = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lon.toFixed(3),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day',
    hourly: 'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m',
    daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
    timezone: 'auto',
    wind_speed_unit: 'ms',
    forecast_days: '2',
  });
  return cachedJson<RawForecast>(`${FORECAST}?${p}`, signal);
}

/* ---------- 여러 곳 지금 날씨 (지역 고르기 목록용) ---------- */

export interface NowLite {
  temp: number;
  code: number;
  isDay: boolean;
}

interface RawNow {
  current: { temperature_2m: number; weather_code: number; is_day: number };
}

/** 좌표 여러 개의 지금 기온·날씨를 한 번에 (Open-Meteo 다중 좌표 호출) */
export async function fetchNowMany(points: { lat: number; lon: number }[], signal?: AbortSignal): Promise<NowLite[]> {
  if (!points.length) return [];
  const p = new URLSearchParams({
    latitude: points.map((x) => x.lat.toFixed(3)).join(','),
    longitude: points.map((x) => x.lon.toFixed(3)).join(','),
    current: 'temperature_2m,weather_code,is_day',
    timezone: 'auto',
  });
  const data = await cachedJson<RawNow | RawNow[]>(`${FORECAST}?${p}`, signal);
  const list = Array.isArray(data) ? data : [data];
  return list.map((d) => ({ temp: d.current.temperature_2m, code: d.current.weather_code, isDay: d.current.is_day === 1 }));
}

/** "2026-11-26T15:00" 같은 현지 시각 문자열을 '현지 기준 ms'로 (UTC처럼 취급해 비교용으로만 씀) */
export const localMs = (t: string) => Date.parse(t.length === 10 ? `${t}T00:00Z` : `${t}Z`);
