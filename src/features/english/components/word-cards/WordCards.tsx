"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { EnglishWord } from "@/features/english/types";
import { hintEn, promptJa, shuffle } from "@/features/english/domain/words";
import { speak } from "@/features/english/domain/speech";
import { markWord, useWordProgress, type EnglishProgressKind } from "@/features/english/repositories/english-progress";
import { useHydrated } from "@/hooks/browser/useHydrated";
import SpeakButton from "@/features/english/components/speak-button/SpeakButton";
import WordPicture from "@/features/english/components/word-picture/WordPicture";
import { DisplayToggles, PronunciationTips, Readings } from "@/features/english/components/pronunciation/Pronunciation";
import "@/features/english/styles/english.css";

// 単語カード。紙は使わず、声に出して自分で ○× をつける。
//   cards: 絵と英語を見る（読み上げあり） → タップで意味 → おぼえた／まだ
//   say  : 絵と日本語を見る → 英語で言ってみる → タップでつづりと音 → いえた／まだ
// キーボード: Space/Enter でこたえ、→ でおぼえた、← でまだ、R でもう一度読む

const TEXT = {
  cards: { title: "たんごカード", ok: "おぼえた", hint: "えいごを きいて、いみを かんがえよう" },
  say: { title: "えいごで いおう", ok: "いえた", hint: "えいごで いってみよう" },
} as const;

type Props = { words: EnglishWord[]; kind: EnglishProgressKind; themeId: string; themeLabel: string };

export default function WordCards(props: Props) {
  const hydrated = useHydrated();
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
      {hydrated ? <Cards {...props} /> : <main className="app-main" />}
    </div>
  );
}

type Mode = "all" | "notyet";

function Cards({ words, kind, themeId }: Props) {
  const progress = useWordProgress(kind);
  const text = TEXT[kind];
  const [mode, setMode] = useState<Mode>("all");
  const [order, setOrder] = useState<EnglishWord[]>(words);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const word = order[idx] as EnglishWord | undefined;
  const okCount = words.filter((w) => progress[w.id]?.ok).length;

  const rebuild = (m: Mode, mix: boolean) => {
    const base = m === "notyet" ? words.filter((w) => !progress[w.id]?.ok) : words;
    setMode(m);
    setOrder(mix ? shuffle(base) : base);
    setIdx(0);
    setRevealed(false);
  };

  const reveal = () => {
    if (!word || revealed) return;
    setRevealed(true);
    if (kind === "say") speak(word.en);
  };
  const mark = (ok: boolean) => {
    if (!word || !revealed) return;
    markWord(kind, word.id, ok);
    setIdx((i) => i + 1);
    setRevealed(false);
  };

  // 英→日はカードが出たら読む
  useEffect(() => {
    if (word && kind === "cards") speak(word.en);
  }, [word, kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        reveal();
      } else if (e.key === "ArrowRight") mark(true);
      else if (e.key === "ArrowLeft") mark(false);
      else if ((e.key === "r" || e.key === "R") && word) speak(word.en);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <main className="app-main top">
      <div className="quiz-tools">
        <div className="seg">
          <button className={mode === "all" ? "on" : ""} onClick={() => rebuild("all", false)}>
            ぜんぶ（{words.length}）
          </button>
          <button className={mode === "notyet" ? "on" : ""} onClick={() => rebuild("notyet", false)}>
            まだ だけ（{words.length - okCount}）
          </button>
        </div>
        <button className="footer-btn" onClick={() => rebuild(mode, true)}>
          🔀 まぜる
        </button>
      </div>

      {!word ? (
        <div className="card done-screen">
          <div className="big">🎉</div>
          <h2>おわり！</h2>
          <p>
            {text.ok} {okCount} / {words.length}
          </p>
          <div className="controls">
            {okCount < words.length && (
              <button className="btn-reveal" onClick={() => rebuild("notyet", true)}>
                まだ の たんごを もういちど
              </button>
            )}
            <Link className="btn btn-ghost" href={`/english/${themeId}/`}>
              たんごの いちらんへ
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="card word-card" onClick={reveal}>
            <div className="eyebrow">
              {idx + 1} / {order.length}
              {progress[word.id] && (
                <span className={`mark-badge ${progress[word.id].ok ? "ok" : "again"}`}>
                  {progress[word.id].ok ? text.ok : "まだ"}
                </span>
              )}
            </div>
            <WordPicture word={word} size={180} />
            {kind === "cards" ? (
              <>
                <div className="en big">{word.en}</div>
                <Readings word={word} />
                <div className="speak-row">
                  <SpeakButton text={word.en} size="lg" />
                  <SpeakButton text={word.en} slow size="lg" />
                </div>
                <div className={`ja ${revealed ? "" : "hidden"}`}>{word.ja}</div>
                {revealed && <PronunciationTips word={word} />}
              </>
            ) : (
              <>
                <div className="ja prompt">{promptJa(word.ja)}</div>
                <div className={`en big ${revealed ? "" : "hidden"}`}>{word.en}</div>
                {hintEn(word.ja) && revealed && <div className="en-hint">{hintEn(word.ja)}</div>}
                {revealed && <Readings word={word} />}
                <div className={`speak-row ${revealed ? "" : "invisible"}`}>
                  <SpeakButton text={word.en} size="lg" />
                  <SpeakButton text={word.en} slow size="lg" />
                </div>
                {revealed && <PronunciationTips word={word} />}
              </>
            )}
            <DisplayToggles />
            {!revealed && (
              <p className="tap-hint">
                {kind === "say" && word.image ? "えを みて、" : ""}
                {text.hint}（タップで こたえ）
              </p>
            )}
          </div>
          <div className="controls">
            {revealed ? (
              <div className="row">
                <button className="btn-again" onClick={() => mark(false)}>
                  ← まだ
                </button>
                <button className="btn-ok" onClick={() => mark(true)}>
                  {text.ok} →
                </button>
              </div>
            ) : (
              <button className="btn-reveal" onClick={reveal}>
                こたえ（スペース）
              </button>
            )}
          </div>
          {/* えいごで いおう では答えが見えてしまうので、こたえを出してから */}
          {(kind === "cards" || revealed) && (
            <Link className="word-link" href={`/english/word/${word.id}/`}>
              「{word.en}」の ページ・かんけいする たんご →
            </Link>
          )}
        </>
      )}
    </main>
  );
}
