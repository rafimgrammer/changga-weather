import { animate, motion, useMotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useSound } from '../../context/SoundContext';
import { buzz, prefersReducedMotion } from '../../lib/haptics';
import { GARMENTS, outfitFor, tagLabels, wardrobeReaction, type GarmentShape } from '../../lib/recommend';
import type { Weather } from '../../lib/sky';

const SHAPES: Record<GarmentShape, { body: string; detail?: string }> = {
  tank: { body: 'M32 8h8q10 14 20 0h8l2 26 10 12v70H20V46l10-12z', detail: 'M24 100h52' },
  tee: { body: 'M22 14l16-8q12 10 24 0l16 8 16 22-14 8-6-8v72H26V36l-6 8-14-8z', detail: 'M26 104h48' },
  shirt: { body: 'M24 12l16-6 10 12 10-12 16 6 18 72-12 4-8-46v70H26V42l-8 46-12-4z', detail: 'M50 18v90M44 30h0M50 40h0' },
  knit: { body: 'M22 14l16-8q12 10 24 0l16 8 18 72-12 4-10-48v68H26V42l-10 48-12-4z', detail: 'M26 102h48M26 106h48M8 84l10 3M92 84l-10 3' },
  jacket: { body: 'M22 12l16-7 12 26 12-26 16 7 18 76-12 4-8-46v70H24V46l-8 46-12-4z', detail: 'M50 31v85M30 80h12M58 80h12' },
  trench: { body: 'M22 12l16-7 12 28 12-28 16 7 18 76-12 4-8-46 4 86H20l4-86-8 46-12-4z', detail: 'M23 78h54M50 33v97' },
  coat: { body: 'M22 12l16-7 12 28 12-28 16 7 18 76-12 4-8-46 4 86H20l4-86-8 46-12-4z', detail: 'M50 33v97M44 60h0M44 80h0' },
  cardigan: { body: 'M22 14l16-8q12 10 24 0l16 8 18 72-12 4-10-48v68H26V42l-10 48-12-4z', detail: 'M50 12v96M45 38h0M45 56h0M45 74h0M45 92h0M26 102h48' },
  sweat: { body: 'M22 14l16-8q12 10 24 0l16 8 18 72-12 4-10-48v68H26V42l-10 48-12-4z', detail: 'M40 8q10 9 20 0M26 100h48M26 104h48M8 84l10 3M92 84l-10 3' },
  hoodie: { body: 'M22 16l14-8Q50-8 64 8l14 8 18 70-12 4-10-46v66H26V44l-10 46-12-4z', detail: 'M40 10q10 12 20 0M46 18v12M54 18v12M34 82h32l-4 16H38z' },
  windbreaker: { body: 'M22 12l16-7 12 26 12-26 16 7 18 76-12 4-8-46v70H24V46l-8 46-12-4z', detail: 'M50 8v108M24 54h52M38 6q12-5 24 0M8 80l10 3M92 80l-10 3' },
  denim: { body: 'M22 12l16-7 12 26 12-26 16 7 18 76-12 4-8-46v70H24V46l-8 46-12-4z', detail: 'M50 31v85M30 48h12v9H30zM58 48h12v9H58zM24 106h52' },
  field: { body: 'M22 12l16-7 12 26 12-26 16 7 18 76-12 4-8-46v70H24V46l-8 46-12-4z', detail: 'M50 31v85M30 50h12M58 50h12M28 84h14v10H28zM58 84h14v10H58z' },
  leather: { body: 'M22 12l16-7 12 26 12-26 16 7 18 76-12 4-8-46v70H24V46l-8 46-12-4z', detail: 'M60 12l-8 104M38 10l8 18M30 62l12 4M24 108h52' },
  fleece: { body: 'M22 14l16-8q12 10 24 0l16 8 18 72-12 4-10-48v68H26V42l-10 48-12-4z', detail: 'M50 8v30M38 4l4 12h16l4-12M26 104h48' },
  vest: { body: 'M30 10l10-4q10 10 20 0l10 4 6 22 4 8v80H20V40l4-8z', detail: 'M22 54h56M21 72h58M21 90h58M21 108h58M50 16v104' },
  puffer: { body: 'M18 18l20-10q12 8 24 0l20 10 16 64-14 6-6-38v50q-29 6-58 0V50l-6 38-14-6z', detail: 'M23 40h54M21 58h58M21 76h58M21 94h58M50 12v88' },
  padding: { body: 'M20 14l18-8 12 10 12-10 18 8 16 78-14 4-4-46 2 86H20l2-86-4 46-14-4z', detail: 'M22 50h56M21 70h58M21 90h58M20 110h60M50 16v116' },
};

const W = 112; // 옷걸이 하나 너비

