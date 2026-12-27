"use client";

import { useSyncExternalStore } from "react";

import { isNativeClient } from "@/lib/platform/native";

/**
 * Whether the account stands in two columns: the website, from 768 px. Never in the apps, at any width.
 *
 * Asked before the pieces are drawn, and not left to the stylesheet alone: drawn twice with one of them hidden, the
 * reader's card and their patron asked the website twice, two parts of the page had the one id (#patron), and the
 * picture that travels from You (lib/ui/routeMotion.ts, carryIn) landed on the hidden one.
 */
const WIDE = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useColumn(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !isNativeClient() && window.matchMedia(WIDE).matches,
    () => false,
  );
}
