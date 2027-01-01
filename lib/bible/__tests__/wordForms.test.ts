// A tapped word opens its Greek, and only a word that opens one says so (2.1, his N60: "tap a word to
// see its meaning, plus the Greek"). Before it, 15.7% of the New Testament's words opened nothing, and
// every word of the card was underlined as if it did. And a finger on a word stays that verse's own.
//
// vitest runs in node with no DOM here, so the screens are read as source, as the house's other guards do.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { unpackInterlinear } from "@/lib/bible/interlinearPack";
import { greekOf, taggedIndex, wordsThatOpen, type GreekToken, type Tagged } from "@/lib/bible/wordAlign";
import { formNumber } from "@/lib/bible/wordForms";

const ROOT = path.resolve(__dirname, "../../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
type Verse = { n: number; text: string; tokens?: (Tagged & GreekToken)[] };
const verses = (p: string): Verse[] => JSON.parse(read(p)).verses;

/** A verse as the card holds it: its words, their numbers and the Greek. */
function verse(book: string, chapter: number, n: number) {
  const at = (dir: string) => verses(`data/bible/${dir}${book}/${chapter}.json`).find((v) => v.n === n)!;
  const words = at("").text.trim().split(/\s+/);
  return { words, tags: at("english-tagged/").tokens ?? [], greek: at("original/").tokens ?? [] };
}
/** The Greek a word opens, by the word itself and which of its like it is. */
function opens(v: ReturnType<typeof verse>, word: string, nth = 0): string | null {
  const i = v.words.flatMap((w, k) => (w.replace(/[^\p{L}]/gu, "").toLowerCase() === word ? [k] : []))[nth];
  const k = taggedIndex(v.words, v.tags, i);
  const g = k === null ? null : greekOf(v.tags, v.greek, k);
  return g === null ? null : v.greek[g].w.normalize("NFC");
}

describe("a word by the number of its form", () => {
  it("John 1:1: each was opens its own ἦν", () => {
    const v = verse("john", 1, 1);
    expect([opens(v, "was"), opens(v, "was", 2)]).toEqual(["ἦν", "ἦν"]);
  });

  it("Matthew 5:11: are, you and say open ἐστε, ὑμᾶς and εἴπωσιν", () => {
    const v = verse("matthew", 5, 11);
    expect(["are", "you", "say"].map((w) => opens(v, w))).toEqual(["ἐστε", "ὑμᾶς", "εἴπωσιν"].map((w) => w.normalize("NFC")));
  });

  it("John 6:26: I say opens λέγω, and not the εἶπεν before it", () => {
    expect(opens(verse("john", 6, 26), "say")).toBe("λέγω".normalize("NFC"));
  });

  it("gives a form its own number, and a word with none the dictionary's", () => {
    expect(formNumber({ w: "ἡμῶν", s: "1473", p: "P-1GP" })).toBe("2257");
    expect(formNumber({ w: "ἐγώ", s: "1473", p: "P-1NS" })).toBe("1473");
    expect(formNumber({ w: "ἦσαν", s: "1510", p: "V-IAI-3P" })).toBe("2258");
    expect(formNumber({ w: "Λόγος", s: "3056", p: "N-NSM" })).toBe("3056");
    expect(formNumber({ w: "οὐ", s: "3756", p: "PRT-N" }, { s: "3361" })).toBe("3364");
    expect(formNumber({ w: "." })).toBeUndefined();
  });

  it("leaves the Old Testament as it was: its English is numbered from the Greek beside it", () => {
    const tags = [{ w: "my", s: "1473" }];
    const greek = [{ w: "μου", s: "1473" }, { w: "ἐγὼ", s: "1473" }];
    expect(greekOf(tags, greek, 0)).toBe(0);
  });

  it("opens more than nine in ten of the New Testament's words", () => {
    const nt = (JSON.parse(read("data/bible/books.json")) as { slug: string; testament: string; chapters: number }[]).filter((b) => b.testament === "NT");
    let all = 0;
    let open = 0;
    for (const b of nt)
      for (let c = 1; c <= b.chapters; c++) {
        const english = new Map(verses(`data/bible/english-tagged/${b.slug}/${c}.json`).map((v) => [v.n, v.tokens]));
        const greek = new Map(verses(`data/bible/original/${b.slug}/${c}.json`).map((v) => [v.n, v.tokens]));
        for (const v of verses(`data/bible/${b.slug}/${c}.json`)) {
          if (!english.get(v.n)?.length || !greek.get(v.n)?.length) continue;
          const words = v.text.trim().split(/\s+/);
          all += words.length;
          open += wordsThatOpen(words, english.get(v.n), greek.get(v.n)).size;
        }
      }
    expect(all).toBeGreaterThan(175_000);
    expect(open / all).toBeGreaterThan(0.91);
  });

  it("keeps a verse with no Greek quiet", () => {
    expect(wordsThatOpen(["In"], undefined, undefined).size).toBe(0);
    expect(wordsThatOpen(["In"], unpackInterlinear({}).english[1], []).size).toBe(0);
  });
});

describe("the verse's card", () => {
  const FOCUS = code("components/bible/VerseFocus.tsx");
  it("underlines only the words that open their Greek", () => {
    expect(FOCUS).toContain('data-word-opens={onWord && opens?.has(i) ? "" : undefined}');
    const css = read("app/globals.css");
    expect(css).toContain(".verse-ghost-words [data-word-opens] {");
    expect(css).not.toContain(".verse-ghost-words [data-word-idx]");
    for (const f of ["components/bible/VerseRow.tsx", "components/bible/DownloadedVerse.tsx"]) expect(code(f), f).toContain("opens={opens}");
  });

  // Chrome hands a touch to the nearest thing with a click within the finger's reach: a verse with no
  // click of its own lost one touch in ten to the next verse's number (docs/plans/update-notes/reader/proof).
  it("rises from the verse under the finger: a verse's words have a click of their own, and no flash", () => {
    for (const f of ["components/bible/VerseRow.tsx", "components/bible/DownloadedVerse.tsx"]) {
      const row = code(f);
      const words = row.slice(row.indexOf('data-own-press=""'), row.indexOf("onTouchStart={"));
      expect(words, f).toContain("onClick={answersPress}");
      expect(words, f).toContain('WebkitTapHighlightColor: "transparent"');
    }
  });
});
