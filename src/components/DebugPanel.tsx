import { useEffect, useState } from 'react';
import { useSky } from '../context/SkyContext';
import { useDebugFlag } from '../router/router';
import { CONDITION_LABEL, PHASE_LABEL, type Condition, type Phase } from '../lib/sky';

/** 개발용 숨은 패널: 주소에 ?debug 를 붙이면 화면 구석에 나타나요. */
export function DebugPanel() {
  const flag = useDebugFlag();
  const [on, setOn] = useState(() => sessionStorage.getItem('wx-debug') === '1');
  const [open, setOpen] = useState(true);
  const { override, setOverride, weather } = useSky();

  useEffect(() => {
    if (flag) {
      sessionStorage.setItem('wx-debug', '1');
      setOn(true);
    }
  }, [flag]);
  if (!on) return null;

  const conds = Object.keys(CONDITION_LABEL) as Condition[];
  const phases = Object.keys(PHASE_LABEL) as Phase[];

  return (
    <aside className={`debug ${open ? '' : 'closed'}`} aria-label="개발용 날씨 바꾸기 패널">
      <button type="button" className="debug-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        debug
      </button>
      {open && (
        <div className="debug-body">
          <fieldset>
            <legend>날씨</legend>
            <div className="debug-row">
              <button type="button" aria-pressed={!override.condition} onClick={() => setOverride({ ...override, condition: undefined })}>
                실제
              </button>
              {conds.map((c) => (
                <button key={c} type="button" aria-pressed={override.condition === c} onClick={() => setOverride({ ...override, condition: c })}>
                  {CONDITION_LABEL[c]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>시간대</legend>
            <div className="debug-row">
              <button type="button" aria-pressed={!override.phase} onClick={() => setOverride({ ...override, phase: undefined })}>
                실제
              </button>
              {phases.map((p) => (
                <button key={p} type="button" aria-pressed={override.phase === p} onClick={() => setOverride({ ...override, phase: p })}>
                  {PHASE_LABEL[p]}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            바람 {override.windSpeed ?? '실제'} m/s
            <input
              type="range"
              min={0}
              max={16}
              value={override.windSpeed ?? weather?.windSpeed ?? 2}
              onChange={(e) => setOverride({ ...override, windSpeed: Number(e.target.value) })}
            />
          </label>
          <label>
            체감 {override.feels ?? '실제'} °C
            <input
              type="range"
              min={-15}
              max={35}
              value={override.feels ?? Math.round(weather?.feels ?? 12)}
              onChange={(e) => setOverride({ ...override, feels: Number(e.target.value) })}
            />
          </label>
          <button type="button" className="debug-reset" onClick={() => setOverride({})}>
            모두 실제 값으로
          </button>
        </div>
      )}
    </aside>
  );
}
