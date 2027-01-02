/**
 * Where a paragraph stands now, in a work whose lost pages were put back (2.1).
 *
 * A text taken from the web can have lost whole pages of the printed book, and
 * says nothing of it: the sentence before the gap runs straight on into the
 * sentence after it. St. John Chrysostom's homilies on Matthew had lost
 * twenty-eight such places, from five words to some two pages each, and with
 * four of them the opening of a homily, which then read on as part of the one
 * before it. They are back, word for word from the scan of the printed page
 * (docs/plans/update-notes/library/restored/README.md), and the book is its
 * ninety homilies again.
 *
 * A reader's place, highlight and note are kept by section and paragraph
 * (lib/reader/position.ts, lib/saints/annotations.ts), so no number may ever
 * come to mean other words. scripts/restore-pages.mjs puts the pages in by
 * this rule: a paragraph before the first page put back keeps its number; from
 * there to the section's end the paragraphs stand on numbers the section never
 * had, and the old slots stay behind, empty. So an old number always means the
 * old words, whenever it turns up: on this phone, from another one that still
 * has the old text, in an old link.
 *
 * Pure: no storage and no React here. lib/saints/layoutMoves.ts moves the
 * highlights and notes by it, lib/reader/position.ts reads the kept place
 * through it, and components/saints/useWorkPlace.ts an old address.
 */

import type { Mark } from "@/lib/marks/anchor";

export type Place = { n: number; i: number };

/** Paragraphs that stand elsewhere: section, the first, the last, the section now, the first one's number now. */
export type Run = readonly [n: number, first: number, last: number, toN: number, toFirst: number];

/**
 * A paragraph whose words no longer all stand together: section, paragraph,
 * the character from which they stand elsewhere, the section and paragraph
 * there, and how many characters stand before them in it.
 */
export type Cut = readonly [n: number, i: number, from: number, toN: number, toI: number, pos: number];

export type Restored = {
  since: string;
  runs: readonly Run[];
  cuts: readonly Cut[];
  /** The titles of the sections a paragraph may have gone from (as it stood then) or to, for a mark that says whose words it holds. */
  titles: Readonly<Record<number, string>>;
};

