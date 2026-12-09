import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "しゃかい" };

export default function SocialIndex() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">しゃかい</h1>
      </header>
      <main className="app-main top">
        <div className="list">
          <Link className="list-item" href="/social/japan-map/">
            <div>
              <div className="name">🗾 日本地図（都道府県）</div>
              <div className="meta">県名パズル ／ かんじれんしゅう ／ 番号クイズ</div>
            </div>
            <span className="meta">→</span>
          </Link>
          <Link className="list-item" href="/social/hint/">
            <div>
              <div className="name">🔎 どこの県？</div>
              <div className="meta">ヒントを ふやして、4つの なかから 県を あてる</div>
            </div>
            <span className="meta">→</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
