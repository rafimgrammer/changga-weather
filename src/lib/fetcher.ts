/**
 * fetch 래퍼
 * - sessionStorage에 10분 캐시 (같은 탭 안에서만, 닫으면 사라짐)
 * - AbortController 신호를 그대로 받아 요청 취소
 * - 실패는 FetchError로 던져서 화면에서 "다시 시도" 버튼을 띄울 수 있게 함
 */
const TTL = 10 * 60 * 1000;
const PREFIX = 'wx-cache:';

export class FetchError extends Error {
  constructor(
    message: string,
    public readonly kind: 'network' | 'http' | 'parse',
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'FetchError';
  }
}

function readCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw) as { at: number; data: T };
    if (Date.now() - at > TTL) {
      sessionStorage.removeItem(PREFIX + key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: unknown) {
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* 저장 공간이 없거나 막혀 있으면 캐시 없이 동작 */
  }
}

export async function cachedJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const hit = readCache<T>(url);
  if (hit) return hit;

  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new FetchError('네트워크에 연결할 수 없어요.', 'network');
  }
  if (!res.ok) throw new FetchError(`요청 실패 (${res.status})`, 'http', res.status);

  let data: T;
  try {
    data = (await res.json()) as T;
  } catch {
    throw new FetchError('응답을 읽지 못했어요.', 'parse');
  }
  writeCache(url, data);
  return data;
}

export const isAbort = (e: unknown) => (e as Error)?.name === 'AbortError';
