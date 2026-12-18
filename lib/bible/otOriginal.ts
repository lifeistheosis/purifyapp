"use client";

import { useSyncExternalStore } from "react";

/**
 * Which original stands beside the Old Testament (2.1, his word through the overseer, 2026-12-18: "Make
 * the Greek (the LXX) the standard, as the Apostles used it, and keep the Hebrew as a choice, clearly told
 * apart: the interlinear button offers Greek and Hebrew, not one"). Until then a chapter with the
 * interlinear on showed the Greek and the Hebrew together, under a note that began with the Hebrew.
 *
 * The Greek (Swete's Septuagint) is the standard: a reader who never chose reads it. The Hebrew (the
 * Westminster Leningrad Codex, lib/bible/hebrewText.ts) is a choice, and one at a time stands beside the
 * verses. Per device, beside the interlinear's own switch (lib/bible/interlinear.ts).
 *
 * GREEK_FIRST held it dark until his yes to the drawing (docs/plans/v2.1/greek-first/), which came the
 * same day ("Okay"). While false the chapter is drawn as before, both together.
 */
export const GREEK_FIRST = true;

export type OtOriginal = "greek" | "hebrew";

const KEY = "purify:interlinear:ot";
const EVT = "purify:interlinear:ot:change";

function read(): OtOriginal {
  try {
    return window.localStorage.getItem(KEY) === "hebrew" ? "hebrew" : "greek";
  } catch {
    return "greek";
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setOtOriginal(next: OtOriginal): void {
  try {
    if (next === "hebrew") window.localStorage.setItem(KEY, "hebrew");
    else window.localStorage.removeItem(KEY);
  } catch {
    /* a private window keeps nothing: the Greek, the standard, again next time */
  }
  window.dispatchEvent(new Event(EVT));
}

/** The original the reader chose for the Old Testament; the Greek where they never chose. */
export function useOtOriginal(): OtOriginal {
  return useSyncExternalStore(subscribe, read, () => "greek");
}
