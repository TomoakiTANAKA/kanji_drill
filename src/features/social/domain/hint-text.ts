import { AREAS } from "@/features/social/domain/prefectures";
import type { PrefHintLine } from "@/features/social/types";

// ヒント文字列の 漢字{よみ} を <ruby> にするための分解。
// "伊勢神宮{いせじんぐう}が ある" → [{ base: "伊勢神宮", rt: "いせじんぐう" }, "が ある"]
const RUBY = /([\p{Script=Han}々ヶ]+)\{([^}]+)\}/gu;

export type RubyPart = string | { base: string; rt: string };

export function parseRuby(s: string): RubyPart[] {
  const out: RubyPart[] = [];
  let last = 0;
  for (const m of s.matchAll(RUBY)) {
    const i = m.index ?? 0;
    if (i > last) out.push(s.slice(last, i));
    out.push({ base: m[1], rt: m[2] });
    last = i + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** 1問ぶんのヒント。text は JSON、area は全国のときだけ、map は最後に必ず付ける */
export type HintItem = ({ kind: "text" } & PrefHintLine) | { kind: "area"; label: string } | { kind: "map" };

/** 文章ヒント（呼び出し側で混ぜた順）→ 全国なら地方名 → 地図。地方の中から出すときは地方ヒントは付けない */
export function buildHintItems(areaId: string, code: number, hints: PrefHintLine[]): HintItem[] {
  const items: HintItem[] = hints.filter((h) => h.text).map((h) => ({ kind: "text", ...h }));
  if (areaId === "all") {
    const area = AREAS.find((a) => a.codes.includes(code));
    if (area) items.push({ kind: "area", label: area.label });
  }
  items.push({ kind: "map" });
  return items;
}
