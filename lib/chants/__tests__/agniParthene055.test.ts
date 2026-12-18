// Agni Parthene's Greek at 0:55 (his report, 2026-12-18: "At Agni Partene at 0:55 seconds, the lyric kind of slows
// down and isn't timed right"). "Χαρὰ παρθενικῶν χορῶν ἀγγέλων ὑπερτέρα" is sung from about 0:50 to 1:02: two
// hearings of the recording by Whisper small put "Chara parthenikon" from 50.1 s, "choron angelon" to 57.6 s and
// "ypertera" to 62.4 s. The old timing began the line at 0:55, lit "choron" for 0.08 s and "angelon" for 0.2 s, and
// held "ypertera" for 3.4 s, so the words fell behind the voice and then jumped. Lines 6 to 8 were aligned again as
// one stretch (scripts/chants/time-words.mjs --groups, 44.37 to 65.59 s). The same fault stood twice more, a verse
// begun late inside the refrain before it: "Ὑψηλοτέρα οὐρανῶν" at 0:33 (timed from 0:36) and "Μαρία νύμφη ἄνασσα"
// at 2:14 (timed from 2:21, six words in three seconds); lines 4 and 5, and 16 to 18, were aligned again the same
// way. Every other line is as it was.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

type Line = { at: number; end: number; text: string; words: [number, number][] };
const timing = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/chants/timing/agni-parthene/el.json"), "utf8")) as {
  lines: Line[];
};

describe("Agni Parthene's Greek, at 0:55", () => {
  const i = timing.lines.findIndex((l) => l.text.startsWith("Χαρὰ παρθενικῶν"));
  const line = timing.lines[i];

  it("starts the line where it is sung, about 0:50, and ends it after ypertera, about 1:02", () => {
    expect(i).toBe(6);
    expect(line.at).toBeLessThanOrEqual(50.5);
    expect(line.at).toBeGreaterThanOrEqual(49);
    expect(line.end).toBeGreaterThanOrEqual(62);
  });

  it("gives each sung word its own time, none a flash", () => {
    for (const [a, z] of line.words) expect(z - a, `${a} to ${z}`).toBeGreaterThanOrEqual(1);
    for (let k = 1; k < line.words.length; k++) expect(line.words[k][0]).toBeGreaterThanOrEqual(line.words[k - 1][0]);
  });

  it("joins the refrains on either side without a gap or an overlap", () => {
    expect(timing.lines[i - 1].end).toBe(line.at);
    expect(timing.lines[i + 1].at).toBe(line.end);
    expect(timing.lines[i - 1].words.at(-1)![1]).toBeLessThanOrEqual(line.at);
    expect(timing.lines[i + 1].words[0][0]).toBeGreaterThanOrEqual(line.end);
  });
});

describe("Agni Parthene's Greek, the two other verses that began late", () => {
  const at = (start: string) => timing.lines.findIndex((l) => l.text.startsWith(start));

  it("starts Ὑψηλοτέρα οὐρανῶν where the model hears it, about 0:33, not 0:36", () => {
    const line = timing.lines[at("Ὑψηλοτέρα οὐρανῶν")];
    expect(line.at).toBeLessThanOrEqual(34);
    expect(timing.lines[at("Ὑψηλοτέρα οὐρανῶν") - 1].end).toBe(line.at);
  });

  it("gives Μαρία νύμφη ἄνασσα a verse's length, about 2:14 to 2:27, each word its own time", () => {
    const line = timing.lines[at("Μαρία νύμφη ἄνασσα")];
    expect(line.at).toBeLessThanOrEqual(135);
    expect(line.end - line.at).toBeGreaterThanOrEqual(10);
    for (const [a, z] of line.words) expect(z - a, `${a} to ${z}`).toBeGreaterThanOrEqual(1);
  });

  it("leaves no line apart from the next: each ends where the next begins", () => {
    for (let k = 1; k < timing.lines.length; k++) expect(timing.lines[k].at, `line ${k + 1}`).toBe(timing.lines[k - 1].end);
  });
});
