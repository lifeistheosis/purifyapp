"use client";

import { useState, type ReactNode } from "react";

import { bySwitch } from "@/lib/ui/routeMotion";
import { useTakingOver } from "@/lib/ui/useTakingOver";

/**
 * A screen outside the (app) group, whose pages have a wrapper of their own (components/nav/RouteFade.tsx): Today.
 * Its parts come in one after another once, as the app starts. Brought by a page switch, a tab tapped or a step
 * back, it arrives whole like every other page (`[data-arrives-whole]`, "A page arrives whole" in app/globals.css).
 */
export function ArrivesWhole({ className, children }: { className?: string; children: ReactNode }) {
  const over = useTakingOver();
  const [whole] = useState(() => !over && bySwitch());
  return (
    <div data-arrives-whole={whole ? "" : undefined} className={className}>
      {children}
    </div>
  );
}
