"use client";

import { useEffect, useLayoutEffect } from "react";

import { applySeen, markSeen } from "@/lib/bible/firstTime";

/**
 * The Bible's first-time words, shown once (2.1, his yes of 2026-12-14 to the minimalist batch, 8;
 * lib/bible/firstTime.ts). Before the chapter paints, <html> is marked with what this device has already
 * seen; once it has painted, what this chapter showed is kept as seen, so the next chapter does not show
 * it again while this one keeps its words. Draws nothing.
 */
export function BibleFirstTime({ book, chapter, intro, hint }: { book: string; chapter: number; intro: boolean; hint: boolean }) {
  useLayoutEffect(() => {
    applySeen(book, chapter);
  }, [book, chapter]);
  useEffect(() => {
    markSeen(book, { intro, hint });
  }, [book, chapter, intro, hint]);
  return null;
}
