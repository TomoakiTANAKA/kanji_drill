"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { EnglishWord } from "@/features/english/types";
import { makeChoices, promptJa, shuffle } from "@/features/english/domain/words";
import { RATE, speak } from "@/features/english/domain/speech";
import { useHydrated } from "@/hooks/browser/useHydrated";
import WordPicture from "@/features/english/components/word-picture/WordPicture";
import "@/features/english/styles/english.css";

// 4択クイズ。どちらも同じテーマの単語から選択肢を作る。
//   listen: 英語を聞いて、絵・日本語のカードを選ぶ（耳 → いみ）
//   which : 「りんご は どれ？」と聞かれて、英語のカードを選ぶ（いみ → 英語を読む）
// キーボード: 1〜4 で選ぶ、Enter/→ でつぎへ、Space でもう一度読む

export type ChoiceQuizKind = "listen" | "which";

const TEXT = {
  listen: { title: "きいて えらぼう" },
  which: { title: "どれかな？クイズ" },
} as const;

/** 1回に出す問題の数 */
const QUESTIONS = 10;

type Props = { words: EnglishWord[]; kind: ChoiceQuizKind; themeId: string; themeLabel: string };

export default function ChoiceQuiz(props: Props) {
  const hydrated = useHydrated();
  const [round, setRound] = useState(0);
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">
          {props.themeLabel}
          <small>{TEXT[props.kind].title}</small>
        </h1>
        <Link href={`/english/${props.themeId}/`} className="progress">
          ← たんごの いちらん
        </Link>
      </header>
      {hydrated ? <Quiz key={round} {...props} onRetry={() => setRound((r) => r + 1)} /> : <main className="app-main" />}
    </div>
  );
}

type Question = { word: EnglishWord; choices: EnglishWord[] };

function Quiz({ words, kind, themeId, onRetry }: Props & { onRetry: () => void }) {
  const [questions] = useState<Question[]>(() =>
    shuffle(words)
      .slice(0, QUESTIONS)
      .map((w) => ({ word: w, choices: makeChoices(w, words, words) })),
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<{ word: EnglishWord; ok: boolean }[]>([]);
  const q = questions[idx] as Question | undefined;

  // きいてえらぶは問題が出たら読む
  useEffect(() => {
    if (q && kind === "listen") speak(q.word.en);
  }, [q, kind]);

  const choose = (w: EnglishWord) => {
    if (!q || picked) return;
    setPicked(w.id);
    setResults((r) => [...r, { word: q.word, ok: w.id === q.word.id }]);
    speak(q.word.en);
  };
  const next = () => {
    if (!picked) return;
    setPicked(null);
    setIdx((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!q) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.choices.length) choose(q.choices[n - 1]);
      else if (e.key === "Enter" || e.key === "ArrowRight") next();
      else if (e.key === " ") {
        e.preventDefault();
        if (kind === "listen" || picked) speak(q.word.en);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!q) {
    const okCount = results.filter((r) => r.ok).length;
    const missed = results.filter((r) => !r.ok).map((r) => r.word);
    return (
      <main className="app-main top">
        <div className="card done-screen">
          <div className="big">{okCount === results.length ? "🎉" : "👏"}</div>
          <h2>
            {results.length} もん中 {okCount} もん せいかい
          </h2>
          {missed.length > 0 && (
            <>
              <p>まちがえた たんご</p>
              <div className="chip-list">
                {missed.map((w) => (
                  <Link key={w.id} className="word-chip" href={`/english/word/${w.id}/`}>
                    <b>{w.en}</b> {promptJa(w.ja)}
                  </Link>
                ))}
              </div>
            </>
          )}
          <div className="controls" style={{ marginTop: 20 }}>
            <button className="btn-reveal" onClick={onRetry}>
              もういちど
            </button>
            <Link className="btn btn-ghost" href={`/english/${themeId}/`}>
              たんごの いちらんへ
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const answered = picked !== null;
  return (
    <main className="app-main top">
      <div className="card quiz-prompt">
        <div className="eyebrow">
          {idx + 1} / {questions.length}
        </div>
        {kind === "listen" ? (
          <>
            <div className="speak-row">
              <button className="speak-btn xl" onClick={() => speak(q.word.en)} aria-label="もういちど きく">
                🔊
              </button>
              <button className="speak-btn xl slow" onClick={() => speak(q.word.en, RATE.slow)} aria-label="ゆっくり きく">
                🐢
              </button>
            </div>
            <p className="tap-hint">きこえた えいごは どれかな？</p>
            {answered && <div className="en big">{q.word.en}</div>}
          </>
        ) : (
          <>
            <WordPicture word={q.word} size={140} />
            <div className="ja prompt">
              「{promptJa(q.word.ja)}」は えいごで どれ？
            </div>
          </>
        )}
      </div>

      <div className={`choices ${kind}`}>
        {q.choices.map((c, i) => {
          const state = !answered ? "" : c.id === q.word.id ? "correct" : c.id === picked ? "wrong" : "dim";
          return (
            <button key={c.id} className={`choice ${state}`} onClick={() => choose(c)}>
              <span className="choice-no">{i + 1}</span>
              {kind === "listen" ? (
                <>
                  <WordPicture word={c} size={96} />
                  <span className="ja">{promptJa(c.ja)}</span>
                  {answered && <span className="en small">{c.en}</span>}
                </>
              ) : (
                <>
                  <span className="en">{c.en}</span>
                  {answered && <span className="ja small">{promptJa(c.ja)}</span>}
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="controls">
        <div className={`row ${answered ? "" : "invisible"}`}>
          <button className={picked === q.word.id ? "btn-ok" : "btn-again"} onClick={next}>
            {picked === q.word.id ? "せいかい！" : "ざんねん"}　つぎへ →
          </button>
        </div>
      </div>
    </main>
  );
}
