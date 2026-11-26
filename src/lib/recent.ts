import type { Place } from './openMeteo';

/** 최근 본 도시 (도시 이름과 지역 키·지오코딩 id만, 내 위치는 저장하지 않음) */
const KEY = 'wx-recent-cities';

export const placeKey = (p: Place) => p.kr ?? (p.id != null ? String(p.id) : '');

export function loadRecent(): Place[] {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? '[]') as Place[]).filter((p) => placeKey(p));
  } catch {
    return [];
  }
}

export function pushRecent(p: Place) {
  const k = placeKey(p);
  if (!k) return;
  const list = [p, ...loadRecent().filter((x) => placeKey(x) !== k)].slice(0, 6);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* 무시 */
  }
}

export function removeRecent(key: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadRecent().filter((x) => placeKey(x) !== key)));
  } catch {
    /* 무시 */
  }
}
