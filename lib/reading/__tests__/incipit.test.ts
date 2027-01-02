import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { citedAs } from "@/lib/reading/citedAs";
import { firstLines, linesOf } from "@/lib/reading/chapterLines";
import { incipit, inShort, saidAgain } from "@/lib/reading/incipit";
import { SAINTS } from "@/lib/saints/saints";
import { divisionsOf } from "@/lib/saints/divisions";
import type { WritingContent } from "@/lib/saints/load";
import { partsOf } from "@/lib/saints/parts";

// Every chapter has a name (N24, his photo of The Abgar Documents: twenty bare numbers). A title of its own where the edition
// gives one; else its own first words, as a psalm or a prayer is known by them. Never words of ours.

const DIR = path.join(process.cwd(), "data", "saints");
function text(saint: string, work: string): WritingContent | null {
  const file = path.join(DIR, saint, `${work}.json`);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as WritingContent) : null;
}
const WORKS = SAINTS.flatMap((s) => s.works.map((w) => ({ key: `${s.slug}/${w.slug}`, content: text(s.slug, w.slug) }))).filter((w) => w.content);
const LINES = WORKS.map(({ key, content }) => {
  const { heads, contents } = partsOf(content!.sections, divisionsOf(key, content!), content!.title);
  return { key, content: content!, lines: linesOf(content!.sections, heads, contents) };
});
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

describe("a chapter's name", () => {
  it("is there for every chapter of every work, and no chapter is left out", () => {
    let chapters = 0;
    for (const { key, content, lines } of LINES) {
      const flat = lines.flatMap((l) => ("part" in l ? l.lines : [l]));
      if (content.sections.length > 1) expect(flat.length, key).toBe(content.sections.length);
      for (const l of flat) {
        chapters += 1;
        expect(l.name.trim(), `${key} ${l.n}`).not.toBe("");
        expect(l.minutes, `${key} ${l.n}`).toBeGreaterThan(0);
      }
    }
    expect(chapters).toBeGreaterThan(5000);
  });

  it("is the chapter's own words where it has no title, in their order, and nothing else", () => {
    for (const { key, content, lines } of LINES) {
      for (const l of lines.flatMap((x) => ("part" in x ? x.lines : [x]))) {
        if (!l.said) continue;
        const words = content.sections.find((s) => s.n === l.n)!.paragraphs.find((p) => p.trim())!;
        expect(plain(words), `${key} ${l.n}: ${l.name}`).toContain(plain(l.name));
      }
    }
  });

  it("ends where a clause ends: no dots, no word left hanging", () => {
    const hanging = /(?:,|;|:|…|\.\.\.| (?:and|or|of|the|a|an|to|in|that|which|who))$/i;
    for (const { key, lines } of LINES) {
      for (const l of lines.flatMap((x) => ("part" in x ? x.lines : [x]))) {
        if (l.said) expect(hanging.test(l.name), `${key} ${l.n}: ${l.name}`).toBe(false);
      }
    }
  });
});

describe("the edition's own number", () => {
  it("is not drawn where it only says the chapter's number again, and stands where it says another", () => {
    expect("5. To speak of him".slice(saidAgain("5. To speak of him", 5))).toBe("To speak of him");
    expect("XXI. Now when he".slice(saidAgain("XXI. Now when he", 21))).toBe("Now when he");
    expect(saidAgain("2. Whence then", 5)).toBe(0);
    expect(saidAgain("45-48. And Mary said", 45)).toBe(0);
    expect(saidAgain("To speak of him", 5)).toBe(0);
  });
});

describe("a title too long for a row", () => {
  it("is told by its first clauses, whole words alone", () => {
    const long = "That it was fitting for the Word to become man, and that He did not come before, nor by another, but when it was the time for it, and for all";
    const short = inShort(long);
    expect(short.length).toBeLessThan(long.length);
    expect(long.startsWith(short)).toBe(true);
    expect(short.endsWith("…")).toBe(false);
  });
  it("is nothing but itself where it fits", () => {
    expect(inShort("The Fitting Beginning")).toBe("The Fitting Beginning");
  });
});

describe("a book's first chapters", () => {
  it("are five with the way to all, or all of them where they are six; none for a work of one part", () => {
    const of = (n: number) => Array.from({ length: n }, (_, i) => ({ n: i + 1, name: `Part ${i + 1}`, minutes: 1 }));
    expect(firstLines(of(1))).toEqual([]);
    expect(firstLines(of(6))).toHaveLength(6);
    expect(firstLines(of(7))).toHaveLength(5);
  });
  it("names a chapter from its own first words", () => {
    expect(incipit("And in those days went out a decree. And all went to be taxed.", 88)).toMatch(/^And in those days went out a decree/);
  });
});

describe("what a copy carries", () => {
  it("names the work and where the part is from, each once", () => {
    expect(citedAs("St. Andrew", "The First-Called", "The first to follow", "John 1:35-42 (KJV)")).toBe("St. Andrew, The First-Called, The first to follow, John 1:35-42 (KJV)");
    expect(citedAs("St. Ambrose of Milan", "On the Mysteries", "Chapter I", "St. Ambrose, On the Mysteries 1, tr. H. de Romestin (NPNF II 10, 1896)")).toBe("St. Ambrose, On the Mysteries 1, tr. H. de Romestin (NPNF II 10, 1896)");
    expect(citedAs("St. Luke", "The Life of St. Luke", "Luke 1:1-4", "Luke 1:1-4 (King James Version)")).toBe("St. Luke, The Life of St. Luke, Luke 1:1-4 (King James Version)");
  });
});
