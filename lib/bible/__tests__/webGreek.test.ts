// The Greek beside the World English Bible (2.0; his word of 2026-11-29: "add
// interlinear greek to the WEB bible version (OT and NT)"; the plan is
// docs/plans/v2.0/web-interlinear.md, the files lib/bible/webGreek.ts).
//
// What a reader would notice if this broke: the Greek of one verse beside
// another (the WEB's Psalm 51 is the Septuagint's 50, its Jeremiah 37 the
// Septuagint's 44), a chapter with Greek beside some verses and not others, an
// English word that lights a Greek word it does not render, a word that looks
// linked and opens nothing, or the Interlinear switch over a Bible it changes
// nothing in (as it was over every downloaded Bible in 1.9).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { BOOKS } from "@/lib/bible/books";
import { interlinearState } from "@/lib/bible/chapterExtras";
import {
  appVerseOf,
  evenLinks,
  FUNCTION_WORDS,
  normWord,
  UNLINKED_NUMBERS,
  webWordParts,
  webWords,
  type WebGreekBook,
} from "@/lib/bible/webGreek";
import { webGreekFile, webGreekFiles } from "@/lib/bible/webGreekFiles";
import { interlinearOffered, webGreekBook, webGreekBooks, webGreekChapter } from "@/lib/bible/webGreekIndex";
import { englishOccurrences, greekOccurrences } from "@/lib/bible/wordAlign";

