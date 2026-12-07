import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import Blank from "./Blank";

/** 算数の空欄（Markdown の `[[答え]]`）。タップで答え、もう一度タップで隠す */
const meta = {
  title: "Components/さんすう/Blank",
  component: Blank,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { answer: "240" },
  decorators: [
    (Story) => (
      <div className="math-body">
        200 × 1.2 ＝ <Story />円
      </div>
    ),
  ],
} satisfies Meta<typeof Blank>;

export default meta;
type Story = StoryObj<typeof meta>;

/** はじめは点線の空の枠 */
export const Closed: Story = {};

/** タップしたあと。枠が実線のアクセント色になり答えが出る */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button");
    await userEvent.click(button);
    await expect(button).toHaveClass("open");
  },
};

/** 答えが長いときは枠も広がる */
export const LongAnswer: Story = {
  args: { answer: "100%＋20%＝120%" },
};
