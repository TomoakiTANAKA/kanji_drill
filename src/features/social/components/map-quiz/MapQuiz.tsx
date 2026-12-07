"use client";
import Link from "next/link";
import { useState } from "react";
import type { JapanMapData } from "@/features/social/types";
import { PREF_BY_CODE, getArea } from "@/features/social/domain/prefectures";
import { markPref, usePrefProgress, type PrefProgress, type PrefProgressKind } from "@/features/social/repositories/pref-progress";
import { useHydrated } from "@/hooks/browser/useHydrated";
import JapanMap, { MapText, unitOf } from "@/features/social/components/japan-map/JapanMap";
import { MapCredit } from "@/features/social/components/map-puzzle/MapPuzzle";
import { CALLOUT, layoutCallouts } from "@/features/social/domain/callouts";
import { QUIZ_TEXT } from "@/features/social/domain/quiz-text";
import "@/features/social/styles/social.css";

// 宿題の定着用。どちらも紙に書いてから、タップで答えを見て「できた／まだ」をつける。
//   kanji : 地図に「ぐんまけん」とよみがなが出る → 漢字で書く（場所はヒントとして見えている）
//   number: 地図に ①② だけが出る → 県名を書く
export type QuizKind = PrefProgressKind;


const shuffle = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function MapQuiz({ areaId, map, kind }: { areaId: string; map: JapanMapData; kind: QuizKind }) {
  const hydrated = useHydrated();
  const area = getArea(areaId)!;
  return (
    <div className="app wide">
      <header className="app-header">
        <h1 className="brand">
          {area.label}<small>{QUIZ_TEXT[kind].title}</small>
        </h1>
        <Link href="/social/japan-map/" className="progress no-print">
          ← ちほうを えらぶ
        </Link>
      </header>
      {hydrated ? <Quiz codes={area.codes} map={map} kind={kind} key={areaId} /> : <main className="app-main" />}
      <MapCredit />
    </div>
  );
}

type Mode = "all" | "notyet";

/**
 * codes: 地方の県（地図で白くぬる範囲）
 * only : これだけを出題する（にがてモード）。わたすと「ぜんぶ／まだだけ」の切りかえは出さない
 */