export function WardrobeSheet({ w, tier, best, onTier }: { w: Weather; tier: number; best: number; onTier: (t: number) => void }) {
  const outfit = outfitFor(w, tier);
  const g = GARMENTS[tier];
  const { sfx } = useSound();
  const viewport = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const center = useRef(0);

  const posFor = (i: number) => center.current - i * W - W / 2;

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    center.current = el.clientWidth / 2;
    const target = posFor(tier);
    if (prefersReducedMotion()) x.set(target);
    else animate(x, target, { type: 'spring', stiffness: 260, damping: 26 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier]);

  const choose = (i: number) => {
    const next = Math.max(0, Math.min(GARMENTS.length - 1, i));
    if (next !== tier) {
      sfx('tick');
      buzz(next === best ? [10, 30, 10] : 14);
    }
    onTier(next);
    animate(x, posFor(next), { type: 'spring', stiffness: 260, damping: 26 });
  };

  const reaction = wardrobeReaction(w, tier, best);
  const good = tier === best;

  return (
    <div className="wardrobe">
      <header className="sheet-head">
        <span className="kicker">옷장</span>
        <h2>오늘 뭐 입지</h2>
        <p className="sub">옷걸이를 옆으로 끌거나 눌러서 갈아입어 보세요.</p>
      </header>

      <div className="closet" ref={viewport}>
        <div className="rail" aria-hidden="true" />
        <motion.div
          className="hangers"
          style={{ x }}
          drag={prefersReducedMotion() ? false : 'x'}
          dragElastic={0.12}
          dragMomentum={false}
          onDragEnd={(_, info) => {
            const projected = x.get() + info.velocity.x * 0.08;
            choose(Math.round((center.current - W / 2 - projected) / W));
          }}
        >
          {GARMENTS.map((t, i) => {
            const s = SHAPES[t.shape];
            const on = i === tier;
            return (
              <button
                key={t.name}
                type="button"
                className={`hanger ${on ? 'on' : ''} ${i === best ? 'best' : ''}`}
                style={{ width: W, ['--sway' as string]: `${3 + (i % 3) * 0.7}s` }}
                onClick={() => choose(i)}
                aria-pressed={on}
                aria-label={`${t.name}${i === best ? ' (추천)' : ''}`}
              >
                <span className="hanger-swing">
                  <svg width="64" height="30" viewBox="0 0 70 34" aria-hidden="true">
                    <path d="M35 14V8a5 5 0 1 1 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                    <path d="M35 14L4 30h62z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
                  </svg>
                  <svg className="garment" width="84" height="112" viewBox="0 0 100 135" aria-hidden="true">
                    <path d={s.body} fill={t.color} stroke="rgba(30,20,10,.25)" strokeWidth="1.5" strokeLinejoin="round" />
                    {s.detail && <path d={s.detail} fill="none" stroke="rgba(30,20,10,.28)" strokeWidth="1.6" strokeLinecap="round" />}
                  </svg>
                </span>
                <span className="hanger-tag">{t.name}</span>
              </button>
            );
          })}
        </motion.div>
      </div>

      <div className="closet-nav">
        <button type="button" className="icon-btn small" onClick={() => choose(tier - 1)} disabled={tier === 0} aria-label="더 가벼운 옷">
          ←
        </button>
        <motion.p key={reaction} className={`reaction ${good ? 'good' : ''}`} aria-live="polite" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {reaction}
        </motion.p>
        <button type="button" className="icon-btn small" onClick={() => choose(tier + 1)} disabled={tier === GARMENTS.length - 1} aria-label="더 따뜻한 옷">
          →
        </button>
      </div>

      <div className="diary">
        <p className="diary-date">오늘의 코디 {good ? '' : '(직접 고름)'}</p>
        <ul className="pieces">
          {outfit.pieces.map((p) => (
            <li key={p.label}>
              <span>{p.label}</span>
              <strong>{p.value}</strong>
            </li>
          ))}
        </ul>
        {outfit.accessories.length > 0 && (
          <p className="chips" aria-label="챙길 것">
            {outfit.accessories.map((a) => (
              <span key={a} className="chip">
                {a}
              </span>
            ))}
          </p>
        )}
        <p className="trait">
          <b>{g.name}</b> {g.trait}
        </p>
        <p className="tags" aria-label="옷 특성">
          {tagLabels(g).map((x) => (
            <span key={x.text} className={`tag ${x.good ? "" : "weak"}`}>
              {x.text}
            </span>
          ))}
        </p>
        <p className="why">{outfitFor(w, best).why}</p>
        {!good && (
          <button type="button" className="text-btn" onClick={() => choose(best)}>
            추천 코디로 돌아가기
          </button>
        )}
      </div>
    </div>
  );
}
