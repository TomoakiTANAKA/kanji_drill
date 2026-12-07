import type { Preview } from "@storybook/nextjs-vite";
// 画面と同じ見た目にするため、サイト共通の CSS と各領域の CSS をすべて読む
import "@/styles/globals.css";
import "@/features/kanji/styles/kanji.css";
import "@/features/math/styles/math.css";
import "@/features/social/styles/social.css";

const preview: Preview = {
  parameters: {
    // App Router 前提（next/navigation の usePathname などを使う部品がある）
    nextjs: { appDirectory: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },
};

export default preview;
