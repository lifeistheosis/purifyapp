// What's New's line under the release's headline (`whatsnew.highlights.sub`,
// drawn from RELEASE_HIGHLIGHTS.sub) says what the release gives in the note's
// own terms. From 2.1 (docs/plans/v2.1/patch-note-2.1.json): your Church from
// twenty-four, every day's Epistle and Gospel on the New calendar and the Old,
// the new Calendar, twenty-one new saints, and the prayers in modern English.
// 2.0's line (the first weeks, the Fathers' notes with a summary first, Your
// books, one bell, and learning by heart by topic with Purify Plus) is in git.
//
// The rules 1.9's line was held to stay (until 2026-11-17 that line said
// "five more Bibles" where the note said seven, and named Purify Plus
// nowhere, so it offered Plus's features as if to every reader): the line is
// in all 21 catalogs; it names Purify Plus only after what is free; and it
// holds no em dash. 2.1's line names only what every reader has (the Church
// setting, the readings, the Calendar, the saints, and the modern English
// that "anyone who chooses it" has, as the note says), so it names no Plus.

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


describe("What's New's line under the 2.1 headline", () => {
  it("is in every catalog, in all 21 languages, with 2.1's eyebrow", () => {
    expect(RELEASE_HIGHLIGHTS.version).toBe("2.1");
    expect(KEY).toBe("whatsnew.highlights.sub");
    expect(LANGS).toHaveLength(21);
    for (const lang of LANGS) {
      expect(CATALOGS[lang][KEY], lang).toBeTruthy();
      expect(CATALOGS[lang][RELEASE_HIGHLIGHTS.eyebrow], lang).toBe("Purify 2.1");
      expect(CATALOGS[lang][RELEASE_HIGHLIGHTS.title], lang).toBeTruthy();
      // No language still says 2.0's words under 2.1's name.
      expect(CATALOGS[lang][KEY], lang).not.toContain("2.0");
    }
  });

  it("says what the note says, in English", () => {
    const note = fs.readFileSync(path.join(ROOT, "docs/plans/v2.1/patch-note-2.1.json"), "utf8");
    for (const said of ["twenty-four", "Epistle and Gospel", "New calendar and the Old", "The Calendar is new", "Twenty-one new saints", "modern English"]) {
      expect(note).toContain(said);
    }
    for (const said of ["twenty-four", "Epistle and Gospel", "New calendar and the Old", "a new Calendar", "twenty-one new saints", "modern English"]) {
      expect(CATALOGS.en[KEY]).toContain(said);
    }
  });

  it("names Purify Plus only after what is free, and 2.1's names only what is free", () => {
    for (const lang of LANGS) {
      const plus = CATALOGS[lang][KEY].indexOf(PLUS);
      expect(plus, `${lang} opens on Purify Plus`).not.toBe(0);
      expect(plus, `${lang} names Purify Plus, which 2.1's line has no cause to`).toBe(-1);
    }
  });

  it("holds no em dash", () => {
    for (const lang of LANGS) {
      for (const k of [RELEASE_HIGHLIGHTS.title, KEY]) expect(CATALOGS[lang][k], `${lang} ${k}`).not.toContain(EM_DASH);
    }
  });
});
