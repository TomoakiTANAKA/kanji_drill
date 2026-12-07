import { notFound } from "next/navigation";
import { getEnglishTheme, getEnglishWords } from "@/lib/content/content";
import WordCards from "@/features/english/components/word-cards/WordCards";
import { themeMetadata, themeParams, type ThemeProps } from "../params";

export const dynamicParams = false;
export function generateStaticParams() {
  return themeParams();
}
export const generateMetadata = themeMetadata("たんごカード");

export default async function Page({ params }: ThemeProps) {
  const { theme } = await params;
  const t = getEnglishTheme(theme);
  if (!t) notFound();
  const words = getEnglishWords().filter((w) => w.themeId === t.id);
  return <WordCards words={words} kind="cards" themeId={t.id} themeLabel={t.label} />;
}
