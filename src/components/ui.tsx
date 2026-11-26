import { animate } from 'motion/react';
import { forwardRef, useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent } from 'react';
import { useSound } from '../context/SoundContext';
import { prefersReducedMotion } from '../lib/haptics';

/** 0에서 실제 값까지 숫자가 굴러 올라감 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const target = Math.round(value);
  const [n, setN] = useState(() => (prefersReducedMotion() ? target : 0));
  const prev = useRef(prefersReducedMotion() ? target : 0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(target);
      return;
    }
    const c = animate(prev.current, target, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    prev.current = target;
    return () => c.stop();
  }, [target]);
  return (
    <span className={className} aria-label={`${target}도`}>
      <span aria-hidden="true">{n}</span>
      <span aria-hidden="true" className="deg">°</span>
    </span>
  );
}

/** 자석 버튼: 커서 쪽으로 살짝 끌려오고, 들어온 지점에서 강조색이 번짐 */
export const MagnetButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'ghost' }>(
  function MagnetButton({ className = '', variant = 'solid', onPointerMove, onPointerLeave, onPointerEnter, ...rest }, ref) {
    const move = (e: PointerEvent<HTMLButtonElement>) => {
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!prefersReducedMotion() && e.pointerType === 'mouse') {
        el.style.transform = `translate(${(x - r.width / 2) * 0.18}px, ${(y - r.height / 2) * 0.28}px)`;
      }
      onPointerMove?.(e);
    };
    const enter = (e: PointerEvent<HTMLButtonElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
      e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
      onPointerEnter?.(e);
    };
    const leave = (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.style.transform = '';
      onPointerLeave?.(e);
    };
    return (
      <button
        ref={ref}
        type="button"
        className={`magnet ${variant} ${className}`}
        onPointerMove={move}
        onPointerEnter={enter}
        onPointerLeave={leave}
        {...rest}
      />
    );
  },
);

/** 오른쪽 위 환경음 토글 (기본 꺼짐) */
export function SoundToggle() {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      className={`icon-btn sound ${enabled ? 'on' : ''}`}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? '환경음 끄기' : '환경음 켜기'}
      title={enabled ? '환경음 끄기' : '환경음 켜기'}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4 10v4h4l5 4V6L8 10H4z" />
        {enabled ? (
          <>
            <path className="wave1" d="M16 9.5a3.5 3.5 0 0 1 0 5" />
            <path className="wave2" d="M18.5 7a7 7 0 0 1 0 10" />
          </>
        ) : (
          <path d="M17 9l4 6M21 9l-4 6" />
        )}
      </svg>
    </button>
  );
}

/** 출처 표시 (항상 보이게) */
export function Attribution() {
  return (
    <p className="attribution">
      날씨 정보:{' '}
      <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        Open-Meteo
      </a>{' '}
      (
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
        CC BY 4.0
      </a>
      )
      <br />
      행정구역 좌표: 통계청{' '}
      <a href="https://sgis.kostat.go.kr" target="_blank" rel="noreferrer">
        SGIS
      </a>{' '}
      행정동 경계(공공누리 제1유형)를{' '}
      <a href="https://github.com/vuski/admdongkor" target="_blank" rel="noreferrer">
        vuski/admdongkor
      </a>
      가 가공한 데이터에서 중심점을 계산 (
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
        CC BY 4.0
      </a>
      )
    </p>
  );
}

/** 종이·천 같은 노이즈 질감 + 가장자리 비네트 */
export function PaperTexture() {
  return (
    <div className="paper" aria-hidden="true">
      <svg width="100%" height="100%">
        <filter id="paper-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0 0.13  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-noise)" />
      </svg>
      <div className="vignette" />
    </div>
  );
}

/** 공유용 아이콘들 */
export const Icon = {
  shuffle: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
    </svg>
  ),
  share: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  ),
  pin: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  back: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  ),
  close: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
  search: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  ),
};
