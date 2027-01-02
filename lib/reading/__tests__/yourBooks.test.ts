// Your books (2.0): every book of the Fathers begun on this device, each where it was left, newest first,
// then the books read to their end. A reader's review, relayed by the owner on 2026-12-03: "There must be
// a 'library' section where I can read from where I left off." Drawn for his yes
// (docs/plans/v2.0/your-books/), and his word on it, "looks all good". Before it, a book begun stood only
// in Reading's Continue row, the ten opened last, and a reader had no list of them all.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { continueLine } from "@/components/reading/CoverRow";
import type { Progress, Store } from "@/lib/reading/progress";
import { SAME_BOOK, keyOfHref, parseShelf, yourBooks, type Shelf } from "@/lib/reading/yourBooks";

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

const book = (title: string, saint: string, minutes = 30) => ({ title, author: saint, minutes, saint: `St. ${saint}` });
const SHELF: Shelf = {
  "ignatius-of-antioch/epistle-to-the-romans": book("Epistle to the Romans", "Ignatius of Antioch", 12),
  "basil-the-great/on-the-holy-spirit": book("On the Holy Spirit", "Basil the Great", 180),
  "augustine-of-hippo/confessions": book("Confessions", "Augustine of Hippo", 600),
  "athanasius-the-great/on-the-incarnation": book("On the Incarnation", "Athanasius the Great", 120),
  "athanasius-the-great/life-of-antony": book("Life of Antony", "Athanasius the Great", 150),
  "basil-the-great/hexaemeron": book("Hexaemeron", "Basil the Great", 240),
};
const work = (key: string, at: number) => ({ kind: "work" as const, href: `/saints/${key}`, at });
const at = (n: number, i: number, of: number, when: number, more: Partial<Progress> = {}): Progress => ({ n, i, of, at: when, ...more });
const none = () => false;

describe("the books a reader has begun", () => {
  it("are every work opened or read in, the one read last first, from the history and the progress both", () => {
    // The history keeps the forty opened last, of every kind; the progress the sixty read last. A book
    // read long ago may have left the one and stayed in the other: it is still begun.
    const history = [
      work("ignatius-of-antioch/epistle-to-the-romans", 500),
      { kind: "saint" as const, href: "/saints/basil-the-great", at: 450 },
      work("basil-the-great/on-the-holy-spirit", 400),
    ];
    const progress: Store = {
      "basil-the-great/on-the-holy-spirit": at(9, 8, 30, 420, { f: 0.3 }),
      "augustine-of-hippo/confessions": at(104, 3, 13, 100, { f: 0.21 }),
    };
    const { begun, finished } = yourBooks({ shelf: SHELF, history, progress, ended: [], finished: none });
    expect(begun.map((b) => b.key)).toEqual([
      "ignatius-of-antioch/epistle-to-the-romans",
      "basil-the-great/on-the-holy-spirit",
      "augustine-of-hippo/confessions",
    ]);
    // The newest of a book's two times orders it.
    expect(begun[1].at).toBe(420);
    // Where it picks up: the chapter's own number for the address, its place among the chapters, how far in.
    expect(begun[1]).toMatchObject({ n: 9, i: 8, of: 30, share: 0.3 });
    expect(begun[2]).toMatchObject({ n: 104, share: 0.21 });
    // A book opened and not yet read in has no place and no bar: it opens at its start.
    expect(begun[0].n).toBeUndefined();
    expect(begun[0].share).toBeUndefined();
    expect(finished).toEqual([]);
  });

  it("leave out a book read to its end, which stands under Finished alone, the one finished last first", () => {
    const history = [work("basil-the-great/hexaemeron", 900), work("athanasius-the-great/on-the-incarnation", 800)];
    const progress: Store = {
      "basil-the-great/hexaemeron": at(9, 8, 9, 900, { f: 1, done: true }),
      "athanasius-the-great/on-the-incarnation": at(3, 2, 9, 800, { f: 0.4 }),
    };
    const ended = ["ignatius-of-antioch/epistle-to-the-romans", "basil-the-great/hexaemeron"];
    const { begun, finished } = yourBooks({ shelf: SHELF, history, progress, ended, finished: (k) => ended.includes(k) });
    expect(begun.map((b) => b.key)).toEqual(["athanasius-the-great/on-the-incarnation"]);
    expect(finished.map((b) => b.key)).toEqual(["basil-the-great/hexaemeron", "ignatius-of-antioch/epistle-to-the-romans"]);
  });

  it("count a reading kept before 2.0 as finished where the reader's own rule says so (readToItsEnd)", () => {
    // `done` with no place kept: read past its last words before the foot was written down.
    const progress: Store = { "augustine-of-hippo/confessions": at(13, 12, 13, 50, { done: true }) };
    const { begun, finished } = yourBooks({
      shelf: SHELF,
      history: [],
      progress,
      ended: [],
      finished: (k) => k === "augustine-of-hippo/confessions",
    });
    expect(begun).toEqual([]);
    expect(finished.map((b) => b.key)).toEqual(["augustine-of-hippo/confessions"]);
    // And `done` alone, its place still kept, is a book being read (the review of 2026-12-03).
    const still = yourBooks({ shelf: SHELF, history: [], progress, ended: [], finished: none });
    expect(still.begun.map((b) => b.key)).toEqual(["augustine-of-hippo/confessions"]);
    expect(still.finished).toEqual([]);
  });

  it("know a work registered under two saints as one book, under either address", () => {
    const [[other, same]] = Object.entries(SAME_BOOK);
    const begun = yourBooks({ shelf: SHELF, history: [work(other, 10), work(same, 5)], progress: {}, ended: [], finished: none }).begun;
    expect(begun.map((b) => b.key)).toEqual([same]);
    const done = yourBooks({ shelf: SHELF, history: [work(same, 10)], progress: {}, ended: [other], finished: (k) => k === other });
    expect(done.begun).toEqual([]);
    expect(done.finished.map((b) => b.key)).toEqual([same]);
  });

  it("leave out what the shelf does not know: a work since renamed, a council", () => {
    const history = [work("someone/gone-work", 9), { kind: "council" as const, href: "/councils/nicaea-i", at: 8 }];
    const { begun, finished } = yourBooks({ shelf: SHELF, history, progress: { "someone/gone-work": at(1, 0, 2, 9) }, ended: ["someone/gone-work"], finished: () => true });
    expect(begun).toEqual([]);
    expect(finished).toEqual([]);
  });

  it("read a work's address with the export's slash, a chapter's anchor or a query", () => {
    expect(keyOfHref("/saints/basil-the-great/on-the-holy-spirit/")).toBe("basil-the-great/on-the-holy-spirit");
    expect(keyOfHref("/saints/basil-the-great/on-the-holy-spirit#s9")).toBe("basil-the-great/on-the-holy-spirit");
    expect(keyOfHref("/saints/basil-the-great/on-the-holy-spirit/?from=today")).toBe("basil-the-great/on-the-holy-spirit");
  });
});

