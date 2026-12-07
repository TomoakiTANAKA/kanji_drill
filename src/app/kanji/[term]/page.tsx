import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getKanji, getKanjiTerms } from "@/lib/content/content";
import KanjiDrill from "@/features/kanji/components/kanji-drill/KanjiDrill";

export const dynamicParams = false;

// 1学期は /kanji/ で出す
export function generateStaticParams() {
  return getKanjiTerms()
    .slice(1)
    .map((t) => ({ term: t.id }));
}

type Props = { params: Promise<{ term: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { term } = await params;
  const t = getKanjiTerms().find((x) => x.id === term);
  return { title: `かんじドリル ${t?.label ?? ""}` };
}

export default async function KanjiTermPage({ params }: Props) {
  const { term } = await params;
  const terms = getKanjiTerms();
  const t = terms.slice(1).find((x) => x.id === term);
  if (!t) notFound();
  return <KanjiDrill key={t.id} term={t} terms={terms} kanji={getKanji(t)} />;
}
