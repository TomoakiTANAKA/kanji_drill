import type { Metadata } from "next";
import Link from "next/link";
import { AREA_LIST } from "@/features/social/domain/prefectures";
import "@/features/social/styles/social.css";

export const metadata: Metadata = { title: "どこの県？" };

export default function HintIndex() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">どこの県？</h1>
        <Link href="/social/" className="progress">
          ← しゃかい
        </Link>
      </header>
      <main className="app-main top">
        <p className="lead">ヒントを ひとつずつ ふやして、4つの なかから 県を あてよう。</p>
        <div className="area-grid">
          {AREA_LIST.map((a) => (
            <Link key={a.id} className="area-btn" href={`/social/hint/${a.id}/`} style={{ borderColor: a.color }}>
              <span className="area-name">{a.label}</span>
              <span className="meta">{a.codes.length} けん</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
