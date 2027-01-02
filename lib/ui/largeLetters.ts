"use client";

import { useSyncExternalStore } from "react";

import { onPhoneLetters } from "@/lib/ui/phoneLetters";

// Read from where it is written (lib/ui/phoneTextSize.ts), never as a computed style: every card asks, and each asking would
// have the whole page's styles worked out anew while it opens.
const letters = () => Number(document.documentElement.style.getPropertyValue("--letters")) || 1;

/** Whether the phone's letters are so large that two things no longer stand side by side. */
export function useLargeLetters(): boolean {
  return useSyncExternalStore(
    onPhoneLetters,
    () => letters() >= 1.25,
    () => false,
  );
}
