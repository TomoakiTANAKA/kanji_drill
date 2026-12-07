// 英語の読み上げ。ブラウザ組み込みの音声（Web Speech API の speechSynthesis）を使う。
// 声は端末ごとにちがう。アメリカ英語のなかで聞きやすい声を優先して選ぶ。

const PREFERRED = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Alex"];

let cached: SpeechSynthesisVoice | null | undefined;

function pickVoice(): SpeechSynthesisVoice | null {
  if (cached !== undefined) return cached;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null; // まだ読み込み中。次の呼び出しで選び直す
  const en = voices.filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith("en"));
  const us = en.filter((v) => v.lang.replace("_", "-").toLowerCase() === "en-us");
  cached =
    PREFERRED.map((name) => us.find((v) => v.name.startsWith(name))).find(Boolean) ?? us[0] ?? en[0] ?? null;
  return cached;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

if (canSpeak()) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    cached = undefined;
  });
}

export const RATE = { normal: 0.9, slow: 0.55 } as const;

/** 読み上げる。前の読み上げは止める */
export function speak(text: string, rate: number = RATE.normal) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  const v = pickVoice();
  if (v) u.voice = v;
  u.rate = rate;
  synth.speak(u);
}