export const RESTORED: Readonly<Record<string, Restored>> = {
  // prettier-ignore
  "john-chrysostom/homilies-on-matthew": {
    since: "2.1",
    runs: [
      [1, 6, 6, 1, 78], [1, 7, 58, 1, 83],
      [3, 3, 3, 3, 38], [3, 4, 25, 3, 40],
      [4, 26, 26, 4, 69], [4, 27, 41, 4, 73], [4, 42, 54, 4, 90],
      [6, 26, 26, 6, 48], [6, 27, 38, 6, 52],
      [8, 22, 22, 8, 33], [8, 23, 27, 8, 35],
      [10, 34, 34, 10, 45], [10, 35, 35, 10, 48],
      [18, 38, 38, 18, 62], [18, 39, 53, 18, 70],
      [24, 2, 2, 24, 34], [24, 3, 26, 24, 43],
      [26, 20, 20, 26, 68], [26, 21, 58, 26, 76],
      [30, 46, 46, 30, 62], [30, 47, 54, 30, 70],
      [43, 15, 15, 43, 39], [43, 16, 35, 43, 51],
      [48, 38, 38, 48, 66], [48, 39, 58, 48, 88],
      [49, 1, 1, 49, 86], [49, 2, 76, 49, 90],
      // Homilies 53 and 54 had read on inside Homily 52, 58 inside 57 and 79 inside 78.
      [52, 47, 47, 52, 173], [52, 48, 94, 53, 1], [52, 95, 153, 54, 1],
      [56, 41, 41, 56, 82], [56, 42, 73, 56, 86],
      [57, 33, 33, 57, 95], [57, 34, 38, 57, 108], [57, 39, 80, 58, 14],
      [78, 29, 29, 78, 74], [78, 30, 66, 79, 5],
      [82, 12, 12, 82, 64], [82, 13, 53, 82, 71],
    ],
    cuts: [
      [1, 6, 827, 1, 82, 79],
      [3, 3, 430, 3, 39, 254],
      [4, 26, 412, 4, 72, 387], [4, 41, 438, 4, 89, 1290],
      [6, 26, 342, 6, 51, 164],
      [8, 22, 364, 8, 34, 674],
      [10, 34, 425, 10, 47, 739],
      [18, 38, 430, 18, 69, 368],
      [24, 2, 294, 24, 42, 621],
      [26, 20, 69, 26, 75, 509],
      [30, 46, 9, 30, 69, 1588],
      [43, 15, 288, 43, 50, 382],
      [48, 38, 139, 48, 87, 442],
      [49, 1, 39, 49, 89, 169],
      [52, 47, 225, 53, 0, 170],
      [56, 41, 121, 56, 85, 424],
      [57, 33, 309, 57, 107, 202], [57, 38, 203, 58, 13, 61],
      [78, 29, 430, 79, 4, 503],
      [82, 12, 332, 82, 70, 160],
      // A line of Scripture the file had twice, at the end of one paragraph and again as the next, and once a whole paragraph: each stands once.
      [15, 17, 322, 15, 18, 0], [15, 36, 108, 15, 37, 0], [15, 42, 519, 15, 43, 0], [19, 47, 647, 19, 48, 0],
      [27, 2, 36, 27, 1, 0], [27, 2, 528, 27, 2, 0],
    ],
    titles: {
      52: "Homily 52, Matthew 15:21, 22",
      53: "Homily 53, Matthew 15:32",
      54: "Homily 54, Matthew 16:13",
      57: "Homily 57, Matthew 17:10",
      58: "Homily 58, Matthew 17:22, 23",
      78: "Homily 78, Matthew 25:1-30.",
      79: "Homily 79, Matthew 25:31-41",
    },
  },
};

/** Where an old paragraph's first words stand now; null for one that is where it was. */
export function movedTo(r: Restored, n: number, i: number): Place | null {
  const run = r.runs.find(([from, first, last]) => from === n && i >= first && i <= last);
  return run ? { n: run[3], i: run[4] + i - run[1] } : null;
}

/** The old numbers a work's file has emptied, each of them. */
export function emptied(r: Restored): readonly (readonly [number, number])[] {
  return r.runs.flatMap(([n, first, last]) => Array.from({ length: last - first + 1 }, (_, k) => [n, first + k] as const));
}

/** Where a place kept or named by its numbers stands now, in "saint/work": itself, in every other work and for every other paragraph. */
export function placeNow<P extends { sectionN: number; paragraph: number }>(work: string, place: P): P {
  const to = RESTORED[work] && movedTo(RESTORED[work], place.sectionN, place.paragraph);
  return to ? { ...place, sectionN: to.n, paragraph: to.i } : place;
}

/** An old address's own form of it: #p-52-100 is #p-53-53 now. */
export function addressNow(work: string, hash: string): string {
  const at = RESTORED[work] && /^#p-(\d+)-(\d+)$/.exec(hash);
  const to = at && movedTo(RESTORED[work], Number(at[1]), Number(at[2]));
  return to ? `#p-${to.n}-${to.i}` : hash;
}

/** What is kept on one paragraph, as lib/saints/annotations.ts keeps it. */
export type Kept = { highlighted?: boolean; color?: string; note?: string; marks?: Mark[]; at?: string };

/** One stretch of an old paragraph's words: from this character on they stand in this paragraph, with so many characters before them. */
type Stretch = Place & { from: number; pos: number };

