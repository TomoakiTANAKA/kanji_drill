// 都道府県と地方の区切り（社会の日本地図で使う）。code は JIS X 0401 の都道府県コード

export type Pref = { code: number; name: string; kana: string };

export const PREFS: Pref[] = [
  { code: 1, name: "北海道", kana: "ほっかいどう" },
  { code: 2, name: "青森県", kana: "あおもりけん" },
  { code: 3, name: "岩手県", kana: "いわてけん" },
  { code: 4, name: "宮城県", kana: "みやぎけん" },
  { code: 5, name: "秋田県", kana: "あきたけん" },
  { code: 6, name: "山形県", kana: "やまがたけん" },
  { code: 7, name: "福島県", kana: "ふくしまけん" },
  { code: 8, name: "茨城県", kana: "いばらきけん" },
  { code: 9, name: "栃木県", kana: "とちぎけん" },
  { code: 10, name: "群馬県", kana: "ぐんまけん" },
  { code: 11, name: "埼玉県", kana: "さいたまけん" },
  { code: 12, name: "千葉県", kana: "ちばけん" },
  { code: 13, name: "東京都", kana: "とうきょうと" },
  { code: 14, name: "神奈川県", kana: "かながわけん" },
  { code: 15, name: "新潟県", kana: "にいがたけん" },
  { code: 16, name: "富山県", kana: "とやまけん" },
  { code: 17, name: "石川県", kana: "いしかわけん" },
  { code: 18, name: "福井県", kana: "ふくいけん" },
  { code: 19, name: "山梨県", kana: "やまなしけん" },
  { code: 20, name: "長野県", kana: "ながのけん" },
  { code: 21, name: "岐阜県", kana: "ぎふけん" },
  { code: 22, name: "静岡県", kana: "しずおかけん" },
  { code: 23, name: "愛知県", kana: "あいちけん" },
  { code: 24, name: "三重県", kana: "みえけん" },
  { code: 25, name: "滋賀県", kana: "しがけん" },
  { code: 26, name: "京都府", kana: "きょうとふ" },
  { code: 27, name: "大阪府", kana: "おおさかふ" },
  { code: 28, name: "兵庫県", kana: "ひょうごけん" },
  { code: 29, name: "奈良県", kana: "ならけん" },
  { code: 30, name: "和歌山県", kana: "わかやまけん" },
  { code: 31, name: "鳥取県", kana: "とっとりけん" },
  { code: 32, name: "島根県", kana: "しまねけん" },
  { code: 33, name: "岡山県", kana: "おかやまけん" },
  { code: 34, name: "広島県", kana: "ひろしまけん" },
  { code: 35, name: "山口県", kana: "やまぐちけん" },
  { code: 36, name: "徳島県", kana: "とくしまけん" },
  { code: 37, name: "香川県", kana: "かがわけん" },
  { code: 38, name: "愛媛県", kana: "えひめけん" },
  { code: 39, name: "高知県", kana: "こうちけん" },
  { code: 40, name: "福岡県", kana: "ふくおかけん" },
  { code: 41, name: "佐賀県", kana: "さがけん" },
  { code: 42, name: "長崎県", kana: "ながさきけん" },
  { code: 43, name: "熊本県", kana: "くまもとけん" },
  { code: 44, name: "大分県", kana: "おおいたけん" },
  { code: 45, name: "宮崎県", kana: "みやざきけん" },
  { code: 46, name: "鹿児島県", kana: "かごしまけん" },
  { code: 47, name: "沖縄県", kana: "おきなわけん" },
];

export const PREF_BY_CODE = new Map(PREFS.map((p) => [p.code, p]));

export type Area = { id: string; label: string; codes: number[]; color: string };

/** 地図をこの単位で区切って出す。最後の「全国」は全部 */
export const AREAS: Area[] = [
  { id: "hokkaido-tohoku", label: "北海道・東北", codes: [1, 2, 3, 4, 5, 6, 7], color: "#9fd3c7" },
  { id: "kanto", label: "関東", codes: [8, 9, 10, 11, 12, 13, 14], color: "#f6c89f" },
  { id: "chubu", label: "中部", codes: [15, 16, 17, 18, 19, 20, 21, 22, 23], color: "#b9d58c" },
  { id: "kinki", label: "近畿", codes: [24, 25, 26, 27, 28, 29, 30], color: "#f2a7b5" },
  { id: "chugoku-shikoku", label: "中国・四国", codes: [31, 32, 33, 34, 35, 36, 37, 38, 39], color: "#b8b5e8" },
  { id: "kyushu-okinawa", label: "九州・沖縄", codes: [40, 41, 42, 43, 44, 45, 46, 47], color: "#f3d77e" },
];

export const ALL_AREA: Area = { id: "all", label: "全国", codes: PREFS.map((p) => p.code), color: "#9fc4ea" };

export const AREA_LIST = [...AREAS, ALL_AREA];

export function getArea(id: string): Area | undefined {
  return AREA_LIST.find((a) => a.id === id);
}

/** 全国表示のときは、地方ごとの色でぬる */
export function colorOf(code: number): string {
  return AREAS.find((a) => a.codes.includes(code))?.color ?? ALL_AREA.color;
}
