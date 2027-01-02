// Settings' parts (2.1, round 12, 7), counted again in 2.3 (his note 11: "some pages are unnecessary for an extra
// page", on a page that held the one choice between two kinds of English). What is a choice or two, or a list of doors,
// stands on Settings itself. A page of its own is kept for what fills one: the account, the three answers that shape
// Today with their pictures, and what is downloaded.

/** The parts that have a page, in the order their rows stand on Settings. */
export const SETTINGS_PARTS = ["account", "space", "storage"] as const;
export type SettingsPart = (typeof SETTINGS_PARTS)[number];

/** Each part's name, over its page. */
export const PART_TITLE: Record<SettingsPart, string> = {
  account: "settings.account",
  space: "settings.space",
  storage: "notifications.downloads",
};

/** A part's page. */
export const settingsPartHref = (part: SettingsPart): string => `/settings/${part}`;

/**
 * The pages of 2.1 and 2.2 that came home, and the section each is now. Their addresses are kept: in letters already
 * sent, in an update's own list of what is new, and in a browser's history.
 */
export const MOVED_PARTS = { prayers: "prayers", calendar: "calendar", language: "language", data: "device", about: "about" } as const;
export type MovedPart = keyof typeof MOVED_PARTS;
export const isMovedPart = (value: string): value is MovedPart => Object.hasOwn(MOVED_PARTS, value);
/** Where such an address leads. */
export const movedPartHref = (part: MovedPart): string => `/settings#${MOVED_PARTS[part]}`;

/**
 * The page an old address's section now stands on: /settings#account opens Your account. Null for a section that is
 * on Settings itself.
 */
export function partOfHash(hash: string): SettingsPart | null {
  const id = hash.replace(/^#/, "");
  return (SETTINGS_PARTS as readonly string[]).includes(id) ? (id as SettingsPart) : null;
}

export function isSettingsPart(value: string): value is SettingsPart {
  return (SETTINGS_PARTS as readonly string[]).includes(value);
}
