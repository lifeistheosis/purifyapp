"use client";

import { useState, type ReactNode } from "react";

import { bySwitch, canMove, isReturning } from "@/lib/ui/routeMotion";
import { useTakingOver } from "@/lib/ui/useTakingOver";

/**
 * The wrapper every (app) page arrives in (app/(app)/template.tsx, `.route-fade`
 * in app/globals.css).
 *
 * A page the browser pictures as it comes wears its word, `data-carried`, from its
 * first draw, so it is styled once, as a page already brought in. First done for a
 * page brought back by a step back (build 105 note 4, his word of 2026-12-05 on
 * Back from a study to Doctrine: "going back on the screen here is low fps"): until
 * then the word was put on after the page had been styled (routeMotion.quietEntrance,
 * in a layout effect), and the whole page was styled a second time for it while the
 * reader waited, 666 elements, about 60ms at a phone's speed, of a half second in
 * which nothing moved. Every other way in has had it since 2.1 (his word of
 * 2026-12-24, "the app feels clunky"; docs/plans/v2.1/smooth.md).
 *
 * The word is kept as it was first drawn for as long as the page lives: taking
 * it off would start the page's fade then. The first page of a visit, and a page on
 * a screen that pictures nothing (a phone with no View Transitions), is drawn
 * without it, and the wrapper's own fade brings it in.
 */
export function RouteFade({ children }: { children: ReactNode }) {
  const over = useTakingOver();
  const [carried] = useState(() => (over ? undefined : isReturning() ? "back" : bySwitch() && canMove() ? "in" : undefined));
  return (
    <div className="route-fade" data-carried={carried}>
      {children}
    </div>
  );
}
