// サーバ（ビルド時）とクライアントの両方から使う型

/** 社会の日本地図。座標は scripts/build-japan-map.mjs で作った SVG の単位 */
export type JapanMapData = {
  viewBox: [number, number, number, number];
  prefs: { code: number; d: string; label: [number, number]; bbox: [number, number, number, number] }[];
  /** 沖縄を囲む枠 [x, y, w, h]。沖縄が入らない地図では null */
  inset: [number, number, number, number] | null;
};
