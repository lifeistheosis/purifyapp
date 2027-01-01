import fs from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import data from "@/data/release/languages.json";
import readers from "@/data/release/native-readers.json";
import { DOWNLOADABLE_BIBLES } from "@/lib/bible/downloads/catalog";
import { LOCALES } from "@/lib/i18n/locales";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";

// The same module the command runs, so the count has one set of rules.
import { count, gaps, gather, languageOf, moved, page, PARTS, uncounted, whole, words } from "../../../scripts/language-completion.mjs";

/**
 * How complete each language is (N80; scripts/language-completion.mjs, docs/languages.md).
 * The first half holds the rules with made-up texts, the second the app itself.
 */

type How = "ours" | "published";
const piece = (part: keyof typeof PARTS, unit: string, n: number, where: Record<string, How> = {}) => ({ part, unit, words: n, in: where });
const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "xx", name: "Exish" },
  { code: "yy", name: "Whyish" },
];
type Part = { percent: number; words: number; missing: number; ours: number; read: number; units: number; of: number };
type Counted = { code: string; name: string; all: number; parts: Record<keyof typeof PARTS, Part> };
const counting = (pieces: ReturnType<typeof piece>[], readings: unknown[] = []) => {
  const all = count({ languages: LANGUAGES, pieces, readings }) as Counted[];
  return (code: string) => all.find((l) => l.code === code)!;
};

describe("the rules of the count", () => {
  it("counts what shows in English as missing, by its words", () => {
    const of = counting([piece("menus", "a", 30, { xx: "ours" }), piece("menus", "b", 10)]);
    expect(of("xx").parts.menus).toMatchObject({ percent: 75, words: 30, missing: 10, units: 1, of: 2 });
    expect(of("yy").parts.menus).toMatchObject({ percent: 0, words: 0, missing: 40, units: 0 });
    expect(of("en").parts.menus.percent).toBe(100);
  });

  it("says 100 only when nothing is missing, and 0 only when nothing is there", () => {
    const of = counting([piece("bible", "a", 99_999, { xx: "published" }), piece("bible", "b", 1, { yy: "published" })]);
    expect(of("xx").parts.bible.percent).toBe(99.9);
    expect(of("yy").parts.bible.percent).toBe(0.1);
  });

  it("makes the whole figure of five parts, the saints' pages and their works being one", () => {
    const at = (percent: number) => ({ percent });
    expect(whole({ menus: at(100), bible: at(0), prayers: at(0), saints: at(100), works: at(0), audio: at(0) })).toBe(30);
    expect(whole({ menus: at(100), bible: at(100), prayers: at(100), saints: at(100), works: at(100), audio: at(100) })).toBe(100);
  });

  it("tells our own translation from a printed edition, and what a native speaker or a priest has read", () => {
    const pieces = [piece("prayers", "morning", 60, { xx: "ours" }), piece("prayers", "evening", 40, { xx: "ours" }), piece("bible", "john", 50, { xx: "published" })];
    const unread = counting(pieces)("xx").parts;
    expect(unread.prayers).toMatchObject({ percent: 100, ours: 100, read: 0 });
    expect(unread.bible).toMatchObject({ percent: 100, ours: 0, read: 0 });
    const some = counting(pieces, [{ language: "xx", part: "prayers", units: ["morning"], by: "priest", on: "2027-02-01" }]);
    expect(some("xx").parts.prayers.read).toBe(60);
    expect(counting(pieces, [{ language: "xx", part: "prayers", by: "native speaker", on: "2027-02-01" }])("xx").parts.prayers.read).toBe(100);
    expect(counting(pieces, [{ language: "yy", part: "prayers", by: "priest", on: "2027-02-01" }])("xx").parts.prayers.read).toBe(0);
  });

  it("puts the gaps in order, the most English words first, over all the languages", () => {
    const all = count({ languages: LANGUAGES, pieces: [piece("menus", "a", 10), piece("works", "b", 15, { xx: "ours", yy: "ours" }), piece("audio", "c", 15, { xx: "ours" })] });
    const found = gaps(all) as { part: string; missing: number; none: string[]; whole: string[] }[];
    expect(found.slice(0, 2).map((g) => [g.part, g.missing])).toEqual([
      ["menus", 20],
      ["audio", 15],
    ]);
    expect(found[1]).toMatchObject({ none: ["Whyish"], whole: ["Exish"] });
  });

  it("says what moved since the last release, once for languages that moved alike", () => {
    const row = (all: number, prayers: number) => ({ all, menus: 99, bible: 0, prayers, saints: 0, works: 0, audio: 0 });
    const releases = [
      { version: "1.0", counted: "2026-01-01", languages: { xx: row(20, 0), yy: row(20, 0) } },
      { version: "1.1", counted: "2026-02-01", languages: { xx: row(40, 100), yy: row(40, 100), zz: row(20, 0) } },
    ];
    const languages = { xx: { name: "Exish" }, yy: { name: "Whyish" }, zz: { name: "Zedish" } };
    expect(moved({ version: "1.1", releases, languages })).toEqual({ since: "1.0", lines: ["Exish and Whyish: in all 20 to 40, the prayers 0 to 100.", "Zedish: new, at 20."] });
    expect(moved({ version: "1.0", releases: releases.slice(0, 1), languages })).toEqual({ since: null, lines: [] });
  });

  it("knows a file in another language by where it stands", () => {
    const langs = ["de", "es"];
    expect(languageOf("data/saints/apostle-paul/i18n/de.json", langs)).toBe("de");
    expect(languageOf("data/saints/apostle-paul/i18n/es/a-homily.json", langs)).toBe("es");
    expect(languageOf("data/prayers/rules/morning.de.json", langs)).toBe("de");
    expect(languageOf("data/today/machine-verse/es.json", langs)).toBe("es");
    expect(languageOf("data/prayers/rules/morning.json", langs)).toBeNull();
    expect(languageOf("data/bible/job.json", langs)).toBeNull();
    expect(words("Lord's Day, 26 times")).toBe(4);
  });
});

