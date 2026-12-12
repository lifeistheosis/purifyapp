// The English a reader prays in (2.1, the owner's word of 2026-12-12: "add it
// in the settings of the prayers"): the traditional text, as the app has
// always had it, or the modern English made from it, only its old forms
// changed (lib/prayers/modern.ts, docs/editorial/modern-english/). Settings'
// Prayers section sets it; the Morning and Evening Rules and Your rule read it.
//
// On this device, in localStorage, so it works without an account. Hook-free
// so a server module may import it; the hook is lib/prayers/usePrayerEnglish.ts.

export const PRAYER_ENGLISH_KEY = "purify:prayers.english";

/** Fired in the tab when the choice changes, so every reader of it redraws at once. */
export const PRAYER_ENGLISH_EVENT = "purify:prayers.english";

export type PrayerEnglish = "traditional" | "modern";

/** The choice on this device; the traditional text until a reader picks Modern. */
export function readPrayerEnglish(): PrayerEnglish {
  if (typeof window === "undefined") return "traditional";
  try {
    return window.localStorage.getItem(PRAYER_ENGLISH_KEY) === "modern" ? "modern" : "traditional";
  } catch {
    return "traditional";
  }
}

export function writePrayerEnglish(v: PrayerEnglish): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRAYER_ENGLISH_KEY, v);
  } catch {
    /* storage refused: the choice lasts as long as the page */
  }
  try {
    window.dispatchEvent(new CustomEvent(PRAYER_ENGLISH_EVENT));
  } catch {
    /* ignore */
  }
}
