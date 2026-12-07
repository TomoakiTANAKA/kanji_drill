// 発音のポイント。発音記号（IPA）とつづりから、日本語にない音・まちがえやすい音を見つけて出す。
// 手書きのポイント（pronunciation.csv の tip）があれば先に出す。

type Rule = { id: string; test: (ipa: string, en: string) => boolean; tip: string };

const RULES: Rule[] = [
  { id: "θ", test: (ipa) => ipa.includes("θ"), tip: "th は 舌の先を 上の歯に かるく あてて、息だけ出す（ス ではない）" },
  { id: "ð", test: (ipa) => ipa.includes("ð"), tip: "th は 舌の先を 上の歯に あてて、声を出す（ザ・ズ ではない）" },
  { id: "v", test: (ipa) => ipa.includes("v"), tip: "v は 上の歯を 下くちびるに あてて、声を出す（ブ ではない）" },
  { id: "f", test: (ipa) => ipa.includes("f"), tip: "f は 上の歯を 下くちびるに あてて、息を出す" },
  {
    id: "ɝ",
    test: (ipa) => /[ɝɚ]/.test(ipa),
    tip: "er・ir・ur・or の アー は、舌を おくに まるめた こもった音",
  },
  {
    id: "r",
    test: (ipa) => /(^|[\sˈˌ])r|[^ɑɔɛɪʊəaeiou]r/.test(ipa) || /r[ɑæɔaɛeɪiouʊʌə]/.test(ipa),
    tip: "r は 舌を どこにも つけないで、口の おくで まるめる",
  },
  {
    id: "l",
    test: (ipa) => /(^|[\sˈˌ])l/.test(ipa) || (ipa.includes("l") && /r/.test(ipa)),
    tip: "l は 舌の先を 上の歯の うらに ぴったり つける",
  },
  { id: "æ", test: (ipa) => ipa.includes("æ"), tip: "a（æ）は ア と エ の まんなか。口を 横に ひらいて「エァ」" },
  { id: "ŋ", test: (ipa) => /ŋ($|\s)/.test(ipa), tip: "さいごの ng は グ と いわないで、鼻に ぬける ン" },
  {
    id: "w",
    test: (ipa) => /(^|[\sˈˌ])w[ʊu]/.test(ipa),
    tip: "w は くちびるを まるく つき出してから",
  },
  {
    id: "end",
    test: (ipa) => /[bdɡkptszʃʒθðfvdʒtʃ]$/.test(ipa.replace(/[ː]/g, "")),
    tip: "さいごの 音に ウ や オ を つけない",
  },
];

/** 1つの単語に出すポイントの数 */
const MAX_TIPS = 3;

export function pronunciationTips(en: string, ipa: string, manual: string): string[] {
  const tips = manual ? manual.split("／").map((t) => t.trim()).filter(Boolean) : [];
  for (const r of RULES) {
    if (tips.length >= MAX_TIPS) break;
    if (!ipa || !r.test(ipa, en)) continue;
    // 手書きのポイントで同じ音にふれていたら出さない（th・r など）
    if (tips.some((t) => (r.id === "θ" || r.id === "ð" ? t.includes("th") : false))) continue;
    if (r.id === "r" && tips.some((t) => t.includes(" r "))) continue;
    if (r.id === "l" && tips.some((t) => t.includes(" l "))) continue;
    tips.push(r.tip);
  }
  return tips;
}

/** カタカナ読みを、ふつうの部分と強く読む部分（[ ] の中）に分ける */
export function splitKana(kana: string): { text: string; stress: boolean }[] {
  return kana
    .split(/(\[[^\]]*\])/)
    .filter(Boolean)
    .map((p) => (p.startsWith("[") ? { text: p.slice(1, -1), stress: true } : { text: p, stress: false }));
}
