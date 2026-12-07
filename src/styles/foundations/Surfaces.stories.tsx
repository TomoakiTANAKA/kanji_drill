import type { Meta, StoryObj } from "@storybook/nextjs-vite";

/** カード・一覧・入口など、面の部品（`src/styles/globals.css`） */
const meta = {
  title: "Foundations/カードと一覧",
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** 問題を出すカード（`.card` と、上の小見出し `.eyebrow`） */
export const Card: Story = {
  render: () => (
    <div className="card">
      <div className="eyebrow">グループ 1 ・ 3 / 12</div>
      <div className="reading">しんごう</div>
    </div>
  ),
};

/** 一覧（単元・グループえらび）。`.selected` で選択中、`.check.ok` でできた */
export const List: Story = {
  render: () => (
    <div className="list">
      <div className="list-item selected">
        <div>
          <div className="name">グループ 1</div>
          <div className="meta">信 達 博 …</div>
        </div>
        <div className="check">✓</div>
      </div>
      <div className="list-item">
        <div>
          <div className="name">グループ 2</div>
          <div className="meta">8 字</div>
        </div>
        <div className="check" />
      </div>
      <div className="list-item">
        <div>
          <div className="name">1. わり算のしかた</div>
          <div className="meta">できた</div>
        </div>
        <div className="check ok">✓</div>
      </div>
    </div>
  ),
};

/** トップの入口（`.portal`） */
export const Portal: Story = {
  render: () => (
    <div className="portal">
      <a href="#">
        <div className="icon">🔢</div>
        <div className="label">さんすう</div>
        <div className="sub">しゅくだいサポート</div>
      </a>
      <a href="#">
        <div className="icon">✏️</div>
        <div className="label">かんじ</div>
        <div className="sub">4年のかんじドリル</div>
      </a>
    </div>
  ),
};

/** 見出しと説明 */
export const Heading: Story = {
  render: () => (
    <div>
      <h2 className="section-title">わり算の筆算</h2>
      <p className="lead">紙に書いてから、空欄をタップして答えをたしかめよう。</p>
    </div>
  ),
};

/** おわりの画面（`.done-screen`） */
export const Done: Story = {
  render: () => (
    <div className="card done-screen">
      <div className="big">🎉</div>
      <h2>ぜんぶおわり！</h2>
      <p>また あした やろう</p>
      <div className="row">
        <button className="btn-reveal">もういちど</button>
      </div>
    </div>
  ),
};

/** エラー表示（`.err`） */
export const Error: Story = {
  render: () => <div className="err">ファイルの形がちがいます。書き出した JSON をえらんでください。</div>,
};
