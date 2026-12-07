import type { Metadata } from "next";
import Link from "next/link";
import { AREAS, AREA_LIST } from "@/features/social/domain/prefectures";
import { AreaCount, NigateCount } from "@/features/social/components/area-count/AreaCount";
import "@/features/social/styles/social.css";

export const metadata: Metadata = { title: "日本地図" };

export default function JapanMapIndex() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">日本地図</h1>
        <Link href="/social/" className="progress">
          ← しゃかい
        </Link>
      </header>
      <main className="app-main top">
        <section className="area-section">
          <h2 className="section-title">🧩 県名パズル</h2>
          <p className="lead">県名カードを ちずに ドラッグして うめよう。きがるに あそぶ ほう。</p>
          <div className="area-grid">
            {AREA_LIST.map((a) => (
              <Link key={a.id} className="area-btn" href={`/social/japan-map/puzzle/${a.id}/`} style={{ borderColor: a.color }}>
                <span className="area-name">{a.label}</span>
                <span className="meta">{a.codes.length} けん</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="area-section">
          <h2 className="section-title">🖊 かんじれんしゅう</h2>
          <p className="lead">ちずの よみがなを 漢字で ノートに かこう。場所が ヒントに なるよ。「かけた／まだ」が のこるよ。</p>
          <div className="area-grid">
            {AREAS.map((a) => (
              <Link key={a.id} className="area-btn" href={`/social/japan-map/kanji/${a.id}/`} style={{ borderColor: a.color }}>
                <span className="area-name">{a.label}</span>
                <AreaCount codes={a.codes} kind="kanji" label="かけた" />
              </Link>
            ))}
            <Link className="area-btn nigate-btn" href="/social/japan-map/nigate/kanji/">
              <span className="area-name">😣 にがて</span>
              <NigateCount kind="kanji" />
            </Link>
          </div>
        </section>
        <section className="area-section">
          <h2 className="section-title">✏️ 番号クイズ</h2>
          <p className="lead">ちずの ばんごうの 県名を 紙に かいて、こたえあわせ。「おぼえた／まだ」が のこるよ。</p>
          <div className="area-grid">
            {AREA_LIST.map((a) => (
              <Link key={a.id} className="area-btn" href={`/social/japan-map/quiz/${a.id}/`} style={{ borderColor: a.color }}>
                <span className="area-name">{a.label}</span>
                <AreaCount codes={a.codes} kind="number" label="おぼえた" />
              </Link>
            ))}
            <Link className="area-btn nigate-btn" href="/social/japan-map/nigate/quiz/">
              <span className="area-name">😣 にがて</span>
              <NigateCount kind="number" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
