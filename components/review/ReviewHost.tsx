"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { isNativeClient } from "@/lib/platform/native";
import { nativePlugin } from "@/lib/platform/nativePlugin";
import { getAudioSnapshot } from "@/lib/prayers/persistentAudioStore";
import { calmPage, STILL_MS } from "@/lib/review/rules";
import { letMomentGo, mayAskNow, momentWaiting, noteAsked, noteOpened, subscribeMoment } from "@/lib/review/store";
import { OPEN_MENU } from "@/lib/ui/inPageMove";
import { isOverlayOpen } from "@/lib/ui/overlay";
import { endTurn, mayTakeTurn, takeTurn, waitForTurn } from "@/lib/ui/windowTurns";
import { launchCoverUp } from "@/lib/whatsNew/tourDom";
import { getTourState } from "@/lib/whatsNew/tourStore";

/**
 * The store's own rating window (2.1, N73), after a finished plan, a week of days kept or a whole rope: never there, but on
 * the first calm page after it, once the reader has been still for a few seconds (lib/review/rules.ts says to whom and how
 * often). It is the store's, with the store's words, and the store decides whether it comes up at all.
 *
 * On a phone whose shell has no such plugin nothing is asked and nothing is marked as asked. That is Android for now: its
 * window comes with a library of Google's own terms, which waits for Ven's word.
 *
 * Mounted once, app-wide. Draws nothing. It is among the windows that open by themselves (lib/ui/windowTurns.ts), after all
 * the others, and keeps their minute.
 */

const RETRY_MS = 700;
/** How long after they arrive it may still come up on that page. */
const PATIENCE_MS = 25_000;

const busy = () =>
  !mayTakeTurn("review") ||
  isOverlayOpen() ||
  launchCoverUp() ||
  getTourState().phase !== "idle" ||
  getAudioSnapshot().playing ||
  document.visibilityState !== "visible" ||
  document.querySelector(OPEN_MENU) !== null;

export function ReviewHost() {
  const pathname = usePathname();
  const moment = useSyncExternalStore(subscribeMoment, () => momentWaiting(), () => null);

  useEffect(() => {
    if (isNativeClient()) noteOpened();
  }, [pathname]);

  useEffect(() => {
    if (!moment || !isNativeClient() || !calmPage(pathname)) return;
    if (!mayAskNow()) return letMomentGo();
    let timer = 0;
    let gone = false;
    let stopWaiting = () => {};
    const since = Date.now();
    let touched = since;
    const touch = () => {
      touched = Date.now();
    };
    window.addEventListener("touchstart", touch, { passive: true, capture: true });
    window.addEventListener("scroll", touch, { passive: true, capture: true });

    void nativePlugin<{ ask(): Promise<void> }>("StoreReview").then((store) => {
      if (gone) return;
      if (!store) return letMomentGo();
      stopWaiting = waitForTurn("review");
      const attempt = () => {
        if (Date.now() - touched < STILL_MS || busy() || !momentWaiting()) {
          if (Date.now() - since < PATIENCE_MS) timer = window.setTimeout(attempt, RETRY_MS);
          else stopWaiting();
          return;
        }
        if (!takeTurn("review")) return;
        // Marked first, and the moment let go last: letting it go ends this effect.
        if (noteAsked()) void store.api.ask().catch(() => {});
        endTurn("review");
        letMomentGo();
      };
      timer = window.setTimeout(attempt, STILL_MS);
    });

    return () => {
      gone = true;
      window.clearTimeout(timer);
      stopWaiting();
      window.removeEventListener("touchstart", touch, { capture: true });
      window.removeEventListener("scroll", touch, { capture: true });
    };
  }, [moment, pathname]);

  return null;
}