describe("the shelf", () => {
  it("is read back from its file, and anything else is nothing", () => {
    expect(parseShelf({ v: 1, books: SHELF })).toEqual(SHELF);
    expect(parseShelf(null)).toBeNull();
    expect(parseShelf({ v: 2, books: SHELF })).toBeNull();
    expect(parseShelf("<html>")).toBeNull();
    // A book with no title, or an address that is not "<saint>/<work>", is left out.
    const shelf = parseShelf({ v: 1, books: { "a/b": { saint: "x", minutes: 1 }, "../x": book("X", "Y"), "c/d": book("D", "C") } });
    expect(Object.keys(shelf ?? {})).toEqual(["c/d"]);
  });

  it("is a file of the build, in the apps' export too, never under app/api (which the export leaves out)", () => {
    const route = read("app/reading-data/books.json/route.ts");
    expect(route).toContain('export const dynamic = "force-static";');
    expect(route).toContain("shelfFile(IS_STATIC_EXPORT)");
    expect(read("lib/reading/shelf.ts")).toContain('import "server-only";');
  });

  it("is fetched by the page, never handed to it: a page carries what it shows and fetches the rest (AGENTS.md)", () => {
    const page = read("app/(app)/reading/books/page.tsx");
    expect(page).toContain("<YourBooks />");
    const list = read("components/reading/YourBooks.tsx");
    expect(list).toContain('export const SHELF_FILE = "/reading-data/books.json";');
    expect(list).toContain("fetch(SHELF_FILE)");
    expect(list).toMatch(/export function YourBooks\(\)/);
  });
});

describe("where a book begun picks up, as its row and its card say it", () => {
  const t = (key: string, r?: Record<string, string | number>) => `${key}${r ? JSON.stringify(r) : ""}`;
  const say = (p: NonNullable<Progress["pill"]>) => `pill:${JSON.stringify(p.name)}`;
  const card = { minutes: 40 };

  it("is the chapter by the work's own name, else its place among the chapters, else how long it is", () => {
    const pill = { name: { level: "homily", n: 15 } } as unknown as NonNullable<Progress["pill"]>;
    expect(continueLine(card, { i: 3, of: 12, pill }, t, say)).toBe(`pill:${JSON.stringify(pill.name)}`);
    expect(continueLine(card, { i: 3, of: 12 }, t, say)).toBe('saints.sectionOf{"n":4,"total":12}');
    expect(continueLine(card, {}, t, say)).toBe('today.minRead{"count":40}');
  });

  it("is the time left for a one-chapter work, whose one chapter is its title", () => {
    expect(continueLine(card, { i: 0, of: 1, share: 0.25 }, t, say)).toBe('bible.minLeft{"min":30}');
    // Never "0 min left", and none at all once read through.
    expect(continueLine(card, { i: 0, of: 1, share: 0.999 }, t, say)).toBe('bible.minLeft{"min":1}');
    expect(continueLine(card, { i: 0, of: 1, share: 1 }, t, say)).toBe('today.minRead{"count":40}');
  });
});

describe("the ways in", () => {
  it("the Library leads to it, first in its list of places", () => {
    // Continue reading's See all led here until the Library was rebuilt (N24) and the book in hand lay open at its head.
    const page = read("app/(app)/reading/page.tsx");
    expect(/const places: \(LibraryPlace \| LibraryBook\)\[\] = \[\s*\{ href: "([^"]+)", labelKey: "([^"]+)"/.exec(page)?.slice(1)).toEqual(["/reading/books", "reading.books.title"]);
  });

  it("You leads to it, first of the reader's own rows", () => {
    const you = read("components/mobile/YouMobile.tsx");
    expect(you).toMatch(/settings\.push\(\{\s*label: t\("reading\.books\.title"\),\s*href: "\/reading\/books",\s*hint: t\("reading\.books\.hint"\),\s*\}\);/);
  });

  it("has its four lines in every language", () => {
    const dir = path.join(ROOT, "lib/i18n/messages");
    for (const f of fs.readdirSync(dir)) {
      const m = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Record<string, string>;
      for (const k of ["reading.books.title", "reading.books.lead", "reading.books.hint", "reading.books.empty"]) {
        expect(m[k], `${f} ${k}`).toBeTruthy();
        expect(m[k], `${f} ${k}`).not.toContain(String.fromCharCode(0x2014));
      }
    }
  });
});
