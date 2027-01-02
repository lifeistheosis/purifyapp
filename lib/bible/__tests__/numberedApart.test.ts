// The chapters numbered apart (2.0): made from the KJV-to-Septuagint map, held to it here, and used to
// keep the Fathers' rail off a Hebrew-numbered Bible's chapter where its verses stand elsewhere
// (suggestions.md, item 29: the World English Bible's Psalm 51 showed the notes on Psalm 51 of the
// Septuagint, "Have mercy on me" being its Psalm 50).
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import MAP from "@/data/bible/kjv-to-lxx.json";
import { NUMBERED_APART, numberedApart } from "@/lib/bible/numberedApart";

const code = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

describe("chapters numbered apart from the app's", () => {
  it("are exactly the map's chapters with a verse moved or missing", () => {
    const books = (MAP as { books: Record<string, { moved: Record<string, string>; missing: string[] }> }).books;
    const want: Record<string, number[]> = {};
    for (const [book, m] of Object.entries(books)) {
      const chapters = [...new Set([...Object.keys(m.moved), ...m.missing].map((k) => Number(k.split(":")[0])))].sort((a, b) => a - b);
      if (chapters.length) want[book] = chapters;
    }
    expect(NUMBERED_APART).toEqual(want);
  });

  it("knows the Psalms are apart where the numbers part, and Genesis 1 is not", () => {
    expect(numberedApart("psalms", 51)).toBe(true);
    expect(numberedApart("psalms", 23)).toBe(true);
    expect(numberedApart("genesis", 1)).toBe(false);
    expect(numberedApart("john", 1)).toBe(false);
  });

  it("keeps the rail off a Hebrew-numbered Bible's chapter numbered apart, and nowhere else", () => {
    const screen = code("components/bible/ChapterScreen.tsx");
    expect(screen).toContain('const railShown = downloaded?.bible.psalms === "hebrew" && numberedApart(slug, chapter) ? null : fathers;');
    // The page draws the rail, and sets its columns, only through that.
    expect(screen).toContain("{railShown ? (");
    expect(screen).toContain('railShown && "lg:grid ');
    expect(screen).not.toMatch(/\{rail \?|[(\s!]rail && /);
  });
});
