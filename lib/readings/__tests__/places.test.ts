// Where each of the day's readings is read (his note, 2026-12-23: "some of the verses for some of the days actually doesn't
// have the right time played"). A reading that ran over a chapter's end was held as its first chapter alone, read to
// that chapter's end: on 156 days of 2027 Listen read verses that are not the day's and never the rest of the reading.
// This reads every reading of three years, on both calendars, against the Bible's own verses.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { churchDayOf } from "@/lib/calendar/useChurchDay";
import type { ReadingRef } from "@/lib/calendar/orthodox";
import { BOOKS } from "@/lib/bible/books";

import { TO_THE_END, inRanges, placesOf, type ReadingPlace } from "../places";

const at = (book: string, chapter: number, from: number, to = from) => ({ book, chapter, from, to });
const said = (places: ReadingPlace[]) => places.map((p) => `${p.book} ${p.chapter}: ${p.ranges.map(([a, b]) => (a === b ? a : `${a}-${b === TO_THE_END ? "end" : b}`)).join(", ")}`);

describe("a reading's places, from its reference", () => {
  it.each([
    ["Luke 13:31-35", at("luke", 13, 31, 35), ["luke 13: 31-35"]],
    ["1 Thessalonians 5:9-13, 24-28", at("1-thessalonians", 5, 9, 13), ["1-thessalonians 5: 9-13, 24-28"]],
    ["Luke 2:20-21,40-52", at("luke", 2, 20, 21), ["luke 2: 20-21, 40-52"]],
    ["Colossians 4:5-9, 14, 18", at("colossians", 4, 5, 11), ["colossians 4: 5-9, 14, 18"]],
    ["Hebrews 11:8, 11-16", at("hebrews", 11, 8), ["hebrews 11: 8, 11-16"]],
    // Over the chapter's end.
    ["Hebrews 10:35-11:7", at("hebrews", 10, 35, 999), ["hebrews 10: 35-end", "hebrews 11: 1-7"]],
    ["Luke 22:39-42, 45-23:1", at("luke", 22, 39, 42), ["luke 22: 39-42, 45-end", "luke 23: 1"]],
    ["Acts 6:8-7:5, 47-60", at("acts", 6, 8, 999), ["acts 6: 8-end", "acts 7: 1-5, 47-60"]],
    // Pieces of the next chapter, whichever way they are written.
    ["Hebrews 12:25-26, 13:22-25", at("hebrews", 12, 25, 26), ["hebrews 12: 25-26", "hebrews 13: 22-25"]],
    ["Titus 2:11-14; 3:4-7", at("titus", 2, 11, 14), ["titus 2: 11-14", "titus 3: 4-7"]],
    ["John 7:37-52; 8:12", at("john", 7, 37, 52), ["john 7: 37-52", "john 8: 12"]],
    ["1 Peter 1:1-2, 10-12, 2:6-10", at("1-peter", 1, 1, 2), ["1-peter 1: 1-2, 10-12", "1-peter 2: 6-10"]],
    ["Matthew 18:18-22, 19:1-2, 13-15", at("matthew", 18, 18, 22), ["matthew 18: 18-22", "matthew 19: 1-2, 13-15"]],
    // A Gospel gathered from several, in the order it is read (Holy Thursday, Holy Friday).
    [
      "Matthew 26:2-20; John 13:3-17; Matthew 26:21-39; Luke 22:43-45; Matthew 26:40-27:2",
      at("matthew", 26, 2, 20),
      ["matthew 26: 2-20", "john 13: 3-17", "matthew 26: 21-39", "luke 22: 43-45", "matthew 26: 40-end", "matthew 27: 1-2"],
    ],
    ["1 Peter 1:1-2; 1 John 4:20-21", at("1-peter", 1, 1, 2), ["1-peter 1: 1-2", "1-john 4: 20-21"]],
    // Whole chapters between.
    ["Matthew 5:1-7:29", at("matthew", 5, 1, 999), ["matthew 5: 1-end", "matthew 6: 1-end", "matthew 7: 1-29"]],
    // No chapter said, or not a reference it can read: what the calendar holds.
    ["Jude 1-10", at("jude", 1, 1, 10), ["jude 1: 1-10"]],
    ["Psalm 50", at("psalms", 50, 1, 21), ["psalms 50: 1-21"]],
    ["Hebrews 12:25-26, see also 13:22", at("hebrews", 12, 25, 26), ["hebrews 12: 25-26"]],
    ["Hebrews 12:26-25", at("hebrews", 12, 25, 26), ["hebrews 12: 25-26"]],
    // Begun elsewhere by the calendar on purpose: the Greek numbering has Genesis 5:32 as 6:1.
    ["Genesis 5:32-6:8", at("genesis", 6, 1, 8), ["genesis 6: 1-8"]],
  ])("%s", (label, reading, places) => {
    expect(said(placesOf(label, reading))).toEqual(places);
  });

  it("says whether a verse is one of them", () => {
    const spans: [number, number][] = [
      [9, 13],
      [24, 28],
    ];
    expect([8, 9, 13, 14, 23, 24, 28, 29].map((v) => inRanges(v, spans))).toEqual([false, true, true, false, false, true, true, false]);
  });
});

