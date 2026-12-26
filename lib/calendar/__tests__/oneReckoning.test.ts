// A guard on the drift that useChurchDay was created to end.
//
// Purify supports two reckonings, and they differ in only one of the two
// cycles. The menaion (the fixed cycle: each date's saints and feasts, the
// fixed fasts) falls 13 days later for an Old Calendar reader. The Paschal
// cycle (Lent, Holy Week, Pascha, Pentecost, the readings counted from Pascha)
// and the weekday do NOT move: both reckonings keep Pascha on the same civil
// day, and a Wednesday is a Wednesday in both.
//
// So there are two mistakes to guard against, and both have happened:
//
// 1. A commemoration looked up without the reader's calendar. /fasting did
//    this until 2026-08-02, and the month grid after it, so an Old Calendar
//    reader was shown New Calendar saints on one screen and their own on the
//    next. commemorationsOn now takes the style and will not compile without
//    it (2026-12-25).
//
// 2. A function that reads the weekday or the Paschal cycle handed the shifted
//    day. Until 2026-10-29 every surface handed fastingStatus the shifted day,
//    and it read the weekday and Lent from it: an Old Calendar reader's
//    Wednesday and Friday fast showed on Tuesday and Thursday, and Lent and
//    Bright Week came 13 days late. A reader reported it. commemorationsOn was
//    the last, and so it could not know the Sunday after the Nativity (his
//    note 30). fastingStatus, currentSeason and commemorationsOn take the
//    civil day and the style and move only their fixed dates themselves, and
//    none of the functions below may be given a shifted day.
//
// This reads source because there is no type that can express "you passed
// the wrong one of two dates". If it fails, pass the civil day (and the
// style, where the function takes one).

import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
// "lib" is scanned too. Without it useChurchDay.ts was never checked, and
// neither was lib/prayers/season.ts.
const SURFACES = ["app", "components", "lib"];

/** Functions that read the Paschal cycle or the weekday: civil day only. */
const CIVIL_ONLY = [
  "commemorationsOn",
  "fastingStatus",
  "currentSeason",
  "dayReadings",
  "readingsOn",
  "readingsSourceOn",
  "movableLabelOn",
  "paschaInfo",
];
/** `const lookup = shiftForStyle(...)`: a name that holds a shifted day. */
const SHIFTED_NAME = /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*shiftForStyle\s*\(/g;

function walk(dir: string): string[] {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  const out: string[] = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const entry of fs.readdirSync(path.join(ROOT, cur), {
      withFileTypes: true,
    })) {
      const rel = path.posix.join(cur, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "__tests__" || entry.name === "node_modules") continue;
        stack.push(rel);
      } else if (/\.tsx?$/.test(entry.name)) {
        out.push(rel);
      }
    }
  }
  return out;
}

function sources(): { rel: string; src: string }[] {
  const all: { rel: string; src: string }[] = [];
  for (const dir of SURFACES) {
    for (const rel of walk(dir)) {
      const src = fs
        .readFileSync(path.join(ROOT, rel), "utf8")
        // Prose about the rule must not satisfy the rule.
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");
      all.push({ rel, src });
    }
  }
  return all;
}

/** The calls in `src` that hand a CIVIL_ONLY function a shifted day. */
function shiftedCivilCalls(src: string): string[] {
  const names = [...src.matchAll(SHIFTED_NAME)].map((m) => m[1]);
  const found: string[] = [];
  for (const fn of CIVIL_ONLY) {
    const direct = new RegExp(`\\b${fn}\\s*\\(\\s*shiftForStyle\\s*\\(`);
    if (direct.test(src)) found.push(`${fn}(shiftForStyle(...))`);
    for (const name of names) {
      const viaName = new RegExp(`\\b${fn}\\s*\\(\\s*${name.replace(/\$/g, "\\$")}\\b`);
      if (viaName.test(src)) found.push(`${fn}(${name})`);
    }
  }
  return found;
}

describe("one reckoning per reader", () => {
  it("the day's commemorations ask for the reader's calendar, with none taken for granted", () => {
    // A style left optional would show the New Calendar's saints to an Old Calendar reader wherever one was forgotten.
    const engine = fs.readFileSync(path.join(ROOT, "lib/calendar/orthodox.ts"), "utf8");
    expect(engine).toContain("export function commemorationsOn(date: Date, style: CalStyle): Commemoration[] {");
  });

  it("no surface hands a function that reads the weekday or the Paschal cycle the shifted day", () => {
    const offenders: string[] = [];
    for (const { rel, src } of sources()) {
      for (const call of shiftedCivilCalls(src)) offenders.push(`${rel}: ${call}`);
    }
    expect(
      offenders,
      `These hand a shifted day to a function that reads the weekday or the ` +
        `Paschal cycle, which moves both 13 days for an Old Calendar reader. ` +
        `Pass the civil day (and the style):\n  ` +
        offenders.join("\n  "),
    ).toEqual([]);
  });

  it("would catch the mistake it was written for", () => {
    // The guard itself, on the exact shapes the 2026-10-29 bug had.
    expect(shiftedCivilCalls("const lookup = shiftForStyle(today, style); fastingStatus(lookup);")).toEqual([
      "fastingStatus(lookup)",
    ]);
    expect(shiftedCivilCalls("fastingStatus(shiftForStyle(localDayToUtcNoon(d), style));")).toEqual([
      "fastingStatus(shiftForStyle(...))",
    ]);
    expect(shiftedCivilCalls("const todayLookup = shiftForStyle(day, style); dayReadings(todayLookup, o);")).toEqual([
      "dayReadings(todayLookup)",
    ]);
    // And on the shapes the calendar's own calls had until 2026-12-25.
    expect(shiftedCivilCalls("const lookup = shiftForStyle(d, s); commemorationsOn(lookup, s); fastingStatus(d, s);")).toEqual([
      "commemorationsOn(lookup)",
    ]);
    expect(shiftedCivilCalls("commemorationsOn(shiftForStyle(day, style), style)")).toEqual(["commemorationsOn(shiftForStyle(...))"]);
    // The right shape passes.
    expect(shiftedCivilCalls("const md = monthDay(shiftForStyle(d, s)); commemorationsOn(d, s); fastingStatus(d, s);")).toEqual([]);
  });
});