const ROOT = process.cwd();
const json = <T,>(file: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8")) as T;

type WebFile = { chapters: [number | string, string][][] };
type Chapter = { verses: { n: number; text: string; tokens?: { w: string; s?: string }[] }[] };

const web = (book: string) => json<WebFile>(`public/bibles/en-web/${book}.json`);
const greekFile = (book: string): WebGreekBook => json<WebGreekBook>(`data/bible/web-greek/${book}.json`);
const original = (book: string, chapter: number) => json<Chapter>(`data/bible/original/${book}/${chapter}.json`);
const testament = new Map(BOOKS.map((b) => [b.slug, b.testament]));

describe("the WEB's words as the page draws them", () => {
  it("give every verse back exactly, word and space", () => {
    for (const b of BOOKS) {
      const file = fs.existsSync(path.join(ROOT, `public/bibles/en-web/${b.slug}.json`)) ? web(b.slug) : null;
      for (const verses of file?.chapters ?? []) {
        for (const [, text] of verses) expect(webWordParts(text).map((p) => p.word + p.after).join("")).toBe(text);
      }
    }
  });

  it("part two words the WEB sets with a dash and no space", () => {
    // Mark 2:10: "...to forgive sins”—he said to the paralytic—"
    const words = webWords("to forgive sins”—he said to the paralytic—");
    expect(words).toEqual(["to", "forgive", "sins”—", "he", "said", "to", "the", "paralytic—"]);
  });
});

describe("the places, held to their sources", () => {
  it("are listed in the index as the files hold them", () => {
    for (const book of webGreekBooks()) {
      expect(Object.keys(greekFile(book).chapters).map(Number)).toEqual(json<{ books: Record<string, number[]> }>("data/bible/web-greek/index.json").books[book]);
    }
    expect(webGreekFiles().map((f) => f.file).sort()).toEqual(webGreekBooks().map((b) => `${b}.json`).sort());
  });

  it("place every verse of a chapter, one for one, at a verse of the app whose chapter has its Greek", async () => {
    const shown = new Map<string, Promise<string>>();
    for (const book of webGreekBooks()) {
      const file = greekFile(book);
      const verses = web(book).chapters;
      for (const [c, chapter] of Object.entries(file.chapters)) {
        const numbered = verses[Number(c) - 1].filter(([n]) => typeof n === "number").map(([n]) => n as number);
        const used = new Set<string>();
        for (const v of numbered) {
          const at = appVerseOf(chapter, v);
          expect(at, `${book} ${c}:${v} has no place`).not.toBeNull();
          const key = `${at![0]}:${at![1]}`;
          expect(used.has(key), `${book} ${c}:${v} shares ${key}`).toBe(false);
          used.add(key);
          const english = json<Chapter>(`data/bible/${book}/${at![0]}.json`).verses.map((x) => x.n);
          expect(english, `${book} ${c}:${v} at ${key}`).toContain(at![1]);
          const k = `${book}/${at![0]}`;
          if (!shown.has(k)) shown.set(k, interlinearState(book, at![0]));
          expect(await shown.get(k), `${book} ${at![0]}`).toBe("shown");
        }
        // Runs cover the chapter's verses and nothing else.
        const covered = chapter.at.reduce((n, [first, last]) => n + (last - first + 1), 0);
        expect(covered, `${book} ${c}`).toBe(numbered.length);
      }
    }
  }, 120_000);

  it("give the whole New Testament its Greek, and most of the Old", () => {
    let nt = 0;
    let ot = 0;
    for (const book of webGreekBooks()) {
      const n = Object.keys(greekFile(book).chapters).length;
      if (testament.get(book) === "NT") nt += n;
      else ot += n;
    }
    expect(nt).toBe(260);
    expect(ot).toBeGreaterThanOrEqual(650);
  });

  it("keep the known places", () => {
    expect(greekFile("john").chapters["1"].at).toEqual([[1, 51, 1, 1]]);
    // The doxology, where the Majority Text sets it.
    expect(greekFile("romans").chapters["14"].at).toEqual([[1, 23, 14, 1], [24, 26, 16, 25]]);
    // The Psalms numbered as the Hebrew: the WEB's 51 is the Septuagint's 50, its 23 the 22.
    expect(appVerseOf(greekFile("psalms").chapters["51"], 1)).toEqual([50, 1]);
    expect(appVerseOf(greekFile("psalms").chapters["23"], 1)).toEqual([22, 1]);
    // Jeremiah in the Hebrew order beside the Septuagint's.
    expect(appVerseOf(greekFile("jeremiah").chapters["37"], 1)).toEqual([44, 1]);
    expect(appVerseOf(greekFile("jeremiah").chapters["45"], 1)).toEqual([51, 31]);
    // Where the Compare map places a verse twice, the chapter has no Greek rather than a guess.
    expect(webGreekChapter("psalms", 13)).toBe(false);
    expect(webGreekChapter("genesis", 5)).toBe(false);
    // Books without: the Greek has none (Ezra), or the map leaves the book out (Proverbs).
    expect(webGreekBook("ezra")).toBe(false);
    expect(webGreekBook("proverbs")).toBe(false);
  });
});

describe("the word links", () => {
  it("stand only in the New Testament, one for each word as the page draws it", () => {
    for (const book of webGreekBooks()) {
      const file = greekFile(book);
      const verses = web(book).chapters;
      for (const [c, chapter] of Object.entries(file.chapters)) {
        if (testament.get(book) !== "NT") {
          expect(chapter.links, `${book} ${c}`).toBeUndefined();
          continue;
        }
        for (const [v, links] of Object.entries(chapter.links ?? {})) {
          const text = verses[Number(c) - 1].find(([n]) => String(n) === v)?.[1];
          expect(text, `${book} ${c}:${v}`).toBeDefined();
          expect(links.length, `${book} ${c}:${v}`).toBe(webWords(text!).length);
        }
      }
    }
  });

  it("light only a Greek word of the verse, never a small word, never καί, the article, εἰς or ἐν, and only where the counts agree", () => {
    let linked = 0;
    for (const book of webGreekBooks()) {
      if (testament.get(book) !== "NT") continue;
      const file = greekFile(book);
      const verses = web(book).chapters;
      for (const [c, chapter] of Object.entries(file.chapters)) {
        for (const [v, links] of Object.entries(chapter.links ?? {})) {
          const words = webWords(verses[Number(c) - 1].find(([n]) => String(n) === v)![1]);
          const [ac, av] = appVerseOf(chapter, Number(v))!;
          const greek = original(book, ac).verses.find((x) => x.n === av)?.tokens ?? [];
          const numbers = new Set(greek.map((g) => g.s));
          links.forEach((s, k) => {
            if (!s) return;
            linked += 1;
            const where = `${book} ${c}:${v} "${words[k]}"`;
            expect(numbers.has(String(s)), where).toBe(true);
            expect(FUNCTION_WORDS.has(normWord(words[k])), where).toBe(false);
            expect(UNLINKED_NUMBERS.has(s), where).toBe(false);
          });
          expect(evenLinks(links, greek.map((g) => g.s)), `${book} ${c}:${v}`).toEqual(links);
        }
      }
    }
    expect(linked).toBeGreaterThan(45_000);
  });

  it("were checked by hand, 300 at random, and pass the bar of 97%", () => {
    type Check = { checked: number; right: number; entries: { at: string; word: number; s: number; right: boolean }[] };
    const check = json<Check>("data/bible/web-greek/check.json");
    expect(check.entries.length).toBe(300);
    expect(check.checked).toBe(check.entries.length);
    expect(check.entries.filter((e) => e.right).length).toBe(check.right);
    expect(check.right / check.checked).toBeGreaterThanOrEqual(0.97);
    // Every link checked is still the data's: a rebuild that moves one is checked again.
    for (const e of check.entries) {
      const [book, ref] = e.at.split(" ");
      const [c, v] = ref.split(":");
      expect(greekFile(book).chapters[c]?.links?.[v]?.[e.word], e.at).toBe(e.s);
    }
  });
});

describe("the files", () => {
  it("are served by name, and only by a book's name", async () => {
    expect((await webGreekFile("john.json"))?.book).toBe("john");
    expect(await webGreekFile("proverbs.json")).toBeNull();
    expect(await webGreekFile("../index.json")).toBeNull();
  });
});

describe("the Interlinear switch", () => {
  it("is offered over the English where the page says, over the WEB where its book has the Greek, and over no other Bible", () => {
    expect(interlinearOffered(true, null, "john")).toBe(true);
    expect(interlinearOffered(false, null, "john")).toBe(false);
    expect(interlinearOffered(true, "ru-synodal", "john")).toBe(false);
    expect(interlinearOffered(true, "grc-lxx-patriarchal", "genesis")).toBe(false);
    expect(interlinearOffered(false, "en-web", "john")).toBe(true);
    expect(interlinearOffered(true, "en-web", "ezra")).toBe(false);
  });

  it("is asked of that rule by the computer's toolbar and the phone's sheets alike", () => {
    // 1.9 drew it from the English chapter alone, over whatever Bible the page showed.
    const screen = fs.readFileSync(path.join(ROOT, "components/bible/ChapterScreen.tsx"), "utf8");
    expect(screen).toContain("interlinearOffered(showInterlinear");
    expect(screen).toContain("{greekOffered && <InterlinearToggle />}");
    expect(screen).not.toContain("{showInterlinear && <InterlinearToggle />}");
    const phone = fs.readFileSync(path.join(ROOT, "components/bible/MobileReaderActions.tsx"), "utf8");
    expect(phone).toContain("interlinearOffered(showInterlinear");
    expect(phone).not.toContain("showInterlinear={showInterlinear}");
  });
});

describe("which occurrence a word is", () => {
  it("counts the Greek word by word and the English by runs, as the reader lights them", () => {
    expect(greekOccurrences([{ w: "ὁ", s: "3588" }, { w: "Λόγος", s: "3056" }, { w: "," }, { w: "Λόγος", s: "3056" }])).toEqual([0, 0, -1, 1]);
    expect(englishOccurrences([{ w: "the", s: "3056" }, { w: "Word", s: "3056" }, { w: "and" }, { w: "Word", s: "3056" }])).toEqual([0, 0, -1, 1]);
  });

  it("leaves out a number the English and the Greek do not hold the same number of times", () => {
    // Acts 2:4's two "speak" for one λαλεῖν: the second lit the first's Greek in the first check.
    expect(evenLinks([2980, 0, 2980], ["2980", "669"])).toEqual([0, 0, 0]);
    expect(evenLinks([2980, 2980, 0], ["2980"])).toEqual([2980, 2980, 0]);
  });
});
