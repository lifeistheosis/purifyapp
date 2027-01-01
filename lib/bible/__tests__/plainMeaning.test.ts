// A Greek word's card says its plain meaning first, and keeps Strong's alone where a short line would say
// less than the verse does (N60, his Yes of 2027-01-01).
import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { getNewTestament } from "@/lib/bible/books";
import { strongsFile } from "@/lib/bible/chapterExtras";
import { loadChapter, loadOriginal } from "@/lib/bible/load";
import { APART, plainMeaning, sayTheSame } from "@/lib/bible/plainMeaning";
import { LEFT_OUT, MENDS } from "@/scripts/bibles/dodson.mjs";

const ROOT = path.resolve(__dirname, "../../..");
const json = <T>(p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8")) as T;
const code = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const LINES = json<Record<string, string>>("lib/bible/dodson-greek.json");
const STRONGS = json<Record<string, { l: string; t: string; d: string }>>("lib/bible/strongs-greek.json");
const lexicon = strongsFile();

/** What the card of a word says first, at a verse whose words are these. */
const first = (number: number, at: string, words: string) => plainMeaning(lexicon[String(number)], String(number), at, words);

/** Every Greek word of the New Testament: its number, its verse, and the verse in both English Bibles. */
const words: { s: string; at: string; kjv: string; web: string }[] = [];
beforeAll(async () => {
  for (const { slug, chapters } of getNewTestament()) {
    const web = json<{ chapters: [number | string, string][][] }>(`public/bibles/en-web/${slug}.json`).chapters;
    for (let c = 1; c <= chapters; c++) {
      const [english, greek] = await Promise.all([loadChapter(slug, c), loadOriginal(slug, c)]);
      const kjv = new Map(english!.verses.map((v) => [v.n, v.text]));
      const other = new Map(web[c - 1].map(([n, text]) => [n, text]));
      for (const v of greek!.verses) for (const t of v.tokens ?? []) if (t.s) words.push({ s: t.s, at: `${slug} ${c}:${v.n}`, kjv: kjv.get(v.n) ?? "", web: other.get(v.n) ?? "" });
    }
  }
}, 60_000);

describe("Dodson's lines", () => {
  it("are his words for Strong's own numbers, short, and with no mark left at an end", () => {
    expect(Object.keys(LINES).length).toBe(5408 - Object.keys(LEFT_OUT).length);
    for (const [n, line] of Object.entries(LINES)) {
      expect(STRONGS[`G${n}`], `G${n}`).toBeTruthy();
      expect(line, `G${n}`).toMatch(/^\S(.*[^\s.,;:])?$/);
      expect(line.length, `G${n}`).toBeLessThan(80);
      expect(line, `G${n}`).not.toMatch(/—|<|&|\s{2}/);
    }
  });

  it("come with Strong's entry in the one file the card fetches, and change no word of his", () => {
    expect(lexicon["3340"]).toEqual({ ...STRONGS.G3340, p: "I repent, change my mind" });
    for (const [key, entry] of Object.entries(STRONGS)) {
      const n = key.slice(1);
      expect(lexicon[n], key).toEqual(LINES[n] ? { ...entry, p: LINES[n] } : entry);
    }
  });

  it("are mended where he misprinted, and absent where a line would mislead everywhere", () => {
    for (const [n, [, now]] of Object.entries(MENDS as unknown as Record<string, [string, string]>)) expect(LINES[n]).toBe(now);
    for (const n of Object.keys(LEFT_OUT)) {
      expect(LINES[n], `G${n}`).toBeUndefined();
      expect(plainMeaning(lexicon[n], n, "john 3:16", ""), `G${n}`).toBeNull();
    }
    // "In the beginning was the Word, and the Word was with God, and the Word was God": never "God, a god".
    expect(lexicon["2316"].p).toBeUndefined();
  });
});

describe("what the card says first", () => {
  it("is the plain meaning", () => {
    expect(first(26, "1-john 4:8", "He that loveth not knoweth not God; for God is love.")).toBe("love");
    expect(first(4637, "john 1:14", "And the Word was made flesh, and dwelt among us,")).toBe("I dwell as in a tent, encamp");
    expect(first(4151, "matthew 5:3", "Blessed are the poor in spirit: for theirs is the kingdom of heaven.")).toBe("wind, breath, spirit");
    expect(first(3056, "john 4:41", "And many more believed because of his own word;")).toBe("a word, speech, divine utterance, analogy");
  });

  it("is Strong's alone wherever either English Bible names the Word or the Spirit", () => {
    const named: Record<string, RegExp> = { "3056": /\bWord\b/, "4151": /\b(Spirits?|Ghost)\b/ };
    const held = new Set<string>();
    for (const w of words) {
      const name = named[w.s];
      if (!name) continue;
      for (const text of [w.kjv, w.web]) if (name.test(text)) {
        expect(plainMeaning(lexicon[w.s], w.s, w.at, text), `${w.s} ${w.at}`).toBeNull();
        held.add(`${w.s} ${w.at}`);
      }
      // The Spirit is held in both, whichever of the two names Him.
      if (w.s === "4151" && (name.test(w.kjv) || name.test(w.web))) {
        for (const text of [w.kjv, w.web]) expect(plainMeaning(lexicon[w.s], w.s, w.at, text), w.at).toBeNull();
      }
    }
    for (const at of ["3056 john 1:1", "3056 john 1:14", "3056 1-john 1:1", "3056 revelation 19:13", "4151 john 15:26", "4151 acts 2:4", "4151 romans 8:16"]) expect(held).toContain(at);
  });

  it("is Strong's alone at each verse set apart, each of which holds its word", () => {
    const apart = Object.entries(APART).flatMap(([n, places]) => places.map((at) => [n, at] as const));
    const stands = new Set(words.map((w) => `${w.s} ${w.at}`));
    for (const [n, at] of apart) {
      expect(LINES[n], `G${n} has a line elsewhere`).toBeTruthy();
      expect(stands.has(`${n} ${at}`), `G${n} stands at ${at}`).toBe(true);
      expect(plainMeaning(lexicon[n], n, at, ""), `G${n} ${at}`).toBeNull();
    }
    // The Annunciation, the Magi, Thomas, and the hymn of Philippians.
    for (const [n, at] of [[1904, "luke 1:35"], [5487, "luke 1:28"], [3097, "matthew 2:1"], [5179, "john 20:25"], [3444, "philippians 2:6"]] as const) expect(first(n, at, ""), at).toBeNull();
  });

  it("reaches nearly every word a reader can tap", () => {
    const said = words.filter((w) => plainMeaning(lexicon[w.s], w.s, w.at, w.kjv)).length;
    expect(said / words.length).toBeGreaterThan(0.9);
  });
});

describe("the card", () => {
  it("says a thing once where Strong's whole entry is the same words", () => {
    expect(sayTheSame("a month", "a month")).toBe(true);
    expect(sayTheSame("two", '"two"')).toBe(true);
    expect(sayTheSame("I commit adultery", "to commit adultery")).toBe(true);
    expect(sayTheSame("love", "love, i.e. affection or benevolence; specially (plural) a love-feast")).toBe(false);
  });

  it("draws the plain meaning over Strong's, on a phone and beside the word", () => {
    const card = code("components/bible/WordPopover.tsx");
    const details = card.slice(card.indexOf("function WordDetails"));
    expect(details.indexOf("{plain}")).toBeGreaterThan(0);
    expect(details.indexOf("{plain}")).toBeLessThan(details.indexOf("<StrongsDefinition"));
    expect(card.match(/<WordDetails [^>]*plain=\{plain\}/g)).toHaveLength(2);
  });

  it("has its lexicon credited among the app's sources, on the German page of them too", () => {
    for (const page of ["app/(app)/about/page.tsx", "components/about/AboutDe.tsx"]) expect(code(page), page).toContain('<T k="about.plainMeanings" />');
  });

  it("is given it by both English Bibles, and never by the Hebrew", () => {
    for (const file of ["VerseRow", "WebVerse", "DownloadedVerse"]) {
      const cards = code(`components/bible/${file}.tsx`).split("<WordPopover").slice(1).map((s) => s.slice(0, s.indexOf("onClose=")));
      for (const c of cards) expect(/script="hebrew"/.test(c) || /entry=\{hebrewCard/.test(c) || /plain=\{plainMeaning\(/.test(c), file).toBe(true);
    }
    expect(json<Record<string, { p?: string }>>("lib/bible/strongs-hebrew.json").H430.p).toBeUndefined();
  });
});
