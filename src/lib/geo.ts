/**
 * 내 위치
 * - 좌표는 이 탭의 메모리에만 둡니다 (저장·주소창·공유 링크에 넣지 않음).
 * - 날씨 API 호출에만 쓰고 다른 곳으로 보내지 않습니다.
 */
let coords: { lat: number; lon: number } | null = null;

export const getCoords = () => coords;

export type GeoFailure = 'denied' | 'unavailable' | 'timeout' | 'unsupported';

export function requestCoords(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject('unsupported' as GeoFailure);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        // 소수점 둘째 자리(약 1km)까지만 써서 정밀 위치는 API에도 보내지 않음
        coords = { lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100 };
        resolve(coords);
      },
      (e) => reject((e.code === 1 ? 'denied' : e.code === 3 ? 'timeout' : 'unavailable') as GeoFailure),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  });
}
