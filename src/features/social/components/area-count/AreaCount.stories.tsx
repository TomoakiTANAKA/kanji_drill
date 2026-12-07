import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AreaCount, NigateCount } from "./AreaCount";
import { PREF_PROGRESS_KEYS } from "@/features/social/repositories/pref-progress";
import { getArea } from "@/features/social/domain/prefectures";

const KANTO = getArea("kanto")!.codes;
const KEY = PREF_PROGRESS_KEYS.number;

/** 記録（social:prefs）を入れてから描画し、終わったら消す */
const withMarks = (ok: number[], notYet: number[]) => () => {
  const at = "2026-12-07T09:00:00.000Z";
  const p = Object.fromEntries([
    ...ok.map((c) => [c, { ok: true, at }]),
    ...notYet.map((c) => [c, { ok: false, at }]),
  ]);
  localStorage.setItem(KEY, JSON.stringify(p));
  return () => localStorage.removeItem(KEY);
};

function Demo() {
  return (
    <div className="list" style={{ maxWidth: 520 }}>
      <div className="list-item">
        <div>
          <div className="name">関東</div>
          <AreaCount codes={KANTO} kind="number" label="おぼえた" />
        </div>
      </div>
      <div className="list-item">
        <div>
          <div className="name">にがて</div>
          <NigateCount kind="number" />
        </div>
      </div>
    </div>
  );
}

/** 地方の一覧に出す「おぼえた数」と「にがての数」 */
const meta = {
  title: "Features/Social/AreaCount",
  component: Demo,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InProgress: Story = { beforeEach: withMarks([8, 9, 13], [10, 11]) };

/** 全部おぼえると ✓ がつく */
export const AllDone: Story = { beforeEach: withMarks(KANTO, []) };
