"use client";

import { addTombstone, dropTombstone } from "@/lib/sync/tombstones";

import { RESTORED, emptied, laidOut, movedTo, together, type Kept, type Place, type Restored } from "./restoredPlaces";

/**
 * Highlights and notes kept under a work's old layout, moved to where the
 * same paragraph stands now (1.8).
 *
 * A reader's highlight or note on a Father's paragraph is kept by section and
 * paragraph (lib/saints/annotations.ts: purify:saint:{saint}:{work}:{n}:{i}),
 * here and on the server. So when a work's file is laid out again, a
 * paragraph's words stay the same and its address changes, and what a reader
 * marked on it must follow it.
 *
 * The Confessions (1.8): until now Book I was cut into ten groups of four
 * paragraphs under titles of our own ("Opening invocation", "Reflection 2"
 * ... "Reflection 10"). It is now one section, Book I, holding the same 38
 * paragraphs in the same order, with the book's own chapters and sections
 * laid over them (lib/saints/divisions.ts). Old section n, paragraph i is new
 * section 1, paragraph (n - 1) * 4 + i; section 1 is where it was.
 *
 * What moves: the value goes to its new key, together with what is there
 * already (the newer of the two first), the old key goes, and a tombstone for
 * the old place tells the sync to delete the server's copy
 * (lib/sync/tombstones.ts), while the event for the new place has it pushed.
 * It runs as the app opens, after each sync and each time the work is opened
 * (lib/saints/carryMoves.ts), so Saved has the right words without the book
 * being opened, and a copy the sync brings back from another device before
 * that device has moved its own is moved too.
 *
 * St Justin's Dialogue with Trypho (1.8): chapter 61 ran on inside section
 * 60 as its paragraphs 4 (the edition's heading) and 5, and is now its own
 * section, 143; section 116 was a second copy of section 115 and is gone.
 * Every other section keeps its number. Old section 60, paragraph 4 or 5 is
 * new section 143, paragraph 0; old section 116, paragraph i is section 115,
 * paragraph i.
 *
 * St Athanasius's Life of Antony (both copies) and Against the Heathen
 * (1.8): the NPNF translator's footnotes stood as paragraphs between the
 * text's own, and are out. So that no old place is ever a new one, the
 * sections took numbers the files never had: the Life's one section 1 is now
 * 2, and Against the Heathen's parts 1 to 3 are 4 to 6. Old paragraph i
 * stands at i less the notes before it; what was marked on a note itself is
 * not moved, for the note is gone.
 *
 * A work whose lost pages were put back (2.1, lib/saints/restoredPlaces.ts,
 * St. John Chrysostom on Matthew the first): the paragraphs after a page put
 * back stand on numbers the section never had, and the old slots are empty. A
 * paragraph that had held the words on both sides of a lost page is two now,
 * and so a highlight over it is two, and a mark on some of its words goes with
 * those words.
 *
 * KEEP IN STEP WITH THE FILE. A move reads old addresses that no longer
 * exist in the work: whole sections (`oldSections`), or the paragraphs past
 * the end of a section that is shorter now, or whose slot is empty
 * (`oldParagraphs`). If a later
 * change gives the work a section 2 again (the Confessions' Book II, say),
 * these moves would carry its highlights into Book I: retire the move, or
 * give the new books numbers past the old ones, first. (So Books II to XIII
 * of the Confessions came, in 1.8, as sections 102 to 113.)
 * lib/saints/__tests__/layoutMoves.test.ts fails until that is done.
 */

/** Where an old paragraph stands now; null for one that has not moved. */
export type Move = (n: number, i: number) => Place | null;

/** The old paragraphs that were the translator's notes, by the old section's number (1.8). */
export const ANTONY_NOTES: readonly number[] = [3, 4, 7, 8, 11, 12, 15, 16, 18, 55, 56, 57, 65, 66, 76, 78, 86, 89, 92, 101, 102, 103, 105, 108, 109, 114, 115, 116, 122, 123];
export const HEATHEN_NOTES: Readonly<Record<number, readonly number[]>> = {
  1: [2, 3, 20, 21, 24, 25, 26, 27, 32, 45, 48, 49, 58, 63, 64],
  2: [8],
  3: [2, 3, 16, 27],
};

/** Where old paragraph i stands in section n once the notes are out of it; a note itself, nowhere. */
function past(notes: readonly number[], n: number, i: number): { n: number; i: number } | null {
  if (!Number.isInteger(i) || i < 0 || notes.includes(i)) return null;
  return { n, i: i - notes.filter((x) => x < i).length };
}

export const LAYOUT_MOVES: Readonly<
  Record<string, { since: string; oldSections: readonly number[]; oldParagraphs?: readonly (readonly [number, number])[]; move: Move }>