export function Quiz({ codes, map, kind, only }: { codes: number[]; map: JapanMapData; kind: QuizKind; only?: number[] }) {
  const progress = usePrefProgress(kind);
  const text = QUIZ_TEXT[kind];
  const [mode, setMode] = useState<Mode>("all");
  // 番号をつける県の並び。おぼえた／まだ を押しても番号がずれないよう、作りなおすまで固定する
  const [order, setOrder] = useState<number[]>(only ?? codes);
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());

  const u = unitOf(map);
  const labelOf = new Map(map.prefs.map((p) => [p.code, p.label]));
  const bboxOf = new Map(map.prefs.map((p) => [p.code, p.bbox]));
  const okCount = codes.filter((c) => progress[c]?.ok).length;

  const rebuild = (nextMode: Mode, mix: boolean, p: PrefProgress = progress) => {
    const base = only ?? (nextMode === "notyet" ? codes.filter((c) => !p[c]?.ok) : codes);
    setMode(nextMode);
    setOrder(mix ? shuffle(base) : base);
    setRevealed(new Set());
  };

  const toggle = (c: number) =>
    setRevealed((r) => {
      const n = new Set(r);
      if (n.has(c)) n.delete(c);
      else n.add(c);
      return n;
    });

  const fillOf = (c: number) => {
    if (!order.includes(c)) return "#eef0f3";
    if (!revealed.has(c)) return undefined;
    const m = progress[c];
    if (m) return m.ok ? "#cdebdc" : "#fbe0c6";
    return "#fff4c2";
  };

  const onMapClick = (e: React.MouseEvent) => {
    const el = (e.target as Element).closest("[data-code],[data-marker]");
    const c = Number(el?.getAttribute("data-code") ?? el?.getAttribute("data-marker"));
    if (c && order.includes(c)) toggle(c);
  };

  const r = u * 0.75;
  // かんじれんしゅうは文字が長いので、地図の外に並べて線でつなぐ
  const callouts = kind === "kanji" ? layoutCallouts(order, labelOf, bboxOf, map.viewBox, u) : null;
  const shownMap = callouts ? { ...map, viewBox: callouts.viewBox } : map;

  // にがてモードでは地方ごとに並べるので、外側の <main> の中に入る
  const Root = only ? "div" : "main";
  return (
    <Root className="app-main top quiz">
      <div className="quiz-tools no-print">
        {!only && (
          <div className="seg">
            <button className={mode === "all" ? "on" : ""} onClick={() => rebuild("all", false)}>
              ぜんぶ（{codes.length}）
            </button>
            <button className={mode === "notyet" ? "on" : ""} onClick={() => rebuild("notyet", false)}>
              まだ だけ（{codes.length - okCount}）
            </button>
          </div>
        )}
        {kind === "number" && (
          <button className="footer-btn" onClick={() => rebuild(mode, true)}>
            🔀 ばんごうを まぜる
          </button>
        )}
        <button className="footer-btn" onClick={() => setRevealed(new Set())}>
          こたえを かくす
        </button>
        {!only && (
          <button className="footer-btn" onClick={() => window.print()}>
            🖨 いんさつ
          </button>
        )}
      </div>

      <div className="map-box">
        <JapanMap map={shownMap} active={codes} fillOf={fillOf} onClick={onMapClick} unit={u}>
          {callouts?.items.map((it) => {
            const p = PREF_BY_CODE.get(it.code)!;
            const open = revealed.has(it.code);
            const left = it.side === "left";
            const cr = callouts.r;
            // 左の列は「よみがな ①─」、右の列は「─① よみがな」（番号を地図の側に置く）
            const cx = left ? it.ax - cr : it.ax + cr;
            const tx = left ? cx - cr - u * CALLOUT.pad : cx + cr + u * CALLOUT.pad;
            const boxW = cr * 2 + u * CALLOUT.pad + u * CALLOUT.kana * 6.3 + u * 0.4;
            const anchor = left ? "end" : "start";
            return (
              <g key={it.code} data-marker={it.code} className="marker callout">
                <line x1={it.px} y1={it.py} x2={it.ax} y2={it.ay} strokeWidth={u * 0.07} />
                <circle className="dot" cx={it.px} cy={it.py} r={u * 0.18} />
                <rect
                  className="hit"
                  x={left ? it.ax - boxW : it.ax - u * 0.2}
                  y={it.ay - u * 1.0}
                  width={boxW + u * 0.2}
                  height={open ? u * 2.9 : u * 2.0}
                  rx={u * 0.5}
                />
                <circle cx={cx} cy={it.ay} r={cr} strokeWidth={u * 0.08} />
                <text x={cx} y={it.ay} fontSize={cr * (it.index + 1 >= 10 ? 1.05 : 1.3)} textAnchor="middle" dominantBaseline="central">
                  {it.index + 1}
                </text>
                <MapText x={tx} y={it.ay} size={u * CALLOUT.kana} anchor={anchor} className="kana-text">
                  {p.kana}
                </MapText>
                {open && (
                  <MapText x={tx} y={it.ay + u * 1.35} size={u * CALLOUT.answer} anchor={anchor} className="answer-text">
                    {p.name}
                  </MapText>
                )}
              </g>
            );
          })}
          {!callouts && order.map((c, i) => {
            const [x, y] = labelOf.get(c)!;
            const open = revealed.has(c);
            const p = PREF_BY_CODE.get(c)!;
            return (
              <g key={c} data-marker={c} className="marker">
                <circle cx={x} cy={y} r={r} strokeWidth={u * 0.1} />
                <text x={x} y={y} fontSize={r * (i + 1 >= 10 ? 1.05 : 1.3)} textAnchor="middle" dominantBaseline="central">
                  {i + 1}
                </text>
                {open && (
                  <MapText x={x} y={y + r + u * 0.75} size={u * 0.95} className="answer-text">
                    {p.name}
                  </MapText>
                )}
              </g>
            );
          })}
        </JapanMap>
      </div>

      {order.length === 0 ? (
        <div className="card done-screen">
          <div className="big">🎉</div>
          <h2>{text.done}</h2>
          <p className="lead">「ぜんぶ」で もういちど たしかめよう</p>
        </div>
      ) : (
        <>
          <p className="hint no-print">
            {text.hint}
          </p>
          <ol className="answer-list">
            {order.map((c, i) => {
              const p = PREF_BY_CODE.get(c)!;
              const open = revealed.has(c);
              const m = progress[c];
              return (
                <li key={c} className={`answer-row ${open ? "open" : ""}`}>
                  <button className="answer-main" onClick={() => toggle(c)}>
                    <span className="num">{i + 1}</span>
                    {open ? (
                      <span className="answer">
                        <ruby>
                          {p.name}
                          <rt>{p.kana}</rt>
                        </ruby>
                      </span>
                    ) : (
                      <span className="answer-hidden">
                        {kind === "kanji" ? (
                          <span className="kana-prompt">{p.kana}</span>
                        ) : (
                          <span className="no-print">タップで こたえ</span>
                        )}
                      </span>
                    )}
                  </button>
                  {open ? (
                    <div className="marks no-print">
                      <button
                        className={`mark-ok ${m?.ok ? "on" : ""}`}
                        onClick={() => markPref(kind, c, true)}
                      >
                        {text.ok}
                      </button>
                      <button
                        className={`mark-again ${m && !m.ok ? "on" : ""}`}
                        onClick={() => markPref(kind, c, false)}
                      >
                        まだ
                      </button>
                    </div>
                  ) : (
                    <span className={`badge no-print ${m ? (m.ok ? "ok" : "again") : ""}`}>
                      {m ? (m.ok ? "✓" : "…") : ""}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </Root>
  );
}
