// The printed readings of Brenton that the ingest source gets wrong, pinned.
//
// scripts/ingest-bible.mjs takes Brenton's Septuagint from bolls.life, whose
// text has slips the printed book does not have, and it overwrites the chapter
// files. Eleven verses were put right against the page in October 2026: Job
// 1:1 had reached readers as "and than man was true", and Psalm 118:99 as
// "thy testimonies are my medication". On 2026-12-12 the whole Old Testament
// was read against the page's text layer and 1,279 more were put right ("thou
// has", "an" for "and", names and numbers in the Apocrypha). Two things can
// undo them, and both are quiet: a re-run of the ingest without the
// corrections, and an edit to the list of them (scripts/lib/
// brenton-corrections.mjs and its .json).
//
// So the readings are written out apart from the list, and the list is held to
// them: the October verses whole, below, and the December words in
// brenton-printed.json beside this file. The ingest itself is not run: it
// needs the network and it rewrites the corpus. What is tested is the step it
// calls.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  BRENTON_CORRECTIONS,
  BRENTON_FOUND,
  BRENTON_READ,
  PRINTED_BOOK,
  applyBrentonCorrections,
  correctionsLeftOver,
  pageUrl,
} from "@/scripts/lib/brenton-corrections.mjs";

type Chapter = { book: string; chapter: number; source: string; verses: { n: number; text: string }[] };
type Correction = (typeof BRENTON_CORRECTIONS)[number];

const DATA = path.join(process.cwd(), "data", "bible");

const chapters = new Map<string, Chapter>();
function chapter(book: string, n: number): Chapter {
  const k = `${book}/${n}`;
  if (!chapters.has(k)) chapters.set(k, JSON.parse(fs.readFileSync(path.join(DATA, book, `${n}.json`), "utf8")) as Chapter);
  return chapters.get(k)!;
}

function verse(book: string, ch: number, n: number): string {
  const found = chapter(book, ch).verses.find((v) => v.n === n);
  if (!found) throw new Error(`${book} ${ch}:${n} is not in data/bible`);
  return found.text;
}

/**
 * Each verse whole, as Bagster's printing of 1900 has it. Read on the page
 * scan (archive.org, septuagintversio1900bren; the leaf is beside each) on
 * 2026-10-06, not copied from the list and not from the electronic text.
 * Italics and small capitals are the page's; the words are these.
 */
const PRINTED = [
  // leaf 65
  ["genesis", 40, 8, "And they said to him, We have seen a dream, and there is no interpreter of it. And Joseph said to them, Is not the interpretation of them through God? tell them then to me."],
  // leaf 401
  ["1-samuel", 24, 7, "And David said to his men, The Lord forbid it me, that I should do this thing to my lord the anointed of the Lord, to lift my hand against him; for he is the anointed of the Lord."],
  // leaf 402
  ["1-samuel", 24, 17, "And it came to pass when David had finished speaking these words to Saul, that Saul said, Is this thy voice, son David? and Saul lifted up his voice, and wept."],
  // leaf 402
  ["1-samuel", 24, 18, "And Saul said to David, Thou art more righteous than I, for thou hast recompensed me good, but I have recompensed thee evil."],
  // leaf 402
  ["1-samuel", 24, 20, "And if any one should find his enemy in distress, and should send him forth in a good way, then the Lord will reward him good, as thou hast done this day."],
  // leaf 406
  ["1-samuel", 26, 17, "And Saul recognised the voice of David, and said, Is this thy voice, son David? and David said, I am thy servant, my lord, O king."],
  // leaf 677
  ["job", 1, 1, "There was a certain man in the land of Ausis, whose name was Job; and that man was true, blameless, righteous, and godly, abstaining from everything evil."],
  // leaf 678
  ["job", 1, 16, "While he was yet speaking, there came another messenger, and said to Job, Fire has fallen from heaven, and burnt up the sheep, and devoured the shepherds likewise; and I having escaped alone am come to tell thee."],
  // leaf 785
  ["psalms", 118, 99, "I have more understanding than all my teachers; for thy testimonies are my meditation."],
  // leaf 785
  ["psalms", 118, 100, "I understand more than the aged; because I have sought out thy commandments."],
  // leaves 1293 and 1294
  ["1-maccabees", 1, 63, "Wherefore they chose rather to die, that they might not be defiled with meats, and that they might not profane the holy covenant: so then they died."],
] as const;

