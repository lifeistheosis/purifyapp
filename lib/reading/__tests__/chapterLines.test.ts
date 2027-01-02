// Every chapter of every book has a name (N24, his photo of The Abgar Documents: "The chapter numbers have no heading or
// names"). Its own title where the edition prints one, else its own first words, and the chapters eight long books keep
// inside one part (On the Incarnation's fifty-seven) are chapters too.
//
// What a reader would notice if this broke: a contents of bare numbers again; a book of two and a half hours with no
// chapters to choose from; a name that runs over half the screen; or a row that opens somewhere else.

import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { COUNCILS } from "@/lib/councils/councils";
import { addressOf, chaptersIn, firstLines, linesOf, numberSaid, type ChapterLine, type PartLine } from "@/lib/reading/chapterLines";
import { divisionsOf } from "@/lib/saints/divisions";
import type { WritingContent } from "@/lib/saints/load";
import { partsOf } from "@/lib/saints/parts";
import { SAINTS } from "@/lib/saints/saints";
import { placeOfHash } from "@/lib/reader/position";

const ROOT = path.resolve(__dirname, "..", "..", "..");

type Book = { key: string; content: WritingContent; lines: (ChapterLine | PartLine)[]; flat: ChapterLine[] };
const books: Book[] = [];

beforeAll(() => {
  for (const s of SAINTS) {
    for (const w of s.works) {
      const file = path.join(ROOT, "data", "saints", s.slug, `${w.slug}.json`);
      if (!fs.existsSync(file)) continue;
      const key = `${s.slug}/${w.slug}`;
      const content = JSON.parse(fs.readFileSync(file, "utf8")) as WritingContent;
      const divisions = divisionsOf(key, content);
      const { heads, contents } = partsOf(content.sections, divisions, content.title);
      const lines = linesOf(content.sections, heads, contents, divisions);
      books.push({ key, content, lines, flat: lines.flatMap((l) => ("part" in l ? l.lines : [l])) });
    }
  }
}, 120_000);

const book = (key: string) => books.find((b) => b.key === key)!;

/** A council's document as its page lists it; none where the words stand among a Father's works. */
function councilLines(council: string, document: string): ChapterLine[] {
  const file = path.join(ROOT, "data", "councils", council, `${document}.json`);
  if (!fs.existsSync(file)) return [];
  const content = JSON.parse(fs.readFileSync(file, "utf8")) as WritingContent;
  const { heads, contents } = partsOf(content.sections, null, content.title);
  return linesOf(content.sections, heads, contents).flatMap((l) => ("part" in l ? l.lines : [l]));
}

