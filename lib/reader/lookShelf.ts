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
