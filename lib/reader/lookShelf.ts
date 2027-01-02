// Every look on one shelf, in the reader's own settings (note 23). The three
// every reader has, then the families in the order of the page that holds them
// all (components/settings/ReadingModeGallery.tsx), then the season's, which
// is every reader's while it is shown, and last the two earned by reading.

import { FREE_THEMES, READING_THEMES, THEME_FAMILIES, isCollectionTheme, themesOfFamily } from "./readingModes";

export type Look = (typeof READING_THEMES)[number];
/** One family of looks, side by side; a wider gap parts it from the next. */
export type LookGroup = { id: string; looks: readonly Look[] };

export const LOOK_GROUPS: readonly LookGroup[] = [
  { id: "free", looks: READING_THEMES.filter((m) => FREE_THEMES.includes(m.id) && !m.season) },
  { id: "season", looks: READING_THEMES.filter((m) => m.season) },
  ...THEME_FAMILIES.map((family) => ({ id: family.id, looks: themesOfFamily(family.id) })),
  { id: "earned", looks: READING_THEMES.filter((m) => isCollectionTheme(m.id)) },
];

/** What stands after the look that is worn, in the widest sheet (a tablet's, 560 px): a page of the shelf is 72 wide and the
 *  space between two of them 10. */
export const LOOKS_AFTER = 6;

/**
 * How many looks the sheet rises with: as far as the one that is worn, and what stands after it in sight. The rest are
 * drawn once it has risen, so a tap is answered sooner on an older phone, where each small page costs its share; they
 * come at the shelf's end, and nothing that is seen moves for them. The season's may be hidden, so they do not count.
 */
export function looksAtFirst(worn: string): number {
  const all = LOOK_GROUPS.flatMap((group) => group.looks);
  let n = Math.max(0, all.findIndex((look) => look.id === worn)) + 1;
  for (let after = 0; n < all.length && after < LOOKS_AFTER; n++) if (!all[n].season) after++;
  return n;
}

/** The first `n` looks of the shelf, each in its family. */
export function shelfUpTo(n: number): readonly LookGroup[] {
  let left = n;
  return LOOK_GROUPS.flatMap((group) => {
    const looks = group.looks.slice(0, Math.max(0, left));
    left -= group.looks.length;
    return looks.length ? [{ id: group.id, looks }] : [];
  });
}
