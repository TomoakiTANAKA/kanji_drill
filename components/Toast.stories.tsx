import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { useToast } from "./Toast";

function ToastDemo({ message }: { message: string }) {
  const { toast, node } = useToast();
  return (
    <>
      <button className="btn-reveal" onClick={() => toast(message)}>
        トーストを出す
      </button>
      {node}
    </>
  );
}

/** 画面下に 1.6 秒だけ出るお知らせ（`useToast()`） */
const meta = {
  title: "Components/共通/Toast",
  component: ToastDemo,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { message: "記録を書き出しました" },
} satisfies Meta<typeof ToastDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button"));
    await expect(c.getByText("記録を書き出しました")).toHaveClass("show");
  },
};
