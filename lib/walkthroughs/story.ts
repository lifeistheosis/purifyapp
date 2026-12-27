// A walk as the story it is (note 74). The book's parts in their order, and where the reader stands among them: what lies behind,
// the part in hand, what is ahead. Pure, so that a test can walk it.

import type { Walkthrough } from "./types";

/** A chapter as the book's page shows it: its name, and its first note's opening line, which draws the reader in. */
export type StoryChapter = { n: number; title: string; line: string };

export type StoryPart = {
  id: string;
  title: string;
  from: number;
  to: number;
  /** What happens in it, in one line the walk already has. */
  line: string;
  chapters: StoryChapter[];
};

/** Behind: every chapter walked. Here: the next chapter is in it. Ahead: the rest. */
export type Stands = "behind" | "here" | "ahead";

/** The book's parts with their chapters, from the walk's own words. A part none of whose chapters is written is left out. */
export function storyOf(w: Walkthrough): StoryPart[] {
  const lineOf = new Map(w.chapters.map((c) => [c.n, c.cards[0]?.hook ?? ""]));
  return w.movements
    .map(({ id, title, from, to, told }) => ({
      id,
      title,
      from,
      to,
      line: lineOf.get(told ?? from) ?? "",
      chapters: w.chapters.filter((c) => c.n >= from && c.n <= to).map((c) => ({ n: c.n, title: c.title, line: lineOf.get(c.n)! })),
    }))
    .filter((p) => p.chapters.length > 0);
}

export function standsAt(part: StoryPart, walked: ReadonlySet<number>, next: number | null): Stands {
  if (next !== null && next >= part.from && next <= part.to) return "here";
  return part.chapters.every((c) => walked.has(c.n)) ? "behind" : "ahead";
}

/** About how tall a part stands on a wide page, in pixels: a name alone, a name and its line, a name and its chapters. */
const TALL = { behind: () => 60, ahead: () => 128, here: (chapters: number) => 116 + chapters * 44 };

/**
 * Where the story's second column begins on a wide page. Both columns are about as tall, and where it costs little the break
 * stands at the part in hand: that part opens the second column, or what comes after it does. It follows the reader's place and
 * never what they open by hand, so nothing they tap moves to the other column.
 */
export function foldAt(parts: { stands: Stands; chapters: number }[]): number {
  const tall = parts.map((p) => TALL[p.stands](p.chapters));
  const whole = tall.reduce((a, b) => a + b, 0);
  let best = parts.length;
  let least = Infinity;
  let first = 0;
  for (let i = 1; i < parts.length; i++) {
    first += tall[i - 1];
    const gain = parts[i].stands === "here" ? 96 : parts[i - 1].stands === "here" ? 56 : 0;
    const higher = Math.max(first, whole - first) - gain;
    if (higher < least) {
      least = higher;
      best = i;
    }
  }
  return best;
}
