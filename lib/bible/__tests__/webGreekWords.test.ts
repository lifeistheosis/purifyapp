// A word of a World English verse's card opens its Greek with Interlinear off too, and its own Greek where
// the verse has a dash between two words (2.1, his N60: "tap a word to see its meaning, plus the Greek").
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import type { Token } from "@/lib/bible/load";
import type { WebGreekBook } from "@/lib/bible/webGreek";
import { webWordsGreek, webWordsThatOpen } from "@/lib/bible/webGreekWords";

const ROOT = path.resolve(__dirname, "../../..");
const json = <T>(p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8")) as T;
const code = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** Every verse of a World English chapter as its card holds it: its words, and the Greek they can open. */
function chapter(book: string, n: number) {
  const places = json<WebGreekBook>(`data/bible/web-greek/${book}.json`).chapters[String(n)];
  const greekOf = new Map<number, Map<number, Token[]>>();
  const greek = (c: number, v: number) => {
    if (!greekOf.has(c)) greekOf.set(c, new Map(json<{ verses: { n: number; tokens?: Token[] }[] }>(`data/bible/original/${book}/${c}.json`).verses.map((x) => [x.n, x.tokens ?? []])));
    return greekOf.get(c)!.get(v);
  };
  return json<{ chapters: [number | string, string][][] }>(`public/bibles/en-web/${book}.json`).chapters[n - 1].map(([label, words]) => {
    const run = places.at.find(([a, b]) => Number(label) >= a && Number(label) <= b)!;
    return { label, words, greek: { tokens: greek(run[2], run[3] + (Number(label) - run[0])), links: places.links?.[String(label)] } };
  });
}
/** A card's words, each with the Greek it opens. */
const card = (v: ReturnType<typeof chapter>[number]) => {
  const list = webWordsGreek(v.words, v.greek);
  return v.words.trim().split(/\s+/).map((w, i) => [w, list[i] ? v.greek.tokens![list[i]!.greek].w.normalize("NFC") : null] as const);
};

describe("a word of the World English card", () => {
  it("opens the Greek it is linked to, and a small word opens none", () => {
    const words = card(chapter("john", 1).find((v) => v.label === 14)!);
    expect(words.find(([w]) => w === "flesh")).toEqual(["flesh", "σάρξ".normalize("NFC")]);
    expect(words.find(([w]) => w === "truth.")).toEqual(["truth.", "ἀληθείας".normalize("NFC")]);
    expect(words[0]).toEqual(["The", null]);
  });

  it("is counted as the card counts it: one for each run between two spaces, a dash or no", () => {
    let dashes = 0;
    let all = 0;
    let open = 0;
    for (const book of ["matthew", "mark", "luke", "john", "romans"]) {
      const chapters = json<WebGreekBook>(`data/bible/web-greek/${book}.json`).chapters;
      for (const n of Object.keys(chapters))
        for (const v of chapter(book, Number(n))) {
          const list = webWordsGreek(v.words, v.greek);
          expect(list.length, `${book} ${n}:${v.label}`).toBe(v.words.trim().split(/\s+/).length);
          all += list.length;
          open += webWordsThatOpen(list).size;
          if (/[^\s]—[^\s]/.test(v.words)) dashes++;
        }
    }
    expect(dashes).toBeGreaterThan(10);
    expect(open / all).toBeGreaterThan(0.25);
  });

  it("opens its own Greek after a dash, and not its neighbour's", () => {
    // "... authority on earth to forgive sins—” (then he said to the paralytic), “Get up ..." (Matthew 9:6)
    const words = card(chapter("matthew", 9).find((v) => v.label === 6)!);
    const opens = (w: string) => words.find(([x]) => x.replace(/[^\p{L}]/gu, "") === w)?.[1];
    expect([opens("said"), opens("go"), opens("house")]).toEqual(["λέγει", "ὕπαγε", "οἶκον"].map((w) => w.normalize("NFC")));
  });

  it("finds it with Interlinear off: the chapter says it has its Greek, and the card reads its verse's as it rises", () => {
    const page = code("components/bible/DownloadedChapter.tsx");
    expect(page).toContain("onWordStudy={haveGreek.includes(section.chapter) ? openStudy : undefined}");
    expect(page).toContain("{haveGreek.length ? studySheet : null}");
    const verse = code("components/bible/DownloadedVerse.tsx");
    expect(verse).toMatch(/function openWindow\(\)[\s\S]*?loadWebGreekVerse\(book, chapter, verse\)/);
    expect(verse).toMatch(/: opens\?\.size\s*\? openCardWord\s*: undefined/);
  });

  it("stays lit in the card while its Greek is open, in both Bibles (build 102 note 8)", () => {
    const card = code("components/bible/VerseFocus.tsx");
    expect(card).toContain("style={i === lit ? WORD_LIT : undefined}");
    expect(code("components/bible/VerseRow.tsx")).toContain("lit={askedWord?.at ?? null}");
    expect(code("components/bible/DownloadedVerse.tsx")).toContain("lit={word?.at ?? null}");
  });
});
