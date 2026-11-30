import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREA_LIST, getArea } from "@/lib/prefectures";
import { getJapanMap } from "@/lib/content";
import MapQuiz from "@/components/social/MapQuiz";

export const dynamicParams = false;

export function generateStaticParams() {
  return AREA_LIST.map((a) => ({ area: a.id }));
}

type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  return { title: `${getArea(area)?.label ?? ""} 番号クイズ` };
}

export default async function Page({ params }: Props) {
  const { area } = await params;
  const a = getArea(area);
  if (!a) notFound();
  return <MapQuiz areaId={a.id} map={getJapanMap(a.codes)} kind="number" />;
}