/** A mark's own part of each stretch it lies over: one, or one on each side of the place where a page was lost. */
function parted(mark: Mark, stretches: readonly Stretch[], r: Restored, was: Place): (Place & { mark: Mark })[] {
  const out: (Place & { mark: Mark })[] = [];
  stretches.forEach((at, k) => {
    let s = Math.max(mark.s, at.from);
    let e = Math.min(mark.e, stretches[k + 1]?.from ?? Infinity);
    while (s < e && /\s/.test(mark.q[s - mark.s] ?? "")) s += 1;
    while (e > s && /\s/.test(mark.q[e - 1 - mark.s] ?? "")) e -= 1;
    if (e <= s) return;
    const part: Mark = { ...mark, s: s - at.from + at.pos, e: e - at.from + at.pos, q: mark.q.slice(s - mark.s, e - mark.s) };
    if (s > mark.s) delete part.pre;
    if (e < mark.e) delete part.suf;
    // The second of two: a mark of its own, and the note is said once.
    if (out.length) {
      part.id = `${mark.id}-${out.length + 1}`;
      delete part.note;
    }
    if (part.href) part.href = part.href.replace(/#p-\d+-\d+$/, `#p-${at.n}-${at.i}`);
    const [before, now] = [r.titles[was.n], r.titles[at.n]];
    if (part.cite && before && now && part.cite.endsWith(before)) part.cite = part.cite.slice(0, -before.length) + now;
    out.push({ n: at.n, i: at.i, mark: part });
  });
  // Its numbers say nothing of these words: it stays with the paragraph's first, where its words are looked for.
  return out.length ? out : [{ n: stretches[0].n, i: stretches[0].i, mark }];
}

/**
 * What a reader kept on one old paragraph, laid on the paragraphs its words
 * stand in now; null where nothing of it moves. The highlight over a whole
 * paragraph that has become two is over both, and its note on the first. A
 * mark on some of its words goes with those words.
 */
export function laidOut(r: Restored, n: number, i: number, kept: Kept): (Place & { kept: Kept })[] | null {
  const home = movedTo(r, n, i);
  const cuts = r.cuts.filter((c) => c[0] === n && c[1] === i);
  if (!home && !cuts.length) return null;
  const stretches: Stretch[] = [{ ...(home ?? { n, i }), from: 0, pos: 0 }, ...cuts.map((c) => ({ n: c[3], i: c[4], from: c[2], pos: c[5] }))];
  const marks = (kept.marks ?? []).flatMap((m) => parted(m, stretches, r, { n, i }));
  // A paragraph that kept its number has lost only a line that stood twice: a mark on that line goes to where it stands once.
  if (!home && marks.every((m) => m.n === n && m.i === i && stretches[0].pos === 0 && (kept.marks ?? []).some((was) => was.id === m.mark.id && was.s === m.mark.s))) return null;

  const { note, ...whole } = kept;
  // Its marks go each to its own words; what is laid on the whole paragraph goes to each half.
  delete whole.marks;
  const out: (Place & { kept: Kept })[] = [];
  const on = (at: Place) => {
    const there = out.find((o) => o.n === at.n && o.i === at.i);
    if (there) return there.kept;
    const fresh: Kept = { ...(kept.at ? { at: kept.at } : {}) };
    out.push({ n: at.n, i: at.i, kept: fresh });
    return fresh;
  };
  if (note) on(stretches[0]).note = note;
  if (whole.highlighted) for (const at of home ? stretches : stretches.slice(0, 1)) Object.assign(on(at), whole);
  for (const m of marks) (on(m).marks ??= []).push(m.mark);
  return out.filter((o) => o.kept.highlighted || o.kept.note || o.kept.marks?.length);
}

/** Two values kept for one paragraph as one: the newer one's highlight and note before the older's, and the marks of both. */
export function together(a: Kept, b: Kept): Kept {
  const time = (at: string | undefined) => (at ? Date.parse(at) || 0 : 0);
  const [older, newer] = time(a.at) > time(b.at) ? [b, a] : [a, b];
  const marks = new Map<string, Mark>();
  for (const m of [...(older.marks ?? []), ...(newer.marks ?? [])]) {
    const there = marks.get(m.id);
    if (!there || time(m.at) >= time(there.at)) marks.set(m.id, m);
  }
  const both: Kept = { ...older, ...newer };
  delete both.marks;
  return marks.size ? { ...both, marks: [...marks.values()] } : both;
}
