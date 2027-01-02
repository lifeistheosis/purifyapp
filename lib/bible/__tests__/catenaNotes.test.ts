// The Golden Chain's notes say whose words they are, and say them as the book prints them.
//
// January 2, 2027. In about a hundred notes on the four Gospels the import had not read the next writer's name, so his
// paragraph stood on under the saint before him: the medieval Gloss under St. Jerome's name, Titus of Bostra under
// St. Ambrose's. A few began with the end of a name ("US; The fruit of repentance", from MAXIMUS), and the web pages
// behind them had misread words ("Whoso eats My flash"). All of it was put right by the printed volumes of 1841 to
// 1845 (scripts/mend-catena-notes.mjs). Each test here fails on the notes as they were.
//
// What a reader would notice if this broke: a saint saying what another man wrote.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { SLIPS, slipIn, slipsOf } from "../../../scripts/lib/catena-slips.mjs";

type Note = { author: string; work: string; citation: string; text: string };
const DIR = path.resolve(__dirname, "..", "..", "..", "data", "bible", "commentary");
const GOSPELS = ["matthew", "mark", "luke", "john"];

const chapters = new Map<string, Record<string, Note[]>>();
for (const book of GOSPELS) {
  for (const file of fs.readdirSync(path.join(DIR, book))) {
    chapters.set(`${book} ${file.replace(".json", "")}`, JSON.parse(fs.readFileSync(path.join(DIR, book, file), "utf8")));
  }
}
const ofChapter = (chapter: string) =>
  Object.entries(chapters.get(chapter) ?? {}).flatMap(([verse, list]) => list.filter((n) => n.work.startsWith("Catena")).map((note) => ({ where: `${chapter}:${verse} ${note.author}`, note })));
const NOTES = [...chapters.keys()].flatMap(ofChapter);

/** The names the Golden Chain prints before a writer's words, as its pages shorten them. */
const NAMES =
  "Pseudo-[A-Z]\\w+|Chrys(?:ost)?|Aug(?:ustine)?|J(?:erome|EROME)|Hieron|H(?:ilary|ILARY)|Glossa?|R(?:emig|EMIG)(?:ius)?|Raban|Origen|ORIG|Bede|Theophyl(?:act)?|Theod|Greg(?:ory)?|Ambros(?:e|iaster)|Cyril|Basil|Euseb(?:ius)?|Maximus|MAX|D(?:amas|AMAS)|D(?:ionys|IONYS)|Isid(?:ore)?|Petrus Alfonsus|Paschasius|TITUS|GREEK EX|The Council of Ephesus|Second Council of \\w+|Athan(?:asius)?|ATHANAS|Nyssen|Alcuin|Victor";

/** A name that stands as a label after a finished sentence: "... of heaven. Gloss. ord.: Or, the kingdom". */
const LABEL = new RegExp(
  `(?:^|[.!?;]["')\\]]*\\s+|&c\\.?\\s+)(${NAMES})\\b(?:[.,:;"]+\\s+(?=["'(]?[A-Z])|[.,]{0,2}\\s[^:!?"]{1,60}(?::\\d+[^:!?"]{0,20})?[:;]\\.?\\s+(?=["'(]?[A-Z])| (?=It says))`,
  "g",
);
const labels = (text: string) => [...text.replace(/\[[^\]]*\]/g, " ").matchAll(LABEL)].map((m) => m[0].trim());

/** What no note begins with: the end of a name, a mark alone, the editor's own footnote. */
const BROKEN_START = /^(?:[a-z]{1,6}\.$|[A-Z]{2,5}; |[^\p{L}\p{N}"'“‘([]|\[(?:ed|marg|note|see note)|[a-z]*ation of )/u;

describe("the Golden Chain's notes on the four Gospels", () => {
  it("hold one writer's words each", () => {
    const found = NOTES.flatMap(({ where, note }) => labels(note.text).map((label) => `${where}: ${label.replace(/^[^A-Z]+/, "")}`));
    // St. Augustine's own debate with Faustus is printed with the speakers' names.
    expect(new Set(found)).toEqual(new Set(["matthew 5:17 St. Augustine: Augustine;"]));
  });

  it("begin with the writer's words", () => {
    expect(NOTES.filter(({ note }) => BROKEN_START.test(note.text)).map(({ where, note }) => `${where}: ${note.text.slice(0, 40)}`)).toEqual([]);
  });

  it("carry none of the web edition's own brackets", () => {
    expect(NOTES.filter(({ note }) => /\[(?:(?:ed\.?|marg\.?|margin|see) ?)?note|\[\?\]|\(\?\)/i.test(note.text)).map(({ where }) => where)).toEqual([]);
  });

  it("say each mended word as the book prints it", () => {
    const wrong: string[] = [];
    for (const chapter of Object.keys(SLIPS)) {
      const texts = ofChapter(chapter).map(({ note }) => note.text);
      for (const slip of slipsOf(chapter)) {
        if (texts.some((t) => slipIn(t, slip)) || !texts.some((t) => t.includes(slip.now))) wrong.push(`${chapter}: ${slip.row}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("give a saint his own words back", () => {
    const has = (chapter: string, verse: string, author: string, words: string) => (chapters.get(chapter)?.[verse] ?? []).some((n) => n.author === author && n.text.includes(words));
    expect(has("matthew 16", "13", "St. Jerome", "upon this rock I will build my Church")).toBe(true);
    expect(has("matthew 27", "6", "St. Jerome", "I have lately read in a Hebrew book")).toBe(true);
    expect(has("matthew 27", "6", "St. Augustine", "I have lately read in a Hebrew book")).toBe(false);
    // A bishop of Turin is not St. Maximus the Confessor.
    expect(NOTES.some(({ note }) => note.author === "St. Maximus the Confessor" && /noisy mob|swaddling clothes are mean/.test(note.text))).toBe(false);
  });

  it("knows the faults it looks for", () => {
    expect(labels("of the kingdom of heaven. Gloss. ord.: Or, the kingdom of heaven")).toHaveLength(1);
    expect(labels("the sins of men.  Jerome, in Ezech. 44: For he who")).toHaveLength(1);
    expect(labels("as Jerome says, the house of bread. For Origen held that")).toHaveLength(0);
    for (const start of ["US; The fruit of repentance", "inus.", "; They shall require", "ation of the wicked", "[ed. note: The text]"]) expect(BROKEN_START.test(start), start).toBe(true);
    for (const start of ["Ver. 3 speaks", '"But I tell you"', "O man, what", "(For the Lord"]) expect(BROKEN_START.test(start), start).toBe(false);
  });
});
