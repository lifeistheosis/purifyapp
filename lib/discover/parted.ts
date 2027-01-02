// Where the long words of the doors' names part (Discover, N26).
//
// A name stands in a window a third of the phone wide, and some words are
// wider than that. Left to itself a phone parts a word only in the languages
// it was given, and in the rest wherever the letters run out ("przewodnikie /
// m", "ბიბლიოთეკ / ა"). So each such word has its place here, between two
// syllables of its own language, and nothing else of a name is ever parted:
// components/discover/door-wall.css. Words that fit are not here.
//
// These are names the app wears in other places too, so the mark is put in at
// the door and not in the catalogs. The line under a name is Discover's own,
// and carries its mark in the catalog.
//
// scripts/export-walk.mjs, section 93, reads every name in every language at
// three widths; lib/discover/__tests__/parted.test.ts holds the list.

/** Each with a bar where it parts. */
export const PARTED: readonly string[] = [
  // Bulgarian, Greek, Hungarian, Polish, Russian
  "Право|славието",
  "Καθοδη|γούμενες",
  "egyház|községet",
  "przewod|nikiem",
  "провод|ником",
  // Georgian
  "ბიბლიო|თეკა",
  "მართლმა|დიდებლური",
  "ღვთისმე|ტყველება",
  "საგალობ|ლები",
  "საზოგა|დოება",
];

const PLACES = PARTED.map((word) => [word.replace("|", ""), word.replace("|", "\u00ad")] as const);

/** A door's name, with a soft hyphen where a word too wide for its window parts. */
export function parted(name: string): string {
  return PLACES.reduce((said, [word, mark]) => said.replace(word, mark), name);
}
