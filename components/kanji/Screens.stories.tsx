import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import KanjiDrill from "./KanjiDrill";
import Retest from "./Retest";
import type { Kanji, KanjiTerm, RetestQuestion, RetestSet } from "@/lib/types";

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

const SET: RetestSet = { id: "sb", label: "サンプル", file: "", storageKey: "kanji:storybookRetest" };
const QUESTIONS: RetestQuestion[] = [
  { id: 1, sentence: "外に□び出す", hint: "と", answer: "飛", mode: "blank" },
  { id: 2, sentence: "□の花がさく", hint: "な", answer: "菜", mode: "blank" },
  { id: 3, sentence: "小屋を（たてる）。", hint: "たてる", answer: "建てる", mode: "okuri" },
  { id: 4, sentence: "名前を（しるす）。", hint: "しるす", answer: "記す", mode: "okuri" },
];

/** 記録を消してから始める（毎回まっさらな状態で見る） */
const clear = (...keys: string[]) => () => {
  keys.forEach((k) => localStorage.removeItem(k));
  return () => keys.forEach((k) => localStorage.removeItem(k));
};

/** かんじの画面。キーボード操作：Space/Enter でこたえ、→ で OK、← でつぎへ */
const meta = {
  title: "Screens/かんじ",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** 漢字ドリル：グループをえらぶ → 読みを見て紙に書く → こたえ → OK／つぎへ */
export const Drill: Story = {
  beforeEach: clear(TERM.storageKey, TERM.excludeKey),
  render: () => <KanjiDrill term={TERM} terms={[TERM]} kanji={KANJI} />,
};

/** 再テスト：□ に入る漢字・（…）の送りがなを書く */
export const RetestScreen: Story = {
  name: "Retest",
  beforeEach: clear(SET.storageKey),
  render: () => <Retest set={SET} sets={[SET]} questions={QUESTIONS} />,
};
