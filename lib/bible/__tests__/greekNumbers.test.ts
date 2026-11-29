// The Septuagint's words and their numbers, and "most high" lit as one (2.0; his question of
// 2026-11-29 on Psalm 46:2: "the most high doesnt get highlighted (why is that?) check if its
// logical on why it doesnt highlight or if its a bug", and his "yes to all recommended fixes").
// Fails on the data and code before it: φοβερός and ὑψίστῳ had no number, "high" none.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { joinPhrases } from "@/lib/bible/englishPhrases";
import { byStem, lookup } from "@/scripts/tag-lxx.mjs";

const read = (p: string) => JSON.parse(readFileSync(join(process.cwd(), p), "utf8"));

// A small index as the tagger builds it: exact NT forms, and the same without elision marks.
function index(entries: [string, string][]) {
  const exact = new Map(entries) as Map<string, string> & { bare?: Map<string, string> };
  exact.bare = new Map(entries.map(([k, s]) => [k.replace(/[᾿᾽’ʼ']/g, ""), s]));
  return exact;
}

describe("a Septuagint word the NT spells otherwise", () => {
  const nt = index([
    ["επ’", "1909"],
    ["εποιησεν", "4160"],
    ["φοβερον", "5398"],
    ["υψιστου", "5310"],
    ["σαλωμη", "4539"],
    ["αγιασμου", "38"],
    ["λογου", "3056"],
  ]);

  it("is found without its elision mark, and with or without its movable ν", () => {
    expect(lookup("ἐπ᾿", nt)).toBe("1909");
    expect(lookup("ἐποίησε", nt)).toBe("4160");
  });

  it("is found by its stem and a regular ending, when every form agrees on a noun's or an adjective's number", () => {
    expect(lookup("φοβερός", nt)).toBe("5398");
    expect(lookup("ὑψίστῳ", nt)).toBe("5310");
    // The Most High, capitalised and with the source's stray breathing mark.
    expect(lookup("Ὑψίστῳ", nt)).toBe("5310");
    expect(lookup("¨Υψιστον", nt)).toBe("5310");
  });

  it("never gives a name a word's number, a noun in -μα another noun's, or a short stem a guess", () => {
    expect(lookup("Σαλωμών", nt)).toBeUndefined();
    expect(lookup("ἁγίασμα", nt)).toBeUndefined();
    expect(byStem("λογω", "λόγῳ", nt.bare!)).toBeUndefined();
  });
});

describe("a phrase that renders one Greek word", () => {
  const greek = new Set(["2962", "5310"]);
  it("is linked whole where one of its words is linked, or where the verse's Greek has the word unclaimed", () => {
    expect(joinPhrases(["the", "Lord", "most", "high"], [null, "2962", "5310", null], greek)).toEqual([null, "2962", "5310", "5310"]);
    expect(joinPhrases(["God", "most", "high,"], [null, null, null], greek)).toEqual([null, "5310", "5310"]);
  });

  it("is left as it is where its Greek word is not in the verse, is claimed by another word, or a word of it is linked elsewhere", () => {
    expect(joinPhrases(["most", "high"], [null, null], new Set(["2962"]))).toEqual([null, null]);
    expect(joinPhrases(["Highest", "most", "high"], ["5310", null, null], greek)).toEqual(["5310", null, null]);
    expect(joinPhrases(["most", "high"], ["3173", null], greek)).toEqual(["3173", null]);
  });
});

describe("the data", () => {
  it("Psalm 46:2: ὕψιστος and φοβερός have their numbers, and \"most high\" lights as one", () => {
    const greek = read("data/bible/original/psalms/46.json").verses.find((v: { n: number }) => v.n === 3).tokens;
    const num = (w: string) => greek.find((t: { w: string }) => t.w === w)?.s;
    expect([num("ὕψιστος"), num("φοβερός")]).toEqual(["5310", "5398"]);
    const english = read("data/bible/english-tagged/psalms/46.json").verses.find((v: { n: number }) => v.n === 2).tokens;
    const at = english.findIndex((t: { w: string }) => t.w === "most");
    expect([english[at].s, english[at + 1].w, english[at + 1].s]).toEqual(["5310", "high", "5310"]);
  });

  it("Genesis 14:19: the most high God, both words and the Greek", () => {
    const english = read("data/bible/english-tagged/genesis/14.json").verses.find((v: { n: number }) => v.n === 19).tokens;
    const at = english.findIndex((t: { w: string }) => t.w === "most");
    expect([english[at].s, english[at + 1].s]).toEqual(["5310", "5310"]);
  });

  it("gives Solomon's name no one else's number anywhere in the Old Testament", () => {
    const ORIG = join(process.cwd(), "data/bible/original");
    const NT = new Set(read("data/bible/books.json").filter((b: { testament: string }) => b.testament === "NT").map((b: { slug: string }) => b.slug));
    for (const slug of readdirSync(ORIG)) {
      if (NT.has(slug) || !statSync(join(ORIG, slug)).isDirectory()) continue;
      for (const f of readdirSync(join(ORIG, slug))) {
        const raw = readFileSync(join(ORIG, slug, f), "utf8");
        if (!raw.includes("Σαλωμ")) continue;
        for (const v of JSON.parse(raw).verses) for (const t of v.tokens ?? []) if (/^Σαλωμ/.test(t.w)) expect(t.s, `${slug} ${f}`).toBeUndefined();
      }
    }
  });
});
