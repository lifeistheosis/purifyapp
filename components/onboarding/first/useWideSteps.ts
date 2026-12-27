"use client";

import { useSyncExternalStore } from "react";

/** A computer's window, wide and tall enough for a picture beside the words: the same line app/globals.css draws for [data-fs-wide]. */
export const WIDE_STEPS = "(min-width: 1024px) and (min-height: 600px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WIDE_STEPS);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Whether the steps stand side by side, so that a phone never fetches the picture for the side nor hears its words. */
export const useWideSteps = () => useSyncExternalStore(subscribe, () => window.matchMedia(WIDE_STEPS).matches, () => false);
