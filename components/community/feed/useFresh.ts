"use client";

import { useEffect, useLayoutEffect, useState } from "react";

import { haptic } from "@/lib/ui/motion";
import { screenHeight } from "@/lib/ui/viewport";

/** A post's coming, from the page over it beginning to go until its card stands (feed.css, post-comes: 180 and 320). */
const COMES_MS = 600;

/** So much of a card in sight says what came; the reader's place is not moved for more of it. */
const ENOUGH_PX = 200;

/**
 * The post a reader has just sent, as it comes into the feed (2.1, note 45): a
 * moment of its own. The page it was written on goes down, and its card stands
 * at its place and comes up into it as it is uncovered. Where the reader had
 * gone so far down the feed that it would come in out of sight, the feed is put
 * at it, while the page still covers it.
 */
export function useFresh() {
  const [fresh, setFresh] = useState<string | null>(null);
  // The screen's height is known before a keyboard takes its part of it.
  useEffect(() => void screenHeight(), []);
  useLayoutEffect(() => {
    if (!fresh) return;
    haptic("medium");
    const card = document.querySelector<HTMLElement>(`[data-post="${fresh}"]`);
    if (card) {
      const bar = document.querySelector("[data-tab-bar]")?.getBoundingClientRect().height ?? 0;
      const { top, bottom, height } = card.getBoundingClientRect();
      const head = document.querySelector('[data-screen-edge="top"]')?.getBoundingClientRect().bottom ?? 0;
      const seen = Math.min(bottom, screenHeight() - bar) - Math.max(top, head);
      if (seen < Math.min(height, ENOUGH_PX)) window.scrollBy({ top: top - head - 24, behavior: "instant" });
      // Where a keyboard or a screen reader goes on from. To the eye nothing is marked.
      card.querySelector<HTMLElement>(".post-open")?.focus({ preventScroll: true });
    }
    const id = window.setTimeout(() => setFresh(null), COMES_MS);
    return () => window.clearTimeout(id);
  }, [fresh]);
  return { fresh, arrive: setFresh };
}
