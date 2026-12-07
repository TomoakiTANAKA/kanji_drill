import type { Metadata } from "next";
import { getKanji, getKanjiTerms } from "@/lib/content";
import KanjiDrill from "@/components/kanji/KanjiDrill";

export const metadata: Metadata = { title: "かんじドリル 1学期" };

// /kanji/ は旧サイトからの URL を引き継いで 1学期のまま
export default function KanjiPage() {
  const terms = getKanjiTerms();
  const term = terms[0];
  return <KanjiDrill key={term.id} term={term} terms={terms} kanji={getKanji(term)} />;
}
