import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { ParticleEngine } from '../lib/particles';
import { prefersReducedMotion } from '../lib/haptics';
import { useSky } from './SkyContext';

const Ctx = createContext<ParticleEngine | null>(null);

/** 앱 전체에서 캔버스 파티클 엔진은 하나만 씁니다. 창문이 바뀌면 캔버스만 갈아 끼워요. */
export function ParticlesProvider({ children }: { children: ReactNode }) {
  const engine = useRef<ParticleEngine>(null);
  engine.current ??= new ParticleEngine();
  const { sky } = useSky();

  useEffect(() => {
    const e = engine.current!;
    e.reduced = prefersReducedMotion();
    e.setScene({ condition: sky.condition, phase: sky.phase, windSpeed: sky.windSpeed, windDir: sky.windDir });
  }, [sky]);

  return <Ctx.Provider value={engine.current}>{children}</Ctx.Provider>;
}

/** 캔버스 ref에 연결하면 그 캔버스에 비·눈·별을 그립니다. */
export function useParticleCanvas() {
  const engine = useContext(Ctx);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!engine || !ref.current) return;
    engine.attach(ref.current);
    return () => engine.detach();
  }, [engine]);
  return ref;
}
