import { motion } from 'motion/react';
import { useSound } from '../../context/SoundContext';
import type { Pick } from '../../lib/picks';

/** 먹을거 · 할 일: 창가 메모장에 후보를 적어 두고, 고른 것엔 형광펜을 긋고 쪽지를 붙여요 */
export function NoteSheet({
  kicker,
  title,
  picks,
  index,
  onIndex,
}: {
  kicker: string;
  title: string;
  picks: Pick[];
  index: number;
  onIndex: (i: number) => void;
}) {
  const { sfx } = useSound();
  return (
    <div className="notepad">
      <header className="sheet-head">
        <span className="kicker">{kicker}</span>
        <h2>{title}</h2>
        <p className="sub">오늘 날씨에 맞는 후보예요. 마음에 드는 걸 골라 주세요.</p>
      </header>
      <ul className="note-list">
        {picks.map((p, i) => (
          <motion.li key={p.title} initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, type: 'spring', stiffness: 300, damping: 22 }}>
            <button
              type="button"
              className={i === index ? 'on' : ''}
              aria-pressed={i === index}
              onClick={() => {
                sfx('tick');
                onIndex(i);
              }}
            >
              <span className="hand">
                <span className="hl-text">
                  {i === index && (
                    <motion.span
                      className="hl"
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, ease: [0.3, 0.7, 0.3, 1] }}
                    />
                  )}
                  {p.title}
                </span>
              </span>
              <span className="why">{p.why}</span>
              {i === index && (
                <motion.span
                  className="pick-tag"
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 5 }}
                  transition={{ delay: 0.25, type: 'spring', stiffness: 380, damping: 16 }}
                >
                  오늘은 이거
                </motion.span>
              )}
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
