/** 폰 진동 (지원하는 기기에서만, 모션 줄이기 설정이면 끔) */
let last = 0;
export function buzz(pattern: number | number[] = 10, minGap = 60) {
  const now = performance.now();
  if (now - last < minGap) return;
  last = now;
  if (prefersReducedMotion()) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* 무시 */
  }
}

export const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
