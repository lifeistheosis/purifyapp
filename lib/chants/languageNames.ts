import { withCapital } from "@/lib/i18n/capital";
import { LOCALES } from "@/lib/i18n/locales";

import { baseLanguage } from "./shelves";
import type { ChantIndexRow } from "./types";

/**
 * What a language the chants are sung in is called (2.2, N15). With `locale`, as the reader's own language calls it, for
 * a chant's facts ("Greek · 6:57"); without, by its own name, for the list it is chosen from ("Ελληνικά"), as the app's
 * language list says it (lib/i18n/locales.ts). A language neither knows is called as its version calls itself.
 *
 * Not the words of the traditions (chants.tradition.*), which are adjectives of "tradition" in most languages, and not
 * of a language.
 */
export function languageIn(language: string, index: readonly ChantIndexRow[], locale?: string): string {
  const base = baseLanguage(language);
  if (locale) {
    try {
      const said = new Intl.DisplayNames([locale], { type: "language", fallback: "none" }).of(base);
      if (said) return withCapital(said, locale);
    } catch {
      // An old phone without Intl.DisplayNames: its own name, below.
    }
  }
  const known = LOCALES.find((l) => l.code === base);
  if (known) return known.nativeLabel;
  for (const row of index) for (const v of row.variants) if (baseLanguage(v.language) === base) return v.label;
  return base;
}
