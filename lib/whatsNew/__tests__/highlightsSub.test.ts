// What's New's line under the release's headline (`whatsnew.highlights.sub`,
// drawn from RELEASE_HIGHLIGHTS.sub) says what the release gives in the note's
// own terms. From 2.0 (docs/plans/v2.0/patch-note-2.0.json): the first weeks
// kept a day at a time, the Fathers' notes with a plain summary first, more
// Fathers, Your books and one bell for every reader, and learning by heart by
// topic with Purify Plus.
//
// The rules 1.9's line was held to stay (until 2026-11-17 that line said
// "five more Bibles" where the note said seven, and named Purify Plus
// nowhere, so it offered Plus's features as if to every reader): the line is
// in all 21 catalogs; it names Purify Plus, and only after what is free; what
// is free is named in each language by the app's own word for it, here Your
// books (`reading.books.title`), so the line and the screen agree; and it
// holds no em dash.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { RELEASE_HIGHLIGHTS } from "../highlights";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const MESSAGES = path.join(ROOT, "lib/i18n/messages");
const LANGS = fs.readdirSync(MESSAGES).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
const CATALOGS = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(fs.readFileSync(path.join(MESSAGES, `${l}.json`), "utf8")) as Record<string, string>]),
);
const KEY = RELEASE_HIGHLIGHTS.sub;
const PLUS = "Purify Plus";
/** Written by its number, so the character itself is in no file. */
const EM_DASH = String.fromCharCode(0x2014);

const lower = (s: string, lang: string) => s.toLocaleLowerCase(lang);
const at = (lang: string, phrase: string) => lower(CATALOGS[lang][KEY], lang).indexOf(lower(phrase, lang));

describe("What's New's line under the 2.0 headline", () => {
  it("is in every catalog, in all 21 languages, with 2.0's eyebrow", () => {
    expect(RELEASE_HIGHLIGHTS.version).toBe("2.0");
    expect(KEY).toBe("whatsnew.highlights.sub");
    expect(LANGS).toHaveLength(21);
    for (const lang of LANGS) {
      expect(CATALOGS[lang][KEY], lang).toBeTruthy();
      expect(CATALOGS[lang][RELEASE_HIGHLIGHTS.eyebrow], lang).toBe("Purify 2.0");
      expect(CATALOGS[lang][RELEASE_HIGHLIGHTS.title], lang).toBeTruthy();
    }
  });

  it("says what the note says, in English", () => {
    const note = fs.readFileSync(path.join(ROOT, "docs/plans/v2.0/patch-note-2.0.json"), "utf8");
    for (const said of ["Your books", "One bell", "summary", "Learn by heart, by topic, in Purify Plus"]) expect(note).toContain(said);
    for (const said of ["Your first weeks", "summary first", "Your books", "one bell", "learning by heart by topic"]) {
      expect(CATALOGS.en[KEY]).toContain(said);
    }
  });

  it("names Purify Plus, and only after what is free, in the app's own words", () => {
    for (const lang of LANGS) {
      const plus = CATALOGS[lang][KEY].indexOf(PLUS);
      expect(plus, `${lang} names Purify Plus`).toBeGreaterThan(0);
      const books = at(lang, CATALOGS[lang]["reading.books.title"]);
      expect(books, `${lang}: Your books is in the line, in the catalog's own words`).toBeGreaterThanOrEqual(0);
      expect(books, `${lang}: Your books comes before Purify Plus`).toBeLessThan(plus);
    }
  });

  it("holds no em dash", () => {
    for (const lang of LANGS) {
      for (const k of [RELEASE_HIGHLIGHTS.title, KEY]) expect(CATALOGS[lang][k], `${lang} ${k}`).not.toContain(EM_DASH);
    }
  });
});
