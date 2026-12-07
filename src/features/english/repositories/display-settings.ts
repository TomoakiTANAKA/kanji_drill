"use client";
import { useSyncExternalStore } from "react";
import { load, save, subscribe } from "@/lib/storage/storage";

// 英単語カードに何を出すか（カタカナ・発音記号・発音のポイント）。端末ごとに覚えておく
export const ENGLISH_DISPLAY_KEY = "english:display";

export type EnglishDisplay = { kana: boolean; ipa: boolean; tips: boolean };
export type EnglishDisplayItem = keyof EnglishDisplay;

/** はじめは カタカナ と ポイント だけ。発音記号は小学生にはむずかしいので消しておく */
const DEFAULT: EnglishDisplay = { kana: true, ipa: false, tips: true };

let cache: { raw: string | null; value: EnglishDisplay } | null = null;

function snapshot(): EnglishDisplay {
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem(ENGLISH_DISPLAY_KEY);
  if (cache && cache.raw === raw) return cache.value;
  const value = { ...DEFAULT, ...load<Partial<EnglishDisplay>>(ENGLISH_DISPLAY_KEY, {}) };
  cache = { raw, value };
  return value;
}

export function useEnglishDisplay(): EnglishDisplay {
  return useSyncExternalStore(
    (cb) => subscribe((k) => k === ENGLISH_DISPLAY_KEY && cb()),
    snapshot,
    () => DEFAULT,
  );
}

export function toggleEnglishDisplay(item: EnglishDisplayItem) {
  const cur = snapshot();
  save(ENGLISH_DISPLAY_KEY, { ...cur, [item]: !cur[item] });
}