describe("every reading of three years, on both calendars", () => {
  const verses = new Map<string, number[]>();
  /** The verses a chapter has, by the Bible itself. */
  const versesOf = (book: string, chapter: number): number[] => {
    const key = `${book}/${chapter}`;
    if (!verses.has(key)) {
      const file = join(process.cwd(), "data/bible", book, `${chapter}.json`);
      const read = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { verses?: { n?: number; number?: number; verse?: number }[] }) : null;
      verses.set(key, (read?.verses ?? []).map((v) => Number(v.n ?? v.number ?? v.verse)));
    }
    return verses.get(key)!;
  };
  const readings = new Map<string, ReadingRef>();
  for (const style of ["new", "old"] as const)
    for (const order of ["slavic", "greek", "serbia", "romania"] as const)
      for (let i = 0; i < 365 * 3 + 1; i++) {
        const day = churchDayOf(new Date(2026, 0, 1 + i, 12), style, order);
        for (const r of [...day.readings, ...day.ordinaryReadings, ...day.commemorationReadings]) readings.set(`${r.book}|${r.label}`, r);
      }

  it("holds the readings it means to", () => {
    expect(readings.size).toBeGreaterThan(700);
    expect([...readings.values()].filter((r) => /\d+:\d.*\d+:\d/.test(r.label)).length).toBeGreaterThan(130);
  });

  it("begins at the reference's first verse, ends at its last, and names every chapter it names", () => {
    const wrong: string[] = [];
    for (const r of readings.values()) {
      if (!/\d+:\d/.test(r.label) || r.label === "Genesis 5:32-6:8") continue;
      const places = placesOf(r.label, r);
      const first = /(\d+):(\d+)/.exec(r.label)!;
      const last = Number(/(\d+)\D*$/.exec(r.label)![1]);
      const end = places[places.length - 1].ranges.at(-1)![1];
      const chapters = [...r.label.matchAll(/(\d+):/g)].map((m) => Number(m[1]));
      if (places[0].chapter !== Number(first[1]) || places[0].ranges[0][0] !== Number(first[2]) || end !== last || chapters.some((c) => !places.some((p) => p.chapter === c))) wrong.push(r.label);
    }
    expect(wrong).toEqual([]);
  });

  it("reads verses the Bible has, each once, and forward within each chapter", () => {
    const wrong: string[] = [];
    let checked = 0;
    for (const r of readings.values())
      for (const place of placesOf(r.label, r)) {
        const there = versesOf(place.book, place.chapter);
        if (!there.length) {
          wrong.push(`${r.label}: no ${place.book} ${place.chapter}`);
          continue;
        }
        checked++;
        let before = 0;
        for (const [from, to] of place.ranges) {
          const last = to === TO_THE_END ? there[there.length - 1] : to;
          // A chapter's first verse can be missing from the Greek (Proverbs 16:1): it is read from the next.
          if (from <= before || (!there.includes(from) && !(from === 1 && there[0] > 1)) || last < from || (!there.includes(last) && last > there[there.length - 1] + 1)) wrong.push(`${r.label}: ${place.book} ${place.chapter}:${from}-${last} of ${there[there.length - 1]}`);
          before = last;
        }
      }
    expect(checked).toBeGreaterThan(900);
    expect(wrong).toEqual([]);
  });

  it("knows every book a reference names in the middle", () => {
    const names = new Set([...readings.values()].flatMap((r) => [...r.label.matchAll(/;\s*([1-4]?\s?[A-Z][A-Za-z ]+?)\s+\d+:/g)].map((m) => m[1])));
    expect([...names].filter((n) => !BOOKS.some((b) => b.name === n))).toEqual([]);
    expect(names.size).toBeGreaterThan(2);
  });
});
