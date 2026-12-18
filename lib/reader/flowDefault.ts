// Paragraphs by default for the books told as stories (2.1, round 6 item 2, his yes of 2026-12-18:
// "yes to all reading items"). A reader who has never chosen reads the Law, the histories, the Gospels,
// Acts and the Epistles as paragraphs, the verse numbers small in the line, as a printed Bible does; the
// Wisdom books, the prophets and Revelation keep a verse a line, as their poetry is printed. A reader's
// own choice, on or off, is kept and wins everywhere (lib/reader/readingFlow.ts).
//
// No imports, so the client and the prepaint carry a list and nothing else. The list is the categories of
// lib/bible/books.ts (Pentateuch, Historical, Gospels, Acts, the Pauline and the Catholic Epistles), which
// lib/reader/__tests__/flowDefault.test.ts holds it to.
//
// How it is drawn without a jump: the chapter carries data-flow-default ("prose" or "lines") and its
// paragraph marks whatever the reader chose, and app/globals.css runs the verses as paragraphs from
// <html data-paragraphs>, which READING_FLOW_PREPAINT_LINE sets from the reader's choice before the first paint.
// So the page the server drew is the page the reader sees: nothing moves under them as it wakes.

export const PARAGRAPHS_KEY = "purify.reader.paragraphs";
export const PARAGRAPHS_ATTR = "data-paragraphs";

export const PROSE_BOOKS: readonly string[] = [
  // Pentateuch
  "genesis", "exodus", "leviticus", "numbers", "deuteronomy",
  // Historical
  "joshua", "judges", "ruth", "1-samuel", "2-samuel", "1-kings", "2-kings", "1-chronicles", "2-chronicles",
  "1-esdras", "ezra", "nehemiah", "tobit", "judith", "esther", "1-maccabees", "2-maccabees", "3-maccabees",
  // Gospels and Acts
  "matthew", "mark", "luke", "john", "acts",
  // The Epistles
  "romans", "1-corinthians", "2-corinthians", "galatians", "ephesians", "philippians", "colossians",
  "1-thessalonians", "2-thessalonians", "1-timothy", "2-timothy", "titus", "philemon", "hebrews",
  "james", "1-peter", "2-peter", "1-john", "2-john", "3-john", "jude",
];

const PROSE = new Set(PROSE_BOOKS);

/** Whether a book runs as paragraphs for a reader who has never chosen. */
export function proseByDefault(book: string): boolean {
  return PROSE.has(book);
}

/** What the reader sees in this book: their own choice where they made one, else the book's default. */
export function paragraphsIn(choice: boolean | null, book: string | null): boolean {
  return choice ?? (book ? proseByDefault(book) : false);
}

/**
 * The reader's choice, on <html> before the first paint; none where they never chose. A line of the
 * Bible's own pre-paint script (lib/bible/firstTime.ts, BIBLE_PREPAINT), where `s` is the storage and
 * `d` the <html>, so every page carries one script and not two.
 */
export const READING_FLOW_PREPAINT_LINE =
  "var p=s.getItem('purify.reader.paragraphs');if(p==='1'||p==='0')d.setAttribute('data-paragraphs',p==='1'?'on':'off');";

/** The same line as a script of its own, for a layout that has no Bible pre-paint script to carry it. */
export const READING_FLOW_PREPAINT =
  "(function(){try{var s=window.localStorage,d=document.documentElement;" + READING_FLOW_PREPAINT_LINE + "}catch(e){}})();";
