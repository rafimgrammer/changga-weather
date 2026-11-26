import { createContext, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { prefetch } from './routes';

/**
 * 아주 작은 해시 라우터 (#/city/서울?id=123)
 * 서버 설정 없이 dist만 올려도 새로고침·공유 링크가 그대로 동작합니다.
 */
export interface Location {
  path: string;
  query: URLSearchParams;
  key: string;
}

function read(): Location {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [p, q = ''] = raw.split('?');
  const path = p.startsWith('/') ? p : `/${p}`;
  return { path, query: new URLSearchParams(q), key: raw };
}

const Ctx = createContext<Location>(read());

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(read);
  useEffect(() => {
    const on = () => {
      setLoc(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return <Ctx.Provider value={loc}>{children}</Ctx.Provider>;
}

export const useLocation = () => useContext(Ctx);

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const url = `#${to}`;
  if (opts.replace) {
    history.replaceState(null, '', url);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else window.location.hash = to;
}

export function cityHref(name: string, id?: number) {
  return `/city/${encodeURIComponent(name)}${id ? `?id=${id}` : ''}`;
}

/** 국내 행정구역이면 ?kr=전체경로, 해외면 지오코딩 id */
export function placeHref(p: { name: string; id?: number; kr?: string }) {
  return p.kr ? `/city/${encodeURIComponent(p.name)}?kr=${encodeURIComponent(p.kr)}` : cityHref(p.name, p.id);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };
export function Link({ to, onMouseEnter, onFocus, ...rest }: LinkProps) {
  return (
    <a
      href={`#${to}`}
      onMouseEnter={(e) => {
        prefetch(to);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        prefetch(to);
        onFocus?.(e);
      }}
      {...rest}
    />
  );
}

/** 페이지별 title / description */
export function useHead(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}

/** ?debug 가 주소(검색부 또는 해시 쿼리)에 있는지 */
export function useDebugFlag() {
  const loc = useLocation();
  return useMemo(() => new URLSearchParams(window.location.search).has('debug') || loc.query.has('debug'), [loc]);
}
