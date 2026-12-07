"use client";
import { useSyncExternalStore } from "react";
import { load, save, subscribe } from "@/lib/storage/storage";

// 英単語ごとの「おぼえた／まだ」。{ [単語ID]: { ok, at: 最後に押した日時ISO } }
// 英→日（意味がわかる）と日→英（英語で言える）でキーを分ける
export const ENGLISH_PROGRESS_KEYS = {
  cards: "english:cards",
  say: "english:say",
} as const;
export type EnglishProgressKind = keyof typeof ENGLISH_PROGRESS_KEYS;

export type WordMark = { ok: boolean; at: string };
export type WordProgress = Record<string, WordMark>;

const caches = new Map<string, { raw: string | null; value: WordProgress }>();

function snapshot(key: string): WordProgress {
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem(key);
  const c = caches.get(key);
  if (c && c.raw === raw) return c.value;
  const value = load<WordProgress>(key, {});
  caches.set(key, { raw, value });
  return value;
}
const EMPTY: WordProgress = {};

export function useWordProgress(kind: EnglishProgressKind): WordProgress {
  const key = ENGLISH_PROGRESS_KEYS[kind];
  return useSyncExternalStore(
    (cb) => subscribe((k) => k === key && cb()),
    () => snapshot(key),
    () => EMPTY,
  );
}

export function markWord(kind: EnglishProgressKind, id: string, ok: boolean) {
  const key = ENGLISH_PROGRESS_KEYS[kind];
  save(key, { ...snapshot(key), [id]: { ok, at: new Date().toISOString() } });
}
