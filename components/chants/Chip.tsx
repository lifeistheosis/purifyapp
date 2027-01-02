"use client";

import type { ReactNode } from "react";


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
      className="ui-chip"
    >
      {children}
    </button>
  );
}
