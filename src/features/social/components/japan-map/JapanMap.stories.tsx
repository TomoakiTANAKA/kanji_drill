import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import JapanMap, { MapText, unitOf } from "./JapanMap";
import { AREA_LIST, PREF_BY_CODE, colorOf, getArea } from "@/features/social/domain/prefectures";
import { mapOf } from "./fixtures";

type Args = { areaId: string; filled: boolean; labels: boolean; focus: number | null };

function JapanMapDemo({ areaId, filled, labels, focus }: Args) {
  const area = getArea(areaId)!;
  const map = mapOf(areaId);
  const u = unitOf(map);
  return (
    <div className="map-box" style={{ maxWidth: 820 }}>
      <JapanMap map={map} active={area.codes} fillOf={filled ? colorOf : undefined} focus={focus}>
        {labels &&
          map.prefs
            .filter((p) => area.codes.includes(p.code))
            .map((p) => (
              <MapText key={p.code} x={p.label[0]} y={p.label[1]} size={u * (areaId === "all" ? 0.7 : 0.55)}>
                {PREF_BY_CODE.get(p.code)!.name}
              </MapText>
            ))}
      </JapanMap>
    </div>
  );
}

/**
 * 日本地図（SVG）。地方の県は白、まわりの県はうすい灰色。
 * データは `scripts/build-japan-map.mjs` で作った `content/social/japan-map.json`（地球地図日本）。
 */
const meta = {
  title: "Features/Social/JapanMap",
  component: JapanMapDemo,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  argTypes: {
    areaId: { control: "select", options: AREA_LIST.map((a) => a.id) },
    focus: { control: "number" },
  },
  args: { areaId: "kanto", filled: false, labels: false, focus: null },
} satisfies Meta<typeof JapanMapDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 地方の地図（白地図） */
export const Area: Story = {};

/** 県名をのせたところ（パズルで全部うめた状態） */
export const WithLabels: Story = { args: { filled: true, labels: true } };

/** ドラッグ中に重なっている県はふちが太くなる */
export const Focus: Story = { args: { focus: 13 } };

/** 全国。沖縄は九州の南西に寄せて枠で囲む */
export const All: Story = { args: { areaId: "all", filled: true } };
