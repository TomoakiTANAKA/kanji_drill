import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import StepBody from "./StepBody";

/** 算数の 1 段階ぶんの本文。Markdown を描画し、`[[答え]]` を空欄にする */
const meta = {
  title: "Components/さんすう/StepBody",
  component: StepBody,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="card math-card" style={{ maxWidth: 760 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StepBody>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    markdown: `200円で仕入れた品物に、20%の利益をみこんで定価をつけました。定価はいくら？

1. 定価は200円より高い？低い？ → [[高い]]
2. もとにする数は？ → 仕入れ値の[[200]]円
3. 200円を100%とすると、定価は何%？ → 100%＋20%＝[[120]]%
4. 120%は何倍？ → [[1.2]]倍
5. 式と答え → 200 × 1.2 ＝ [[240]]円`,
  },
};

/** 表やコードブロック（GFM） */
export const WithTable: Story = {
  args: {
    markdown: `| | 仕入れ値 | 定価 |
|---|---|---|
| 金額 | 200円 | [[240]]円 |
| 割合 | 100% | [[120]]% |

\`\`\`
  200
× 1.2
-----
  240
\`\`\``,
  },
};
