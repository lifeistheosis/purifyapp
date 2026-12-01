// The Fathers beside the World English Bible (2.0, his word of 2026-12-01:
// "make the commentaries be attached to WEB also not just KJV"). A WEB verse
// carries the notes on the app's verse that Compare's map places it at
// (lib/bible/compare.ts, appVerseOf), the map its highlight and note already
// follow (components/bible/DownloadedVerse.tsx). These hold that every note on
// the New Testament can be reached from the WEB, that the Old Testament's are
// reached wherever the map places the verse surely, and the rule for a mark.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { appVerseOf, type CompareMap } from "@/lib/bible/compare";
import { fathersVerseOf } from "@/lib/bible/fathersOpen";

const ROOT = process.cwd();
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "bibles", "maps", "en-web.json"), "utf8")) as CompareMap;
const COMMENTARY = path.join(ROOT, "data", "bible", "commentary");
const NT = new Set(
  "matthew mark luke john acts romans 1-corinthians 2-corinthians galatians ephesians philippians colossians 1-thessalonians 2-thessalonians 1-timothy 2-timothy titus philemon hebrews james 1-peter 2-peter 1-john 2-john 3-john jude revelation".split(" "),
);

/** Every app verse the Fathers comment on, with whether the WEB's map places a verse of the WEB at it. */
function reach(): { nt: [number, number]; ot: [number, number]; ntMissed: string[] } {
  const nt: [number, number] = [0, 0];
  const ot: [number, number] = [0, 0];
  const ntMissed: string[] = [];
  for (const book of fs.readdirSync(COMMENTARY)) {
    for (const file of fs.readdirSync(path.join(COMMENTARY, book))) {
      const chapter = file.replace(/\.json$/, "");
      const notes = JSON.parse(fs.readFileSync(path.join(COMMENTARY, book, file), "utf8")) as Record<string, unknown[]>;
      const runs = MAP.books[book]?.[chapter] ?? [];
      for (const [v, list] of Object.entries(notes)) {
        if (!list.length) continue;
        const placed = runs.some((r) => Number(v) >= r[0] && Number(v) <= r[1]);
        const tally = NT.has(book) ? nt : ot;
        tally[1] += 1;
        if (placed) tally[0] += 1;
        else if (NT.has(book)) ntMissed.push(`${book} ${chapter}:${v}`);
      }
    }
  }
  return { nt, ot, ntMissed };
}

describe("the Fathers beside the World English Bible", () => {
  const r = reach();

  it("every note on the New Testament stands at a verse of the WEB", () => {
    expect(r.ntMissed).toEqual([]);
    expect(r.nt[1]).toBeGreaterThan(3000);
  });

  it("the Old Testament's stand wherever the map places the verse surely (Daniel 3's song is not in the WEB's chapter)", () => {
    expect(r.ot[0] / r.ot[1]).toBeGreaterThan(0.9);
  });

  it("a WEB verse carries the notes on the app's verse it stands for, in the page's own chapter only", () => {
    const verses = new Set([1, 9]);
    // Revelation 13:1 in the WEB is the app's 13:1, which the Fathers comment on.
    expect(fathersVerseOf(appVerseOf(MAP, "revelation", 13, 13, 1), 13, verses)).toBe(1);
    // A verse the map places in the next chapter carries nothing on this page.
    expect(fathersVerseOf({ chapter: 14, verse: 1 }, 13, verses)).toBeNull();
    // A verse the Fathers do not comment on, and a verse the map does not place.
    expect(fathersVerseOf({ chapter: 13, verse: 2 }, 13, verses)).toBeNull();
    expect(fathersVerseOf(null, 13, verses)).toBeNull();
  });
});
