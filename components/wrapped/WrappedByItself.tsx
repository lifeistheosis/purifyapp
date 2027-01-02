"use client";

// Purify Wrapped plays once by itself (N85; lib/wrapped/byItself.ts says for whom, and how it is remembered): over Today,
// once they have rested at its top for a moment, with no finger on it and nothing else on the screen, in its turn among the
// windows that open by themselves (lib/ui/windowTurns.ts). It is a page of its own, so Back brings them to Today again, and
// one line there says where it is from then on.
//
// For everyone else it renders nothing, asks for nothing and loads nothing.

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { UndoBar } from "@/components/ui/UndoBar";
import { OPEN_MENU, OVER_THE_PAGE } from "@/lib/ui/inPageMove";
import { isOverlayOpen } from "@/lib/ui/overlay";
import { isRouteExiting } from "@/lib/ui/routeTransition";
import { useUndo } from "@/lib/ui/useUndo";
import { endTurn, mayTakeTurn, passTurn, takeTurn, waitForTurn } from "@/lib/ui/windowTurns";
import { launchCoverUp } from "@/lib/whatsNew/tourDom";
import { getTourState } from "@/lib/whatsNew/tourStore";
import { cameByItself, comesByItself, isDue, markPlayed } from "@/lib/wrapped/byItself";

/** How long Today has to have been at rest, and how often that is looked at. */
const REST_MS = 1600;
const LOOK_MS = 400;
/** How long after they came to Today it may still begin. */
const PATIENCE_MS = 20_000;
/** Further down Today they are reading. */
const AT_TOP = 40;
const TOUCHES = ["pointerdown", "pointerup", "pointercancel", "scroll"] as const;

const wait = (ms: number) => new Promise((done) => window.setTimeout(done, ms));

const busy = () =>
  !mayTakeTurn("wrapped") ||
  document.visibilityState === "hidden" ||
  window.scrollY > AT_TOP ||
  isOverlayOpen() ||
  isRouteExiting() ||
  launchCoverUp() ||
  getTourState().phase !== "idle" ||
  document.querySelector(`${OVER_THE_PAGE}, ${OPEN_MENU}`) !== null;

export function WrappedByItself() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { t } = useTranslate();
  const { entry, offer, undo } = useUndo();
  const there = useRef(false);

  useEffect(() => {
    if (!isDue(pathname)) return;
    let gone = false;
    let held = false;
    let touched = -LOOK_MS;
    const since = performance.now();
    const touch = ({ type }: Event) => {
      if (type !== "scroll") held = type === "pointerdown";
      touched = performance.now();
    };
    for (const type of TOUCHES) window.addEventListener(type, touch, { passive: true, capture: true });
    const stopWaiting = waitForTurn("wrapped");
    const begin = async () => {
      const { atHand } = await import("@/lib/wrapped/atHand");
      if (!(await atHand(t)) || gone) return;
      router.prefetch("/wrapped");
      for (let rest = 0; rest < REST_MS; rest = held || busy() || performance.now() - touched < LOOK_MS ? 0 : rest + LOOK_MS) {
        await wait(LOOK_MS);
        if (gone || performance.now() - since > PATIENCE_MS) return;
      }
      if (!takeTurn("wrapped")) return;
      // Kept as played before it is: whatever happens to it, it does not come again at the next visit.
      if (!markPlayed()) return passTurn("wrapped");
      comesByItself(true);
      router.push("/wrapped");
    };
    void begin()
      .catch(() => {})
      .finally(stopWaiting);
    return () => {
      gone = true;
      stopWaiting();
      for (const type of TOUCHES) window.removeEventListener(type, touch, { capture: true });
    };
  }, [pathname, router, t]);

  useEffect(() => {
    if (!cameByItself()) return;
    if (/^\/wrapped\/?$/.test(pathname)) {
      there.current = true;
      return;
    }
    if (!there.current) return;
    there.current = false;
    comesByItself(false);
    endTurn("wrapped");
    offer({ label: t("wrappedNew.stays"), only: true, restore: () => {} });
  }, [pathname, offer, t]);

  return <UndoBar entry={entry} onUndo={undo} />;
}
