// content/ 配下のデータを読む。ビルド時（Server Component）専用。
import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { parseCSV } from "@/lib/csv/csv";
import { cropJapanMap, type RawJapanMap } from "@/features/social/domain/japan-map";
import type { Kanji, KanjiQuestion, KanjiTerm, RetestQuestion, RetestSet } from "@/features/kanji/types";
import type { MathStepMeta, MathUnit } from "@/features/math/types";
import type { JapanMapData, PrefHint, PrefHintLine } from "@/features/social/types";
import { assetPath } from "@/lib/asset/asset-path";
import type { EnglishTheme, EnglishWord } from "@/features/english/types";
import { pronunciationTips } from "@/features/english/domain/pronunciation";

const CONTENT = path.join(process.cwd(), "content");
const read = (...p: string[]) => fs.readFileSync(path.join(CONTENT, ...p), "utf8");

/* ---------- 漢字 ---------- */

/** 学期ごとのドリル。1学期は旧サイトからの互換で content/kanji/ 直下 */
export function getKanjiTerms(): KanjiTerm[] {
  return JSON.parse(read("kanji", "terms.json"));
}

export function getKanji(term: KanjiTerm): Kanji[] {
  const kanjiRows = parseCSV(read("kanji", term.dir, "kanji.csv"));
  const qRows = parseCSV(read("kanji", term.dir, "question.csv"));

  const qByKanji = new Map<number, KanjiQuestion[]>();
  for (const r of qRows) {
    const kid = Number(r.kanji_id);
    const reading = r["問題文（読み）"];
    const answer = r["答え"];
    if (!reading || !answer) continue;
    if (!qByKanji.has(kid)) qByKanji.set(kid, []);
    qByKanji.get(kid)!.push({ reading, answer, example: r["例文"] || "" });
  }

  return kanjiRows
    .map((r) => ({
      id: Number(r.ID),
      group: Number(r["グループ"]),
      kanji: r["漢字"],
      q: qByKanji.get(Number(r.ID)) ?? [],
    }))
    .filter((k) => k.q.length > 0);
}

export function getRetestSets(): RetestSet[] {
  return JSON.parse(read("kanji", "retest", "sets.json"));
}

export function getRetestQuestions(set: RetestSet): RetestQuestion[] {
  return parseCSV(read("kanji", "retest", set.file))
    .map((r) => {
      const sentence = r["例文"] || "";
      return {
        id: Number(r["番号"]),
        sentence,
        hint: r["ヒント"] || "",
        answer: r["答え"] || "",
        mode: sentence.includes("□") ? ("blank" as const) : ("okuri" as const),
      };
    })
    .filter((q) => q.id && q.sentence && q.answer);
}

/* ---------- 算数 ---------- */

const MATH = path.join(CONTENT, "math");

function readStep(unit: string, step: string) {
  const { data, content } = matter(fs.readFileSync(path.join(MATH, unit, `${step}.md`), "utf8"));
  const meta: MathStepMeta = {
    unit,
    step,
    title: String(data.title ?? `${unit} ${step}`),
    order: Number(data.order ?? step),
    source: data.source ? String(data.source) : undefined,
  };
  return { meta, body: content };
}

/** 単元タイトルは 1 段階目の title から「 ①」などの末尾を取ったもの（_unit.md があればそちら） */
function unitTitle(unit: string, steps: MathStepMeta[]): string {
  const f = path.join(MATH, unit, "_unit.md");
  if (fs.existsSync(f)) {
    const t = matter(fs.readFileSync(f, "utf8")).data.title;
    if (t) return String(t);
  }
  return (steps[0]?.title ?? unit).replace(/\s*[①-⑳0-9０-９]+$/, "");
}

