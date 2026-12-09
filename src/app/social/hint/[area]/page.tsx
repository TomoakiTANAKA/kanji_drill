import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREA_LIST, getArea } from "@/features/social/domain/prefectures";
import { getJapanMap, getPrefHints } from "@/lib/content/content";
import HintQuiz from "@/features/social/components/hint-quiz/HintQuiz";

export const dynamicParams = false;

export function generateStaticParams() {
  return AREA_LIST.map((a) => ({ area: a.id }));
}

type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  return { title: `${getArea(area)?.label ?? ""} どこの県？` };
}

export default async function Page({ params }: Props) {
  const { area } = await params;
  const a = getArea(area);
  if (!a) notFound();
  const hints = getPrefHints().filter((h) => a.codes.includes(h.code));
  return <HintQuiz areaId={a.id} map={getJapanMap(a.codes)} hints={hints} />;
}
