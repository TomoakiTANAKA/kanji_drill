"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { JapanMapData, PrefHint, PrefHintLine } from "@/features/social/types";
import { PREF_BY_CODE, getArea } from "@/features/social/domain/prefectures";
import { buildHintItems, parseRuby, type HintItem } from "@/features/social/domain/hint-text";
import { useHydrated } from "@/hooks/browser/useHydrated";
import JapanMap from "@/features/social/components/japan-map/JapanMap";
import { MapCredit } from "@/features/social/components/map-puzzle/MapPuzzle";
import "@/features/social/styles/social.css";

// どこの県？ ヒントを1つずつ開いて4択で当てる。記録は残さない。
// キーボード: 1〜4 で選ぶ、H/Space でヒントをふやす、Enter/→ でつぎへ

const QUESTIONS = 5;
const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";

type Props = { areaId: string; map: JapanMapData; hints: PrefHint[] };

export default function HintQuiz({ areaId, map, hints }: Props) {
  const hydrated = useHydrated();
  const [round, setRound] = useState(0);
  const area = getArea(areaId)!;
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">
          {area.label}
          <small>どこの県？</small>
        </h1>
        <Link href="/social/hint/" className="progress">
          ← ちほうを えらぶ
        </Link>
      </header>
      {hydrated ? (
        <Quiz key={round} areaId={areaId} map={map} hints={hints} onRetry={() => setRound((r) => r + 1)} />
      ) : (
        <main className="app-main" />
      )}
      <MapCredit />
    </div>
  );
}

type Question = { code: number; choices: number[]; hints: PrefHintLine[] };

const shuffle = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function makeQuestions(hints: PrefHint[]): Question[] {
  return shuffle(hints)
    .slice(0, QUESTIONS)
    .map((h) => {
      const others = shuffle(hints.filter((x) => x.code !== h.code))
        .slice(0, 3)
        .map((x) => x.code);
      return { code: h.code, choices: shuffle([h.code, ...others]), hints: shuffle(h.hints) };
    });
}

function Quiz({ areaId, map, hints, onRetry }: Props & { onRetry: () => void }) {
  const area = getArea(areaId)!;
  const [questions] = useState<Question[]>(() => makeQuestions(hints));
  const [idx, setIdx] = useState(0);
  const [opened, setOpened] = useState(1);
  const [wrong, setWrong] = useState<Set<number>>(() => new Set());
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState("");
  const q = questions[idx] as Question | undefined;
  const items = q ? buildHintItems(areaId, q.code, q.hints ?? []) : [];

  const more = () => {
    if (!q || solved || opened >= items.length) return;
    setOpened((n) => Math.min(items.length, n + 1));
  };
  const choose = (code: number) => {
    if (!q || solved || wrong.has(code)) return;
    if (code === q.code) {
      setSolved(true);
      setOpened(items.length);
      setNote("");
      return;
    }
    setWrong((w) => new Set(w).add(code));
    if (opened < items.length) {
      setOpened((n) => n + 1);
      setNote("ちがうよ。ヒントを ふやしたよ");
    } else {
      setNote("ちがうよ");
    }
  };
  const next = () => {
    if (!solved) return;
    setIdx((i) => i + 1);
    setOpened(1);
    setWrong(new Set());
    setSolved(false);
    setNote("");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!q) return;
      if (e.key === "Enter" || e.key === "ArrowRight") {
        if (solved) next();
        return;
      }
      if (solved) return;
      if (e.key === "h" || e.key === "H" || e.key === " ") {
        e.preventDefault();
        more();
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= q.choices.length) choose(q.choices[n - 1]);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!q) {
    return (
      <main className="app-main top">
        <div className="card done-screen">
          <div className="big">🎉</div>
          <h2>{questions.length}もん おわり！</h2>
          <p>きょう でた 県</p>
          <div className="hint-done-list">
            {questions.map((qq) => (
              <span key={qq.code}>
                <PrefName code={qq.code} />
              </span>
            ))}
          </div>
          <div className="controls">
            <button className="btn-reveal" onClick={onRetry}>
              もういちど
            </button>
            <Link className="btn btn-ghost" href="/social/hint/">
              ちほうを えらぶ
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const showMap = solved || items.slice(0, opened).some((item) => item.kind === "map");
  return (
    <main className="app-main top">
      <div className="card hint-card">
        <div className="eyebrow">
          {idx + 1} / {questions.length}
        </div>
        <h2>どこの県？</h2>
        <p className="hint-label">ヒント</p>
        <ol className="hint-list">
          {items.slice(0, opened).map((item, i) => (
            <li key={i} className="hint-item">
              <span className="no">{CIRCLED[i] ?? i + 1}</span>
              <span>
                <HintBody item={item} />
              </span>
            </li>
          ))}
        </ol>
        {showMap && (
          <div className="map-box hint-map">
            <JapanMap
              map={map}
              active={area.codes}
              fillOf={(c) => (c === q.code ? "var(--accent)" : undefined)}
            />
          </div>
        )}
        {opened < items.length && !solved && (
          <button type="button" className="hint-more" onClick={more}>
            ＋ ヒントを ふやす（のこり {items.length - opened}）
          </button>
        )}
        {solved && (
          <p className="hint-result">
            せいかい！ <PrefName code={q.code} />
          </p>
        )}
        {!solved && note && (
          <p className="hint-note" aria-live="polite">
            {note}
          </p>
        )}
      </div>

      <div className="pref-choices">
        {q.choices.map((code, i) => {
          const state = solved ? (code === q.code ? "correct" : "dim") : wrong.has(code) ? "wrong" : "";
          return (
            <button
              key={code}
              type="button"
              className={`pref-choice ${state}`}
              disabled={solved || wrong.has(code)}
              onClick={() => choose(code)}
            >
              <span className="choice-no">{i + 1}</span>
              <PrefName code={code} />
            </button>
          );
        })}
      </div>

      <div className="controls">
        <div className={`row ${solved ? "" : "invisible"}`}>
          <button className="btn-ok" onClick={next}>
            つぎの もんだい →
          </button>
        </div>
      </div>
    </main>
  );
}

function HintBody({ item }: { item: HintItem }) {
  if (item.kind === "text") {
    return (
      <span className="hint-main">
        <span className="hint-sentence">
          <RubyText text={item.text} />
        </span>
        {item.details.length > 0 && (
          <span className="hint-details">
            {item.details.map((d) => (
              <span key={d} className="hint-detail">
                <RubyText text={d} />
              </span>
            ))}
          </span>
        )}
        {item.image && (
          <figure className="hint-photo">
            {/* 静的出力なので next/image は使わない。URL はビルド時に assetPath 済み */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.image} alt="" />
            {item.credit && <figcaption>{item.credit}</figcaption>}
          </figure>
        )}
      </span>
    );
  }
  if (item.kind === "area") return <>{item.label}地方の 県だよ</>;
  return <>ちずで ばしょを みる</>;
}

function RubyText({ text }: { text: string }) {
  return (
    <>
      {parseRuby(text).map((part, i) =>
        typeof part === "string" ? (
          <span key={i}>{part}</span>
        ) : (
          <ruby key={i}>
            {part.base}
            <rt>{part.rt}</rt>
          </ruby>
        ),
      )}
    </>
  );
}

function PrefName({ code }: { code: number }) {
  const p = PREF_BY_CODE.get(code);
  if (!p) return null;
  return (
    <ruby>
      {p.name}
      <rt>{p.kana}</rt>
    </ruby>
  );
}
