// The words on the reading room's posters (lib/reading/coverText.ts), for
// every book in the room at every size a poster is drawn.
//
// What a reader would notice if this broke: a title cut short with three
// dots, a word running off the poster, "St." at the end of a line with the
// name on the next, a line holding only "on" or "and", an author's name
// running into the title, or a title reworded on its cover.

import { describe, expect, it, vi } from "vitest";

import { allShelves } from "@/lib/councils/books";
import { buildRoom } from "@/lib/reading/cards";
import { GEOMETRY, SIZES, coverWords, emWidth, type CoverSize } from "@/lib/reading/coverText";

const NBSP = String.fromCharCode(0xa0);
const cards = buildRoom(false).cards;
/** The sizes the reading room draws: a row, the search's grid, the book held up, and a saint's Writings. */
const ROOM_SIZES: CoverSize[] = ["row", "grid", "hero", "sm"];
/** The short small words a line may not hold alone between others. */
const SMALL = /^(?:a|an|the|of|and|or|on|in|to|for|with|from|at|by|as|into|unto|upon|our|his|her|its)$/i;

const every = () =>
  cards.flatMap((c) =>
    ROOM_SIZES.map((size) => ({
      c,
      size,
      w: coverWords({ title: c.title, author: c.author ?? "Anonymous", size, picture: Boolean(c.cover) }),
    })),
  );