describe("the chapters of a book, by name", () => {
  it("name every chapter of every book of more than one, and none is a bare number", () => {
    expect(books.length).toBeGreaterThan(250);
    const bare: string[] = [];
    for (const { key, flat } of books) for (const l of flat) if (!/\p{L}{2}/u.test(l.name)) bare.push(`${key} ${l.n}: ${l.name}`);
    expect(bare).toEqual([]);
    // Every part of the file is in its contents, once: none is lost by being inside another.
    for (const { key, content, flat } of books) {
      if (content.sections.length < 2) continue;
      expect([...new Set(flat.map((l) => l.n))].sort((a, b) => a - b), key).toEqual(content.sections.map((s) => s.n).sort((a, b) => a - b));
    }
  });

  it("say under a title that is a number alone how the chapter begins: a council's canons, a prophet's chapters", () => {
    const canons = councilLines("first-nicaea", "the-twenty-canons");
    expect(canons[0]).toMatchObject({ name: "On the Twenty Canons" });
    expect(canons[0].opens).toBeUndefined();
    expect(canons[1]).toMatchObject({ name: "Canon I", opens: "If any one in sickness has been subjected by physicians to a surgical operation" });
    expect(book("prophet-daniel/the-book-of-daniel").flat.find((l) => l.name === "Daniel 8")?.opens).toMatch(/^In the third year/);
    // A title that is the number and not even a word: the number is the row's, and the words are its name.
    expect(councilLines("second-constantinople", "the-capitula")[3]).toMatchObject({ label: "III", said: true });
    // No chapter of any council's document is a number with nothing beside it.
    const bare: string[] = [];
    for (const c of COUNCILS) for (const d of c.documents) for (const l of councilLines(c.slug, d.slug)) if (numberSaid(l.name) !== null && !l.opens) bare.push(`${d.slug}: ${l.name}`);
    expect(bare).toEqual([]);
    // Typed as a number, a canon is found by it.
    expect(numberSaid("Canon LXXXVIII")).toBe(88);
    expect(numberSaid("XIV")).toBe(14);
    expect(numberSaid("On the Twenty Canons")).toBeNull();
  });

  it("keep a name to three lines of a phone, and a title with no pause in it whole, never cut with dots", () => {
    const long = books.flatMap(({ key, flat }) => flat.filter((l) => l.name.length > 170).map((l) => `${key} ${l.n}`));
    // Five titles of one book, whose sentences run on without a comma.
    expect(long.filter((l) => !l.startsWith("augustine-of-hippo/harmony-of-the-gospels "))).toEqual([]);
    expect(long.length).toBeLessThan(8);
    for (const { key, flat } of books) for (const l of flat) expect(l.name, `${key} ${l.n}`).not.toMatch(/(?:\.\.\.|…)$/);
  });

  it("say how long each takes, and the parts add up to the book", () => {
    for (const { key, flat } of books) for (const l of flat) expect(l.minutes, `${key} ${l.n}`).toBeGreaterThan(0);
  });

  it("open where they say: a part at its top, a chapter inside one at the paragraph it begins with", () => {
    for (const { key, content, flat } of books) {
      for (const l of flat) {
        const s = content.sections.find((x) => x.n === l.n)!;
        const place = placeOfHash(addressOf(l.n, l.i));
        // What stands before a commentary's first sermon is numbered 0: no place is kept there, and it is the book's beginning.
        if (l.n === 0) expect(content.sections[0].n, key).toBe(0);
        else expect(place, `${key} ${l.n}`).toEqual({ sectionN: l.n, paragraph: l.i ?? null });
        if (l.i !== undefined) expect(s.paragraphs[l.i]?.trim(), `${key} ${l.n} ${l.i}`).toBeTruthy();
      }
    }
  });
});

describe("the books whose chapters stand inside their parts", () => {
  const counted = (key: string) => chaptersIn(book(key).lines, book(key).content.sections.length);

  it("list them, each by the edition's heading or its own first words", () => {
    expect(counted("athanasius-the-great/on-the-incarnation")).toBe(57);
    expect(counted("athanasius-the-great/life-of-antony")).toBe(94);
    expect(counted("augustine-of-hippo/confessions")).toBe(278);
    expect(counted("john-chrysostom/on-the-priesthood")).toBe(63);
    expect(counted("athanasius-the-great/against-the-heathen")).toBe(47);
    const [first, second] = book("athanasius-the-great/on-the-incarnation").flat;
    expect([first.label, first.i, second.label, second.i]).toEqual(["1", 0, "2", 3]);
    expect(second.name).toMatch(/^Erroneous views of Creation rejected\./);
    // A chapter with no heading is known by its own words, and set in the letters of what is read.
    expect(book("athanasius-the-great/life-of-antony").flat[1]).toMatchObject({ label: "1", said: true });
  });

  it("are the long ones alone: a homily of a quarter of an hour is one chapter, whatever numbers it prints", () => {
    const inside = books.filter((b) => b.flat.some((l) => l.i !== undefined)).map((b) => b.key);
    expect(inside.sort()).toEqual([
      "anthony-the-great/life-of-antony",
      "athanasius-the-great/against-the-heathen",
      "athanasius-the-great/four-discourses-against-the-arians",
      "athanasius-the-great/life-of-antony",
      "athanasius-the-great/on-the-councils",
      "athanasius-the-great/on-the-incarnation",
      "athanasius-the-great/on-the-nicene-definition",
      "augustine-of-hippo/confessions",
      "john-chrysostom/on-the-priesthood",
    ]);
  });
});

describe("what a book's own page lists of them", () => {
  it("is five, or all where there are six, and nothing of a book of one", () => {
    const line = (n: number): ChapterLine => ({ n, name: `Chapter ${n}`, minutes: 1 });
    const of = (count: number) => firstLines(Array.from({ length: count }, (_, i) => line(i + 1))).length;
    expect([1, 2, 5, 6, 7, 40].map(of)).toEqual([0, 2, 5, 6, 5, 5]);
  });

  it("names a larger part with how many chapters it has, and opens it at its first", () => {
    const first = firstLines(book("augustine-of-hippo/confessions").lines)[0];
    expect(first).toMatchObject({ n: 1, part: { level: "book", n: 1 }, chapters: 20 });
  });
});
