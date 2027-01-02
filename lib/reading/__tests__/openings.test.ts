// The words on the Library's open book (N24): each is the book's own, letter
// for letter, whole sentences, at the place it names, and short enough to
// stand on the page without being cut. What a reader would notice if this
// broke: a page that quotes what the book does not say, or a blank page.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ENTRIES, type WorkKey } from "@/lib/reading/entries";
import { OPENINGS } from "@/lib/reading/openings";
import { PAGE_WORDS } from "@/lib/reading/pageWords";

const ROOT = path.resolve(__dirname, "..", "..", "..");
type Section = { n: number; voice?: string; paragraphs: string[] };
const work = (key: string) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", "saints", `${key}.json`), "utf8")) as { sections: Section[] };

const ALL = Object.entries(OPENINGS) as [WorkKey, NonNullable<(typeof OPENINGS)[WorkKey]>][];
const FEATURED = (Object.keys(ENTRIES) as WorkKey[]).filter((k) => ENTRIES[k].featured && !ENTRIES[k].sameAs);

describe("the open book's words", () => {
  it("stand for every book that may lie open at the head of the Library, and for no other", () => {
    expect(ALL.map(([k]) => k).sort()).toEqual([...FEATURED].sort());
  });

  it.each(ALL)("%s: the book's own words, whole sentences of the place they name", (key, { n, i, words }) => {
    const section = work(key).sections.find((s) => s.n === n);
    expect(section, `section ${n}`).toBeTruthy();
    const text = section!.paragraphs[i];
    const at = text.indexOf(words);
    expect(at, "letter for letter").toBeGreaterThanOrEqual(0);
    // It begins where a sentence begins, or a saint's own words inside one, and ends where one ends.
    expect(text.slice(0, at).trim()).toMatch(/^$|[.!?]["'”’)\]]*$|[,:] [“"]$|^\d+\.$/);
    expect(words).toMatch(/^["“'‘]?\p{Lu}/u);
    expect(words).toMatch(/[.!?]["”’]?$/);
    // Purify's own prose never stands as a book's words, but in a life the app retells and says so.
    if (section!.voice === "purify") expect(ENTRIES[key].form).toBe("retelling");
    expect(words.length, "fits the page").toBeLessThanOrEqual(PAGE_WORDS + 10);
    expect(words).not.toMatch(/…|\.\.\./);
  });
});
