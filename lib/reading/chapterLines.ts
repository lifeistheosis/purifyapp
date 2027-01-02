import { shownMarks, synopsisChapter, synopsisWords, type WorkDivisions } from "@/lib/saints/divisions";
import { captionOf, num, numberShown, type ContentsEntry, type PartName, type SectionHead } from "@/lib/saints/parts";

import { inShort, incipit, saidAgain } from "./incipit";

/**
 * A book's contents as its page and its contents sheet show them (N24; The Abgar Documents, whose twenty chapters were
 * twenty bare numbers): every chapter by its name, with how long it takes. The name is the edition's own title; where it
 * prints none, the chapter's own first words (lib/reading/incipit.ts).
 *
 * Eight books keep their chapters inside one long part: On the Incarnation is a single part of two and a half hours, and its
 * fifty-seven chapters, each with its own heading in the edition, were in no contents at all. They are listed as any other
 * chapter is, and open at their place in the text (lib/saints/divisions.ts knows where each begins).
 *
 * Pure, and made from the text on the device that shows it, so nothing of it weighs on a page but the first few lines
 * (firstLines), which the page writes itself.
 */

/** One chapter, or one part read whole ("Homily 15"). */
export type ChapterLine = {
  /** Its section's number in the file: its address, #sN. */
  n: number;
  /** A chapter inside that section begins at this paragraph: its address is #p-N-I. */
  i?: number;
  /** The number it is counted by, as the edition prints it; none for a part known by its title alone. */
  label?: string;
  name: string;
  /** The name is the chapter's own first words: set in the letters of what is read. */
  said?: true;
  /** Under a name that is a number and no more ("Canon I"), what it says: its first words. */
  opens?: string;
  minutes: number;
};

/** A larger part with chapters of its own ("Conference 9"), with its title where it has one; or one the edition leaves out. */
export type PartLine = { key: string; part: PartName; title?: string; lines: ChapterLine[]; minutes: number; omitted?: true };

/** A line of the page's own first few: a chapter, or a larger part by its first chapter's address. */
export type FirstLine = ChapterLine | { n: number; part: PartName; title?: string; chapters: number; minutes: number };

/** Where a line opens: its part, or its place inside one. */
export function addressOf(n: number, i?: number): string {
  return i === undefined ? `#s${n}` : `#p-${n}-${i}`;
}

type Text = { n: number; title: string; paragraphs: readonly string[] };

/** The letters read in a minute: the house's 180 words (data/reading/stats.json), by the length of the library's words. */
export const LETTERS_A_MINUTE = 973;

/** How long a chapter takes, by its letters: counted by words, a work of a thousand chapters would hold a phone up. */
export function minutesOfText(paragraphs: readonly string[]): number {
  let letters = 0;
  for (const p of paragraphs) letters += p.length;
  return Math.max(1, Math.round(letters / LETTERS_A_MINUTE));
}

/** A title that is a number and no more: "Canon I", "Daniel 8", "III.". Most of the councils' canons have no other. */
const BARE = /^(\p{L}+\s+)?([IVXLC]+|\d+)\.?$/u;

/** The number such a title or a label says: a reader finds Canon LXXXVIII by typing 88. */
export function numberSaid(title: string): number | null {
  const said = BARE.exec(title)?.[2];
  return said ? num(said) : null;
}

/** One chapter's line. `label` is the number it is counted by; none for a part known by its title alone. */
export function lineOf(s: Text, head: SectionHead | undefined, label?: string): ChapterLine {
  const counted = label !== undefined || Boolean(head?.count) || head?.pill.inner !== undefined;
  const title = head?.caption ?? (counted ? captionOf(s.title) : s.title);
  const line = { n: s.n, ...(label === undefined ? {} : { label }), minutes: minutesOfText(s.paragraphs) };
  const words = incipit(s.paragraphs.find((p) => p.trim()) ?? "");
  const bare = title && words ? BARE.exec(title) : null;
  if (title && !bare) return { ...line, name: inShort(title) };
  if (bare?.[1]) return { ...line, name: inShort(bare[0]), opens: words! };
  return words ? { ...line, ...(bare ? { label: bare[2] } : {}), name: words, said: true } : { ...line, name: s.title };
}

/** A book whose parts take longer than this, one with another, is listed by the chapters inside them. */
const LONG_PART = 15;
/** Where its parts are as few as this, the numbered paragraphs the edition counts are its chapters (On the Priesthood's six books). */
const FEW = 6;

