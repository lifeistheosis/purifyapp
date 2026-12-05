"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * A small choice that changes what is on the screen: a tradition that filters
 * the Chants list, or the version a chant plays in (the Chants home, and Pray
 * with chant's picker, build 102 note 6). A pill is right for this (CLAUDE.md,
 * "Floating pills only where they belong"); 44px to the finger (hit-44).
 */
export function Chip({
  active,
  onClick,
  children,
  dir,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  dir?: "auto";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      dir={dir}
      className={cn(
        "tap-press hit-44 inline-flex min-h-9 items-center rounded-pill border px-4 font-sans text-detail font-semibold motion-safe:transition-colors",
        active ? "border-paper bg-paper text-night" : "border-paper/15 text-paper/70 hover:border-paper/35 hover:text-paper",
      )}
    >
      {children}
    </button>
  );
}
