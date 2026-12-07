// サーバ（ビルド時）とクライアントの両方から使う型

/** 英単語（content/english/words.csv の1行） */
export type EnglishWord = {
  id: string; // w0001
  en: string;
  ja: string;
  pos: string; // 品詞（名詞・動詞…）
  theme: string; // テーマ名（あいさつ・返事…）
  themeId: string; // URL 用（t01…）
  /** 小学校でよく出る（CSV の elem_freq が ◎） */
  frequent: boolean;
  cefr: string;
  /** 絵のパス（public/ からの絶対パス）。絵がなければ null */
  image: string | null;
  /** 発音記号（IPA・アメリカ英語。content/english/ipa.csv） */
  ipa: string;
  /** カタカナ読み。[ ] の中が強く読むところ（content/english/pronunciation.csv） */
  kana: string;
  /** 発音のポイント（手書きのもの＋発音記号から自動で作ったもの） */
  tips: string[];
};

export type EnglishTheme = { id: string; label: string; count: number };

/** 単語のページに出す「関連する単語」 */
export type RelatedWords = {
  /** 同じつづりで意味がちがう（orange 色／果物） */
  sameSpelling: EnglishWord[];
  /** この単語を含む・この単語に含まれる（tea ↔ green tea） */
  phrases: EnglishWord[];
  /** 同じテーマ */
  sameTheme: EnglishWord[];
};
