import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import MapPuzzle from "./MapPuzzle";
import { mapOf } from "@/features/social/components/japan-map/fixtures";

/** 県名パズル（1画面）。カードを地図にドラッグ（またはカード→県の順にタップ）してうめる */
const meta = {
  title: "Features/Social/MapPuzzle",
  component: MapPuzzle,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  args: { areaId: "kinki", map: mapOf("kinki") },
} satisfies Meta<typeof MapPuzzle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Kinki: Story = {};

export const Kanto: Story = { args: { areaId: "kanto", map: mapOf("kanto") } };
