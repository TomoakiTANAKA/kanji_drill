// サーバ（ビルド時）とクライアントの両方から使う型

/** どこの県？の1ヒント。details・image・credit は無いヒントでは空 */
export type PrefHintLine = {
  text: string;
  details: string[];
  /** サブパス付きの画像URL。無ければ null */
  image: string | null;
  credit: string | null;
};

/** どこの県？のヒント。hints はむずかしい順 */
export type PrefHint = { code: number; hints: PrefHintLine[] };

/** 社会の日本地図。座標は scripts/build-japan-map.mjs で作った SVG の単位 */
export type JapanMapData = {
  viewBox: [number, number, number, number];
  prefs: { code: number; d: string; label: [number, number]; bbox: [number, number, number, number] }[];
  /** 沖縄を囲む枠 [x, y, w, h]。沖縄が入らない地図では null */
  inset: [number, number, number, number] | null;
};
