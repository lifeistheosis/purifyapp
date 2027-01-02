// The places the one search can be turned to (N18).
//
// Opened anywhere else it looks through everything, and its first screen is a
// wall of eight windows, one for each part of the library. Opened from inside
// a part, or turned to one by its window, it looks through that part alone:
// the part's name stands first in the row of chips, its kinds after it, and
// under them what the part holds.
//
// A door is a part of the library. Its picture is one thing out of the
// drawing that part wears on Discover, cut small (scripts/art/build.mjs,
// WINDOWS), and an answer with no picture of its own wears its part's. A
// place is the name a caller gives (lib/search/open.ts): most are a door, and
// one is a door with a kind already chosen (the dictionary is Theology's
// Dictionary).
//
// Pure: no React, no catalog. The screen says the keys in the reader's
// language; lib/search/__tests__/places.test.ts holds the keys to en.json.

import type { SearchGroup } from "./types";

export type DoorId = "all" | "bible" | "saints" | "prayers" | "reading" | "theology" | "councils" | "history" | "shop";

export type Door = {
  id: DoorId;
  /** The catalog line that names it. */
  labelKey: string;
  /** Its own page: what the search lists of a part stands under its name, and the name opens this. */
  page?: string;
  /** Its window. Everything has none. */
  picture?: string;
};

/** The doors, in the order the wall and the chips hold them, always. */
export const DOORS: readonly Door[] = [
  { id: "all", labelKey: "shop.everything" },
  { id: "bible", labelKey: "nav.bible", page: "/bible", picture: "/art/window/bible.v1.webp" },
  { id: "saints", labelKey: "nav.saints", page: "/saints", picture: "/art/window/saints.v1.webp" },
  { id: "prayers", labelKey: "nav.prayers", page: "/prayers", picture: "/art/window/prayers.v1.webp" },
  { id: "reading", labelKey: "nav.reading", page: "/reading", picture: "/art/window/reading.v1.webp" },
  { id: "theology", labelKey: "discover.tile.theology", page: "/theology", picture: "/art/window/theology.v1.webp" },
  { id: "councils", labelKey: "nav.councils", page: "/councils", picture: "/art/window/councils.v1.webp" },
  { id: "history", labelKey: "search.group.history", page: "/history", picture: "/art/window/history.v1.webp" },
  { id: "shop", labelKey: "nav.shop", page: "/shop", picture: "/art/window/shop.v1.webp" },
];

export function doorOf(id: DoorId): Door {
  return DOORS.find((d) => d.id === id) ?? DOORS[0];
}

/** The kinds a door can be narrowed to. */
export type KindId =
  | "doctrine"
  | "topics"
  | "heresies"
  | "apologetics"
  | "councils"
  | "fathers"
  | "dictionary"
  | "saints"
  | "writings"
  | "rules"
  | "akathists"
  | "chants"
  | "lessons"
  | "plans"
  | "walkthroughs";

/** Each kind under the name the app already gives it. */
export const KIND_LABEL: Readonly<Record<KindId, string>> = {
  doctrine: "study.doctrine",
  topics: "discover.tile.topics",
  heresies: "discover.tile.heresies",
  apologetics: "discover.tile.apologetics",
  councils: "nav.councils",
  fathers: "bible.fathersTag",
  dictionary: "dictionary.title",
  saints: "nav.saints",
  writings: "saints.writings",
  rules: "prayers.bookTitle",
  akathists: "prayers.akathists",
  chants: "chants.title",
  lessons: "ui.learnToPray",
  plans: "plans.title",
  walkthroughs: "nav.discoverMenu.walkthroughs",
};

/**
 * What each door holds, by kind. Theology's are the library's own, in its own
 * order (lib/theology/searchKinds.ts), with the dictionary after them. A door
 * with one kind (the Bible, History, the Shop) has none.
 */
