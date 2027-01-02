// Client-safe types and constants for the command palette. Kept separate
// from buildCorpus.ts so the client component can import the shape and group
// order without pulling the server-only corpus builder (and its fs-backed
// topic loader) into the browser bundle.

export type SearchGroup =
  | "Bible"
  | "Saints"
  | "Reading"
  | "Prayers"
  | "Councils & Heresies"
  | "History"
  | "Topics"
  | "Settings"
  | "Other";

export type SearchItem = {
  id: string;
  label: string;
  sublabel?: string;
  href: string;
  group: SearchGroup;
  /** Extra terms folded into matching (bynames, what a page is for). */
  keywords?: string;
  /** Its other names, a saint's (lib/saints/nameForms.ts, askedAs) or a book's: each finds it as its own name does. */
  names?: readonly string[];
  /**
   * The catalog key `label` was read from, where it was read from one. The
   * list is written in English for every language; with the key the palette
   * can show the row as the reader's own catalog says it
   * (lib/search/match.ts, inReadersLanguage).
   */
  labelKey?: string;
  /** The same for `sublabel`. */
  sublabelKey?: string;
  /**
   * When the sublabel counts something ("21 chapters"), the count: the key
   * is then a plural one, and each language says the number its own way.
   */
  sublabelCount?: number;
  /**
   * The row's own picture, a path under public/ the apps carry: a saint's
   * icon, drawn as his face, or a window of the drawing one of the app's
   * pages wears. A row without one wears its door's (./places.ts).
   */
  picture?: string;
  /**
   * For a saint: how much the Church keeps him, so that of several with one
   * name the one a reader means comes first; for any other row, how likely it
   * is what its name means (./standing.ts).
   */
  standing?: number;
  /** Found when it is asked for, and not listed where nothing is typed: the page that holds it is. */
  within?: boolean;
  /**
   * A line on what the row is, longer than the sublabel: a theology study's
   * summary, a dictionary word's definition. Merged in on the device from
   * the theology library's own list (./engine.ts, mergeIndex), and searched
   * after the name, as the theology library's search always searched it.
   */
  line?: string;
};

/** The order result groups render in. Bible first, as the spec asks. */
export const GROUP_ORDER: SearchGroup[] = [
  "Bible",
  "Saints",
  // The works of the Fathers, under the name the Reading hub gives them.
  "Reading",
  "Prayers",
  "Councils & Heresies",
  "History",
  "Topics",
  // Screens, then settings: "calendar" should offer the Church calendar
  // before the setting that picks its reckoning.
  "Other",
  "Settings",
];
