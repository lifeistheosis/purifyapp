"use client";

import { startTransition, useEffect, useState } from "react";

import { afterMoves, isMovingInPage } from "@/lib/ui/inPageMove";
import { isReturning as isPutBack } from "@/lib/ui/returnPlace";
import { bySwitch, inBrowserStep, isReturning, untilSettled } from "@/lib/ui/routeMotion";
import { useTakingOver } from "@/lib/ui/useTakingOver";

/**
 * How many rows of a long list to draw now (2.1's reoptimization, his word of 2026-12-24: "the app feels clunky in
 * regards to things loading in and pages opening up"). A page a reader has just asked for draws the rows its first
 * screens show and is there; the rest are drawn a moment after it has opened, in the background, where React gives way
 * to a touch. Saints drew every saint before it showed any: some 6,800 elements, 800 of the 1,270 ms from the tap to
 * the page, for the four rows a phone shows (build 116, slowed four times).
 *
 * Whole from the first draw wherever a part would be missed: on the server and as a visit starts, so the website's
 * page carries every row for a search engine and a reader without scripts; and on a step back, which returns to the
 * place the reader left, however far down it was. A list that comes over the network comes after its page (Community's
 * posts): it is whole from its own first draw while the page is still being put back to that place.
 */
export function useRowsNow(total: number, first: number): number {
  const whole = useAfterOpening();
  return whole ? total : Math.min(total, first);
}

/**
 * False while a page a reader has just asked for is opening, and true from the moment after: for a part of it that is
 * not to be seen yet (a saint's closed doors, components/saints/SaintDoors.tsx). True from the first draw on the
 * server, as a visit starts and on a step back, for the reasons above.
 */
export function useAfterOpening(): boolean {
  const over = useTakingOver();
  const [whole, setWhole] = useState(() => over || !bySwitch() || isReturning() || inBrowserStep() || isPutBack());
  useEffect(() => {
    if (whole) return;
    let idle = 0;
    let gone = false;
    const rest = () => startTransition(() => setWhole(true));
    const whenIdle = () => {
      if (gone) return;
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(rest, { timeout: 600 });
      else rest();
    };
    // Once the page's own picture is over, and that of the change inside it that brought the part in, and then in the
    // browser's first idle moment.
    const opened = window.setTimeout(() => {
      if (isMovingInPage()) void afterMoves().then(whenIdle);
      else whenIdle();
    }, untilSettled());
    return () => {
      gone = true;
      window.clearTimeout(opened);
      if (idle) window.cancelIdleCallback?.(idle);
    };
  }, [whole]);
  return whole;
}