/** The chapters an edition has inside one part of a file, none where the part is a chapter itself. */
function chaptersWithin(s: Text, index: number, d: WorkDivisions, few: boolean): ChapterLine[] {
  const places = d.places[index] ?? [];
  const headed = places.some((p, i) => p?.synopsis && s.paragraphs[i]?.trim());
  const starts: { i: number; label?: string }[] = [];
  places.forEach((p, i) => {
    if (!p || !s.paragraphs[i]?.trim()) return;
    if (headed) {
      if (p.synopsis) starts.push({ i, label: synopsisChapter(d, s.paragraphs[i])?.toString() });
      return;
    }
    const mark = shownMarks(d, p)[0];
    if (mark && (mark.level === "chapter" || few)) starts.push({ i, label: String(mark.n) });
  });
  if (starts.length < 3) return [];
  // What stands before the first of them is a line too: the salutation of the Life of Antony.
  const first = s.paragraphs.findIndex((p) => p.trim());
  if (first < starts[0].i) starts.unshift({ i: first });
  return starts.map(({ i, label }, k): ChapterLine => {
    const words = s.paragraphs[i];
    const line = { n: s.n, i, ...(label === undefined ? {} : { label }), minutes: minutesOfText(s.paragraphs.slice(i, starts[k + 1]?.i)) };
    if (!places[i]?.synopsis) return { ...line, name: incipit(words) ?? s.title, said: true };
    const heading = synopsisWords(words);
    return { ...line, name: inShort(heading.slice(saidAgain(heading, Number(label))).replace(/(?<=[.:])--(?=\S)/g, " ")) };
  });
}

/** The larger parts and the chapters of a work, in its order. */
export function linesOf(
  sections: readonly Text[],
  heads: readonly SectionHead[],
  contents: readonly ContentsEntry[],
  divisions: WorkDivisions | null = null,
): (ChapterLine | PartLine)[] {
  const long = divisions && divisions.titled < divisions.levels.length && sections.reduce((sum, s) => sum + minutesOfText(s.paragraphs), 0) > LONG_PART * sections.length;
  const within = long ? sections.map((s, i) => chaptersWithin(s, i, divisions, sections.length <= FEW)) : [];
  if (sections.length === 1) return within[0] ?? [];
  if (within.some((w) => w.length)) {
    return sections.map((s, i): ChapterLine | PartLine => {
      const head = heads[i];
      const lines = within[i];
      if (!lines.length) return lineOf(s, head, head?.count && "level" in head.count.name ? numberShown(head.count.name) : undefined);
      const title = head?.caption ? inShort(head.caption) : undefined;
      return { key: `s${s.n}`, part: head.count?.name ?? head.pill.name, ...(title ? { title } : {}), lines, minutes: minutesOfText(s.paragraphs) };
    });
  }
  const at = new Map(sections.map((s, i) => [s.n, i]));
  const line = (n: number, number?: number): ChapterLine => {
    const i = at.get(n)!;
    const head: SectionHead | undefined = heads[i];
    if (number === undefined) return lineOf(sections[i], head);
    const counted = head?.count?.name ?? head?.pill.name;
    return lineOf(sections[i], head, counted && "level" in counted ? numberShown(counted) : String(number));
  };
  return contents.flatMap((e): (ChapterLine | PartLine)[] => {
    if (e.kind === "row") return [line(e.n)];
    const lines = e.sections.map((s) => line(s.n, s.label));
    if (e.kind === "grid") return lines;
    return [{ key: e.key, part: e.name, lines, minutes: lines.reduce((sum, l) => sum + l.minutes, 0), ...(e.omitted ? { omitted: true as const } : {}) }];
  });
}

/** How many chapters a book has, as its page says it. What stands before a part's first numbered chapter is none of them. */
export function chaptersIn(lines: readonly (ChapterLine | PartLine)[], parts: number): number {
  const inside = lines.some((l) => ("part" in l ? l.lines[0]?.i : l.i) !== undefined);
  if (!inside) return parts;
  const groups = lines.some((l) => "part" in l) ? lines.map((l) => ("part" in l ? l.lines : [l])) : [lines as readonly ChapterLine[]];
  return groups.reduce((sum, g) => sum + g.length - (g.length > 1 && g[0].label === undefined && g[1].label !== undefined ? 1 : 0), 0);
}

/** How many chapters a book's own page lists before the way to all of them. */
const FIRST = 5;

/** The first lines, as a book's own page lists them: five, or all where there are six; none for a work of one part. */
export function firstLines(lines: readonly (ChapterLine | PartLine)[]): FirstLine[] {
  const there = lines.filter((l) => !("part" in l && l.omitted));
  if (there.length < 2) return [];
  return there
    .slice(0, there.length === FIRST + 1 ? FIRST + 1 : FIRST)
    .map((l) => ("part" in l ? { n: l.lines[0].n, part: l.part, ...(l.title ? { title: l.title } : {}), chapters: l.lines.length, minutes: l.minutes } : l));
}
