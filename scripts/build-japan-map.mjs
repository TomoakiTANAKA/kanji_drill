// 都道府県の GeoJSON から、社会の日本地図で使う SVG パスを作る。
//
//   curl -sSL -o /tmp/japan.geojson https://raw.githubusercontent.com/dataofjapan/land/master/japan.geojson
//   node scripts/build-japan-map.mjs /tmp/japan.geojson
//
// 出力: content/social/japan-map.json
//   { width, height, okinawaInset: {x,y,w,h}, prefs: { [code]: { d, label: [x,y], bbox: [x0,y0,x1,y1] } } }
//
// 元データ: 地球地図日本（国土地理院）を dataofjapan/land が GeoJSON にしたもの。
// 非営利の利用は出典の明記が条件（画面の下に出している）。
//
// やっていること
//   - 経度×cos(36°) / 緯度 の簡易投影（日本くらいの範囲なら形はほぼ崩れない）
//   - 小さい島・遠い島（小笠原、奄美、宮古・八重山など）を落とす
//   - 沖縄は九州の南西に寄せて枠で囲む（教科書の地図と同じ）
//   - Douglas-Peucker で点を間引く
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/build-japan-map.mjs <japan.geojson>");
  process.exit(1);
}
const geo = JSON.parse(fs.readFileSync(src, "utf8"));

const LON0 = 128.0;
const LAT0 = 45.6;
const K = 60; // 1度あたりの単位
const COS = Math.cos((36 * Math.PI) / 180);
const TOL = 0.35; // 間引きの許容（単位）
const MIN_AREA = 2.0; // これより小さい島は落とす（単位²）

// 沖縄本島まわりだけ残して、この分ずらす
const OKINAWA = { code: 47, minLon: 126.6, dLon: 1.6, dLat: 3.6 };

const project = ([lon, lat]) => [(lon - LON0) * COS * K, (LAT0 - lat) * K];

function keepRing(code, ring) {
  const lons = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  const lon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const lat = (Math.min(...lats) + Math.max(...lats)) / 2;
  if (code === 13 && lat < 34.9) return false; // 伊豆諸島・小笠原
  if (code === 46 && lat < 29.9) return false; // 奄美・トカラ
  if (code === 47 && lon < OKINAWA.minLon) return false; // 宮古・八重山・大東
  if (code === 47 && lon > 129) return false; // 大東諸島
  return true;
}

function shift(code, [lon, lat]) {
  return code === OKINAWA.code ? [lon + OKINAWA.dLon, lat + OKINAWA.dLat] : [lon, lat];
}

function area(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  }
  return Math.abs(a / 2);
}

function dp(points, tol) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const [ax, ay] = points[s];
    const [bx, by] = points[e];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-9;
    let max = 0;
    let idx = -1;
    for (let i = s + 1; i < e; i++) {
      const [px, py] = points[i];
      const d = Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([s, idx], [idx, e]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** 閉じた輪は始点＝終点なので、始点からいちばん遠い点で2つに割ってから間引く */
function simplifyRing(ring, tol) {
  const [sx, sy] = ring[0];
  let far = 1;
  ring.forEach(([x, y], i) => {
    if (Math.hypot(x - sx, y - sy) > Math.hypot(ring[far][0] - sx, ring[far][1] - sy)) far = i;
  });
  const a = dp(ring.slice(0, far + 1), tol);
  const b = dp(ring.slice(far), tol);
  return [...a, ...b.slice(1)];
}

function pointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distToRing([x, y], ring) {
  let min = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j];
    const [bx, by] = ring[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    min = Math.min(min, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
  }
  return min;
}

/** 番号を置く場所: いちばん大きい島の中で、ふちから最も遠い点（格子で探して2回しぼる） */
function labelPoint(ring) {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let best = [(x0 + x1) / 2, (y0 + y1) / 2];
  let bestD = -1;
  for (let round = 0; round < 3; round++) {
    const N = 30;
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= N; j++) {
        const p = [x0 + ((x1 - x0) * i) / N, y0 + ((y1 - y0) * j) / N];
        if (!pointInRing(p, ring)) continue;
        const d = distToRing(p, ring);
        if (d > bestD) {
          bestD = d;
          best = p;
        }
      }
    }
    const w = (x1 - x0) / 6;
    const h = (y1 - y0) / 6;
    [x0, x1, y0, y1] = [best[0] - w, best[0] + w, best[1] - h, best[1] + h];
  }
  return best;
}

const r1 = (n) => Math.round(n * 10) / 10;

const prefs = {};
let gx0 = Infinity, gy0 = Infinity, gx1 = -Infinity, gy1 = -Infinity;
for (const f of geo.features) {
  const code = f.properties.id;
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = [];
  for (const poly of polys) {
    const outer = poly[0];
    if (!keepRing(code, outer)) continue;
    const ring = outer.map((p) => project(shift(code, p)));
    rings.push(ring);
  }
  rings.sort((a, b) => area(b) - area(a));
  const kept = rings.filter((r, i) => i === 0 || area(r) >= MIN_AREA).map((r) => simplifyRing(r, TOL));
  const label = labelPoint(kept[0]);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const d = kept
    .filter((r) => r.length >= 3)
    .map((r) => {
      r.forEach(([x, y]) => {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      });
      return "M" + r.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + "Z";
    })
    .join("");
  gx0 = Math.min(gx0, x0); gy0 = Math.min(gy0, y0); gx1 = Math.max(gx1, x1); gy1 = Math.max(gy1, y1);
  prefs[code] = { d, label: label.map(r1), bbox: [x0, y0, x1, y1].map(r1) };
}

// 全体を 0,0 始まりにそろえる
const PAD = 10;
const ox = gx0 - PAD;
const oy = gy0 - PAD;
const move = (s) => s.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${r1(+x - ox)} ${r1(+y - oy)}`);
for (const p of Object.values(prefs)) {
  p.d = move(p.d);
  p.label = [r1(p.label[0] - ox), r1(p.label[1] - oy)];
  p.bbox = [r1(p.bbox[0] - ox), r1(p.bbox[1] - oy), r1(p.bbox[2] - ox), r1(p.bbox[3] - oy)];
}
const ok = prefs[OKINAWA.code].bbox;
const out = {
  width: r1(gx1 - gx0 + PAD * 2),
  height: r1(gy1 - gy0 + PAD * 2),
  okinawaInset: { x: r1(ok[0] - 6), y: r1(ok[1] - 6), w: r1(ok[2] - ok[0] + 12), h: r1(ok[3] - ok[1] + 12) },
  prefs,
};

const dest = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "content", "social", "japan-map.json");
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(out));
console.log(`wrote ${dest} (${(fs.statSync(dest).size / 1024).toFixed(0)} KB)`);
