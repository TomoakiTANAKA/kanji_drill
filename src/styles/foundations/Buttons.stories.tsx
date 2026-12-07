import type { Meta, StoryObj } from "@storybook/nextjs-vite";

/** `src/styles/globals.css` のボタン。React の部品ではなく、クラスで見た目を決めている */
const meta = {
  title: "Foundations/ボタン",
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 520 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** こたえを見る（`.btn-reveal`）。カードの下に横いっぱい */
export const Reveal: Story = {
  render: () => <button className="btn-reveal">こたえ（スペース）</button>,
};

/** 答えを見たあとの自己採点。まちがい（`.btn-again`）は左、せいかい（`.btn-ok`）は右 */
export const Judge: Story = {
  render: () => (
    <div className="controls">
      <div className="row">
        <button className="btn-again">← つぎへ</button>
        <button className="btn-ok">OK →</button>
      </div>
    </div>
  ),
};

/** 押せないとき */
export const Disabled: Story = {
  render: () => (
    <div className="row">
      <button className="btn-ok" disabled>
        はじめる
      </button>
    </div>
  ),
};

/** 枠だけのボタン。`.btn-ghost` は本文の中、`.footer-btn` は画面下の小さい操作 */
export const Ghost: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="row">
        <button className="btn-ghost">やりなおす</button>
      </div>
      <div className="app-footer" style={{ padding: 0 }}>
        <span className="stamp">さいごに やった日: 12/7</span>
        <button className="footer-btn">記録をけす</button>
      </div>
    </div>
  ),
};