describe("the posters' words", () => {
  it("fit every book on a council's shelf, on the shelf and held up on its own page, whole", () => {
    // A council's books are drawn by its shelf (components/councils/CouncilShelf.tsx, the grid) and
    // each held up on its own page (CouncilBookHeader.tsx, the hero), in the website and in the apps.
    // St. Agatho's Letter, with the letter of his synod, was cut at its fourth line on its shelf (the
    // gate's confirm run, 2026-11-12, /reading/councils/third-constantinople/).
    const books = [false, true].flatMap((native) => allShelves(native, () => "").flatMap(({ books }) => books));
    expect(books.length).toBeGreaterThan(20);
    const cut = books.flatMap((b) =>
      (["grid", "hero"] as CoverSize[])
        .filter((size) => coverWords({ title: b.title, author: b.author ?? "Anonymous", size, picture: Boolean(b.cover) }).clamp !== null)
        .map((size) => `${size}: ${b.title}`),
    );
    expect(cut).toEqual([]);
    // Whole, and set no smaller than it must be: the steps under the room's own are its alone.
    const agatho = books.find((b) => b.title.startsWith("The Letter of St. Agatho"));
    expect(agatho).toBeTruthy();
    const w = coverWords({ title: agatho!.title, author: agatho!.author, size: "grid", picture: Boolean(agatho!.cover) });
    expect(w.titleLines.join(" ").split(NBSP).join(" ").replace(/- /g, "-")).toBe(agatho!.title);
    expect(w.titleFit).toBeGreaterThanOrEqual(0.58);
    for (const { w: other } of every()) expect(other.titleFit).toBeGreaterThanOrEqual(0.7);
  });

  it("fit every book in the room at every size, whole, with no line cut", () => {
    const cut = every()
      .filter(({ w }) => w.clamp !== null)
      .map(({ c, size }) => `${size}: ${c.title}`);
    expect(cut).toEqual([]);
  });

  it("are the book's own title and author, only held together where a line may not end", () => {
    for (const { c, size, w } of every()) {
      expect(w.title.split(NBSP).join(" "), `${size}: ${c.title}`).toBe(c.title);
      expect(w.titleLines.join(" ").split(NBSP).join(" ").replace(/- /g, "-"), `${size}: ${c.title}`).toBe(c.title);
      if (size !== "sm") expect(w.author?.split(NBSP).join(" "), `${size}: ${c.title}`).toBe(c.author ?? "Anonymous");
    }
  });

  it("never end a line on St., nor leave a small word on a line of its own between others", () => {
    for (const { c, size, w } of every()) {
      for (const lines of [w.titleLines, w.authorLines]) {
        lines.slice(0, -1).forEach((line) => {
          const words = line.split(/[  ]/);
          expect(words[words.length - 1], `${size}: ${c.title}: "${line}"`).not.toMatch(/^(?:St|S)\.$/);
        });
        lines.slice(1, -1).forEach((line) => {
          expect(line.split(/[  ]/).every((x) => SMALL.test(x)), `${size}: ${c.title}: "${line}"`).toBe(false);
        });
      }
    }
  });

  it("keep a title near its full size in a row and on a book's page, and an author on three lines at most", () => {
    for (const { c, size, w } of every()) {
      if (size === "row") expect(w.titleFit, `${size}: ${c.title}`).toBeGreaterThanOrEqual(0.7);
      if (size === "hero") expect(w.titleFit, `${size}: ${c.title}`).toBeGreaterThanOrEqual(0.82);
      expect(w.authorLines.length, `${size}: ${c.author}`).toBeLessThanOrEqual(3);
    }
  });

  it("fit each title to its narrowest poster: every run between breaks fits its line", () => {
    for (const { c, size, w } of every()) {
      const { min, scale } = SIZES[size];
      const g = GEOMETRY[scale];
      const px = (g.title[0] + (g.title[1] * min) / 100) * w.titleFit * (c.cover ? 1 : g.alone);
      const measure = (min * (100 - 2 * g.padX)) / 100 / px;
      for (const line of w.titleLines) expect(emWidth(line, "serif"), `${size}: "${line}"`).toBeLessThanOrEqual(measure);
    }
  });

  it("set the small words down with the word they belong to", () => {
    const john = coverWords({ title: "Homilies on the Gospel of John", author: "St. John Chrysostom", size: "row" });
    expect(john.title).toContain(`of${NBSP}John`);
    expect(john.titleLines[john.titleLines.length - 1]).toBe(`of${NBSP}John`);
    const ignatius = coverWords({ title: "Epistle to the Romans", author: "St. Ignatius of Antioch", size: "row" });
    expect(ignatius.author).toContain(`St.${NBSP}Ignatius`);
    expect(ignatius.authorLines).toEqual([`St.${NBSP}Ignatius`, `of${NBSP}Antioch`]);
  });

  // Build 103 note 6: "going back from a book to the library has a lag
  // delay". Each of the room's covers set its words afresh on every drawing,
  // about a quarter of a second of Back at a phone's speed. Each cover's
  // words are now set once and kept.
  it("are set once for each cover, and given again whole", () => {
    const ask = { title: "Homilies on the Gospel of John", author: "St. John Chrysostom", size: "row" as const, picture: true };
    const kept = coverWords(ask);
    expect(coverWords({ ...ask })).toBe(kept);
    expect(Object.isFrozen(kept) && Object.isFrozen(kept.titleLines) && Object.isFrozen(kept.authorLines)).toBe(true);
  });

  it("kept, are the words each cover would be set afresh, whatever was set before it", async () => {
    const mine = every();
    // A fresh copy of the module, with nothing kept, sets every cover after its neighbours with
    // another picture, another author and another size, so a key that missed one of them would
    // give back the neighbour's words.
    vi.resetModules();
    const fresh = (await import("@/lib/reading/coverText")).coverWords;
    const other: Record<CoverSize, CoverSize> = { row: "grid", grid: "hero", hero: "sm", sm: "row" } as Record<CoverSize, CoverSize>;
    for (const { c, size, w } of [...mine].reverse()) {
      const author = c.author ?? "Anonymous";
      fresh({ title: c.title, author, size, picture: !c.cover });
      fresh({ title: c.title, author: null, size, picture: Boolean(c.cover) });
      fresh({ title: c.title, author, size: other[size], picture: Boolean(c.cover) });
      expect(fresh({ title: c.title, author, size, picture: Boolean(c.cover) }), `${c.title}, ${size}`).toEqual(w);
    }
  });
});
