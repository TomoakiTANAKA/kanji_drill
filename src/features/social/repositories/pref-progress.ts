"use client";
import { useSyncExternalStore } from "react";
import { load, save, subscribe } from "@/lib/storage/storage";

// 都道府県ごとの「できた／まだ」。{ [都道府県コード]: { ok, at: 最後に押した日時ISO } }
// 番号クイズ（場所をおぼえたか）と漢字れんしゅう（漢字で書けたか）でキーを分ける
export const PREF_PROGRESS_KEYS = {
  number: "social:prefs",
  kanji: "social:prefKanji",
} as const;
export type PrefProgressKind = keyof typeof PREF_PROGRESS_KEYS;

export type PrefMark = { ok: boolean; at: string };
export type PrefProgress = Record<string, PrefMark>;

const caches = new Map<string, { raw: string | null; value: PrefProgress }>();

function snapshot(key: string): PrefProgress {
  const raw = typeof window === "undefined" ? null : window.localStorage.getItem(key);
  const c = caches.get(key);
  if (c && c.raw === raw) return c.value;
  const value = load<PrefProgress>(key, {});
  caches.set(key, { raw, value });
  return value;
}
const EMPTY: PrefProgress = {};

export function usePrefProgress(kind: PrefProgressKind): PrefProgress {
  const key = PREF_PROGRESS_KEYS[kind];
  return useSyncExternalStore(
    (cb) => subscribe((k) => k === key && cb()),
    () => snapshot(key),
    () => EMPTY,
  );
}

export function markPref(kind: PrefProgressKind, code: number, ok: boolean) {
  const key = PREF_PROGRESS_KEYS[kind];
  save(key, { ...snapshot(key), [code]: { ok, at: new Date().toISOString() } });
}