> = {
  "augustine-of-hippo/confessions": {
    since: "1.8",
    oldSections: [2, 3, 4, 5, 6, 7, 8, 9, 10],
    move: (n, i) => (n >= 2 && n <= 10 && Number.isInteger(i) && i >= 0 && i < 4 ? { n: 1, i: (n - 1) * 4 + i } : null),
  },
  "justin-martyr/dialogue-with-trypho": {
    since: "1.8",
    oldSections: [116],
    oldParagraphs: [
      [60, 4],
      [60, 5],
    ],
    move: (n, i) => (n === 60 && (i === 4 || i === 5) ? { n: 143, i: 0 } : n === 116 && Number.isInteger(i) && i >= 0 ? { n: 115, i } : null),
  },
  "athanasius-the-great/life-of-antony": {
    since: "1.8",
    oldSections: [1],
    move: (n, i) => (n === 1 ? past(ANTONY_NOTES, 2, i) : null),
  },
  "anthony-the-great/life-of-antony": {
    since: "1.8",
    oldSections: [1],
    move: (n, i) => (n === 1 ? past(ANTONY_NOTES, 2, i) : null),
  },
  "athanasius-the-great/against-the-heathen": {
    since: "1.8",
    oldSections: [1, 2, 3],
    move: (n, i) => (n >= 1 && n <= 3 ? past(HEATHEN_NOTES[n], n + 3, i) : null),
  },
  // St Gregory's First Theological Oration (1.8): two sections of our own
  // held its chapter 3 (section 1 an empty slot and two paragraphs, section
  // 2 two more), and the whole oration came as its nine chapters, sections
  // 101 to 109, so no old place is ever a new one. Old 1.1 is 103.0, and
  // old 1.2, 2.0 and 2.1, one paragraph in the edition, are 103.1.
  "gregory-theologian/first-theological-oration": {
    since: "1.8",
    oldSections: [1, 2],
    move: (n, i) => (n === 1 && i === 1 ? { n: 103, i: 0 } : (n === 1 && i === 2) || (n === 2 && (i === 0 || i === 1)) ? { n: 103, i: 1 } : null),
  },
  ...Object.fromEntries(Object.entries(RESTORED).map(([key, r]) => [key, { since: r.since, oldSections: [], oldParagraphs: emptied(r), move: (n: number, i: number) => movedTo(r, n, i) }])),
};

const PREFIX = "purify:saint:";

/** What is stored under a key, or null where nothing is, or nothing that can be read. */
function read(raw: string | null): Kept | null {
  try {
    const value = raw ? (JSON.parse(raw) as unknown) : null;
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Kept) : null;
  } catch {
    return null;
  }
}

/** Move this work's highlights and notes from its old layout. Returns how many moved. */
export function moveLegacyAnnotations(saintSlug: string, workSlug: string): number {
  const key = `${saintSlug}/${workSlug}`;
  const entry = LAYOUT_MOVES[key];
  if (!entry) return 0;
  return moveAnnotations({ saintSlug, workSlug }, { saintSlug, workSlug }, entry.move, RESTORED[key]);
}

/** The works laid out again that this device keeps a highlight or a note of, "saint/work": one look through what is kept. */
export function worksLaidOutAgain(): string[] {
  if (typeof window === "undefined") return [];
  const found = new Set<string>();
  try {
    const store = window.localStorage;
    for (let k = 0; k < store.length; k++) {
      const key = store.key(k);
      if (!key?.startsWith(PREFIX)) continue;
      const [saint, work] = key.slice(PREFIX.length).split(":");
      if (`${saint}/${work}` in LAYOUT_MOVES) found.add(`${saint}/${work}`);
    }
  } catch {
    /* storage may be unavailable: nothing is kept */
  }
  return [...found];
}

/**
 * Move the highlights and notes kept in one work to where `move` says the
 * same paragraph stands now, in that work or in another (a part that became
 * a work of its own: lib/saints/workMoves.ts). The rules above: what is there
 * already stays, with what comes, the newer first; the old key goes, its
 * server copy is tombstoned, and the new place is announced so the sync
 * pushes it. `restored`: a work whose lost pages are back, where a paragraph
 * may be two now (lib/saints/restoredPlaces.ts). Returns how many moved.
 */
export function moveAnnotations(
  from: { saintSlug: string; workSlug: string },
  to: { saintSlug: string; workSlug: string },
  move: Move,
  restored?: Restored,
): number {
  if (typeof window === "undefined") return 0;
  const { saintSlug, workSlug } = from;
  const head = `${PREFIX}${saintSlug}:${workSlug}:`;
  const toHead = `${PREFIX}${to.saintSlug}:${to.workSlug}:`;
  let moved = 0;
  try {
    const store = window.localStorage;
    const keys: string[] = [];
    for (let k = 0; k < store.length; k++) {
      const key = store.key(k);
      if (key && key.startsWith(head)) keys.push(key);
    }
    for (const key of keys) {
      const [nPart, iPart] = key.slice(head.length).split(":");
      const n = Number(nPart);
      const i = Number(iPart);
      const kept = read(store.getItem(key));
      if (!kept) continue;
      const place = move(n, i);
      const laid = restored ? laidOut(restored, n, i, kept) : place ? [{ ...place, kept }] : null;
      if (!laid) continue;
      store.removeItem(key);
      if (!laid.some((at) => `${toHead}${at.n}:${at.i}` === key)) addTombstone("annotations", "saint-paragraph", { saintSlug, workSlug, sectionN: n, paragraphIdx: i });
      for (const at of laid) {
        const toKey = `${toHead}${at.n}:${at.i}`;
        const there = read(store.getItem(toKey));
        const data = there ? together(there, at.kept) : at.kept;
        store.setItem(toKey, JSON.stringify(data));
        dropTombstone("annotations", "saint-paragraph", { saintSlug: to.saintSlug, workSlug: to.workSlug, sectionN: at.n, paragraphIdx: at.i });
        window.dispatchEvent(
          new CustomEvent("purify:annotation", {
            detail: { kind: "saint-paragraph", saintSlug: to.saintSlug, workSlug: to.workSlug, sectionN: at.n, paragraphIdx: at.i, data },
          }),
        );
      }
      moved += 1;
    }
  } catch {
    /* storage may be unavailable: nothing to move */
  }
  return moved;
}
