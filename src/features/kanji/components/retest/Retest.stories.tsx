import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Retest from "./Retest";
import type { RetestQuestion, RetestSet } from "@/features/kanji/types";

// Storybook 用のサンプル。保存キーは本番と分けておく
const SET: RetestSet = { id: "sb", label: "サンプル", file: "", storageKey: "kanji:storybookRetest" };
const QUESTIONS: RetestQuestion[] = [
  { id: 1, sentence: "外に□び出す", hint: "と", answer: "飛", mode: "blank" },
  { id: 2, sentence: "□の花がさく", hint: "な", answer: "菜", mode: "blank" },
  { id: 3, sentence: "小屋を（たてる）。", hint: "たてる", answer: "建てる", mode: "okuri" },
  { id: 4, sentence: "名前を（しるす）。", hint: "しるす", answer: "記す", mode: "okuri" },
];

/** 漢字の再テスト（1画面）。□ に入る漢字・（…）の送りがなを書く。正解するまで残る */
const meta = {
  title: "Features/Kanji/Retest",
  component: Retest,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  args: { set: SET, sets: [SET], questions: QUESTIONS },
  beforeEach: () => {
    localStorage.removeItem(SET.storageKey);
    return () => localStorage.removeItem(SET.storageKey);
  },
} satisfies Meta<typeof Retest>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
