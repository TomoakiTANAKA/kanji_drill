import type { EnglishWord, RelatedWords } from "@/features/english/types";

/**
 * 問題として出す日本語。「朝（good morning）」のように英語の答えが入ったかっこは消す
 * （日本語→英語・〇〇はどれ？で答えが見えてしまうため）
 */
export function promptJa(ja: string): string {
  return ja.replace(/（[^）]*[A-Za-z][^）]*）/g, "").trim() || ja;
}

/** 日本語のかっこ書きのうち、英語のヒント（thank you など）だけを取り出す */
export function hintEn(ja: string): string | null {
  const m = ja.match(/（([^）]*[A-Za-z][^）]*)）/);
  return m ? m[1] : null;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 日本語では見分けられない同じ意味の組（選択肢に一緒に出さない） */
const SYNONYMS: string[][] = [
  ["grandpa", "grandfather"],
  ["grandma", "grandmother"],
  ["hi", "hello"],
  ["bye", "goodbye"],
  ["kid", "child"],
  ["sea", "ocean"],
  ["shop", "store"],
  ["movie", "film"],
];

const jaParts = (ja: string) =>
  promptJa(ja)
    .replace(/（[^）]*）/g, "")
    .split("・")
    .map((p) => p.replace(/[〜～]/g, "").trim())
    .filter(Boolean);

/**
 * 2つの単語が「どちらも正解」に見えるか。
 * 日本語のどれかが他方に含まれる（母 と お母さん）か、SYNONYMS の組なら true。
 * 多めに除外する（数の 1 と 10 なども）。選択肢はほかの単語で足りる
 */
export function confusable(a: EnglishWord, b: EnglishWord): boolean {
  const ea = a.en.toLowerCase();
  const eb = b.en.toLowerCase();
  if (ea === eb) return true;
  if (SYNONYMS.some((g) => g.includes(ea) && g.includes(eb))) return true;
  const pa = jaParts(a.ja);
  const pb = jaParts(b.ja);
  return pa.some((x) => pb.some((y) => x.includes(y) || y.includes(x)));
}

/**
 * 4択の選択肢。同じテーマから、答えや他の選択肢とまぎらわしくないものを選ぶ。
 * テーマの単語が足りなければ全体から足す
 */
export function makeChoices(answer: EnglishWord, themeWords: EnglishWord[], allWords: EnglishWord[], n = 4) {
  const pick: EnglishWord[] = [answer];
  for (const pool of [shuffle(themeWords), shuffle(allWords)]) {
    for (const w of pool) {
      if (pick.length >= n) break;
      if (pick.some((p) => p.id === w.id || confusable(p, w))) continue;
      pick.push(w);
    }
  }
  return shuffle(pick);
}

const tokens = (en: string) => en.toLowerCase().split(/[\s-]+/).filter(Boolean);

/** 関連する単語。CSV の中から自動で作る */
export function relatedWords(word: EnglishWord, all: EnglishWord[]): RelatedWords {
  const en = word.en.toLowerCase();
  const mine = tokens(word.en);
  const others = all.filter((w) => w.id !== word.id);
  const sameSpelling = others.filter((w) => w.en.toLowerCase() === en);
  const phrases = others.filter((w) => {
    if (w.en.toLowerCase() === en) return false;
    const t = tokens(w.en);
    // green tea は tea を含む。green tea から見ると green と tea
    return (t.length > 1 && mine.length === 1 && t.includes(mine[0])) || (mine.length > 1 && t.length === 1 && mine.includes(t[0]));
  });
  const shown = new Set([...sameSpelling, ...phrases].map((w) => w.id));
  const sameTheme = others.filter((w) => w.themeId === word.themeId && !shown.has(w.id));
  return { sameSpelling, phrases, sameTheme };
}
