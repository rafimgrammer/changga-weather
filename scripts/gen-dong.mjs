#!/usr/bin/env node
/**
 * 읍·면·동 좌표 만들기: 행정동 경계 GeoJSON → src/data/dong.json
 *
 * 쓰는 법
 *   npm run gen:dong -- ver20261001              판 이름을 주면 github.com/vuski/admdongkor 에서 받아서 만듦
 *   npm run gen:dong -- ./HangJeongDong.geojson  이미 받은 파일로 만듦
 *
 * 판 이름 목록: https://github.com/vuski/admdongkor (폴더 이름이 verYYYYMMDD)
 *
 * 결과 모양: { "경기도 수원시 장안구": [["파장동", 37.3, 127.0], ...], "세종특별자치시": [...] }
 * - 키는 src/lib/korea.ts 의 지역 키와 같아야 붙습니다 (시도 + 시군구 [+ 일반구]).
 * - 좌표는 각 동 경계에서 가장 큰 조각의 무게중심 (오목해서 밖으로 나가면 안쪽으로 당김).
 *
 * 행정구역이 바뀌어 키가 korea.ts 와 안 맞으면 마지막에 경고로 알려 줍니다.
 * 그때는 korea.ts 의 DATA(시·도, 시·군·구 목록)를 먼저 고쳐 주세요.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'src/data/dong.json');
const arg = process.argv[2];

if (!arg) {
  console.error('판 이름(예: ver20261001)이나 GeoJSON 파일 경로를 주세요.\n  npm run gen:dong -- ver20261001');
  process.exit(1);
}

async function readSource(a) {
  if (/^ver\d{8}$/.test(a)) {
    const url = `https://raw.githubusercontent.com/vuski/admdongkor/master/${a}/HangJeongDong_${a}.geojson`;
    const tmp = path.join(os.tmpdir(), `HangJeongDong_${a}.geojson`);
    if (!fs.existsSync(tmp)) {
      console.log(`받는 중: ${url}`);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`받기 실패 (${res.status}). 판 이름을 확인해 주세요.`);
      fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
    } else console.log(`이미 받은 파일 사용: ${tmp}`);
    return fs.readFileSync(tmp, 'utf8');
  }
  return fs.readFileSync(path.resolve(a), 'utf8');
}

/* ---------- 도형 계산 ---------- */

function ringArea(r) {
  let a = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % n];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function ringCentroid(r) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % n];
    const f = x1 * y2 - x2 * y1;
    a += f;
    cx += (x1 + x2) * f;
    cy += (y1 + y2) * f;
  }
  a /= 2;
  return a ? [cx / (6 * a), cy / (6 * a)] : r[0];
}

function inRing([x, y], r) {
  let c = false;
  for (let i = 0, k = r.length - 1; i < r.length; k = i++) {
    const [xi, yi] = r[i], [xk, yk] = r[k];
    if ((yi > y) !== (yk > y) && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) c = !c;
  }
  return c;
}

/** 가장 큰 조각의 무게중심. 오목해서 바깥으로 나가면 같은 위도에서 조각 안쪽 가장 긴 구간의 가운데로 */
function center(geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const outer = polys.map((p) => p[0]).sort((a, b) => Math.abs(ringArea(b)) - Math.abs(ringArea(a)))[0];
  let c = ringCentroid(outer);
  if (!inRing(c, outer)) {
    const y = c[1];
    const xs = [];
    for (let i = 0, k = outer.length - 1; i < outer.length; k = i++) {
      const [xi, yi] = outer[i], [xk, yk] = outer[k];
      if ((yi > y) !== (yk > y)) xs.push(((xk - xi) * (y - yi)) / (yk - yi) + xi);
    }
    xs.sort((a, b) => a - b);
    let best = 0, mid = c[0];
    for (let i = 0; i + 1 < xs.length; i += 2) {
      if (xs[i + 1] - xs[i] > best) {
        best = xs[i + 1] - xs[i];
        mid = (xs[i] + xs[i + 1]) / 2;
      }
    }
    c = [mid, y];
  }
  return c;
}

/* ---------- 변환 ---------- */

const geo = JSON.parse(await readSource(arg));
const res = {};
for (const f of geo.features) {
  const p = f.properties;
  const parts = p.adm_nm.split(' ');
  const dong = parts[parts.length - 1];
  let key;
  if (p.sidonm === '세종특별자치시') key = '세종특별자치시';
  else {
    // "수원시장안구" → "수원시 장안구"
    const m = /^(.+시)(.+구)$/.exec(p.sggnm);
    key = m ? `${p.sidonm} ${m[1]} ${m[2]}` : `${p.sidonm} ${p.sggnm}`;
  }
  const [lon, lat] = center(f.geometry);
  (res[key] ??= []).push([p.adm_cd2, dong, Math.round(lat * 1000) / 1000, Math.round(lon * 1000) / 1000]);
}
for (const k of Object.keys(res)) res[k] = res[k].sort((a, b) => a[0].localeCompare(b[0])).map(([, ...rest]) => rest);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(res));
const total = Object.values(res).reduce((a, b) => a + b.length, 0);
console.log(`완료: 시·군·구 ${Object.keys(res).length}곳, 읍·면·동 ${total}곳 → ${path.relative(root, OUT)} (${fs.statSync(OUT).size.toLocaleString()} bytes)`);

/* ---------- korea.ts 와 키가 맞는지 확인 ---------- */

const korea = fs.readFileSync(path.join(root, 'src/lib/korea.ts'), 'utf8');
const missing = Object.keys(res).filter((k) => {
  const names = k.split(' ');
  return !names.every((n) => korea.includes(`'${n}'`));
});
if (missing.length) {
  console.warn(`\n⚠ korea.ts 에 없는 지역 ${missing.length}곳 (행정구역이 바뀐 것 같아요. 이 동들은 화면에 안 붙어요):`);
  for (const k of missing) console.warn(`  - ${k}`);
}
