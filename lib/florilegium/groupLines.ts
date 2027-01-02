// Verses gathered one after another are one passage, and are shown as one (update notes, N12: under every line of Psalm 50
// stood three buttons of its own, sixty in a row).

import type { FlorilegiumItem } from "./florilegium";

export type VerseItem = Extract<FlorilegiumItem, { kind: "scripture" }>;

/** What one card of a gathering holds: a line by itself, or the verses of one passage in the order they are read. */
export type Gathered = { kind: "line"; key: string; item: FlorilegiumItem } | { kind: "passage"; key: string; verses: readonly VerseItem[] };

const next = (a: VerseItem, b: FlorilegiumItem | undefined): b is VerseItem =>
  b !== undefined && b.kind === "scripture" && b.book === a.book && b.chapter === a.chapter && Math.abs(b.verse - a.verse) === 1;

/**
 * The cards of a gathering, in its own order (the newest first). Two or more neighbors that are consecutive verses of one
 * chapter are one passage, whichever way the reader gathered them: from the first verse down, or from the last one up.
 */
export function groupLines(items: readonly FlorilegiumItem[]): Gathered[] {
  const out: Gathered[] = [];
  for (let i = 0; i < items.length; i++) {
    const first = items[i];
    if (first.kind !== "scripture" || !next(first, items[i + 1])) {
      out.push({ kind: "line", key: first.id, item: first });
      continue;
    }
    const verses: VerseItem[] = [first];
    const way = (items[i + 1] as VerseItem).verse - first.verse;
    while (i + 1 < items.length) {
      const last = verses[verses.length - 1];
      const after = items[i + 1];
      if (!next(last, after) || after.verse - last.verse !== way) break;
      verses.push(after);
      i++;
    }
    if (way < 0) verses.reverse();
    out.push({ kind: "passage", key: first.id, verses });
  }
  return out;
}

/** Where a passage is, from its own verses' names: "John 1:1" and "John 1:5" make "John 1:1-5", in the words the verses were kept in. */
export function passageReference(verses: readonly VerseItem[]): string {
  const [first, last] = [verses[0], verses[verses.length - 1]];
  const tail = String(first.verse);
  return first.reference.endsWith(tail) ? `${first.reference}-${last.verse}` : first.reference;
}
