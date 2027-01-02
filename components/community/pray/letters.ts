"use client";

import type { CSSProperties } from "react";

import { useReaderPrefs, type ReaderSize } from "@/components/reader/ReaderPrefs";
import { LINE_SIZE, lineFont } from "@/components/prayers/service/PrayerStep";
import { cn } from "@/lib/cn";

/** A prayer of a line or two stands a step larger than the lines of a whole rule. */
const SHORT_SIZE: Readonly<Record<ReaderSize, string>> = {
  sm: "text-read",
  md: "text-title-sm",
  lg: "text-title",
  xl: "text-read-xl",
};

/** The reader's own letters, as every prayer page has them (components/prayers/service/PrayerStep.tsx). */
export function usePrayerLetters(long: boolean): { className: string; style: CSSProperties } {
  const { size, font, leadingValue } = useReaderPrefs();
  return { className: cn(lineFont(font), (long ? LINE_SIZE : SHORT_SIZE)[size], "text-ink"), style: { lineHeight: leadingValue ?? 1.5 } };
}
