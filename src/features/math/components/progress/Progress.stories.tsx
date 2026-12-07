import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DoneButton, StepCheck, UnitCount } from "./Progress";
import { MATH_PROGRESS_KEY } from "@/features/math/repositories/math-progress";

const UNIT = "storybook-unit";
const STEPS = ["01", "02", "03", "04"];

/** 記録（localStorage の math:progress）を入れてから描画し、終わったら消す */
const withProgress = (done: string[]) => () => {
  const at = "2026-12-07T09:00:00.000Z";
  localStorage.setItem(MATH_PROGRESS_KEY, JSON.stringify({ [UNIT]: Object.fromEntries(done.map((s) => [s, at])) }));
  return () => localStorage.removeItem(MATH_PROGRESS_KEY);
};

function ProgressDemo() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 520 }}>
      <div className="list">
        {STEPS.map((s) => (
          <div key={s} className="list-item">
            <div>
              <div className="name">だんかい {s}</div>
            </div>
            <StepCheck unit={UNIT} step={s} />
          </div>
        ))}
      </div>
      <UnitCount unit={UNIT} steps={STEPS} />
      <div className="row">
        <DoneButton unit={UNIT} step="01" />
      </div>
    </div>
  );
}

/** 算数の進み具合：一覧のチェック（StepCheck）・できた数（UnitCount）・できた！ボタン（DoneButton） */
const meta = {
  title: "Features/Math/Progress",
  component: ProgressDemo,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** まだ何もしていない */
export const Empty: Story = { beforeEach: withProgress([]) };

/** 2 つできた。ボタンは「とりけす」になる */
export const Partial: Story = { beforeEach: withProgress(["01", "02"]) };
