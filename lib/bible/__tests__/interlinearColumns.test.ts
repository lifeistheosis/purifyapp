// The Greek beside a chapter as the apps carry it (2.1.1, the app's weight): every verse of the three texts, put
// together again from its columns and from the verse on the page, is what the website's file gives.

import { describe, expect, it } from "vitest";

import { chapterInterlinear, chapterOfFile, interlinearFiles } from "@/lib/bible/chapterExtras";
import { englishOf, openEnglish, packColumns, unpackColumns } from "@/lib/bible/interlinearColumns";
import { packInterlinear, unpackInterlinear } from "@/lib/bible/interlinearPack";
import { loadChapter } from "@/lib/bible/load";

const wire = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
const wordsOf = async (book: string, chapter: number) => new Map(((await loadChapter(book, chapter))?.verses ?? []).map((v) => [v.n, v.text]));

describe("the Greek an app carries", () => {
  it(
    "is, verse for verse, what the website's file gives: the Greek, its numbers and parses, the English, the Hebrew",
    async () => {
      let verses = 0;
      let short = 0;
      let kept = 0;
      for (const { book, file } of await interlinearFiles()) {
        const chapter = chapterOfFile(file)!;
        const at = `${book} ${chapter}`;
        const drawn = (await chapterInterlinear(book, chapter))!;
        const today = unpackInterlinear(wire(packInterlinear(drawn)));
        const words = await wordsOf(book, chapter);
        const columns = wire(packColumns(drawn, (n) => words.get(n)));
        const read = unpackColumns(columns);
        for (const e of Object.values(columns.english)) {
          if (typeof e === "string") short++;
          else kept++;
        }
        const english = Object.fromEntries(Object.keys(read.english).map((n) => [n, englishOf(read, Number(n), words.get(Number(n)) ?? "")]));
        expect(read.text, at).toEqual(today.text);
        expect(read.tokens, at).toEqual(today.tokens);
        expect(english, at).toEqual(today.english);
        expect(read.hebrew, at).toEqual(today.hebrew);
        expect(read.hebrewApart, at).toEqual(today.hebrewApart);
        verses += Object.keys(today.text).length + Object.keys(today.hebrew ?? {}).length + Object.keys(today.english).length;
      }
      expect(verses).toBeGreaterThan(70_000);
      expect(short).toBeGreaterThan(27_000);
      // A verse whose words the page spells otherwise keeps its own.
      expect(kept).toBeGreaterThan(0);
    },
    300_000,
  );

  it("is much smaller", async () => {
    const drawn = (await chapterInterlinear("john", 1))!;
    const words = await wordsOf("john", 1);
    expect(JSON.stringify(packColumns(drawn, (n) => words.get(n))).length).toBeLessThan(JSON.stringify(packInterlinear(drawn)).length * 0.65);
  });

  it("gives a verse's English once, the same list each time it is asked for", () => {
    const lines = { english: { 1: "1722  746" } as Record<number, { w: string; s?: string }[] | string> };
    const first = englishOf(lines, 1, "In the beginning");
    expect(first).toEqual([{ w: "In", s: "1722" }, { w: "the" }, { w: "beginning", s: "746" }]);
    expect(englishOf(lines, 1, "In the beginning")).toBe(first);
    expect(englishOf(lines, 2, "x")).toBeUndefined();
    expect(englishOf(null, 1, "x")).toBeUndefined();
  });

  it("keeps a verse whole when the page's words are others, or when there are none", () => {
    const one = { text: {}, tokens: {}, english: { 1: [{ w: "heard" }, { w: "of", s: "191" }, { w: "it" }, { w: "," }] } };
    for (const verse of ["heard of it,", undefined]) expect(packColumns(one, () => verse).english[1]).toEqual([["heard"], ["of", "191"], ["it"], [","]]);
    expect(openEnglish("", "heard of it,")).toHaveLength(3);
  });

  it("reads the website's file too, and one short of a part", () => {
    const old = { text: { 1: "Ἐν ἀρχῇ" }, tokens: { 1: [["Ἐν", "1722", "PREP"], ["ἀρχῇ", "746", "N-DSF"]] }, english: { 1: [["In", "1722"]] } };
    expect(unpackColumns(wire(old) as never)).toEqual(unpackInterlinear(wire(old) as never));
    expect(unpackColumns({})).toEqual({ text: {}, tokens: {}, english: {} });
  });
});