export const DOOR_KINDS: Readonly<Partial<Record<DoorId, readonly KindId[]>>> = {
  theology: ["doctrine", "topics", "heresies", "apologetics", "councils", "fathers", "dictionary"],
  saints: ["saints", "writings"],
  prayers: ["rules", "akathists", "chants", "lessons"],
  reading: ["writings", "plans", "walkthroughs"],
  councils: ["councils", "heresies"],
};

/** The kinds a door offers as chips, after its own name: not the one that has that name too (Saints, in Saints). */
export function chipsOf(door: DoorId): readonly KindId[] {
  return (DOOR_KINDS[door] ?? []).filter((kind) => KIND_LABEL[kind] !== doorOf(door).labelKey);
}

/** Where the search is turned: a door, and one of its kinds or none. */
export type Turn = { door: DoorId; kind: KindId | null };

/**
 * The names a caller may give `openSearch` (lib/search/open.ts). Each door is
 * a place under its own name; the dictionary opens Theology at its
 * Dictionary. Another surface rebuilt later calls one of these, never a door
 * id it made up: a name not here opens on Everything.
 */
export const PLACES: Readonly<Record<string, Turn>> = {
  all: { door: "all", kind: null },
  bible: { door: "bible", kind: null },
  saints: { door: "saints", kind: null },
  prayers: { door: "prayers", kind: null },
  reading: { door: "reading", kind: null },
  theology: { door: "theology", kind: null },
  councils: { door: "councils", kind: null },
  history: { door: "history", kind: null },
  shop: { door: "shop", kind: null },
  dictionary: { door: "theology", kind: "dictionary" },
};

export const EVERYTHING: Turn = PLACES.all;

/** The turn a place's name gives, or Everything for a name the search does not know. */
export function turnFor(place: string | undefined): Turn {
  if (!place) return EVERYTHING;
  return PLACES[place.toLowerCase()] ?? EVERYTHING;
}

/**
 * The place an address is in, for an opening that names none (the bar's
 * magnifier). The first segment decides: /heresies/arianism is Theology, as
 * its pill says, and /chants is in Prayers, where the tab bar lights it.
 */
const PATH_PLACE: Readonly<Record<string, string>> = {
  bible: "bible",
  saints: "saints",
  prayers: "prayers",
  chants: "prayers",
  reading: "reading",
  plans: "reading",
  florilegium: "reading",
  walkthroughs: "reading",
  theology: "theology",
  topics: "theology",
  heresies: "theology",
  apologetics: "theology",
  "fathers-on": "theology",
  "who-said-it": "theology",
  dictionary: "dictionary",
  councils: "councils",
  history: "history",
  shop: "shop",
};

export function placeForPath(pathname: string | null | undefined): string {
  const first = (pathname ?? "").split(/[?#]/)[0].split("/").filter(Boolean)[0] ?? "";
  return PATH_PLACE[first] ?? "all";
}

/** The door a group's rows live behind, whose picture they wear when they have none of their own. */
export const GROUP_DOOR: Readonly<Record<SearchGroup, DoorId | null>> = {
  Bible: "bible",
  Saints: "saints",
  Reading: "reading",
  Prayers: "prayers",
  "Councils & Heresies": "councils",
  History: "history",
  Topics: "theology",
  Settings: null,
  Other: null,
};

/**
 * The field's own line: what the place the search is turned to says in its field, and "Search Purify" turned to none. A
 * place whose own line is longer than the field of a phone (History's, in six languages) says "Search", as its page's
 * field does on a phone: the chip under it says where.
 */
const ASKS: Readonly<Partial<Record<DoorId, string>>> = {
  all: "search.ariaLabel",
  bible: "bible.searchAria",
  saints: "settings.discordFavoriteSearch",
};
export function askOf(turn: Turn): string {
  return turn.kind === "dictionary" ? "dictionary.filter" : (ASKS[turn.door] ?? "search.open");
}

/** What a door can be asked that its field does not say: the Bible, a verse by its number; History, a year. */
export const DOOR_HINT: Readonly<Partial<Record<DoorId, string>>> = {
  bible: "bible.tryExamples",
  history: "study.searchByNamePlaceYear",
};