/**
 * The December list's readings, written apart from it the day it was made:
 * [book, chapter, verse, the printed words, and "start" or "end" where the
 * entry is held to the verse's edge]. Each was read on the page's text layer
 * at its entry's leaf; the record of how is docs/plans/v2.1/brenton-cleanup/.
 * The words, not the whole verse: the rest of a verse was not read for them.
 */
const FOUND_PINNED = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "lib", "bible", "__tests__", "brenton-printed.json"), "utf8"),
) as [string, number, number, string, ("start" | "end")?][];

const key = (book: string, ch: number, n: number) => `${book} ${ch}:${n}`;
const where = (c: Correction) => key(c.book, c.chapter, c.verse);

/** Does the verse hold the words where the entry says: once, or at its start or end? */
function holds(text: string, words: string, at?: "start" | "end"): boolean {
  if (at === "start") return text.startsWith(words);
  if (at === "end") return text.endsWith(words);
  return text.split(words).length - 1 === 1;
}

/** One verse put back as the source serves it: the entry undone. */
function undo(text: string, c: Correction): string {
  if (c.at === "start") return c.wrong + text.slice(c.printed.length);
  if (c.at === "end") return text.slice(0, text.length - c.printed.length) + c.wrong;
  return text.split(c.printed).join(c.wrong);
}

/** A pinned verse by its place. */
function printed(book: string, ch: number, n: number): string {
  const pin = PRINTED.find((p) => p[0] === book && p[1] === ch && p[2] === n);
  if (!pin) throw new Error(`${key(book, ch, n)} is not pinned`);
  return pin[3];
}

describe("the printed readings in data/bible", () => {
  it.each(PRINTED)("%s %i:%i reads as the printed book has it", (book, ch, n, text) => {
    expect(verse(book, ch, n)).toBe(text);
  });

  it("has every correction on the list applied, and none of the wrong words left", () => {
    const offenders: string[] = [];
    for (const c of BRENTON_CORRECTIONS) {
      const text = verse(c.book, c.chapter, c.verse);
      if (!holds(text, c.printed, c.at)) offenders.push(`${where(c)}: no "${c.printed}"${c.at ? ` at its ${c.at}` : " once"}`);
      if (c.at ? holds(text, c.wrong, c.at) : text.includes(c.wrong)) offenders.push(`${where(c)}: still "${c.wrong}"`);
    }
    expect(offenders, offenders.slice(0, 20).join("\n")).toEqual([]);
  });
});

