import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SiteNav from "./SiteNav";

/** 全ページの上に出るナビ。いまいる領域のタブが黒くなる */
const meta = {
  title: "Components/共通/SiteNav",
  component: SiteNav,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
} satisfies Meta<typeof SiteNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Top: Story = {
  parameters: { nextjs: { navigation: { pathname: "/" } } },
};

export const Math: Story = {
  parameters: { nextjs: { navigation: { pathname: "/math/" } } },
};

export const Kanji: Story = {
  parameters: { nextjs: { navigation: { pathname: "/kanji/2/" } } },
};

export const Social: Story = {
  parameters: { nextjs: { navigation: { pathname: "/social/japan-map/" } } },
};
