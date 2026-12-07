"use client";
import { usePrefProgress, type PrefProgressKind } from "@/features/social/repositories/pref-progress";

/** 地方ごとの「できた数 / 全体」 */
export function AreaCount({ codes, kind, label }: { codes: number[]; kind: PrefProgressKind; label: string }) {
  const p = usePrefProgress(kind);
  const n = codes.filter((c) => p[c]?.ok).length;
  return (
    <span className={`meta ${n === codes.length ? "all-ok" : ""}`}>
      {n === codes.length ? "✓ " : ""}
      {n} / {codes.length} {label}
    </span>
  );
}

/** 「まだ」を押した県（にがて）の数 */
export function NigateCount({ kind }: { kind: PrefProgressKind }) {
  const p = usePrefProgress(kind);
  const n = Object.values(p).filter((m) => m && !m.ok).length;
  return <span className="meta">{n} けん</span>;
}
