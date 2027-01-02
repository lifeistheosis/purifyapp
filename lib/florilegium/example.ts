import type { FlorilegiumItemInput } from "./florilegium";

/**
 * The line a reader with nothing gathered meets on the Florilegium's first page, to gather as their first: St. John
 * Chrysostom's, from the homily read in every Orthodox church on the night of Pascha. Word for word as the app's library has
 * it (data/today/saint-words.json, from the Service Book, 1906); __tests__/example.test.ts holds it to that.
 */
export const FIRST_LINE: Extract<FlorilegiumItemInput, { kind: "father" }> = {
  kind: "father",
  text: "Let no one fear death, for the Saviour's death hath set us free.",
  author: "St. John Chrysostom",
  saintSlug: "john-chrysostom",
  work: "The Paschal Homily",
  href: "/saints/john-chrysostom/paschal-homily#p-1-4",
};
