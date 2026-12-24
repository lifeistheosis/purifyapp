// A Verse of the Day that shows part of a long verse is heard as it is shown
// (his word, 2026-11-28: "when you click play it starts playing the whole verse
// rather than what you see"). The recordings are timed by whole verses, so each
// part's start and end are measured from the sound (scripts/verse-part-times.py)
// into data/today/verse-part-times.json. These hold that file to the picks and
// to the recordings' own timings.

import fs from "node:fs";
import { describe, expect, it } from "vitest";

import measured from "@/data/today/verse-part-times.json";
import { hasReadAloud, type ReadAloudManifest } from "@/lib/readAloud/chapters";
import { partTimes } from "@/lib/readings/listen";
import { verseListenPart } from "@/lib/today/verseListen";
import { versePartCut, versePartKey } from "@/lib/today/versePartTimes";
import { VERSE_PICKS } from "@/lib/today/versePicks";

const timings = (book: string, chapter: number): ReadAloudManifest =>
  JSON.parse(fs.readFileSync(`public/audio/read/${book}/${chapter}.json`, "utf8")) as ReadAloudManifest;

const letters = (s: string) => s.replace(/[^A-Za-z]/g, "").length;

/** Every chosen verse that shows a part and has a recording to hear it in. */
const parts = Object.entries(VERSE_PICKS)
  .filter(([, p]) => p.part && hasReadAloud(p.book, p.chapter))
  .map(([day, p]) => ({ day, ...p, part: p.part as string }));

describe("the parts of chosen verses, timed in their recordings", () => {
  it("has every part with a recording timed, under its verse and its very words", () => {
    expect(parts.length).toBeGreaterThan(30);
    const missing = parts.filter((p) => !versePartCut(p.book, p.chapter, p.verse, p.part)).map((p) => `${p.day} ${versePartKey(p.book, p.chapter, p.verse, p.part)}`);
    // Run scripts/verse-part-times.py after adding a pick with a part.
    expect(missing).toEqual([]);
  });

  it("keeps no times for a part no pick shows any more", () => {
    const shown = new Set(parts.map((p) => versePartKey(p.book, p.chapter, p.verse, p.part)));
    expect(Object.keys(measured.times).filter((k) => !shown.has(k))).toEqual([]);
  });

  it("places each part inside its own verse, starting and ending with the verse where the part does", () => {
    for (const p of parts) {
      const cut = versePartCut(p.book, p.chapter, p.verse, p.part)!;
      const verse = timings(p.book, p.chapter).verses.find((v) => v.n === p.verse)!;
      const label = `${p.day} ${p.book} ${p.chapter}:${p.verse}`;
      expect(cut.at, label).toBeGreaterThanOrEqual(verse.at);
      expect(cut.end, label).toBeLessThanOrEqual(verse.end);
      expect(cut.end - cut.at, label).toBeGreaterThan(0.8);
      const text = (verse.text ?? "").replace(/\s+/g, " ").trim();
      const start = text.indexOf(p.part);
      expect(start, label).toBeGreaterThanOrEqual(0);
      if (start === 0) expect(cut.at, label).toBe(verse.at);
      if (!/[A-Za-z0-9]/.test(text.slice(start + p.part.length))) expect(cut.end, label).toBe(verse.end);
    }
  });

  it("finds each part about where its words fall in the verse, so a word said twice is not taken for the other", () => {
    // Hebrews 4:7 says "To day" twice and shows the second: a part placed at
    // the first would start in the verse's first tenth, not past its half.
    for (const p of parts) {
      const cut = versePartCut(p.book, p.chapter, p.verse, p.part)!;
      const verse = timings(p.book, p.chapter).verses.find((v) => v.n === p.verse)!;
      const text = (verse.text ?? "").replace(/\s+/g, " ").trim();
      const start = text.indexOf(p.part);
      const said = verse.end - verse.at;
      const label = `${p.day} ${p.book} ${p.chapter}:${p.verse}`;
      expect(Math.abs((cut.at - verse.at) / said - letters(text.slice(0, start)) / letters(text)), label).toBeLessThan(0.15);
      expect(Math.abs((cut.end - verse.at) / said - letters(text.slice(0, start + p.part.length)) / letters(text)), label).toBeLessThan(0.15);
    }
  });

  // The seconds are by ear, 2026-12-24: the verse was played from each tenth of a second and written down. From 141.81,
  // the time this file held until then, Luke 10:20 says "Joyce, because your names are written in heaven": the script
  // had taken the silence inside a word for the pause before it, and eight verses lost their first word or part of it.
  it.each([
    ["luke", 10, 20, "rejoice, because your names are written in heaven.", 141.55, 141.72],
    ["mark", 10, 14, "Suffer the little children to come unto me, and forbid them not: for of such is the kingdom of God.", 77.45, 77.95],
    ["luke", 17, 21, "behold, the kingdom of God is within you.", 144.1, 144.2],
  ] as const)("begins %s %i:%i in the pause before its first word", (book, chapter, n, part, after, before) => {
    const verse = timings(book, chapter).verses.find((v) => v.n === n)!;
    const cut = versePartCut(book, chapter, n, part)!;
    expect(cut.at).toBeGreaterThan(after);
    expect(cut.at).toBeLessThan(before);
    expect(cut.end).toBe(verse.end);
  });

  it("begins Luke 19:17 at \"Well\", which it used to leave out", () => {
    const [key, cut] = Object.entries(measured.times).find(([k]) => k.startsWith("luke.19.17:Well, thou good servant"))!;
    expect(key).toBeTruthy();
    expect(cut.at).toBeGreaterThan(114.5);
    expect(cut.at).toBeLessThan(114.76);
  });

  it("carries the part's times into what Listen plays, and none for a verse shown whole", () => {
    const part = "rejoice, because your names are written in heaven.";
    const heard = verseListenPart({ book: "luke", chapter: 10, verse: 20, shown: part }, "Luke 10:20", "Verse of the Day");
    expect(heard.cut).toEqual(versePartCut("luke", 10, 20, part));
    expect(partTimes(timings("luke", 10), heard)).toEqual({ start: heard.cut!.at, end: heard.cut!.end });
    const whole = timings("luke", 10).verses.find((v) => v.n === 20)!;
    const wholeHeard = verseListenPart({ book: "luke", chapter: 10, verse: 20, shown: whole.text }, "Luke 10:20", "Verse of the Day");
    expect(wholeHeard.cut).toBeUndefined();
    expect(partTimes(timings("luke", 10), wholeHeard)).toEqual({ start: whole.at, end: whole.end });
  });

  it("hears the whole verse rather than trust a cut outside it", () => {
    const manifest = timings("luke", 10);
    const verse = manifest.verses.find((v) => v.n === 20)!;
    const span = { start: verse.at, end: verse.end };
    expect(partTimes(manifest, { from: 20, to: 20, cut: { at: verse.at - 3, end: verse.end } })).toEqual(span);
    expect(partTimes(manifest, { from: 20, to: 20, cut: { at: verse.at + 1, end: verse.end + 3 } })).toEqual(span);
    expect(partTimes(manifest, { from: 20, to: 20, cut: { at: verse.end, end: verse.at } })).toEqual(span);
  });
});