describe("the app", () => {
  let counted: Counted[];
  beforeAll(async () => {
    counted = count(await gather()) as Counted[];
  }, 60_000);

  it("counts every language it offers, each part against a whole English", () => {
    expect(counted.map((l) => l.code)).toEqual(LOCALES.map((l) => l.code));
    const english = counted.find((l) => l.code === "en")!;
    for (const part of Object.keys(PARTS) as (keyof typeof PARTS)[]) expect(english.parts[part], part).toMatchObject({ percent: 100, missing: 0 });
    expect(english.parts.bible.of).toBe(78);
  });

  it("gives a language a Bible only when a reader can open one in it", () => {
    const offered = new Set<string>(DOWNLOADABLE_BIBLES.map((b) => b.language));
    for (const l of counted) if (l.code !== "en") expect(l.parts.bible.words > 0, l.name).toBe(offered.has(l.code));
  });

  it("knows every translated file the app holds", () => {
    const langs = LOCALES.map((l) => l.code).filter((c) => c !== "en");
    expect(uncounted(langs), "teach scripts/language-completion.mjs about these, or their language looks emptier than it is").toEqual([]);
  });

  it("was counted for this version", () => {
    expect(data.version, "run node scripts/languages.mjs and commit data/release/languages.json and docs/languages.md").toBe(CURRENT_VERSION);
    expect(data.releases.at(-1)?.version).toBe(CURRENT_VERSION);
  });

  it("has its page as the figures write it", () => {
    const written = fs.readFileSync("docs/languages.md", "utf8").replace(/\r\n/g, "\n");
    expect(written, "nobody edits docs/languages.md by hand: run node scripts/languages.mjs").toBe(page(data));
    expect(written).not.toMatch(/[–—]/);
  });

  it("names no reader in the record of who has read", () => {
    for (const r of readers.readings as Record<string, unknown>[]) {
      expect(Object.keys(r).every((k) => ["language", "part", "units", "by", "on"].includes(k))).toBe(true);
      expect(["native speaker", "priest"]).toContain(r.by);
    }
  });
});
