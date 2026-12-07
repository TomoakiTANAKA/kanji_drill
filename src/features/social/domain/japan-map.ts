// 日本地図データ（content/social/japan-map.json）から、地方ぶんを切り出す。
// fs を使わない純粋な処理なので、src/lib/content/content.ts（ビルド時）と Storybook の両方から使う。
import type { JapanMapData } from "@/features/social/types";

export type RawJapanMap = {
  width: number;
  height: number;
  okinawaInset: { x: number; y: number; w: number; h: number };
  prefs: Record<string, { d: string; label: [number, number]; bbox: [number, number, number, number] }>;
};

/**
 * 地方の地図データ。地方の県がおさまる範囲（viewBox）と、その範囲にかかる県の形だけを返す。
 * まわりの県はうすい色で背景として出す。
 */
export function cropJapanMap(m: RawJapanMap, codes: number[]): JapanMapData {
  const all = codes.length === Object.keys(m.prefs).length;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of codes) {
    const [a, b, cc, d] = m.prefs[c].bbox;
    x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, cc); y1 = Math.max(y1, d);
  }
  const pad = Math.max(x1 - x0, y1 - y0) * 0.06;
  const vb: [number, number, number, number] = all
    ? [0, 0, m.width, m.height]
    : [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const prefs = Object.entries(m.prefs)
    .filter(([, p]) => {
      const [a, b, c, d] = p.bbox;
      return c >= vb[0] && a <= vb[0] + vb[2] && d >= vb[1] && b <= vb[1] + vb[3];
    })
    .map(([code, p]) => ({ code: Number(code), d: p.d, label: p.label, bbox: p.bbox }));
  const o = m.okinawaInset;
  const showInset = prefs.some((p) => p.code === 47);
  return {
    viewBox: vb.map(r1) as JapanMapData["viewBox"],
    prefs,
    inset: showInset ? [o.x, o.y, o.w, o.h] : null,
  };
}
