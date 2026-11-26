import { useEffect, useRef, type ReactNode } from 'react';
import { useParticleCanvas } from '../../context/ParticlesContext';
import { prefersReducedMotion } from '../../lib/haptics';
import { FogWipe } from './FogWipe';
import { GlassDrops } from './GlassDrops';
import { SkyLayers } from './SkyLayers';

/**
 * 메인 메타포: 나무 창틀 너머의 하늘
 * - 커서 위치 / 폰 기울기에 따라 하늘 레이어가 살짝 패럴랙스
 * - fogged면 김 서린 유리를 덮어 닦거나 글씨를 쓸 수 있게
 * - rain(0~1)이 있으면 유리 바깥에 빗방울이 맺히고 흘러내림
 */
export function Window({ children, fogged = false, compact = false, rain = 0 }: { children?: ReactNode; fogged?: boolean; compact?: boolean; rain?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useParticleCanvas();

  useEffect(() => {
    const el = frame.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3));
        el.style.setProperty('--py', y.toFixed(3));
      });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      set(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, (e.beta - 45) / 25)));
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, []);

  return (
    <div ref={frame} className={`window ${compact ? 'compact' : ''}`}>
      <div className="glass">
        <SkyLayers />
        <canvas ref={canvas} className="particles" aria-hidden="true" />
        {fogged && <FogWipe />}
        {rain > 0 && <GlassDrops intensity={rain} />}
        <div className="muntin v" aria-hidden="true" />
        <div className="muntin h" aria-hidden="true" />
        <div className="glass-shine" aria-hidden="true" />
        {children && <div className="glass-content">{children}</div>}
      </div>
      <div className="sill" aria-hidden="true" />
    </div>
  );
}
