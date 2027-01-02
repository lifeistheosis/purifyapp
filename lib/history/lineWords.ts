// What the pages of the lines say that is no one man's: His words over them, what His icon is, and a stretch of years in words.
// It stands apart from the lists (succession.ts, lines.ts), so the page the apps open for a man (components/history/ManFromQuery.tsx)
// takes no list with it.

/**
 * His words over every line and at its end: the two halves of one saying, as the app's Bible prints it (data/bible/matthew/28.json).
 * He said it to the Eleven for all nations, so it stands over all the Churches alike, and no Church has a word another lacks.
 */
export const HE_SAID = {
  sends: { text: "Go ye therefore, and teach all nations.", at: "Matthew 28:19", href: "/bible/matthew/28#v19" },
  promise: { text: "I am with you alway, even unto the end of the world.", at: "Matthew 28:20", href: "/bible/matthew/28#v20" },
  /** The verses as the page's sources name them. */
  cite: "Matthew 28:19-20, King James Version",
} as const;

/** What His icon is, for a reader who hears the page (components/history/SuccessionLine.tsx, ChristIcon). */
export const CHRIST_ICON = "Christ the Pantocrator, an icon of the 1300s from Constantinople";

/** The stretch of years the list gives for him and others together, in words: "between 134 and 185", "in 213". */
export function stretchOf(b: { within?: string }): string {
  const [from, to] = b.within?.split("–") ?? [];
  return to ? `between ${from} and ${to}` : from ? `in ${from}` : "";
}

/** "St." and a number stay with their name at the end of a row: "St. Mark", "Gregory VI". */
export const whole = (name: string) => name.replace(/^St\. /, "St.\u00a0").replace(/ (?=[IVX]+(?: |$))/g, "\u00a0");
