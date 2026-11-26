import { fogHasWriting, getFogMask } from './fogMask';
import { paletteFor, type Condition, type Phase } from './sky';

export interface ShareCardData {
  city: string;
  condition: Condition;
  phase: Phase;
  temp: number;
  desc: string;
  line: string;
  items: { label: string; title: string }[];
  date: string;
}

const W = 1080;
const H = 1350;

/** 오늘의 날씨 카드를 캔버스로 직접 그림 (사진·외부 이미지 없음) */
export async function drawShareCard(d: ShareCardData): Promise<HTMLCanvasElement> {
  try {
    await document.fonts?.ready;
  } catch {
    /* 무시 */
  }
  const p = paletteFor(d.condition, d.phase);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  // 벽
  const wall = g.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, p.wall);
  wall.addColorStop(1, p.wallDeep);
  g.fillStyle = wall;
  g.fillRect(0, 0, W, H);

  // 머리
  g.fillStyle = p.ink;
  g.font = '700 52px "Gowun Batang", serif';
  g.fillText(d.city, 80, 120);
  g.font = '400 30px "IBM Plex Sans KR", sans-serif';
  g.fillStyle = p.inkSoft;
  g.fillText(d.date, 80, 168);

  // 창틀
  const fx = 70;
  const fy = 210;
  const fw = W - 140;
  const fh = 560;
  g.fillStyle = '#7A4E32';
  roundRect(g, fx, fy, fw, fh, 16);
  g.fill();
  const gx = fx + 26;
  const gy = fy + 26;
  const gw = fw - 52;
  const gh = fh - 52;
  const sky = g.createLinearGradient(0, gy, 0, gy + gh);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(1, p.skyBottom);
  g.fillStyle = sky;
  g.fillRect(gx, gy, gw, gh);

  g.save();
  g.beginPath();
  g.rect(gx, gy, gw, gh);
  g.clip();
  drawWeather(g, d.condition, d.phase, gx, gy, gw, gh);
  drawFogWriting(g, gx, gy, gw, gh);
  // 온도
  g.fillStyle = p.glassInk;
  g.font = '200 220px "IBM Plex Sans KR", sans-serif';
  g.fillText(`${Math.round(d.temp)}°`, gx + 40, gy + gh - 90);
  g.font = '400 34px "IBM Plex Sans KR", sans-serif';
  g.fillText(d.desc, gx + 48, gy + gh - 40);
  g.restore();

  // 창살 + 창턱
  g.fillStyle = '#7A4E32';
  g.fillRect(gx + gw / 2 - 9, gy, 18, gh);
  g.fillRect(gx, gy + gh * 0.46 - 9, gw, 18);
  g.fillStyle = '#8C5D3E';
  roundRect(g, 40, fy + fh - 6, W - 80, 30, 6);
  g.fill();

  // 손글씨 한 줄
  g.fillStyle = d.phase === 'night' ? '#E9E2D2' : '#3A2E5A';
  g.font = '400 42px "Jua", sans-serif';
  wrap(g, d.line, 80, 880, W - 160, 56, 2);

  // 메모 4장
  const papers = ['#F3E3A0', '#E8D6C2', '#D8E2CC', '#E4D3D6'];
  const rots = [-0.03, 0.025, 0.02, -0.022];
  d.items.forEach((it, i) => {
    const mx = 80 + (i % 2) * 470;
    const my = 990 + Math.floor(i / 2) * 150;
    g.save();
    g.translate(mx + 210, my + 62);
    g.rotate(rots[i]);
    g.shadowColor = 'rgba(60,40,20,.22)';
    g.shadowBlur = 18;
    g.shadowOffsetY = 6;
    g.fillStyle = papers[i];
    g.fillRect(-210, -62, 420, 124);
    g.shadowColor = 'transparent';
    g.fillStyle = '#6B5A4C';
    g.font = '600 24px "IBM Plex Sans KR", sans-serif';
    g.fillText(it.label, -186, -22);
    g.fillStyle = '#2B2A3A';
    g.font = '400 30px "Jua", sans-serif';
    wrap(g, it.title, -186, 24, 380, 40, 1);
    g.restore();
  });

  // 출처
  g.fillStyle = p.inkSoft;
  g.font = '400 24px "IBM Plex Sans KR", sans-serif';
  g.textAlign = 'right';
  g.fillText('날씨 정보: Open-Meteo (CC BY 4.0) · 하늘, 열다', W - 70, H - 36);
  g.textAlign = 'left';
  return c;
}

