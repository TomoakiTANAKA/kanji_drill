"use client";
import { useWordProgress, type EnglishProgressKind } from "@/features/english/repositories/english-progress";

/** テーマの「おぼえた数 / 全体」 */
export default function ThemeCount({ ids, kind, label }: { ids: string[]; kind: EnglishProgressKind; label: string }) {
  const p = useWordProgress(kind);
  const n = ids.filter((id) => p[id]?.ok).length;
  const all = n === ids.length;
  return (
    <span className={`meta ${all ? "all-ok" : ""}`}>
      {all ? "✓ " : ""}
      {n} / {ids.length} {label}
    </span>
  );
}
