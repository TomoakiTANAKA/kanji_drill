import type { Metadata } from "next";
import Link from "next/link";
import { getEnglishThemes, getEnglishWords } from "@/lib/content/content";
import ThemeCount from "@/features/english/components/theme-count/ThemeCount";
import "@/features/english/styles/english.css";

export const metadata: Metadata = { title: "えいご" };

export default function EnglishIndex() {
  const themes = getEnglishThemes();
  const words = getEnglishWords();
  return (
    <div className="app wide">
      <header className="app-header">
        <h1 className="brand">
          えいご<small>中学前の たんご {words.length}</small>
        </h1>
      </header>
      <main className="app-main top">
        <p className="lead">
          テーマを えらんで、🔊 で きいて おぼえよう。たんごカード・えいごで いおう・きいて えらぼう・どれかな？クイズ で れんしゅう できるよ。
        </p>
        <div className="theme-grid">
          {themes.map((t) => (
            <Link key={t.id} className="theme-btn" href={`/english/${t.id}/`}>
              <span className="theme-name">{t.label}</span>
              <ThemeCount ids={words.filter((w) => w.themeId === t.id).map((w) => w.id)} kind="cards" label="おぼえた" />
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
