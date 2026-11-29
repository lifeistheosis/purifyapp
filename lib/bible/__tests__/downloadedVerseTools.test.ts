// A downloaded Bible's verses with their own tools (2.0; his note of 2026-11-29 on the World English
// Bible: "the editorial tools dont actually work on here im not sure why", and his yes to the fix).
// Fails on the code before it: the verses were words alone, and no verse of theirs led to the app's.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { appVerseOf, placeIn, type CompareMap } from "@/lib/bible/compare";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const web = JSON.parse(read("data/bibles/maps/en-web.json")) as CompareMap;

describe("a downloaded Bible's verse, back to the app's", () => {
  it("is the app's verse Compare places there, through every psalm of the World English Bible", () => {
    let checked = 0;
    for (const [c, runs] of Object.entries(web.books.psalms ?? {})) {
      for (const run of runs ?? []) {
        for (let v = run[0]; v <= run[1]; v++) {
          const at = placeIn(web, "psalms", Number(c), v);
          if (!at || Math.abs(at.chapter - Number(c)) > 1) continue;
          // The page shows the Bible's chapter under its own number.
          for (let b = at.first; b <= at.last; b++) expect(appVerseOf(web, "psalms", at.chapter, at.chapter, b), `${c}:${v}`).toEqual({ chapter: Number(c), verse: v });
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(2000);
  });

  it("is nothing where the map did not place it", () => {
    expect(appVerseOf(web, "psalms", 46, 46, 999)).toBeNull();
    expect(appVerseOf(web, "not-a-book", 1, 1, 1)).toBeNull();
  });
});

describe("the page", () => {
  it("gives every verse of a downloaded Bible the verse's tools, the World English Bible's Greek too", () => {
    const chapter = read("components/bible/DownloadedChapter.tsx");
    expect(chapter).toContain("<DownloadedVerse");
    expect(chapter).toContain("wordsOpenGreek={false}");
    expect(chapter).toContain("greekOpenerRef={greekOpenerRef}");
    expect(read("components/bible/ChapterScreen.tsx")).toContain("bookName={book.name}");
  });

  it("keeps the highlight and the note on the app's verse, and leaves them out where there is none", () => {
    const verse = read("components/bible/DownloadedVerse.tsx");
    expect(verse).toContain("appVerseOf(map, book, pageChapter, chapter, verse)");
    expect(verse).toContain("useVerseAnnotation(book, target?.chapter ?? 0, target?.verse ?? 0)");
    expect(verse).toMatch(/highlight=\{\s*target\s*\?/);
    expect(verse).toMatch(/onNote=\{\s*target\s*\?/);
    const focus = read("components/bible/VerseFocus.tsx");
    expect(focus).toContain("{highlight ? (");
    expect(focus).toContain("{onNote ? (");
    expect(focus).toContain("{study.length ? (");
  });
});
