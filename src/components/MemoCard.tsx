import { motion } from 'motion/react';
import { type PointerEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/haptics';

/**
 * 창가에 붙인 메모지 (추천 카드)
 * - 카드 덱처럼 가운데에서 순서대로 펼쳐짐 (스프링)
 * - 마우스를 올리면 커서를 따라 빛이 비치고 3D로 살짝 기울어짐
 * - 아래쪽 안내 띠(cta)와 접힌 모서리로 "누르면 펼쳐진다"는 걸 보여 줌
 */
export function MemoCard({
  index,
  label,
  title,
  why,
  paper,
  rot,
  onOpen,
  cta,
  extra,
}: {
  index: number;
  label: string;
  title: string;
  why: string;
  paper: string;
  rot: number;
  onOpen: () => void;
  /** 누르면 무엇이 열리는지 (예: "옷장 열기") */
  cta: string;
  extra?: ReactNode;
}) {
  const reduced = prefersReducedMotion();
  const col = index % 2;
  const row = Math.floor(index / 2);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 12}deg`);
    el.style.setProperty('--lx', `${x * 100}%`);
    el.style.setProperty('--ly', `${y * 100}%`);
    el.style.setProperty('--light', '1');
  };
  const untilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--light', '0');
  };

  return (
    <motion.article
      className="memo"
      style={{ ['--paper' as string]: paper, zIndex: 4 - index }}
      initial={reduced ? false : { opacity: 0, x: col === 0 ? '52%' : '-52%', y: row === 0 ? 90 : -40, rotate: 0, scale: 0.92 }}
      animate={{ opacity: 1, x: 0, y: 0, rotate: rot, scale: 1 }}
      transition={{ type: 'spring', stiffness: 210, damping: 20, delay: reduced ? 0 : 0.35 + index * 0.11 }}
    >
      <div className="memo-tilt" onPointerMove={tilt} onPointerLeave={untilt}>
        <span className="tape" aria-hidden="true" />
        <div className="memo-face">
          <button type="button" className="memo-open" onClick={onOpen} aria-label={`${label}: ${title}. ${cta}`}>
            <span className="memo-label">{label}</span>
            <span className="memo-title">{title}</span>
            <span className="memo-why">{why}</span>
            {extra}
            <span className="memo-cta" style={{ ['--cta-delay' as string]: `${1.3 + index * 0.15}s` }}>
              {cta}
              <span className="memo-arrow" aria-hidden="true">
                →
              </span>
            </span>
          </button>
        </div>
        <span className="memo-light" aria-hidden="true" />
      </div>
    </motion.article>
  );
}
