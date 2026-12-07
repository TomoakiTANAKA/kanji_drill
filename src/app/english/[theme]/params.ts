import type { Metadata } from "next";
import { getEnglishTheme, getEnglishThemes } from "@/lib/content/content";

// /english/<テーマ>/… のページで共通に使う
export const themeParams = () => getEnglishThemes().map((t) => ({ theme: t.id }));

export type ThemeProps = { params: Promise<{ theme: string }> };

export const themeMetadata =
  (suffix: string) =>
  async ({ params }: ThemeProps): Promise<Metadata> => {
    const { theme } = await params;
    return { title: `${getEnglishTheme(theme)?.label ?? ""} ${suffix}`.trim() };
  };