export function getMathUnits(): MathUnit[] {
  if (!fs.existsSync(MATH)) return [];
  return fs
    .readdirSync(MATH, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
    .map((unit) => {
      const steps = fs
        .readdirSync(path.join(MATH, unit))
        .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
        .map((f) => readStep(unit, f.replace(/\.md$/, "")).meta)
        .sort((a, b) => a.order - b.order);
      return { unit, title: unitTitle(unit, steps), steps };
    })
    .filter((u) => u.steps.length > 0);
}

export function getMathUnit(unit: string): MathUnit | undefined {
  return getMathUnits().find((u) => u.unit === unit);
}

export function getMathStep(unit: string, step: string) {
  return readStep(unit, step);
}

/* ---------- 社会：日本地図 ---------- */

let japanMapCache: RawJapanMap | null = null;

/** 地方の地図データ（切り出し方は lib/japanMap.ts） */
export function getJapanMap(codes: number[]): JapanMapData {
  japanMapCache ??= JSON.parse(read("social", "japan-map.json")) as RawJapanMap;
  return cropJapanMap(japanMapCache, codes);
}

let prefHintsCache: PrefHint[] | null = null;

const HINT_IMAGES = path.join(process.cwd(), "public", "social", "hints");
const HINT_IMAGE_EXT = /\.(png|jpe?g|webp|svg|gif)$/i;

/** public/social/hints/ にあるファイルだけ URL にする。無い名前は出さない */
function hintImageUrl(name: string): string | null {
  if (!name || name !== path.basename(name) || !HINT_IMAGE_EXT.test(name)) return null;
  if (!fs.existsSync(path.join(HINT_IMAGES, name))) return null;
  return assetPath(`/social/hints/${name}`);
}

type RawHint = { text?: string; details?: string[]; image?: string; credit?: string };
type RawPref = { code?: number; hints?: RawHint[] };

function hintLine(raw: RawHint): PrefHintLine {
  const image = hintImageUrl((raw.image ?? "").trim());
  return {
    text: (raw.text ?? "").trim(),
    details: (raw.details ?? []).map((d) => d.trim()).filter(Boolean),
    image,
    credit: image ? raw.credit?.trim() || null : null,
  };
}

/** どこの県？のヒント。name は人が読むためで、使うのは code だけ */
export function getPrefHints(): PrefHint[] {
  prefHintsCache ??= (JSON.parse(read("social", "pref-hints.json")) as RawPref[])
    .map((r) => ({
      code: Number(r.code),
      hints: (r.hints ?? []).map(hintLine).filter((h) => h.text),
    }))
    .filter((h) => h.code && h.hints.length > 0);
  return prefHintsCache;
}

/* ---------- 英語 ---------- */

/** 単語の絵。public/english/images/<単語ID>.<拡張子> があれば使う */
const ENGLISH_IMAGES = path.join(process.cwd(), "public", "english", "images");
const IMAGE_EXT = /\.(png|jpe?g|webp|svg|gif)$/i;

let englishCache: { words: EnglishWord[]; themes: EnglishTheme[] } | null = null;

function loadEnglish() {
  if (englishCache) return englishCache;
  const images = new Map<string, string>();
  if (fs.existsSync(ENGLISH_IMAGES)) {
    for (const f of fs.readdirSync(ENGLISH_IMAGES)) {
      if (IMAGE_EXT.test(f)) images.set(f.replace(IMAGE_EXT, ""), `/english/images/${f}`);
    }
  }
  // 発音記号（scripts/build-english-ipa.py で作る）と、カタカナ・手書きのポイント
  const ipa = new Map(parseCSV(read("english", "ipa.csv")).map((r) => [r.id, r.ipa]));
  const pron = new Map(parseCSV(read("english", "pronunciation.csv")).map((r) => [r.id, r]));
  // テーマは CSV に出てくる順。URL 用の ID は t01, t02…
  const themeIds = new Map<string, string>();
  const words = parseCSV(read("english", "words.csv"))
    .filter((r) => r.id && r.english)
    .map((r) => {
      if (!themeIds.has(r.theme)) themeIds.set(r.theme, `t${String(themeIds.size + 1).padStart(2, "0")}`);
      return {
        id: r.id,
        en: r.english,
        ja: r.japanese,
        pos: r.pos,
        theme: r.theme,
        themeId: themeIds.get(r.theme)!,
        frequent: r.elem_freq === "◎",
        cefr: r.cefr_est,
        image: images.get(r.id) ?? null,
        ipa: ipa.get(r.id) ?? "",
        kana: pron.get(r.id)?.katakana ?? "",
        tips: pronunciationTips(r.english, ipa.get(r.id) ?? "", pron.get(r.id)?.tip ?? ""),
      };
    });
  const themes = [...themeIds].map(([label, id]) => ({
    id,
    label,
    count: words.filter((w) => w.themeId === id).length,
  }));
  englishCache = { words, themes };
  return englishCache;
}

export function getEnglishWords(): EnglishWord[] {
  return loadEnglish().words;
}

export function getEnglishThemes(): EnglishTheme[] {
  return loadEnglish().themes;
}

export function getEnglishTheme(id: string): EnglishTheme | undefined {
  return getEnglishThemes().find((t) => t.id === id);
}
