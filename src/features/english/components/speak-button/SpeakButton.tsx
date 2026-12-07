"use client";
import { RATE, speak } from "@/features/english/domain/speech";

/** 🔊 で読み上げ。slow を付けると 🐢 ゆっくり */
export default function SpeakButton({
  text,
  slow = false,
  size = "md",
  label,
}: {
  text: string;
  slow?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`speak-btn ${size} ${slow ? "slow" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        speak(text, slow ? RATE.slow : RATE.normal);
      }}
      aria-label={`${text} を${slow ? "ゆっくり" : ""}よむ`}
    >
      {slow ? "🐢" : "🔊"}
      {label && <span className="speak-label">{label}</span>}
    </button>
  );
}
