import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

import { describe, expect, it } from "vitest";

import { getNewTestamentCategories, getOldTestamentCategories } from "@/lib/bible/books";
import { BIBLE_PREPAINT } from "@/lib/bible/firstTime";
import { PROSE_BOOKS, paragraphsIn, proseByDefault } from "../flowDefault";

// Paragraphs by default for the books told as stories (2.1, round 6 item 2, his yes of 2026-12-18). What a
// reader would notice if this broke: the Gospels still a list of lines, the Psalms run together as prose,
// a reader's own choice undone, or a chapter that turns from lines to paragraphs under them as it wakes.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("which books run as paragraphs for a reader who never chose", () => {
  it("is the Law, the histories, the Gospels, Acts and the Epistles, as lib/bible/books.ts files them", () => {
    const prose = new Set(["Pentateuch", "Historical", "Gospels", "Acts", "Pauline Epistles", "Catholic Epistles"]);
    const want = [...getOldTestamentCategories(), ...getNewTestamentCategories()]
      .filter((c) => prose.has(c.label))
      .flatMap((c) => c.books.map((b) => b.slug));
    expect([...PROSE_BOOKS].sort()).toEqual(want.sort());
  });

  it("keeps a verse a line for the poetry: the Psalms, Proverbs, the prophets and Revelation", () => {
    for (const b of ["psalms", "proverbs", "job", "isaiah", "jeremiah", "revelation"]) expect(proseByDefault(b), b).toBe(false);
    for (const b of ["genesis", "matthew", "john", "acts", "romans", "james", "1-kings"]) expect(proseByDefault(b), b).toBe(true);
  });

  it("keeps a reader's own choice, on or off, in every book", () => {
    expect(paragraphsIn(null, "john")).toBe(true);
    expect(paragraphsIn(null, "psalms")).toBe(false);
    expect(paragraphsIn(false, "john")).toBe(false);
    expect(paragraphsIn(true, "psalms")).toBe(true);
    expect(paragraphsIn(null, null)).toBe(false);
  });
});

describe("drawn before the first paint, so nothing turns under the reader", () => {
  function prepaint(stored: Record<string, string>): Record<string, string> {
    const set: Record<string, string> = {};
    const sandbox: Record<string, unknown> = {
      localStorage: { getItem: (k: string) => (k in stored ? stored[k] : null) },
      location: { pathname: "/bible/john/3/" },
      document: { documentElement: { setAttribute: (k: string, v: string) => (set[k] = v) } },
    };
    sandbox.window = sandbox;
    vm.runInNewContext(BIBLE_PREPAINT, sandbox);
    return set;
  }

  it("puts the reader's choice on <html>, and nothing where they never chose", () => {
    expect(prepaint({ "purify.reader.paragraphs": "1" })["data-paragraphs"]).toBe("on");
    expect(prepaint({ "purify.reader.paragraphs": "0" })["data-paragraphs"]).toBe("off");
    expect(prepaint({})).not.toHaveProperty("data-paragraphs");
  });

  it("draws paragraphs from <html> and the book's default in the stylesheet, not from a value read after waking", () => {
    const css = read("app/globals.css");
    expect(css).toContain(`html[data-paragraphs="on"] .reading-flow`);
    expect(css).toContain(`html:not([data-paragraphs]) .reading-flow[data-flow-default="prose"]`);
    expect(css).not.toContain(".reading-paragraphs");
    const reader = read("components/bible/ChapterReader.tsx");
    expect(reader).toContain(`data-flow-default={flowable ? (proseByDefault(book) ? "prose" : "lines") : undefined}`);
    expect(reader).not.toContain("useReadingFlow");
    // The switch says what the page shows, and turning it sets <html> at once.
    expect(read("components/bible/ReaderSettingsMenu.tsx")).toContain("const paragraphs = paragraphsIn(flow.paragraphs, book);");
    expect(read("lib/reader/readingFlow.ts")).toContain(`document.documentElement.setAttribute(PARAGRAPHS_ATTR, on ? "on" : "off");`);
  });
});

// The checker of 122, 2026-12-28: a verse held, or tapped twice, between two of its lines did nothing: inline, its box
// was only as tall as its letters. What each spacing answers is walked by a finger in scripts/export-walk.mjs, 90.
describe("a finger between two lines of a verse", () => {
  it("finds the verse: its words are as tall as their line, and the boxes round them take nothing", () => {
    const css = read("app/globals.css").replace(/\s+/g, " ");
    const row = `.reading-flow[data-flow-default="prose"]) > [id^="v"] > div:first-child > div:first-child`;
    expect(css).toContain(`${row} > p:first-child { padding-block: 0.21em; }`);
    expect(css).toContain(`${row} > p:first-child { padding-block: calc((1lh - 1.26em) / 2 + 1px); }`);
    expect(css).toContain(`${row} { display: contents; }`);
  });
});
