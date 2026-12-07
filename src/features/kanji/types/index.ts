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
