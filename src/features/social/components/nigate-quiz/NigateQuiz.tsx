"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { JapanMapData } from "@/features/social/types";
import { AREAS } from "@/features/social/domain/prefectures";
import { usePrefProgress, type PrefProgress } from "@/features/social/repositories/pref-progress";
import { useHydrated } from "@/hooks/browser/useHydrated";
import { Quiz, type QuizKind } from "@/features/social/components/map-quiz/MapQuiz";
import { QUIZ_TEXT } from "@/features/social/domain/quiz-text";
import { MapCredit } from "@/features/social/components/map-puzzle/MapPuzzle";
import "@/features/social/styles/social.css";

// にがてモード：「まだ」を押した県（ok:false）だけを、全国から集めて地方ごとの地図で出す。
// まだ押していない県は「にがて」に入れない。
export function nigateCodes(p: PrefProgress): number[] {
  return Object.entries(p)
    .filter(([, m]) => m && !m.ok)
    .map(([c]) => Number(c))
    .sort((a, b) => a - b);
}

export default function NigateQuiz({ maps, kind }: { maps: Record<string, JapanMapData>; kind: QuizKind }) {
  const hydrated = useHydrated();
  // 「えらびなおす」で作りなおす（かけた を押した県がぬける）
  const [round, setRound] = useState(0);
  return (
    <div className="app wide">
      <header className="app-header">
        <h1 className="brand">
          にがて<small>{QUIZ_TEXT[kind].title}</small>
        </h1>
        <Link href="/social/japan-map/" className="progress no-print">
          ← ちほうを えらぶ
        </Link>
      </header>
      {hydrated ? (
        <Sections maps={maps} kind={kind} key={round} onReset={() => setRound((r) => r + 1)} />
      ) : (
        <main className="app-main" />
      )}
      <MapCredit />
    </div>
  );
}

function Sections({ maps, kind, onReset }: { maps: Record<string, JapanMapData>; kind: QuizKind; onReset: () => void }) {
  const progress = usePrefProgress(kind);
  // 開いたときの「にがて」で固定する。とちゅうで「かけた」を押しても、その場では消さない
  const [codes] = useState(() => nigateCodes(progress));
  const left = codes.filter((c) => !progress[c]?.ok).length;
  // にがてがある地方だけ。ページ内リンク（#kanto など）で順に進む
  const sections = AREAS.map((a) => ({ area: a, only: codes.filter((c) => a.codes.includes(c)) })).filter(
    (s) => s.only.length > 0,
  );

  // 地図はブラウザで描画してから出るので、URL の #地方 へのスクロールはここで行う
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  if (codes.length === 0) {
    return (
      <main className="app-main top">
        <div className="card done-screen">
          <div className="big">🎉</div>
          <h2>にがては ないよ</h2>
          <p className="lead">「まだ」を おした 県が ここに あつまるよ</p>
        </div>
      </main>
    );
  }

  return (
    <main className="app-main top">
      <div className="quiz-tools no-print">
        <span className="puzzle-status">
          にがて <b>{codes.length}</b> けん（のこり {left}）
        </span>
        <button className="footer-btn" onClick={onReset}>
          🔄 にがてを えらびなおす
        </button>
        <button className="footer-btn" onClick={() => window.print()}>
          🖨 いんさつ
        </button>
      </div>
      <nav className="nigate-nav no-print">
        {sections.map(({ area, only }) => (
          <a key={area.id} href={`#${area.id}`} style={{ borderColor: area.color }}>
            {area.label}（{only.length}）
          </a>
        ))}
      </nav>
      {sections.map(({ area, only }, i) => {
        const next = sections[i + 1]?.area;
        return (
          <section key={area.id} id={area.id} className="area-section nigate-section">
            <h2 className="section-title">
              {i + 1} / {sections.length}　{area.label}
            </h2>
            <Quiz codes={area.codes} map={maps[area.id]} kind={kind} only={only} />
            {next ? (
              <a className="nigate-next no-print" href={`#${next.id}`}>
                つぎは {next.label} ↓
              </a>
            ) : (
              <a className="nigate-next last no-print" href="#">
                おわり！ うえに もどる ↑
              </a>
            )}
          </section>
        );
      })}
    </main>
  );
}