describe("the list of corrections", () => {
  it("has a pin for every entry, and an entry for every pin", () => {
    // A correction nobody pinned can be lost to a re-ingest unseen; a pin with
    // no correction is a reading the next re-ingest will overwrite.
    const listed = BRENTON_READ.map(where);
    const pinned = PRINTED.map(([book, ch, n]) => key(book, ch, n));
    expect([...listed].sort()).toEqual([...pinned].sort());
    expect(new Set(listed).size, "one October entry a verse").toBe(listed.length);
    for (const c of BRENTON_READ) expect(printed(c.book, c.chapter, c.verse), where(c)).toContain(c.printed);

    const found = BRENTON_FOUND.map((c) => JSON.stringify(c.at ? [c.book, c.chapter, c.verse, c.printed, c.at] : [c.book, c.chapter, c.verse, c.printed]));
    const pins = FOUND_PINNED.map((p) => JSON.stringify(p));
    expect([...found].sort()).toEqual([...pins].sort());
  });

  it("keeps the October entries first, so the later ones meet the text those leave", () => {
    expect(BRENTON_CORRECTIONS.slice(0, BRENTON_READ.length)).toEqual(BRENTON_READ);
    expect(BRENTON_CORRECTIONS.length).toBe(BRENTON_READ.length + BRENTON_FOUND.length);
  });

  it("only names Brenton's text, and says where each reading was read", () => {
    for (const c of BRENTON_CORRECTIONS) {
      expect(chapter(c.book, c.chapter).source, where(c)).toBe("brenton-lxx-pd");
      expect(Number.isInteger(c.leaf) && c.leaf > 0, where(c)).toBe(true);
      expect(c.crop, where(c)).toMatch(/^x\d+_y\d+$/);
      expect(pageUrl(c), where(c)).toBe(
        `https://archive.org/download/${PRINTED_BOOK}/page/leaf${c.leaf}_${c.crop}_w1450_h520.jpg`,
      );
    }
  });

  it("can tell a corrected verse from an uncorrected one", () => {
    // If one string held the other, "already corrected" and "still wrong"
    // would look the same to the ingest, and to the test above. At the
    // verse's edge, an entry held there by `at` is told apart by where its
    // words stand instead, and only such an entry carries it.
    for (const c of BRENTON_CORRECTIONS) {
      if (c.at === "start") {
        expect(c.printed.startsWith(c.wrong) || c.wrong.startsWith(c.printed), where(c)).toBe(false);
      } else if (c.at === "end") {
        expect(c.printed.endsWith(c.wrong) || c.wrong.endsWith(c.printed), where(c)).toBe(false);
      } else {
        expect(c.printed.includes(c.wrong), where(c)).toBe(false);
        expect(c.wrong.includes(c.printed), where(c)).toBe(false);
      }
      if (c.at) expect(c.printed.includes(c.wrong) || c.wrong.includes(c.printed), `${where(c)} needs no "at"`).toBe(true);
    }
  });
});

