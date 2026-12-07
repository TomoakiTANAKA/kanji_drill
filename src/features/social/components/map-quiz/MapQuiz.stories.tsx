import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MapQuiz from "./MapQuiz";
import { mapOf } from "@/features/social/components/japan-map/fixtures";

/**
 * 地図クイズ（1画面）。紙に書く → タップで答え → できた／まだ。
 * 記録は Storybook の localStorage に残る
 */
const meta = {
  title: "Features/Social/MapQuiz",
  component: MapQuiz,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  args: { areaId: "kanto", map: mapOf("kanto"), kind: "kanji" },
} satisfies Meta<typeof MapQuiz>;

export default meta;
type Story = StoryObj<typeof meta>;

/** かんじれんしゅう：地図のよみがなを漢字で書く */
export const KanjiQuiz: Story = {};

/** 番号クイズ：①② の県名を紙に書く */
export const NumberQuiz: Story = {
  args: { areaId: "chugoku-shikoku", map: mapOf("chugoku-shikoku"), kind: "number" },
};
