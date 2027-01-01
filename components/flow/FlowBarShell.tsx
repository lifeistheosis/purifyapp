"use client";

// The bar a guided flow stands in at the foot of a chapter: today's readings
// in one go (components/bible/ReadingsFlowBar.tsx) and a reading plan's day
// (components/plans/PlanFlowBar.tsx), one component so the two are one bar.
// Moved here unchanged from the readings bar in 1.7 (the owner's note 22,
// "the plan bar while reading, like today's readings").

import { useEffect, useLayoutEffect } from "react";

import { useGoesSoftly } from "@/lib/ui/goesSoftly";

// On the server there is no page to mark, and useLayoutEffect only warns.
const useMarkEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * At the foot, over the tab bar and over the mini player when one plays.
 * While it is up it says so on <html> (.has-readings-flow, globals.css), as
 * the mini player does, so the way out of focus mode stands above it. Only one
 * flow is ever under way (lib/plans/session.ts and lib/readings/flow.ts end
 * each other), so one class is enough for both.
 *
 * The class is set as the bar is committed, in a layout effect, not after it
 * (Gate 2.0, 2026-11-13): a chapter opened from Today's "Read all" or a plan's
 * Begin arrives in a View Transition, whose picture is taken once the commit's
 * layout effects have run, and a passive effect runs only after that picture.
 * Set there, the chapter pill and everything else that rises by the bar's
 * height were drawn 76px low and jumped up a moment after the page arrived.
 */
export function FlowBarShell({ children }: { children: React.ReactNode }) {
  useMarkEffect(() => {
    const root = document.documentElement;
    root.classList.add("has-readings-flow");
    return () => root.classList.remove("has-readings-flow");
  }, []);
  const here = useGoesSoftly<HTMLDivElement>();
  return (
    <div
      ref={here}
      className="now-playing-lift pointer-events-none fixed inset-x-0 bottom-0 z-[54] px-3 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] md:pb-4"
      style={{ transform: "translateY(calc(-1 * var(--now-playing-h, 0px)))" }}
      // What stands at the foot of the screen (lib/ui/readingPlace.ts).
      data-screen-edge="bottom"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-center gap-2 rounded-[18px] bg-night-soft py-2 pl-4 pr-2 shadow-[0_14px_34px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-paper/10">
        {children}
      </div>
    </div>
  );
}
