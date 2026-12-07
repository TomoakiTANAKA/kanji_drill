// content/ 配下のデータを読む。ビルド時（Server Component）専用。
import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { parseCSV } from "./csv";
import type {
  Kanji,
  KanjiQuestion,
  KanjiTerm,
  RetestQuestion,
  RetestSet,
  MathStepMeta,
  MathUnit,
  JapanMapData,
} from "./types";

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

type RawJapanMap = {
  width: number;
  height: number;
  okinawaInset: { x: number; y: number; w: number; h: number };
  prefs: Record<string, { d: string; label: [number, number]; bbox: [number, number, number, number] }>;
};

let japanMapCache: RawJapanMap | null = null;

/**
 * 地方の地図データ。地方の県がおさまる範囲（viewBox）と、その範囲にかかる県の形だけを返す。
 * まわりの県はうすい色で背景として出す。
 */
export function getJapanMap(codes: number[]): JapanMapData {
  japanMapCache ??= JSON.parse(read("social", "japan-map.json")) as RawJapanMap;
  const m = japanMapCache;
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