describe("applying the corrections to a fetched chapter", () => {
  /** Three verses of Job 1 as the source serves them: the two with a slip, and one without. */
  const served = () => [
    { n: 1, text: "There was a certain man in the land of Ausis, whose name was Job; and than man was true, blameless, righteous, and godly, abstaining from everything evil." },
    { n: 2, text: "And he had seven sons and three daughters." },
    { n: 16, text: "While he was yet speaking, there came another messenger, and said to Job, Fire has fallen from heaven, and burnt up the sheep, and devoured the shepherds like wise; and I having escaped alone am come to tell thee." },
  ];

  it("puts the printed words in, and touches nothing else", () => {
    const verses = served();
    const applied = applyBrentonCorrections("job", 1, verses, BRENTON_READ);
    expect(applied.map((c) => c.verse)).toEqual([1, 16]);
    expect(verses[0].text).toBe(printed("job", 1, 1));
    expect(verses[1].text).toBe("And he had seven sons and three daughters.");
    expect(verses[2].text).toBe(printed("job", 1, 16));
  });

  it("rebuilds every corrected chapter in data/bible from what the source serves", () => {
    // The source's chapter is ours with the slips put back, each entry undone
    // in the reverse of the order the ingest applies them.
    const ids = [...new Set(BRENTON_CORRECTIONS.map((c) => `${c.book} ${c.chapter}`))];
    const offenders: string[] = [];
    for (const id of ids) {
      const [book, chs] = id.split(" ");
      const ch = Number(chs);
      const ours = chapter(book, ch).verses;
      const fetched = ours.map((v) => ({ ...v }));
      const mine = BRENTON_CORRECTIONS.filter((x) => x.book === book && x.chapter === ch);
      for (const c of [...mine].reverse()) {
        const v = fetched.find((x) => x.n === c.verse)!;
        v.text = undo(v.text, c);
      }
      if (JSON.stringify(fetched) === JSON.stringify(ours)) offenders.push(`${id}: undoing changed nothing`);
      applyBrentonCorrections(book, ch, fetched);
      if (JSON.stringify(fetched) !== JSON.stringify(ours)) offenders.push(`${id}: not rebuilt`);
    }
    expect(offenders, offenders.slice(0, 20).join("\n")).toEqual([]);
  });

  it("leaves a chapter the list does not name alone", () => {
    const verses = served();
    expect(applyBrentonCorrections("job", 2, verses, BRENTON_READ)).toEqual([]);
    expect(applyBrentonCorrections("matthew", 1, verses)).toEqual([]);
    expect(verses).toEqual(served());
  });

  it("stops when the source no longer has the wrong words", () => {
    // Changed to something else: read the page, do not guess.
    const changed = served();
    changed[0].text = changed[0].text.replace("and than man", "and this man");
    expect(() => applyBrentonCorrections("job", 1, changed, BRENTON_READ)).toThrow(/job 1:1: .*0 times, not once.*leaf677_/);

    // Corrected upstream: still a stop, so a person takes the entry off.
    const corrected = served();
    corrected[0].text = corrected[0].text.replace("and than man", "and that man");
    expect(() => applyBrentonCorrections("job", 1, corrected, BRENTON_READ)).toThrow(/job 1:1: .*already has the printed words/);
  });

  it("stops when the wrong words stand twice, or the verse is gone", () => {
    const twice = served();
    twice[2].text += " and devoured the shepherds like wise";
    expect(() => applyBrentonCorrections("job", 1, twice, BRENTON_READ)).toThrow(/job 1:16: .*2 times, not once/);

    const short = served().filter((v) => v.n !== 16);
    expect(() => applyBrentonCorrections("job", 1, short, BRENTON_READ)).toThrow(/job 1:16: .*no verse 16/);
  });

  it("holds an entry at the verse's edge to that edge", () => {
    // Psalm 36:8 as the source serves it: "ease from anger", where the page has "Cease".
    const edge = [{ book: "psalms", chapter: 36, verse: 8, wrong: "ease from anger,", printed: "Cease from anger,", leaf: 731, crop: "x100_y1", at: "start" as const }];
    const served36 = () => [{ n: 8, text: "ease from anger, and forsake wrath: fret not thyself so as to do evil." }];
    const verses = served36();
    expect(applyBrentonCorrections("psalms", 36, verses, edge)).toEqual(edge);
    expect(verses[0].text).toBe("Cease from anger, and forsake wrath: fret not thyself so as to do evil.");
    // Run again on the mended verse: it no longer opens with the wrong words, and says it has the printed ones.
    expect(() => applyBrentonCorrections("psalms", 36, verses, edge)).toThrow(/psalms 36:8: .*does not open with the wrong words.*already opens with the printed words/);
    // The words elsewhere in the verse are not the verse's start.
    const inside = [{ n: 8, text: "And so, ease from anger, and forsake wrath." }];
    expect(() => applyBrentonCorrections("psalms", 36, inside, edge)).toThrow(/does not open with the wrong words/);
    const end = [{ ...edge[0], wrong: "Pause. (Psalm 9a )", printed: "Pause.", at: "end" as const }];
    const nine = [{ n: 8, text: "let the heathen know that they are men. Pause. (Psalm 9a )" }];
    applyBrentonCorrections("psalms", 36, nine, end);
    expect(nine[0].text).toBe("let the heathen know that they are men. Pause.");
  });

  it("names the corrections a run never reached", () => {
    const job = applyBrentonCorrections("job", 1, served(), BRENTON_READ);
    const left = correctionsLeftOver(job, BRENTON_READ).map((c) => key(c.book, c.chapter, c.verse));
    expect(left).toEqual([
      "genesis 40:8",
      "1-samuel 24:7",
      "1-samuel 24:17",
      "1-samuel 24:18",
      "1-samuel 24:20",
      "1-samuel 26:17",
      "psalms 118:99",
      "psalms 118:100",
      "1-maccabees 1:63",
    ]);
    expect(correctionsLeftOver(BRENTON_CORRECTIONS)).toEqual([]);
  });
});
