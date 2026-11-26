import type { Condition, Phase } from '../lib/sky';

/** 직접 그린 날씨 아이콘 (해는 천천히 회전, 구름은 둥실, 빗방울은 떨어짐) */
export function WeatherIcon({ condition, phase, size = 40 }: { condition: Condition; phase: Phase; size?: number }) {
  const night = phase === 'night';
  const cloudy = condition !== 'clear';
  const dark = condition === 'rain' || condition === 'storm';
  return (
    <svg className="wi" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {!cloudy || condition === 'cloudy' ? (
        night ? (
          <path className="wi-moon" d="M38 10a20 20 0 1 0 16 30A17 17 0 0 1 38 10z" fill="#F2E6C2" transform={cloudy ? 'translate(-8 -6) scale(.8)' : undefined} />
        ) : (
          <g className="wi-sun" transform={cloudy ? 'translate(-10 -8) scale(.85)' : undefined}>
            <g className="wi-rays" stroke="#E9A93A" strokeWidth="3" strokeLinecap="round">
              <path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6" />
            </g>
            <circle cx="32" cy="32" r="12" fill="#F5C054" />
          </g>
        )
      ) : null}
      {cloudy && (
        <path
          className="wi-cloud"
          d="M16 46h32a10 10 0 0 0 0-20 14 14 0 0 0-26-3A11 11 0 0 0 16 46z"
          fill={dark ? '#8D97A3' : condition === 'fog' ? '#C9CDD0' : '#E9EDF1'}
          stroke={dark ? '#6D7783' : '#B9C1C9'}
          strokeWidth="1.5"
        />
      )}
      {condition === 'rain' &&
        [22, 32, 42].map((x, i) => (
          <line key={x} className="wi-drop" style={{ animationDelay: `${i * 0.25}s` }} x1={x} y1="50" x2={x - 3} y2="58" stroke="#5C88B5" strokeWidth="2.4" strokeLinecap="round" />
        ))}
      {condition === 'snow' &&
        [22, 32, 42].map((x, i) => <circle key={x} className="wi-flake" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy="53" r="2.6" fill="#9FB3C8" />)}
      {condition === 'storm' && <path className="wi-bolt" d="M34 44l-7 10h6l-3 8 9-12h-6l3-6z" fill="#F2C14E" />}
      {condition === 'fog' &&
        [50, 56].map((y, i) => (
          <line key={y} className="wi-fog" style={{ animationDelay: `${i * 0.8}s` }} x1="12" y1={y} x2="52" y2={y} stroke="#A7AEB4" strokeWidth="3" strokeLinecap="round" />
        ))}
    </svg>
  );
}
