import { useEffect, useState } from 'react';
import { useSky } from '../../context/SkyContext';
import { prefersReducedMotion } from '../../lib/haptics';

const CLOUD = 'M20 44h80a16 16 0 0 0 0-32 24 24 0 0 0-44-4A18 18 0 0 0 20 44z';

/** 창 안쪽 하늘: 상태별 배경 효과는 딱 하나씩 은은하게 */
export function SkyLayers() {
  const { sky } = useSky();
  const { condition: c, phase } = sky;
  const night = phase === 'night';

  // 바람 방향·세기 → 구름이 흐르는 방향·속도
  const windX = -Math.sin((sky.windDir * Math.PI) / 180) * sky.windSpeed;
  const base = Math.max(26, 110 - Math.abs(windX) * 9);
  const reverse = windX < 0;

  const cloudCount = c === 'clear' ? 1 : c === 'fog' ? 1 : 3;
  const cloudTone =
    night ? '#4D5784' : c === 'rain' || c === 'storm' ? '#AEB6BE' : c === 'snow' ? '#E6EAF0' : c === 'cloudy' ? '#F3F4F6' : '#FFFFFF';

  return (
    <div className="sky" aria-hidden="true">
      {c === 'clear' && !night && (
        <div className={`sky-sun layer ${phase === 'dusk' || phase === 'dawn' ? 'low' : ''}`} data-depth="3">
          <div className="sun-glow" />
          <svg className="sun-svg" viewBox="0 0 100 100">
            <g className="sun-rays" stroke="#F2B541" strokeWidth="3.5" strokeLinecap="round">
              <path d="M50 4v12M50 84v12M4 50h12M84 50h12M17 17l8 8M75 75l8 8M17 83l8-8M75 25l8-8" />
            </g>
            <circle cx="50" cy="50" r="21" fill="#F7C65A" />
          </svg>
          <div className="flare f1" />
          <div className="flare f2" />
          <div className="flare f3" />
        </div>
      )}
      {night && c !== 'storm' && (
        <svg className="sky-moon layer" data-depth="2" viewBox="0 0 60 60">
          <path d="M40 8a24 24 0 1 0 14 38A20 20 0 0 1 40 8z" fill="#F4E9C8" opacity={c === 'clear' ? 1 : 0.55} />
        </svg>
      )}

      <div className={`clouds layer ${reverse ? 'reverse' : ''}`} data-depth="1">
        {Array.from({ length: cloudCount }).map((_, i) => (
          <svg
            key={i}
            className="cloud"
            viewBox="0 0 120 50"
            style={{
              top: `${4 + i * 19}%`,
              width: `${38 + i * 10}%`,
              opacity: c === 'clear' ? 0.5 : 0.85 - i * 0.2,
              animationDuration: `${base * (1 + i * 0.55)}s`,
              animationDelay: `${-base * (0.3 + i * 0.37)}s`,
            }}
          >
            <path d={CLOUD} fill={cloudTone} />
          </svg>
        ))}
      </div>

      {c === 'fog' && (
        <>
          <div className="fog-band b1" />
          <div className="fog-band b2" />
        </>
      )}
      {c === 'storm' && <Lightning />}
    </div>
  );
}

/** 뇌우: 가끔(7~16초) 하늘 전체가 번쩍 */
function Lightning() {
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let t: number;
    const next = () => {
      t = window.setTimeout(() => {
        setFlash((f) => f + 1);
        window.dispatchEvent(new Event('wx:lightning'));
        next();
      }, 7000 + Math.random() * 9000);
    };
    t = window.setTimeout(() => {
      setFlash(1);
      window.dispatchEvent(new Event('wx:lightning'));
      next();
    }, 1800);
    return () => clearTimeout(t);
  }, []);
  return <div key={flash} className={`lightning ${flash ? 'on' : ''}`} />;
}
