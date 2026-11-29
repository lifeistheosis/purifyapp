"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { readIntentions } from "@/lib/prayers/storage";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("purify:intentions", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("purify:intentions", onChange);
    window.removeEventListener("storage", onChange);
  };
}

const count = () => readIntentions("living").length + readIntentions("departed").length;

/**
 * The names a reader carries, said on Prayers' own door to Your rule (2.0;
 * his word, 2026-11-29: "Remove Your Rule button and incorporate the names
 * into the prayer section"): "10 names you carry", or the door's own line
 * while there are none. Until 2.0 the count stood on the account's Your rule
 * row, which went at the same word.
 */
export function NamesYouCarry({ none }: { none: ReactNode }) {
  const { tn } = useTranslate();
  const names = useSyncExternalStore(subscribe, count, () => 0);
  return <>{names === 0 ? none : tn("prayers.intentionCount", names)}</>;
}