function drawWeather(g: CanvasRenderingContext2D, cond: Condition, phase: Phase, x: number, y: number, w: number, h: number) {
  const night = phase === 'night';
  if (night) {
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(255,246,216,${0.3 + Math.random() * 0.7})`;
      g.beginPath();
      g.arc(x + Math.random() * w, y + Math.random() * h * 0.6, Math.random() * 2 + 0.6, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#F4E9C8';
    g.beginPath();
    g.arc(x + w - 160, y + 120, 56, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = paletteFor(cond, phase).skyTop;
    g.beginPath();
    g.arc(x + w - 135, y + 104, 50, 0, Math.PI * 2);
    g.fill();
  } else if (cond === 'clear') {
    const glow = g.createRadialGradient(x + w - 170, y + 150, 10, x + w - 170, y + 150, 220);
    glow.addColorStop(0, 'rgba(255,240,200,.9)');
    glow.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = glow;
    g.fillRect(x, y, w, h);
    g.fillStyle = '#F7C65A';
    g.beginPath();
    g.arc(x + w - 170, y + 150, 70, 0, Math.PI * 2);
    g.fill();
  }
  if (cond !== 'clear') {
    const tone = night ? '#4D5784' : cond === 'rain' || cond === 'storm' ? '#AEB6BE' : '#F1F3F5';
    cloud(g, x + 60, y + 70, 1.6, tone);
    cloud(g, x + w - 380, y + 150, 2, tone);
  }
  if (cond === 'rain' || cond === 'storm') {
    g.strokeStyle = 'rgba(232,240,248,.7)';
    g.lineWidth = 2.4;
    for (let i = 0; i < 90; i++) {
      const rx = x + Math.random() * w;
      const ry = y + Math.random() * h;
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 8, ry + 28);
      g.stroke();
    }
  }
  if (cond === 'snow') {
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < 90; i++) {
      g.beginPath();
      g.arc(x + Math.random() * w, y + Math.random() * h, Math.random() * 5 + 2, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (cond === 'fog') {
    g.fillStyle = 'rgba(236,238,238,.55)';
    g.fillRect(x, y + h * 0.35, w, h * 0.3);
  }
}

function cloud(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(20, 44);
  g.lineTo(100, 44);
  g.arc(100, 28, 16, Math.PI / 2, -Math.PI / 2, true);
  g.arc(70, 20, 22, -0.2, Math.PI + 0.6, true);
  g.arc(36, 30, 16, -Math.PI / 2, Math.PI / 2, true);
  g.closePath();
  g.fill();
  g.restore();
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines: number) {
  const chars = [...text];
  let line = '';
  let lines = 0;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (g.measureText(test).width > maxW && line) {
      if (lines === maxLines - 1) {
        g.fillText(line.slice(0, -1) + '…', x, y + lines * lh);
        return;
      }
      g.fillText(line, x, y + lines * lh);
      lines++;
      line = chars[i];
    } else line = test;
  }
  g.fillText(line, x, y + lines * lh);
}

/** 창문에 손가락으로 쓴 게 있으면, 김 서린 유리째로 카드 창문에 옮겨 그림 */
function drawFogWriting(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const mask = getFogMask();
  if (!mask || !fogHasWriting(mask)) return;
  const fog = document.createElement('canvas');
  fog.width = w;
  fog.height = h;
  const f = fog.getContext('2d')!;
  f.fillStyle = 'rgba(232, 236, 242, 0.62)';
  f.fillRect(0, 0, w, h);
  // 화면 창문과 카드 창문의 비율이 달라서 가운데 기준으로 꽉 채움 (글씨가 찌그러지지 않게)
  const s = Math.max(w / mask.width, h / mask.height);
  const mw = mask.width * s;
  const mh = mask.height * s;
  f.globalCompositeOperation = 'destination-in';
  f.imageSmoothingQuality = 'high';
  f.drawImage(mask, (w - mw) / 2, (h - mh) / 2, mw, mh);
  g.drawImage(fog, x, y);
}
