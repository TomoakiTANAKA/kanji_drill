import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEnglishWords } from "@/lib/content/content";
import { relatedWords } from "@/features/english/domain/words";
import type { EnglishWord } from "@/features/english/types";
import SpeakButton from "@/features/english/components/speak-button/SpeakButton";
import WordPicture from "@/features/english/components/word-picture/WordPicture";
import { DisplayToggles, PronunciationTips, Readings } from "@/features/english/components/pronunciation/Pronunciation";
import "@/features/english/styles/english.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getEnglishWords().map((w) => ({ id: w.id }));
}

type Props = { params: Promise<{ id: string }> };

const find = (id: string) => getEnglishWords().find((w) => w.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const w = find(id);
  return { title: w ? `${w.en}（${w.ja}）` : "" };
}

function Related({ title, words }: { title: string; words: EnglishWord[] }) {
  if (words.length === 0) return null;
  return (
    <section className="related">
      <h2 className="related-title">{title}</h2>
      <div className="chip-list">
        {words.map((w) => (
          <span key={w.id} className="word-chip-wrap">
            <Link className="word-chip" href={`/english/word/${w.id}/`}>
              <b>{w.en}</b> {w.ja}
            </Link>
            <SpeakButton text={w.en} size="sm" />
          </span>
        ))}
      </div>
    </section>
  );
}

export default async function WordPage({ params }: Props) {
  const { id } = await params;
  const w = find(id);
  if (!w) notFound();
  const rel = relatedWords(w, getEnglishWords());
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">
          えいご<small>{w.theme}</small>
        </h1>
        <Link href={`/english/${w.themeId}/`} className="progress">
          ← {w.theme}
        </Link>
      </header>
      <main className="app-main top">
        <div className="card word-card word-detail">
          <div className="eyebrow">
            {w.pos}
            {w.frequent && <span className="mark-badge ok">よく でる</span>}
          </div>
          <WordPicture word={w} size={200} />
          <div className="en big">{w.en}</div>
          <Readings word={w} />
          <div className="speak-row">
            <SpeakButton text={w.en} size="lg" label="きく" />
            <SpeakButton text={w.en} slow size="lg" label="ゆっくり" />
          </div>
          <div className="ja">{w.ja}</div>
          <PronunciationTips word={w} />
          <DisplayToggles />
        </div>
        <Related title="🔁 おなじ つづりで ちがう いみ" words={rel.sameSpelling} />
        <Related title="🧩 この たんごが はいった ことば" words={rel.phrases} />
        <Related title={`📚 おなじ テーマ（${w.theme}）`} words={rel.sameTheme} />
      </main>
    </div>
  );
}
