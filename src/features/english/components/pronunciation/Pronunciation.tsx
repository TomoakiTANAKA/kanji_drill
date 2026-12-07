"use client";
import type { EnglishWord } from "@/features/english/types";
import { splitKana } from "@/features/english/domain/pronunciation";
import {
  toggleEnglishDisplay,
  useEnglishDisplay,
  type EnglishDisplayItem,
} from "@/features/english/repositories/display-settings";

const LABELS: [EnglishDisplayItem, string][] = [
  ["kana", "カタカナ"],
  ["ipa", "はつおん記号"],
  ["tips", "ポイント"],
];

/** カタカナ・発音記号・ポイントの 表示／非表示 を切りかえるボタン */
export function DisplayToggles() {
  const d = useEnglishDisplay();
  return (
    <div className="display-toggles" onClick={(e) => e.stopPropagation()}>
      {LABELS.map(([k, label]) => (
        <button
          key={k}
          type="button"
          className={`toggle-chip ${d[k] ? "on" : ""}`}
          aria-pressed={d[k]}
          onClick={() => toggleEnglishDisplay(k)}
        >
          {d[k] ? "✓ " : ""}
          {label}
        </button>
      ))}
    </div>
  );
}

/** カタカナ読み。強く読むところ（[ ] の中）を目立たせる */
export function KanaReading({ kana }: { kana: string }) {
  return (
    <span className="kana-reading">
      {splitKana(kana).map((p, i) =>
        p.stress ? (
          <b key={i} className="stress">
            {p.text}
          </b>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </span>
  );
}

/** 英単語のすぐ下に出す カタカナ・発音記号（表示の設定に合わせる） */
export function Readings({ word }: { word: EnglishWord }) {
  const d = useEnglishDisplay();
  if (!(d.kana && word.kana) && !(d.ipa && word.ipa)) return null;
  return (
    <div className="reading-row">
      {d.kana && word.kana && <KanaReading kana={word.kana} />}
      {d.ipa && word.ipa && <span className="ipa">/{word.ipa}/</span>}
    </div>
  );
}

/** 発音のポイント（表示の設定に合わせる） */
export function PronunciationTips({ word }: { word: EnglishWord }) {
  const d = useEnglishDisplay();
  if (!d.tips || word.tips.length === 0) return null;
  return (
    <div className="tips">
      <div className="tips-title">💡 はつおんの ポイント</div>
      <ul>
        {word.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
