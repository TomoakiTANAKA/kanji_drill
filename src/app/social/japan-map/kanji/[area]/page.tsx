import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREAS, getArea } from "@/features/social/domain/prefectures";
import { getJapanMap } from "@/lib/content/content";
import MapQuiz from "@/features/social/components/map-quiz/MapQuiz";

export const dynamicParams = false;

// 全国は線（引き出し線）が地図を横切ってしまうので、地方ごとだけ
export function generateStaticParams() {
  return AREAS.map((a) => ({ area: a.id }));
}

type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  return { title: `${getArea(area)?.label ?? ""} かんじれんしゅう` };
}

export default async function Page({ params }: Props) {
  const { area } = await params;
  const a = AREAS.find((x) => x.id === area);
  if (!a) notFound();
  return <MapQuiz areaId={a.id} map={getJapanMap(a.codes)} kind="kanji" />;
}
