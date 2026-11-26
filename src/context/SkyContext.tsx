import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { paletteFor, type Condition, type Phase, type Weather } from '../lib/sky';

export interface SkyOverride {
  condition?: Condition;
  phase?: Phase;
  windSpeed?: number;
  feels?: number;
}

export interface SkyState {
  condition: Condition;
  phase: Phase;
  windSpeed: number;
  windDir: number;
}

interface SkyCtx {
  /** 실제 날씨 (없으면 첫 화면) */
  weather: Weather | null;
  setWeather: (w: Weather | null) => void;
  /** 디버그 패널에서 강제로 바꾼 값 */
  override: SkyOverride;
  setOverride: (o: SkyOverride) => void;
  /** 화면이 실제로 쓰는 하늘 상태 */
  sky: SkyState;
  /** 덮어쓴 값까지 반영된 날씨 (추천 계산용) */
  effective: Weather | null;
}

const Ctx = createContext<SkyCtx | null>(null);

/** 날씨가 없을 때(첫 화면) 내 기기 시계로 시간대를 어림 */
function localPhase(): Phase {
  const h = new Date().getHours();
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'dusk';
  return 'night';
}

const PROPS = ['skyTop', 'skyBottom', 'wall', 'wallDeep', 'ink', 'inkSoft', 'glassInk', 'accent', 'accentInk'] as const;
const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

export function SkyProvider({ children }: { children: ReactNode }) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [override, setOverride] = useState<SkyOverride>({});
  const [idlePhase] = useState(localPhase);

  const sky = useMemo<SkyState>(() => {
    const base: SkyState = weather
      ? { condition: weather.condition, phase: weather.phase, windSpeed: weather.windSpeed, windDir: weather.windDir }
      : { condition: 'clear', phase: idlePhase, windSpeed: 2, windDir: 250 };
    return {
      condition: override.condition ?? base.condition,
      phase: override.phase ?? base.phase,
      windSpeed: override.windSpeed ?? base.windSpeed,
      windDir: base.windDir,
    };
  }, [weather, override, idlePhase]);

  const effective = useMemo<Weather | null>(() => {
    if (!weather) return null;
    const feels = override.feels ?? weather.feels;
    const shift = feels - weather.feels;
    return {
      ...weather,
      condition: sky.condition,
      phase: sky.phase,
      windSpeed: sky.windSpeed,
      feels,
      temp: weather.temp + shift,
      hi: weather.hi + shift,
      lo: weather.lo + shift,
    };
  }, [weather, override, sky]);

  // 하늘 색을 CSS 변수로 내보냄 (@property로 등록되어 있어 1.2초에 걸쳐 섞임)
  useEffect(() => {
    const p = paletteFor(sky.condition, sky.phase);
    const root = document.documentElement;
    PROPS.forEach((k) => root.style.setProperty(`--${kebab(k)}`, p[k]));
    root.dataset.phase = sky.phase;
    root.dataset.condition = sky.condition;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.wall);
  }, [sky.condition, sky.phase]);

  const value = useMemo(() => ({ weather, setWeather, override, setOverride, sky, effective }), [weather, override, sky, effective]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSky() {
  const c = useContext(Ctx);
  if (!c) throw new Error('SkyProvider 밖에서 useSky를 썼어요.');
  return c;
}
