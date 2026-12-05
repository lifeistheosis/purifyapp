"use client";

import { useState, type ReactNode } from "react";

import { isReturning } from "@/lib/ui/routeMotion";

/**
 * The wrapper every (app) page arrives in (app/(app)/template.tsx, `.route-fade`
 * in app/globals.css).
 *
 * A page brought back by a step back (routeMotion.returnBy) wears its word,
 * `data-carried="back"`, from its first draw, so it is styled once, as the page
 * that returns (build 105 note 4, his word of 2026-12-05 on Back from a study to
 * Doctrine: "going back on the screen here is low fps"). Until then the word was
 * put on after the page had been styled (routeMotion.quietEntrance, in a layout
 * effect), and the whole page was styled a second time for it while the reader
 * waited on Back: 666 elements, about 60ms at a phone's speed, of a half second
 * in which nothing moved.
 *
 * The word is kept as it was first drawn for as long as the page lives: taking
 * it off would start the page's entrance then (quietEntrance says so too). A
 * page that arrives any other way is drawn without it, as before, and is told
 * how it came once it has.
 */
export function RouteFade({ children }: { children: ReactNode }) {
  const [carried] = useState(() => (isReturning() ? "back" : undefined));
  return (
    <div className="route-fade" data-carried={carried}>
      {children}
    </div>
  );
}
