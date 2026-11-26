import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useSound } from '../../context/SoundContext';
import { buzz } from '../../lib/haptics';
import { songLinks, type Station } from '../../lib/music';
import { RadioKnob } from './RadioKnob';

/** 하늘 라디오: 다이얼에서 장르를 고르면, 그 장르 안에서 오늘 날씨에 맞는 곡을 틀어 줘요. */
export function RadioSheet({
  stations,
  index,
  best,
  onIndex,
  onMore,
  city,
  line,
}: {
  stations: Station[];
  index: number;
  best: number;
  onIndex: (i: number) => void;
  onMore: () => void;
  city: string;
  line: string;
}) {
  const { sfx, enabled } = useSound();
  const st = stations[index];
  const dial = useRef<HTMLDivElement>(null);
  // 손잡이를 돌리는 동안 지나가는 채널 (소수: 2.5면 두 채널 사이)
  const [peek, setPeek] = useState<number | null>(null);
  const shownIdx = peek == null ? index : Math.round(peek);
  const shown = stations[shownIdx];
  const clarity = peek == null ? 1 : 1 - Math.abs(peek - shownIdx) * 2; // 1 = 딱 맞음

  const tune = (i: number) => {
    const n = (i + stations.length) % stations.length;
    if (n === index) return;
    sfx('tune');
    buzz([8, 20, 8]);
    onIndex(n);
  };

  // 고른(또는 손잡이로 지나가는) 장르가 다이얼 가운데 오도록
  useEffect(() => {
    const el = dial.current?.children[shownIdx] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: peek == null ? 'smooth' : 'auto' });
  }, [shownIdx, peek]);

  return (
    <div className="radio">
      <div className="radio-cabinet">
        <div className="radio-top">
          <span className="radio-brand">하늘 라디오 FM</span>
          <span className="onair">
            <span className="lamp" aria-hidden="true" />
            방송 중
          </span>
        </div>
        <div className="radio-mid">
          <div className={`speaker ${enabled ? 'loud' : ''}`} aria-hidden="true">
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} style={{ animationDelay: `${-i * 0.13}s`, animationDuration: `${0.6 + (i % 3) * 0.18}s` }} />
            ))}
          </div>
          <div className="radio-now">
            <span className="freq">
              {peek != null ? (clarity > 0.7 ? '이 채널이에요' : '지지직… 채널 찾는 중') : index === best ? '오늘의 추천 채널' : st.desc}
            </span>
            {peek != null ? (
              <strong className="tuning" style={{ filter: `blur(${(1 - clarity) * 4}px)`, opacity: 0.35 + clarity * 0.65 }}>
                {shown.label}
              </strong>
            ) : (
              <AnimatePresence mode="wait">
                <motion.strong key={st.id} initial={{ opacity: 0, filter: 'blur(6px)', letterSpacing: '0.2em' }} animate={{ opacity: 1, filter: 'blur(0px)', letterSpacing: '0em' }} exit={{ opacity: 0 }}>
                  {st.label}
                </motion.strong>
              </AnimatePresence>
            )}
            <span className="genre">{peek != null ? shown.desc : st.mood}</span>
          </div>
          <div className="knob-wrap">
            <RadioKnob
              count={stations.length}
              index={index}
              sound={enabled}
              onPeek={setPeek}
              onCommit={(i) => tune(i)}
              onStep={(d) => tune(index + d)}
            />
            <span className="knob-hint" aria-hidden="true">
              ↻ 돌려요
            </span>
          </div>
        </div>
        <div className="scale">
          <div className="ticks" aria-hidden="true" />
          <div className="genre-dial" ref={dial} role="radiogroup" aria-label="장르">
            {stations.map((s, i) => (
              <button key={s.id} type="button" role="radio" aria-checked={i === index} className={peek != null && i === shownIdx ? 'peek' : ''} onClick={() => tune(i)}>
                {s.label}
                {i === best && <span className="best-dot" aria-label="오늘 추천" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={st.id} className="caster" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
          <span className="kicker">캐스터 멘트</span>
          <p>
            {city}에서 전해 드립니다. {line} {st.why}
          </p>
        </motion.div>
      </AnimatePresence>

      <ol className="playlist" aria-label={`${st.label} 추천곡`}>
        {st.songs.map((song, i) => (
          <motion.li
            key={`${st.id}-${song.title}-${song.artist}`}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 + i * 0.06 }}
          >
            <span className="no">{i + 1}</span>
            <span className="song">
              <strong>
                {song.title}
                {song.hot && <em className="hot">HOT</em>}
              </strong>
              <span>{song.artist}</span>
            </span>
            <span className="listen" aria-label={`${song.title} 듣기`}>
              {songLinks(song).map((l) => (
                <a key={l.id} className={`svc ${l.id}`} href={l.url} target="_blank" rel="noopener noreferrer" title={`${l.name}에서 찾기`}>
                  {l.name}
                </a>
              ))}
            </span>
          </motion.li>
        ))}
      </ol>
      <button type="button" className="more-songs" onClick={onMore}>
        ↻ {st.label} 다른 곡 더 듣기
      </button>
      <p className="fine">버튼을 누르면 그 음원 사이트에서 곡을 검색한 화면이 새 창으로 열려요.</p>
    </div>
  );
}
