import { describe, expect, it } from "vitest";

import { onPhone } from "../onPhone";

const entries = (things: Record<string, unknown>): [string, string][] => Object.entries(things).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]);
const ms = (day: string) => Date.parse(`${day}T12:00:00`);
const star = (book: string, chapter: number, verse: number, day: string) => ({ id: `${book}${chapter}${verse}`, kind: "bible-verse", book, bookName: book, chapter, verse, label: `${book} ${chapter}:${verse}`, addedAt: ms(day) });
const mark = (id: string, day: string, note?: string) => ({ id, s: 0, e: 4, q: "Here", color: "gold", at: `${day}T12:00:00Z`, ...(note ? { note } : {}) });

describe("what the phone keeps of a reader's 2026", () => {
  it("counts each verse once, starred or marked, and only those of the year", () => {
    const { kept, verses } = onPhone(
      entries({
        "purify:bookmarks": [star("john", 1, 5, "2026-11-02"), star("psalms", 50, 10, "2026-07-01"), star("luke", 2, 14, "2027-02-01")],
        "purify:bible:john:1:5": { highlighted: true, color: "gold", hlAt: "2026-11-02T12:00:00Z" },
        // Marked before Purify wrote the day down: that was in 2026.
        "purify:bible:romans:8:39": { highlighted: true },
        "purify:bible:mark:1:1": { highlighted: true, hlAt: "2027-01-20T12:00:00Z" },
        "purify:bible:last": { book: "john", chapter: 3 },
      }),
    );
    expect(kept).toEqual({ verses: 3, marks: 0, notes: 0, saints: 0 });
    // Starred and marked says most, then starred, then marked.
    expect(verses.map((v) => `${v.book} ${v.chapter}:${v.verse}`)).toEqual(["john 1:5", "psalms 50:10", "romans 8:39"]);
  });

  it("counts passages, saints and notes, and leaves out what was saved from the shop", () => {
    const { kept } = onPhone(
      entries({
        "purify:bookmarks": [
          { id: "a", kind: "saint", saintSlug: "mary-of-egypt", label: "", addedAt: ms("2026-09-01") },
          { id: "b", kind: "product", productSlug: "icon", label: "", addedAt: ms("2026-09-01") },
          { id: "c", kind: "writing-section", saintSlug: "a", workSlug: "b", sectionN: 1, label: "", addedAt: ms("2026-09-01") },
        ],
        "purify:saint:athanasius-the-great:on-the-incarnation:2:3": { highlighted: true, note: "Theirs", at: "2026-10-20T12:00:00Z", marks: [mark("x", "2026-10-21", "Theirs"), mark("y", "2027-03-01", "Theirs")] },
        "purify:text:council:first-nicaea:canons:1:1": { marks: [mark("z", "2026-12-01")] },
        "purify:bible:john:1:1": { note: "Theirs", noteAt: "2026-12-24T12:00:00Z" },
        "purify:bible:john:1:2": { note: "Theirs", noteAt: "2027-01-24T12:00:00Z" },
        "purify:journal": [
          { id: "1", kind: "free", body: "Theirs", createdAt: "2026-11-15T12:00:00Z" },
          { id: "2", kind: "free", body: "Theirs", createdAt: "2026-11-15T12:00:00Z", deletedAt: "2026-11-16T12:00:00Z" },
          { id: "3", kind: "free", body: "Theirs", createdAt: "2027-04-15T12:00:00Z" },
        ],
      }),
    );
    // A section, a paragraph, and words marked in two texts. Notes: a paragraph's, a mark's, a verse's, a day's.
    expect(kept).toEqual({ verses: 0, marks: 4, notes: 4, saints: 1 });
  });

  it("tells a book read to its end when it was last open in the year, and never guesses the day", () => {
    const { works } = onPhone(
      entries({
        "purify:read-to-end": { councils: ["first-nicaea"], works: ["a/one", "a/two", "a/three"] },
        "purify:reading-progress": { "a/one": { n: 1, i: 0, of: 1, at: ms("2026-08-08") }, "a/two": { n: 1, i: 0, of: 1, at: ms("2027-01-05") } },
      }),
    );
    expect(works).toEqual([{ key: "a/one", day: "2026-08-08" }]);
  });

  it("is not stopped by an entry it cannot read", () => {
    const none = { kept: { verses: 0, marks: 0, notes: 0, saints: 0 }, verses: [], works: [] };
    expect(onPhone([])).toEqual(none);
    expect(onPhone(entries({ "purify:bookmarks": "{broken", "purify:journal": "null", "purify:bible:john:1:1": "[", "purify:read-to-end": "7", "purify:reading-progress": "x" }))).toEqual(none);
  });
});
