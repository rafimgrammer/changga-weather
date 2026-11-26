import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/haptics';

/**
 * 비 오는 날 유리창에 맺히는 물방울
 * - 작은 물방울이 계속 맺히고, 커지면 무거워져서 주르륵 흘러내림
 * - 흘러가는 길의 작은 물방울을 삼키고, 뒤에 잔방울을 남김
 * - 물방울 안에는 하늘이 위아래 뒤집혀 비침 (진짜 물방울의 굴절처럼)
 * - 흘러내린 자리는 'wx:glass-trail' 이벤트로 김 서린 유리(FogWipe)에 알려서 김이 닦이게 함
 *
 * intensity: 0(안 옴) ~ 1(장대비)
 */
interface Drop {
  x: number;
  y: number;
  r: number;
  vy: number;
  age: number;
  trail: number;
}

const MAX_DROPS = 260;

function readSky(el: HTMLElement) {
  const cs = getComputedStyle(el);
  return {
    top: cs.getPropertyValue('--sky-top').trim() || '#6fa6d6',
    bottom: cs.getPropertyValue('--sky-bottom').trim() || '#d2e8f3',
  };
}

export function GlassDrops({ intensity }: { intensity: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const level = useRef(intensity);
  level.current = intensity;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    const reduced = prefersReducedMotion();
    let W = 0;
    let H = 0;
    let dpr = 1;
    let sky = readSky(cv);
    let skyAt = 0;
    const drops: Drop[] = [];

    const fit = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    const spawn = (big: boolean) => {
      drops.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: big ? 3.6 + Math.random() * 3.2 : 0.9 + Math.random() * 2,
        vy: 0,
        age: 0,
        trail: 0,
      });
    };
    // 처음부터 어느 정도 맺혀 있게
    for (let i = 0; i < 40 + level.current * 110; i++) spawn(Math.random() < 0.12);

    const drawDrop = (d: Drop) => {
      const stretch = 1 + Math.min(d.vy * 0.09, 0.4);
      const rx = d.r;
      const ry = d.r * stretch;
      // 안쪽: 하늘을 위아래 뒤집어 비춤 (위는 땅 쪽 밝은색, 아래는 하늘 위쪽 진한 색)
      const g = ctx.createLinearGradient(0, d.y - ry, 0, d.y + ry);
      g.addColorStop(0, sky.bottom);
      g.addColorStop(1, sky.top);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // 가장자리 그림자
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = '#1c2433';
      ctx.lineWidth = Math.max(0.6, d.r * 0.2);
      ctx.stroke();
      // 반짝임
      if (d.r > 1.6) {
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(d.x - rx * 0.35, d.y - ry * 0.4, d.r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - last) / 16.7;
      last = now;
      const lv = level.current;

      if (now - skyAt > 1500) {
        sky = readSky(cv);
        skyAt = now;
      }

      if (lv > 0.02 && drops.length < MAX_DROPS) {
        if (Math.random() < lv * 0.8 * dt) spawn(false);
        if (Math.random() < lv * 0.1 * dt) spawn(true);
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.age += dt;
        if (!reduced && d.r > 3.8) {
          // 무거워지면 흘러내림
          d.vy = Math.min(d.vy + 0.045 * dt * (d.r / 5), 2.6 + d.r * 0.25);
          d.y += d.vy * dt;
          d.x += (Math.random() - 0.5) * 0.5;
          d.trail += d.vy * dt;
          if (d.trail > 13 && Math.random() < 0.45) {
            d.trail = 0;
            d.r *= 0.985;
            drops.push({ x: d.x + (Math.random() - 0.5) * 2, y: d.y - d.r * 1.6, r: 0.7 + Math.random() * 1.2, vy: 0, age: 0, trail: 0 });
          }
          window.dispatchEvent(new CustomEvent('wx:glass-trail', { detail: { x: d.x / W, y: d.y / H, r: d.r / W } }));
          for (let j = drops.length - 1; j >= 0; j--) {
            const o = drops[j];
            if (o !== d && o.r < d.r && Math.hypot(o.x - d.x, o.y - d.y) < d.r + o.r) {
              d.r = Math.min(8, Math.sqrt(d.r * d.r + o.r * o.r * 0.6));
              drops.splice(j, 1);
              if (j < i) i--;
            }
          }
        } else if (d.age > 50 && Math.random() < 0.003 * dt * (0.4 + lv)) {
          d.r += 0.35; // 가만히 있으면 조금씩 자람
        }
        // 비가 그치면 작은 물방울부터 천천히 마름
        if (lv < 0.02 && Math.random() < 0.004 * dt) d.r -= 0.3;
        if (d.y - d.r > H || d.r < 0.5) drops.splice(i, 1);
      }

      ctx.clearRect(0, 0, W, H);
      for (const d of drops) drawDrop(d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="glass-drops" aria-hidden="true" />;
}
