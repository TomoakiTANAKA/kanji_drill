import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MapPuzzle from "./MapPuzzle";
import MapQuiz from "./MapQuiz";
import { mapOf } from "./fixtures";

/** しゃかい（日本地図）の画面。記録は Storybook の localStorage に残る */
const meta = {
  title: "Screens/しゃかい",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** 県名パズル：カードを地図にドラッグ（またはカード→県の順にタップ） */
export const Puzzle: Story = {
  render: () => <MapPuzzle areaId="kinki" map={mapOf("kinki")} />,
};

/** かんじれんしゅう：よみがなを漢字で書く → タップで答え → かけた／まだ */
export const KanjiQuiz: Story = {
  render: () => <MapQuiz areaId="kanto" map={mapOf("kanto")} kind="kanji" />,
};

/** 番号クイズ：①② の県名を紙に書く → タップで答え → おぼえた／まだ */
export const NumberQuiz: Story = {
  render: () => <MapQuiz areaId="chugoku-shikoku" map={mapOf("chugoku-shikoku")} kind="number" />,
};
