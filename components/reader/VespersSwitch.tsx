"use client";

// Candlelight at Vespers (1.9, s2-02 of docs/1.9-build/ideas.json): the one
// switch, in Settings under Reading (components/settings/SettingsClient.tsx).
// While it is on, the app reads in Candlelight from sunset, when the Church's
// day begins, to the morning (lib/reader/vespers.ts; components/theme/
// AppThemeController.tsx applies it). Candlelight is Plus, so the switch is:
// a reader without it meets the upgrade sheet for the palettes. Until 2.1 it
// stood in the reader's own settings as well, beside Night reading, and the
// two read as one thing twice (note 23).

import { useSyncExternalStore } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { usePlusReadingModes } from "@/components/reader/usePlusReadingModes";
import { VESPERS_KEY } from "@/lib/reader/vespers";

/** The event every reader preference sends when it changes; the theme controller listens for it. */
const PREFS_EVENT = "purify:reader-prefs";

function read(): boolean {
  try {
    return window.localStorage.getItem(VESPERS_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(changed: () => void): () => void {
  window.addEventListener(PREFS_EVENT, changed);
  window.addEventListener("storage", changed);
  return () => {
    window.removeEventListener(PREFS_EVENT, changed);
    window.removeEventListener("storage", changed);
  };
}

/** The switch: whether it is on, turning it, and whether Plus stands in the way. */
export function useVespers(): { on: boolean; set: (on: boolean) => void; locked: boolean } {
  const stored = useSyncExternalStore(subscribe, read, () => false);
  const { allows, locked } = usePlusReadingModes();
  const upgrade = useUpgradeModal();
  const shut = locked && !allows("candlelight");
  const set = (next: boolean) => {
    if (next && shut) {
      upgrade.open("palettes");
      return;
    }
    try {
      if (next) window.localStorage.setItem(VESPERS_KEY, "1");
      else window.localStorage.removeItem(VESPERS_KEY);
    } catch {
      /* storage blocked: the switch cannot hold */
    }
    window.dispatchEvent(new CustomEvent(PREFS_EVENT));
  };
  return { on: stored && !shut, set, locked: shut };
}
