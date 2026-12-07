import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import KanjiDrill from "./KanjiDrill";
import type { Kanji, KanjiTerm } from "@/features/kanji/types";

// Storybook 用のサンプル。保存キーは本番と分けておく
const TERM: KanjiTerm = {
  id: "sb",
  label: "サンプル",
  dir: "",
  storageKey: "kanji:storybook",
  excludeKey: "kanji:storybookExcluded",
};

const q = (reading: string, answer: string, example: string) => ({ reading, answer, example });
const KANJI: Kanji[] = [
  { id: 1, group: 1, kanji: "信", q: [q("しんごう", "信号", "青の しんごう で 進む"), q("じしん", "自信", "テストに じしん がある")] },
  { id: 2, group: 1, kanji: "達", q: [q("はいたつ", "配達", "荷物の はいたつ を 頼む"), q("ともだち", "友達", "ともだち と 遊ぶ")] },
  { id: 3, group: 2, kanji: "飛", q: [q("ひこうき", "飛行機", "ひこうき に 乗る"), q("とばす", "飛ばす", "紙ひこうきを とばす")] },
  { id: 4, group: 2, kanji: "席", q: [q("ざせき", "座席", "電車の ざせき に 座る")] },
];

/**
 * 漢字ドリル（1画面）。グループをえらぶ → 読みを見て紙に書く → こたえ → OK／つぎへ。
 * キーボード操作：Space/Enter でこたえ、→ で OK、← でつぎへ
 */
const meta = {
  title: "Features/Kanji/KanjiDrill",
  component: KanjiDrill,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  args: { term: TERM, terms: [TERM], kanji: KANJI },
  // 毎回まっさらな記録で始める
  beforeEach: () => {
    const keys = [TERM.storageKey, TERM.excludeKey];
    keys.forEach((k) => localStorage.removeItem(k));
    return () => keys.forEach((k) => localStorage.removeItem(k));
  },
} satisfies Meta<typeof KanjiDrill>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
