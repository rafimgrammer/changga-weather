import type { Condition, Phase } from './sky';

/**
 * 캔버스 파티클 엔진 1개 (비 · 눈 · 별)
 * 실제 풍속·풍향을 받아 빗줄기와 눈송이의 기울기·속도를 바꿉니다.
 */
interface P {
  x: number;
  y: number;
  z: number; // 0~1, 가까울수록 크고 빠름
  s: number; // 흔들림 위상
}

export interface ParticleScene {
  condition: Condition;
  phase: Phase;
  windSpeed: number; // m/s
  windDir: number; // 불어오는 방향(°)
}

export class ParticleEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private ps: P[] = [];
  private stars: { x: number; y: number; r: number; t: number }[] = [];
  private raf = 0;
  private last = 0;
  private ro: ResizeObserver | null = null;
  private scene: ParticleScene = { condition: 'clear', phase: 'day', windSpeed: 2, windDir: 270 };
  reduced = false;

  attach(canvas: HTMLCanvasElement) {
    this.detach();
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    this.last = performance.now();
    this.loop(this.last);
  }

  detach() {
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.canvas = null;
    this.ctx = null;
  }

  setScene(s: ParticleScene) {
    const changed = s.condition !== this.scene.condition || s.phase !== this.scene.phase;
    this.scene = s;
    if (changed) this.seed();
  }

  private resize() {
    if (!this.canvas) return;
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    this.seed();
  }

  private count() {
    const area = (this.w * this.h) / (340 * 300);
    switch (this.scene.condition) {
      case 'rain': return Math.round(110 * area);
      case 'storm': return Math.round(190 * area);
      case 'snow': return Math.round(90 * area);
      default: return 0;
    }
  }

  private seed() {
    const n = this.count();
    this.ps = Array.from({ length: n }, () => ({
      x: Math.random() * this.w * 1.4 - this.w * 0.2,
      y: Math.random() * this.h,
      z: 0.3 + Math.random() * 0.7,
      s: Math.random() * Math.PI * 2,
    }));
    const showStars = this.scene.phase === 'night' && (this.scene.condition === 'clear' || this.scene.condition === 'cloudy');
    const sc = showStars ? Math.round(((this.w * this.h) / 2200) * (this.scene.condition === 'cloudy' ? 0.35 : 1)) : 0;
    this.stars = Array.from({ length: sc }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h * 0.75,
      r: Math.random() < 0.15 ? 1.4 : 0.8,
      t: Math.random() * Math.PI * 2,
    }));
    if (this.reduced) this.draw(0);
  }

  /** 화면 기준 바람 x성분 (+면 오른쪽으로 흐름) */
  private windX() {
    const rad = (this.scene.windDir * Math.PI) / 180;
    return -Math.sin(rad) * this.scene.windSpeed;
  }

  private loop = (t: number) => {
    const dt = Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    if (!this.reduced) this.draw(dt);
    this.raf = requestAnimationFrame(this.loop);
  };

  private draw(dt: number) {
    const c = this.ctx;
    if (!c) return;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    const now = performance.now() / 1000;

    for (const s of this.stars) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 1.6 + s.t));
      c.fillStyle = `rgba(255,246,216,${a})`;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c.fill();
    }

    const { condition } = this.scene;
    const wx = this.windX();
    if (condition === 'rain' || condition === 'storm') {
      const speed = condition === 'storm' ? 760 : 560;
      c.lineCap = 'round';
      for (const p of this.ps) {
        const vy = speed * (0.6 + p.z * 0.6);
        const vx = wx * 38 * (0.6 + p.z * 0.5);
        p.x += vx * dt;
        p.y += vy * dt;
        if (p.y > this.h + 20) {
          p.y = -20 - Math.random() * 40;
          p.x = Math.random() * this.w * 1.4 - this.w * 0.2;
        }
        const len = 10 + p.z * 14;
        const k = len / Math.hypot(vx, vy);
        c.strokeStyle = `rgba(232,240,248,${0.25 + p.z * 0.45})`;
        c.lineWidth = 0.6 + p.z * 0.9;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - vx * k, p.y - vy * k);
        c.stroke();
      }
    } else if (condition === 'snow') {
      for (const p of this.ps) {
        p.s += dt * (0.8 + p.z);
        const vy = 26 + p.z * 46;
        const vx = wx * 14 * p.z + Math.sin(p.s) * 18;
        p.x += vx * dt;
        p.y += vy * dt;
        if (p.y > this.h + 8) {
          p.y = -8;
          p.x = Math.random() * this.w * 1.4 - this.w * 0.2;
        }
        c.fillStyle = `rgba(252,252,255,${0.55 + p.z * 0.4})`;
        c.beginPath();
        c.arc(p.x, p.y, 1 + p.z * 2.6, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
}
