"use client";

import { SearchDoor } from "@/components/search/SearchField";

/**
 * The Bible's search field: the door to the one search, turned to the Bible
 * (1.8, the owner's pick of r3-12, "C, with the mix of B").
 *
 * Until 1.8 this was a search of its own: a dropdown under the field on a
 * computer, and from 1.7.1 a screen of its own on a phone and a tablet. Both
 * are the one search now, and nothing it found is lost there: a book by its
 * name in the reader's language or by its abbreviation ("mt", "1 cor"), a
 * passage known by its name (Susanna), a chapter, a verse and a range
 * ("john 3", "john 3:16", "james 2:14-26"), several at once parted by a comma
 * or a semicolon (the multi-reference page), and the psalm by the number most
 * Bibles give it (lib/search/references.ts, read by
 * components/search/CommandPalette.tsx). Opened from here it starts on the
 * Bible's door, with the Bible's own line on what can be typed.
 *
 * It stands over the chapter on a computer. On a phone and a tablet the same
 * search is the second tile of the reader's ••• sheet
 * (components/bible/ReaderSheet.tsx).
 */
export function BibleSearch({ className }: { className?: string }) {
  return <SearchDoor place="bible" placeholderKey="bible.searchAria" className={className} />;
}
