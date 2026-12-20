// Settings in parts (2.1, round 12, 7, his yes of 2026-12-20 to the redrawn page: "Reading (the look as swatches,
// the font, the text size) stays on the page; every other section is one row that opens its own page";
// docs/plans/v2.1/suggestions/round-12.md, redesign-07-10-11.patch). Each part is one of the page's old sections,
// by its old id, so an address that named the section (a letter's link, a search row) still finds it.

/** The parts, in the order their rows stand under Reading. */
export const SETTINGS_PARTS = ["account", "space", "prayers", "calendar", "language", "data", "storage", "about"] as const;
export type SettingsPart = (typeof SETTINGS_PARTS)[number];

/** Each part's name, as its section was headed. */
export const PART_TITLE: Record<SettingsPart, string> = {
  account: "settings.account",
  space: "settings.space",
  prayers: "nav.prayers",
  calendar: "settings.calendar",
  language: "settings.language",
  data: "account.tabs.data",
  storage: "settings.storage",
  about: "settings.eyebrow",
};

/** A part's page. */
export const settingsPartHref = (part: SettingsPart): string => `/settings/${part}`;

/**
 * The page an old address's section now stands on: /settings#calendar, as letters sent before 2.1 still link
 * (lib/email/retention/letters.ts), opens The calendar's page. Null for a section still on Settings itself
 * (Reading, and the testers' group).
 */
export function partOfHash(hash: string): SettingsPart | null {
  const id = hash.replace(/^#/, "");
  return (SETTINGS_PARTS as readonly string[]).includes(id) ? (id as SettingsPart) : null;
}

export function isSettingsPart(value: string): value is SettingsPart {
  return (SETTINGS_PARTS as readonly string[]).includes(value);
}
