import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface PageProps {
  params: Record<string, string>;
  query: URLSearchParams;
}

interface RouteDef {
  /** Next.js App Router 폴더 구조와 같은 모양의 경로 */
  path: string;
  load: () => Promise<{ default: ComponentType<PageProps> }>;
}

/* src/app 폴더를 그대로 옮긴 표 (페이지마다 따로 코드 스플리팅) */
const defs: RouteDef[] = [
  { path: '/', load: () => import('../app/page') },
  { path: '/city/[name]', load: () => import('../app/city/[name]/page') },
];

export interface Route extends RouteDef {
  regex: RegExp;
  keys: string[];
  Component: LazyExoticComponent<ComponentType<PageProps>>;
}

export const routes: Route[] = defs.map((d) => {
  const keys: string[] = [];
  const src = d.path.replace(/\[(\w+)\]/g, (_, k: string) => {
    keys.push(k);
    return '([^/]+)';
  });
  return { ...d, keys, regex: new RegExp(`^${src}/?$`), Component: lazy(d.load) };
});

export function match(path: string) {
  for (const r of routes) {
    const m = r.regex.exec(path);
    if (m) {
      const params: Record<string, string> = {};
      r.keys.forEach((k, i) => {
        try {
          params[k] = decodeURIComponent(m[i + 1]);
        } catch {
          params[k] = m[i + 1];
        }
      });
      return { route: r, params };
    }
  }
  return null;
}

const prefetched = new Set<string>();
/** 링크에 마우스를 올리면 그 페이지 코드를 미리 받아 둡니다. */
export function prefetch(to: string) {
  const path = to.split('?')[0];
  const m = match(path);
  if (!m || prefetched.has(m.route.path)) return;
  prefetched.add(m.route.path);
  void m.route.load();
}
