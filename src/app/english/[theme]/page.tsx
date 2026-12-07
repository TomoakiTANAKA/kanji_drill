import Link from "next/link";
import { notFound } from "next/navigation";
import { getEnglishTheme, getEnglishWords } from "@/lib/content/content";
import ThemeCount from "@/features/english/components/theme-count/ThemeCount";
import SpeakButton from "@/features/english/components/speak-button/SpeakButton";
import WordPicture from "@/features/english/components/word-picture/WordPicture";
import { themeMetadata, themeParams, type ThemeProps } from "./params";
import "@/features/english/styles/english.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return themeParams();
}
export const generateMetadata = themeMetadata("");

export default async function ThemePage({ params }: ThemeProps) {
  const { theme } = await params;
  const t = getEnglishTheme(theme);
  if (!t) notFound();
  const words = getEnglishWords().filter((w) => w.themeId === t.id);
  const ids = words.map((w) => w.id);
  const base = `/english/${t.id}`;
  return (
    <div className="app wide">
      <header className="app-header">
        <h1 className="brand">
          {t.label}
          <small>{words.length} たんご</small>
        </h1>
        <Link href="/english/" className="progress">
          ← テーマを えらぶ
        </Link>
      </header>
      <main className="app-main top">
        <div className="mode-grid">
          <Link className="mode-btn" href={`${base}/cards/`}>
            <span className="mode-name">🃏 たんごカード</span>
            <span className="meta">えいご → いみ</span>
            <ThemeCount ids={ids} kind="cards" label="おぼえた" />
          </Link>
          <Link className="mode-btn" href={`${base}/say/`}>
            <span className="mode-name">🗣 えいごで いおう</span>
            <span className="meta">いみ → えいご</span>
            <ThemeCount ids={ids} kind="say" label="いえた" />
          </Link>
          <Link className="mode-btn" href={`${base}/listen/`}>
            <span className="mode-name">👂 きいて えらぼう</span>
            <span className="meta">おとを きいて 4つから</span>
          </Link>
          <Link className="mode-btn" href={`${base}/which/`}>
            <span className="mode-name">❓ どれかな？クイズ</span>
            <span className="meta">「〇〇」は えいごで どれ？</span>
          </Link>
        </div>

        <div className="word-grid">
          {words.map((w) => (
            <div key={w.id} className="word-tile">
              <Link href={`/english/word/${w.id}/`} className="word-tile-main">
                <WordPicture word={w} size={72} />
                <span className="en">{w.en}</span>
                <span className="ja">{w.ja}</span>
              </Link>
              <SpeakButton text={w.en} size="sm" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
