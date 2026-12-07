// Storybook 用：本物の地図データ（content/social/japan-map.json）から地方ぶんを切り出す
import raw from "@/content/social/japan-map.json";
import { cropJapanMap, type RawJapanMap } from "@/lib/japanMap";
import { getArea } from "@/lib/prefectures";

export const mapOf = (areaId: string) => cropJapanMap(raw as unknown as RawJapanMap, getArea(areaId)!.codes);
