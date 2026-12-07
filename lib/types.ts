// サーバ（ビルド時）とクライアントの両方から使う型

export type KanjiQuestion = { reading: string; answer: string; example: string };
/** 学期ごとの漢字ドリル（content/kanji/terms.json） */
export type KanjiTerm = { id: string; label: string; dir: string; storageKey: string; excludeKey: string };
export type Kanji = { id: number; group: number; kanji: string; q: KanjiQuestion[] };

export type RetestQuestion = {
  id: number;
  sentence: string;
  hint: string;
  answer: string;
  /** □ を使う「よみ→漢字」か、（…）を使う「送りがな」か */
  mode: "blank" | "okuri";
};
export type RetestSet = { id: string; label: string; file: string; storageKey: string };

export type MathStepMeta = {
  unit: string;
  step: string; // ファイル名（"01" など）
  title: string;
  order: number;
  source?: string;
};
export type MathUnit = { unit: string; title: string; steps: MathStepMeta[] };

/** 社会の日本地図。座標は scripts/build-japan-map.mjs で作った SVG の単位 */
export type JapanMapData = {
  viewBox: [number, number, number, number];
  prefs: { code: number; d: string; label: [number, number]; bbox: [number, number, number, number] }[];
  /** 沖縄を囲む枠 [x, y, w, h]。沖縄が入らない地図では null */
  inset: [number, number, number, number] | null;
};
