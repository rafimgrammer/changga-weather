import { useEffect, useRef, useState } from 'react';
import { buzz, prefersReducedMotion } from '../../lib/haptics';

/**
 * 진짜로 돌리는 라디오 손잡이
 * - 잡고 돌리면 채널 사이를 지나가며 미리보기(onPeek)를 보내고, 채널 사이에선 "지지직" 잡음
 * - 손을 놓으면 가까운 채널로 "딸깍" 맞춰짐(onCommit)
 * - 그냥 한 번 누르면 다음 채널(onStep), 키보드 ←→ 로도 돌릴 수 있음
 */
const SWEEP = 300; // 처음 채널 ~ 마지막 채널까지 손잡이가 도는 각도

export function RadioKnob({
  count,
  index,
  sound,
  onPeek,
  onCommit,
  onStep,
}: {
  count: number;
  index: number;
  sound: boolean;
  onPeek: (v: number | null) => void;
  onCommit: (i: number) => void;
  onStep: (dir: 1 | -1) => void;
}) {
  const el = useRef<HTMLButtonElement>(null);
  const per = SWEEP / Math.max(1, count - 1);
  const [v, setV] = useState<number | null>(null); // 돌리는 중인 위치 (채널 번호, 소수)
  const drag = useRef<{ ang: number; v: number; moved: boolean; lastCh: number } | null>(null);
  const noise = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const snapRaf = useRef(0);
  const shown = v ?? index;
  const angle = (shown / Math.max(1, count - 1)) * SWEEP - SWEEP / 2;

  // 채널 사이 잡음 (소리 켰을 때만)
  const setStatic = (amount: number) => {
    if (!sound) return;
    if (!noise.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const len = ctx.sampleRate;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.03 ? 1 : 0.45);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400;
      bp.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(bp).connect(gain).connect(ctx.destination);
      src.start();
      noise.current = { ctx, gain };
    }
    const n = noise.current;
    n.gain.gain.setTargetAtTime(amount * 0.09, n.ctx.currentTime, 0.03);
  };
  useEffect(
    () => () => {
      cancelAnimationFrame(snapRaf.current);
      void noise.current?.ctx.close();
    },
    [],
  );

  const angleAt = (x: number, y: number) => {
    const r = el.current!.getBoundingClientRect();
    return (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI;
  };

  const update = (nv: number) => {
    const c = Math.max(0, Math.min(count - 1, nv));
    setV(c);
    onPeek(c);
    const ch = Math.round(c);
    const off = Math.abs(c - ch) * 2; // 0 = 채널에 딱 맞음, 1 = 두 채널 한가운데
    setStatic(off);
    if (drag.current && ch !== drag.current.lastCh) {
      drag.current.lastCh = ch;
      buzz(6);
    }
  };

  const finish = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      setV(null);
      onPeek(null);
      onStep(1);
      return;
    }
    // 가까운 채널로 부드럽게 맞춤
    const from = v ?? index;
    const to = Math.round(Math.max(0, Math.min(count - 1, from)));
    const t0 = performance.now();
    const dur = prefersReducedMotion() ? 0 : 220;
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const cur = from + (to - from) * (1 - Math.pow(1 - k, 3));
      setV(cur);
      onPeek(cur);
      setStatic(Math.abs(cur - to) * 2);
      if (k < 1) snapRaf.current = requestAnimationFrame(step);
      else {
        setV(null);
        onPeek(null);
        setStatic(0);
        onCommit(to);
      }
    };
    snapRaf.current = requestAnimationFrame(step);
  };

  return (
    <button
      ref={el}
      type="button"
      className={`knob ${v != null ? 'turning' : ''}`}
      role="slider"
      aria-label="라디오 손잡이: 돌리거나 눌러서 장르 바꾸기"
      aria-valuemin={0}
      aria-valuemax={count - 1}
      aria-valuenow={index}
      style={{ transform: `rotate(${angle}deg)` }}
      onPointerDown={(e) => {
        cancelAnimationFrame(snapRaf.current);
        el.current!.setPointerCapture(e.pointerId);
        drag.current = { ang: angleAt(e.clientX, e.clientY), v: v ?? index, moved: false, lastCh: index };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const a = angleAt(e.clientX, e.clientY);
        let da = a - d.ang;
        if (da > 180) da -= 360;
        if (da < -180) da += 360;
        d.ang = a;
        if (!d.moved && Math.abs(da) < 2) return;
        d.moved = true;
        d.v = Math.max(0, Math.min(count - 1, d.v + da / per));
        update(d.v);
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          onStep(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          onStep(-1);
        }
      }}
      onClick={(e) => {
        // 키보드 Enter/Space (포인터 클릭은 onPointerUp에서 처리)
        if (e.detail === 0) onStep(1);
      }}
    >
      <span aria-hidden="true" />
    </button>
  );
}
