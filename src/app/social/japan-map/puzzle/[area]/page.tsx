import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREA_LIST, getArea } from "@/features/social/domain/prefectures";
import { getJapanMap } from "@/lib/content/content";
import MapPuzzle from "@/features/social/components/map-puzzle/MapPuzzle";

export const dynamicParams = false;

export function generateStaticParams() {
  return AREA_LIST.map((a) => ({ area: a.id }));
}

type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  return { title: `${getArea(area)?.label ?? ""} 県名パズル` };
}

export default async function Page({ params }: Props) {
  const { area } = await params;
  const a = getArea(area);
  if (!a) notFound();
  return <MapPuzzle areaId={a.id} map={getJapanMap(a.codes)} />;
}
