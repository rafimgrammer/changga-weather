import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AmbientEngine } from '../lib/audio';
import { useSky } from './SkyContext';

interface SoundCtx {
  enabled: boolean;
  toggle: () => void;
  sfx: (kind: 'wipe' | 'tick' | 'chime' | 'tune') => void;
}
const Ctx = createContext<SoundCtx>({ enabled: false, toggle: () => {}, sfx: () => {} });

/** 환경음은 기본으로 꺼져 있고, 오른쪽 위 토글로 켭니다. */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const engine = useRef<AmbientEngine | null>(null);
  const { sky } = useSky();

  const on = useRef(false);
  const toggle = useCallback(() => {
    const next = !on.current;
    if (next) {
      try {
        engine.current ??= new AmbientEngine();
        void engine.current.start();
      } catch {
        return; // Web Audio가 없는 브라우저
      }
    } else engine.current?.stop();
    on.current = next;
    setEnabled(next);
  }, []);

  useEffect(() => {
    if (enabled) engine.current?.setScene(sky.condition, sky.phase, sky.windSpeed);
  }, [enabled, sky.condition, sky.phase, sky.windSpeed]);

  useEffect(() => () => engine.current?.destroy(), []);

  const sfx = useCallback<SoundCtx['sfx']>(
    (k) => {
      if (enabled) engine.current?.sfx(k);
    },
    [enabled],
  );

  const value = useMemo(() => ({ enabled, toggle, sfx }), [enabled, toggle, sfx]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSound = () => useContext(Ctx);
