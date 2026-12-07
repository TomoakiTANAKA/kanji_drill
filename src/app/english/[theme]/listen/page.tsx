import { notFound } from "next/navigation";
import { getEnglishTheme, getEnglishWords } from "@/lib/content/content";
import ChoiceQuiz from "@/features/english/components/choice-quiz/ChoiceQuiz";
import { themeMetadata, themeParams, type ThemeProps } from "../params";

export const dynamicParams = false;
export function generateStaticParams() {
  return themeParams();
}
export const generateMetadata = themeMetadata("きいて えらぼう");

export default async function Page({ params }: ThemeProps) {
  const { theme } = await params;
  const t = getEnglishTheme(theme);
  if (!t) notFound();
  const words = getEnglishWords().filter((w) => w.themeId === t.id);
  return <ChoiceQuiz words={words} kind="listen" themeId={t.id} themeLabel={t.label} />;
}
