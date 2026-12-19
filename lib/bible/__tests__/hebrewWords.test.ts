import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { hebrewWords } from "../hebrewWords";
import { strongsHebrewAll } from "../strongs";

// A Hebrew word tapped shows its meaning (2.1, his word of 2026-12-18 and his yes of 2026-12-19 to the
// word list's licence). What a reader would notice if this broke: a word opening another word's meaning,
// one shifted along the verse, or a verse whose words open nothing though it was marked.

const DATA = path.join(process.cwd(), "data", "bible");
const books = fs.readdirSync(path.join(DATA, "hebrew-strongs")).filter((f) => f.endsWith(".json"));

describe("each word of the Hebrew and its number", () => {
  it("marks every book of the Hebrew, and nearly every verse", () => {
    expect(books.length).toBe(fs.readdirSync(path.join(DATA, "hebrew")).filter((f) => f.endsWith(".json")).length);
    let all = 0;
    let marked = 0;
    for (const f of books) {
      const file = JSON.parse(fs.readFileSync(path.join(DATA, "hebrew-strongs", f), "utf8")) as { chapters: [number, string][][] };
      for (const c of file.chapters) for (const [, n] of c) (all++, n && marked++);
    }
    expect(marked / all).toBeGreaterThan(0.999);
  });

  it("counts the reader's words as the numbers were counted, on every marked verse", () => {
    for (const f of books) {
      const text = JSON.parse(fs.readFileSync(path.join(DATA, "hebrew", f), "utf8")) as { chapters: [number, string][][] };
      const nums = JSON.parse(fs.readFileSync(path.join(DATA, "hebrew-strongs", f), "utf8")) as { chapters: [number, string][][] };
      text.chapters.forEach((c, ci) =>
        c.forEach(([v, words], vi) => {
          const [nv, n] = nums.chapters[ci][vi];
          expect(nv, `${f} ${ci + 1}:${v}`).toBe(v);
          if (!n) return;
          expect(hebrewWords(words).filter((w) => w.counted).length, `${f} ${ci + 1}:${v}`).toBe(n.split(" ").length);
        }),
      );
    }
  });

  it("opens the right word: Genesis 1:1 word by word", () => {
    const text = JSON.parse(fs.readFileSync(path.join(DATA, "hebrew", "genesis.json"), "utf8")).chapters[0][0][1] as string;
    const n = (JSON.parse(fs.readFileSync(path.join(DATA, "hebrew-strongs", "genesis.json"), "utf8")).chapters[0][0][1] as string).split(" ");
    const lex = strongsHebrewAll();
    expect(hebrewWords(text).filter((w) => w.counted).length).toBe(n.length);
    // In the beginning (7225) God (430) created (1254) the heavens (8064) and the earth (776); 853 marks the object.
    expect(n).toEqual(["7225", "1254", "430", "853", "8064", "853", "776"]);
    expect(lex.H7225.d).toMatch(/^the first/);
    expect(lex.H1254.d).toMatch(/to create/);
    expect(lex.H430.d).toMatch(/supreme God/);
    expect(lex.H776.d).toMatch(/^the earth/);
  });

  it("keeps only Strong's own words in the dictionary, never the Theological Wordbook's numbers or another lexicon's outline", () => {
    const lex = strongsHebrewAll();
    expect(Object.keys(lex).length).toBe(8674);
    const raw = fs.readFileSync(path.join(process.cwd(), "lib", "bible", "strongs-hebrew.json"), "utf8");
    expect(raw).not.toMatch(/gloss=|TWOT|"1a\)|\b1a\) /);
  });
});
