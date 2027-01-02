"use client";

// Candlelight keeps the season (1.9, lib/reader/candleSeason.ts): the one
// switch, under Candlelight at Vespers in Settings. While it is on, Candlelight's soft light takes the colour of the
// Church's long fasts; off, it is always the candle's own white. It is on
// until a reader turns it off. Candlelight is Plus, so the switch is: a
// reader without it sees it off, and a tap opens the sheet for the palettes,
// as the Vespers switch does.

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { useCandleSeasonOn } from "@/components/reader/CandleVeil";
import { usePlusReadingModes } from "@/components/reader/usePlusReadingModes";
import { CANDLE_SEASON_KEY } from "@/lib/reader/candleSeason";

/** The event every reader preference sends when it changes; the veil listens for it. */
const PREFS_EVENT = "purify:reader-prefs";

/** The switch: whether it is on, turning it, and whether Plus stands in the way. */
export function useCandleSeason(): { on: boolean; set: (on: boolean) => void; locked: boolean } {
  const stored = useCandleSeasonOn();
  const { allows, locked } = usePlusReadingModes();
  const upgrade = useUpgradeModal();
  const shut = locked && !allows("candlelight");
  const set = (next: boolean) => {
    if (shut) {
      upgrade.open("palettes");
      return;
    }
    try {
      // On is the absence of a choice: only "off" is kept.
      if (next) window.localStorage.removeItem(CANDLE_SEASON_KEY);
      else window.localStorage.setItem(CANDLE_SEASON_KEY, "0");
    } catch {
      /* storage blocked: the switch cannot hold */
    }
    window.dispatchEvent(new CustomEvent(PREFS_EVENT));
  };
  return { on: stored && !shut, set, locked: shut };
}
