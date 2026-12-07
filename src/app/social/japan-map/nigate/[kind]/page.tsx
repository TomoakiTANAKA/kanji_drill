import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREAS } from "@/features/social/domain/prefectures";
import { getJapanMap } from "@/lib/content/content";
import NigateQuiz from "@/features/social/components/nigate-quiz/NigateQuiz";
import type { PrefProgressKind } from "@/features/social/repositories/pref-progress";

export const dynamicParams = false;

// URL は地方ページにそろえる（/kanji/… と /quiz/…）
const KINDS: Record<string, { kind: PrefProgressKind; title: string }> = {
  kanji: { kind: "kanji", title: "かんじれんしゅう" },
  quiz: { kind: "number", title: "番号クイズ" },
};

export function generateStaticParams() {
  return Object.keys(KINDS).map((kind) => ({ kind }));
}

type Props = { params: Promise<{ kind: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  return { title: `にがて ${KINDS[kind]?.title ?? ""}` };
}

export default async function Page({ params }: Props) {
  const { kind } = await params;
  const k = KINDS[kind];
  if (!k) notFound();
  // どの地方に にがてが あるかはブラウザで決まるので、地方の地図をぜんぶわたす
  const maps = Object.fromEntries(AREAS.map((a) => [a.id, getJapanMap(a.codes)]));
  return <NigateQuiz maps={maps} kind={k.kind} />;
}
