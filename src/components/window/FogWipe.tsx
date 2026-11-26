import { useCallback, useEffect, useRef, useState } from 'react';
import { useSound } from '../../context/SoundContext';
import { useToast } from '../../context/ToastContext';
import { getFogMask, setFogMask } from '../../lib/fogMask';
import { buzz, prefersReducedMotion } from '../../lib/haptics';

/**
 * 시그니처 인터랙션: 김 서린 창문 닦기
 * 작은 캔버스를 마스크로 써서, 문지른 자리만 김(블러 + 뿌연 막)이 걷힙니다.
 * 손을 떼고 가만히 두면 김이 천천히 다시 서립니다.
 * - 손가락으로 쓴 획 아래에선 물방울이 맺혔다가 주르륵 흘러내림
 * - 바깥 빗방울(GlassDrops)이 흘러간 자리도 김이 닦임 ('wx:glass-trail')
 * - 쓴 그림은 공유 이미지에도 들어감 (lib/fogMask)
 */
const SCALE = 4; // 마스크 캔버스는 실제 크기의 1/4

interface Drip {
  x: number; // 실제 px
  y: number;
  r: number;
  v: number;
  wait: number;
}

export function FogWipe() {
  const host = useRef<HTMLDivElement>(null);
  const fog = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const lastWipeAt = useRef(0);
  const strokes = useRef(0);
  const announced = useRef(false);
  const pending = useRef(0);
  const drips = useRef<Drip[]>([]);
  const dripCanvas = useRef<HTMLCanvasElement>(null);
  const dripRaf = useRef(0);
  const sinceDrip = useRef(0);
  const [cleared, setCleared] = useState(0);
  const { sfx } = useSound();
  const toast = useToast();

  const flush = useCallback(() => {
    if (pending.current) return;
    pending.current = requestAnimationFrame(() => {
      pending.current = 0;
      const c = canvas.current;
      const el = fog.current;
      if (!c || !el) return;
      const url = `url(${c.toDataURL()})`;
      el.style.maskImage = url;
      el.style.webkitMaskImage = url;
    });
  }, []);

  const measure = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 3; i < d.length; i += 16) sum += d[i];
    const frac = 1 - sum / (255 * (d.length / 16));
    setCleared(frac);
    if (frac < 0.2) announced.current = false;
    if (frac > 0.5 && !announced.current) {
      announced.current = true;
      sfx('chime');
      buzz([12, 40, 12]);
      toast('창밖이 잘 보여요. 김은 천천히 다시 서려요.');
    }
  }, [sfx, toast]);

  // 마스크 캔버스 준비
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const c = document.createElement('canvas');
    canvas.current = c;
    setFogMask(c);
    const fill = () => {
      const r = el.getBoundingClientRect();
      c.width = Math.max(8, Math.ceil(r.width / SCALE));
      c.height = Math.max(8, Math.ceil(r.height / SCALE));
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, c.width, c.height);
      flush();
    };
    fill();
    const ro = new ResizeObserver(fill);
    ro.observe(el);

    // 가만히 두면 김이 다시 서림
    const t = window.setInterval(() => {
      if (performance.now() - lastWipeAt.current < 2500) return;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, 0, c.width, c.height);
      flush();
      measure();
    }, 1400);
    // 바깥 빗방울이 흘러간 자리는 김이 닦임
    let trailQueued = false;
    const onTrail = (e: Event) => {
      const { x, y, r } = (e as CustomEvent<{ x: number; y: number; r: number }>).detail;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x * c.width, y * c.height, Math.max(0.8, r * c.width * 0.9), 0, Math.PI * 2);
      ctx.fill();
      if (!trailQueued) {
        trailQueued = true;
        setTimeout(() => {
          trailQueued = false;
          flush();
        }, 120);
      }
    };
    window.addEventListener('wx:glass-trail', onTrail);
    return () => {
      ro.disconnect();
      clearInterval(t);
      window.removeEventListener('wx:glass-trail', onTrail);
      cancelAnimationFrame(dripRaf.current);
      if (getFogMask() === c) setFogMask(null);
    };
  }, [flush, measure]);

  /** 쓴 획 아래로 흐르는 물방울 */
  const runDrips = useCallback(() => {
    if (dripRaf.current) return;
    const step = () => {
      const el = host.current;
      const c = canvas.current;
      const dc = dripCanvas.current;
      if (!el || !c || !dc) return;
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (dc.width !== Math.round(r.width * dpr)) {
        dc.width = Math.round(r.width * dpr);
        dc.height = Math.round(r.height * dpr);
      }
      const g = dc.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, r.width, r.height);
      const m = c.getContext('2d', { willReadFrequently: true })!;
      m.globalCompositeOperation = 'destination-out';
      const list = drips.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const d = list[i];
        if (d.wait > 0) {
          d.wait--;
          d.r = Math.min(d.r + 0.03, 3.4); // 맺히는 동안 조금씩 커짐
        } else {
          d.v = Math.min(d.v + 0.05, 1.8);
          d.y += d.v;
          d.x += (Math.random() - 0.5) * 0.4;
          d.r *= 0.997;
          m.beginPath();
          m.arc(d.x / SCALE, d.y / SCALE, Math.max(0.6, d.r / SCALE), 0, Math.PI * 2);
          m.fill();
        }
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.beginPath();
        g.ellipse(d.x, d.y, d.r, d.r * (1 + d.v * 0.15), 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,.9)';
        g.beginPath();
        g.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.3, 0, Math.PI * 2);
        g.fill();
        if (d.y > r.height + 6 || d.r < 0.7) list.splice(i, 1);
      }
      flush();
      if (list.length) dripRaf.current = requestAnimationFrame(step);
      else {
        dripRaf.current = 0;
        g.clearRect(0, 0, r.width, r.height);
      }
    };
    dripRaf.current = requestAnimationFrame(step);
  }, [flush]);

  const wipeTo = (clientX: number, clientY: number) => {
    const el = host.current;
    const c = canvas.current;
    if (!el || !c) return;
    const r = el.getBoundingClientRect();
    const x = (clientX - r.left) / SCALE;
    const y = (clientY - r.top) / SCALE;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const from = last.current ?? { x, y };
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x + 0.01, y);
    // 바깥 테두리: 반쯤 닦여서 가장자리가 부드럽게 번짐
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 72 / SCALE;
    ctx.stroke();
    // 가운데: 확실히 닦임
    ctx.strokeStyle = 'rgba(0,0,0,.95)';
    ctx.lineWidth = 52 / SCALE;
    ctx.stroke();
    sinceDrip.current += Math.hypot(x - from.x, y - from.y) * SCALE;
    if (sinceDrip.current > 70 && Math.random() < 0.3 && drips.current.length < 14 && !prefersReducedMotion()) {
      sinceDrip.current = 0;
      drips.current.push({ x: x * SCALE, y: y * SCALE + 12, r: 1.4, v: 0, wait: 50 + Math.random() * 120 });
      runDrips();
    }
    last.current = { x, y };
    lastWipeAt.current = performance.now();
    flush();
    sfx('wipe');
    buzz(6, 90);
    if (++strokes.current % 8 === 0) measure();
  };

  const clearAll = () => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.clearRect(0, 0, c.width, c.height);
    lastWipeAt.current = performance.now() + 3000;
    flush();
    measure();
  };

  return (
    <div
      ref={host}
      className="fog-host"
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        last.current = null;
        wipeTo(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.buttons || e.pointerType === 'touch') wipeTo(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        last.current = null;
        measure();
      }}
    >
      <div ref={fog} className="fog-glass" />
      <canvas ref={dripCanvas} className="fog-drips" aria-hidden="true" />
      <p className="fog-hint" style={{ opacity: cleared > 0.12 ? 0 : 1 }} aria-hidden="true">
        창에 김이 서렸어요. 닦거나 손가락으로 글씨를 써 보세요
      </p>
      <button type="button" className="fog-clear" onClick={clearAll} aria-label="김 서린 창문 한 번에 닦기">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 20l7-7M9 9l6 6M14 4l6 6-8 8-6-6z" />
        </svg>
      </button>
    </div>
  );
}
