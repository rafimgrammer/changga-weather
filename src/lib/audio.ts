import type { Condition, Phase } from './sky';

/**
 * Web Audio로 직접 합성하는 환경음 (음원 파일 없음)
 * - 빗소리: 걸러 낸 노이즈 + 가끔 떨어지는 물방울
 * - 바람: 낮은 대역 노이즈를 천천히 숨 쉬듯
 * - 새소리(맑은 낮·새벽), 귀뚜라미(맑은 밤), 천둥(뇌우)
 */
export class AmbientEngine {
  private ctx: AudioContext;
  private master: GainNode;
  private noise: AudioBuffer;
  private rainGain: GainNode;
  private windGain: GainNode;
  private windFilter: BiquadFilterNode;
  private timers: number[] = [];
  private scene: { condition: Condition; phase: Phase; wind: number } | null = null;
  private onFlash = () => this.thunder();

  constructor() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // 2초짜리 핑크 비슷한 노이즈 버퍼
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = 0.97 * last + 0.03 * white;
      d[i] = white * 0.55 + last * 3;
    }

    // 빗소리 체인
    const rainSrc = this.loopNoise();
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 500;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5200;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    rainSrc.connect(hp).connect(lp).connect(this.rainGain).connect(this.master);

    // 바람 체인
    const windSrc = this.loopNoise();
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 3;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    windSrc.connect(this.windFilter).connect(this.windGain).connect(this.master);

    window.addEventListener('wx:lightning', this.onFlash);
  }

  private loopNoise() {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    s.start(0, Math.random() * 1.5);
    return s;
  }

  private ramp(p: AudioParam, v: number, t = 1.2) {
    const now = this.ctx.currentTime;
    p.cancelScheduledValues(now);
    p.setValueAtTime(p.value, now);
    p.linearRampToValueAtTime(v, now + t);
  }

  async start() {
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.ramp(this.master.gain, 0.9, 0.8);
  }

  stop() {
    this.ramp(this.master.gain, 0, 0.5);
  }

  destroy() {
    this.clearTimers();
    window.removeEventListener('wx:lightning', this.onFlash);
    this.ctx.close();
  }

  private clearTimers() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
  }

  private every(minMs: number, maxMs: number, fn: () => void) {
    const tick = () => {
      fn();
      this.timers.push(window.setTimeout(tick, minMs + Math.random() * (maxMs - minMs)));
    };
    this.timers.push(window.setTimeout(tick, minMs * Math.random()));
  }

  setScene(condition: Condition, phase: Phase, wind: number) {
    this.scene = { condition, phase, wind };
    this.clearTimers();
    const wet = condition === 'rain' || condition === 'storm';
    this.ramp(this.rainGain.gain, wet ? (condition === 'storm' ? 0.32 : 0.2) : 0);
    const windAmt = Math.min(0.32, 0.04 + wind * 0.022) * (condition === 'snow' ? 1.3 : 1);
    this.ramp(this.windGain.gain, windAmt);
    // 바람이 숨 쉬듯 오르내림
    this.every(1800, 3200, () => {
      const f = 260 + Math.random() * (200 + wind * 40);
      this.ramp(this.windFilter.frequency, f, 1.6);
    });
    if (wet) this.every(120, 420, () => this.drop());
    if (condition === 'clear' && (phase === 'day' || phase === 'dawn')) this.every(1600, 4200, () => this.bird());
    if (phase === 'night' && (condition === 'clear' || condition === 'cloudy')) this.every(900, 1600, () => this.cricket());
  }

  private env(g: GainNode, peak: number, a: number, dcy: number) {
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
  }

  private tone(type: OscillatorType, f0: number, f1: number, dur: number, peak: number) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    const t = this.ctx.currentTime;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(g).connect(this.master);
    this.env(g, peak, 0.01, dur);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private drop() {
    this.tone('sine', 1400 + Math.random() * 1600, 500, 0.06, 0.025);
  }

  private bird() {
    const base = 2600 + Math.random() * 1400;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      this.timers.push(window.setTimeout(() => this.tone('sine', base, base * 1.35, 0.09, 0.05), i * 130));
    }
  }

  private cricket() {
    for (let i = 0; i < 3; i++) {
      this.timers.push(window.setTimeout(() => this.tone('sine', 4400, 4300, 0.04, 0.012), i * 55));
    }
  }

  thunder() {
    if (this.scene?.condition !== 'storm') return;
    window.setTimeout(() => {
      const s = this.ctx.createBufferSource();
      s.buffer = this.noise;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 140;
      const g = this.ctx.createGain();
      s.connect(lp).connect(g).connect(this.master);
      this.env(g, 0.9, 0.08, 2.6);
      s.start();
      s.stop(this.ctx.currentTime + 3);
    }, 600 + Math.random() * 900);
  }

  /** 효과음 */
  sfx(kind: 'wipe' | 'tick' | 'chime' | 'tune') {
    if (kind === 'tick') return this.tone('square', 1800, 1200, 0.025, 0.03);
    if (kind === 'chime') {
      this.tone('sine', 880, 880, 0.5, 0.06);
      this.timers.push(window.setTimeout(() => this.tone('sine', 1320, 1320, 0.6, 0.05), 110));
      return;
    }
    // 닦는 소리 / 주파수 맞추는 잡음: 짧게 걸러 낸 노이즈
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const t = this.ctx.currentTime;
    if (kind === 'wipe') {
      bp.frequency.setValueAtTime(1800 + Math.random() * 900, t);
      bp.frequency.linearRampToValueAtTime(2600, t + 0.12);
      bp.Q.value = 6;
    } else {
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.linearRampToValueAtTime(3200, t + 0.35);
      bp.Q.value = 1.5;
    }
    const g = this.ctx.createGain();
    s.connect(bp).connect(g).connect(this.master);
    this.env(g, kind === 'wipe' ? 0.12 : 0.1, 0.01, kind === 'wipe' ? 0.14 : 0.35);
    s.start(t, Math.random());
    s.stop(t + 0.5);
  }
}
