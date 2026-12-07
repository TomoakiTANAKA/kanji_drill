"use client";
import { forwardRef } from "react";
import type { JapanMapData } from "@/features/social/types";

type Props = {
  map: JapanMapData;
  /** この地方の県（ほかの県はうすい灰色の背景として出す） */
  active: number[];
  /** 県のぬり色。返さなければ白 */
  fillOf?: (code: number) => string | undefined;
  /** ふちを太くする県（ドラッグ中に重なっている県など） */
  focus?: number | null;
  onClick?: (e: React.MouseEvent<SVGSVGElement>) => void;
  /** 線の太さの目安。viewBox を広げたときに、もとの地図の値を渡す */
  unit?: number;
  /** 県名・番号など、地図の上に重ねるもの */
  children?: React.ReactNode;
};

/** 地図の座標で、文字や丸の大きさの目安にする値 */
export function unitOf(map: JapanMapData) {
  const [, , w, h] = map.viewBox;
  const isAll = w > 600;
  return Math.max(w, h) / (isAll ? 68 : 38);
}

const JapanMap = forwardRef<SVGSVGElement, Props>(function JapanMap(
  { map, active, fillOf, focus, onClick, unit, children },
  ref,
) {
  const u = unit ?? unitOf(map);
  const activeSet = new Set(active);
  return (
    <svg
      ref={ref}
      className="japan-map"
      viewBox={map.viewBox.join(" ")}
      preserveAspectRatio="xMidYMid meet"
      onClick={onClick}
    >
      {map.inset && (
        <rect
          x={map.inset[0]}
          y={map.inset[1]}
          width={map.inset[2]}
          height={map.inset[3]}
          className="inset"
          strokeWidth={u * 0.08}
        />
      )}
      {map.prefs
        .filter((p) => !activeSet.has(p.code))
        .map((p) => (
          <path key={p.code} d={p.d} className="pref other" strokeWidth={u * 0.06} />
        ))}
      {map.prefs
        .filter((p) => activeSet.has(p.code))
        .map((p) => (
          <path
            key={p.code}
            d={p.d}
            data-code={p.code}
            className={`pref ${focus === p.code ? "focus" : ""}`}
            style={{ fill: fillOf?.(p.code) }}
            strokeWidth={u * (focus === p.code ? 0.3 : 0.1)}
          />
        ))}
      {children}
    </svg>
  );
});

export default JapanMap;

/** 地図の上の文字（白いふちどり付き） */
export function MapText({
  x,
  y,
  size,
  children,
  className = "",
  anchor = "middle",
}: {
  x: number;
  y: number;
  size: number;
  children: React.ReactNode;
  className?: string;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      strokeWidth={size * 0.22}
      className={`map-text ${className}`}
      textAnchor={anchor}
      dominantBaseline="central"
    >
      {children}
    </text>
  );
}
