// The Verse of the Day read alone (2.2, N50). Ven, 2026-12-29: "better daily verse reading system rather then playing a
// section in the full entire book it has its own dedicated sentence played out. and smooth".
//
// What a reader would notice if this broke: the verse read out of the middle of its chapter again, other words lit than the
// ones being said, or Play on a day whose recording was never made.
//
// A verse chosen for a day to come and not read yet fails here: run scripts/voices/verse_of_day.py.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import soundsJson from "@/data/today/verse-sound.json";
import picksJson from "@/data/today/verse-picks.json";
import { readVerseEntry } from "@/lib/packs/types";
import { captionLines, wordAt, wordsOf } from "@/lib/player/captions";
import { getVerseOfDayTable, type VerseOfDayEntry } from "@/lib/today/verseOfDay";
import { halfWave, readVerseSound, shareSaid, verseSoundCaptions, verseSoundName, verseSoundPath, VERSE_SOUNDS, waveImage, wordsSaid, type VerseSound } from "@/lib/today/verseSound";

const SOUNDS = (soundsJson as { sounds: Record<string, VerseSound> }).sounds;
/** The first day a verse has a recording of its own. The days before it had gone when they were made. */
const FIRST_DAY = "2027-01-02";
const LAST_DAY = Object.keys((picksJson as { picks: Record<string, unknown> }).picks).sort().at(-1)!;
const DAYS = (Date.parse(LAST_DAY) - Date.parse(FIRST_DAY)) / 86_400_000 + 1;

const table = await getVerseOfDayTable(new Date(`${FIRST_DAY}T00:00:00Z`), DAYS);
const days = Object.entries(table);
const folder = path.join("public", VERSE_SOUNDS);

/** How long an mp3 is, by its own frames (one channel, of one rate, as the recorder writes them). */
function secondsOf(file: string): number {
  const b = fs.readFileSync(file);
  const KBPS = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  let at = b.toString("latin1", 0, 3) === "ID3" ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0;
  let frames = 0;
  while (at + 4 <= b.length && b[at] === 0xff && (b[at + 1] & 0xe0) === 0xe0) {
    const kbps = KBPS[b[at + 2] >> 4];
    const rate = [22050, 24000, 16000][(b[at + 2] >> 2) & 3];
    at += Math.floor((72 * kbps * 1000) / rate) + ((b[at + 2] >> 1) & 1);
    frames++;
  }
  return (frames * 576) / 24000;
}

describe("every chosen verse from the first day on has a recording of its own", () => {
  it("covers each day that has a verse chosen for it", () => {
    expect(days.length).toBe(DAYS);
    expect(DAYS).toBeGreaterThan(28);
    const without = days.filter(([, entry]) => !entry.sound).map(([day, entry]) => `${day} ${entry.label}`);
    expect(without, "read them: scripts/voices/verse_of_day.py").toEqual([]);
  });

  it.each(days)("%s: the file is there, as long as its row says, and every word of it has its time", (_, entry) => {
    const file = path.join("public", verseSoundPath(entry)!);
    expect(fs.existsSync(file), file).toBe(true);
    const sound = entry.sound!;
    // The frames hold a little silence of the coder's own, before and after.
    expect(Math.abs(secondsOf(file) - sound.s)).toBeLessThan(0.12);
    expect(sound.at).toHaveLength(wordsOf(entry.text!).length + 1);
    // It begins at once, with the first word of the verse, and ends with the last: no word of anybody else's.
    expect(sound.at[0]).toBeLessThanOrEqual(50);
    expect(sound.s * 100 - sound.at.at(-1)!).toBeLessThan(110);
    // A verse is a sentence, never a chapter.
    expect(sound.s).toBeLessThan(25);
  });

  it("no sound and no row stands there for nothing", () => {
    const wanted = new Set(days.map(([, entry]) => verseSoundName(entry)!));
    expect(Object.keys(SOUNDS).filter((name) => !wanted.has(name))).toEqual([]);
    expect(fs.readdirSync(folder).filter((file) => !wanted.has(file.replace(/\.mp3$/, "")))).toEqual([]);
  });
});

const ENTRY: VerseOfDayEntry = { label: "Luke 12:34", text: "For where your treasure is, there will your heart be also.", href: "/bible/luke/12#v34", source: "gospel", book: "luke", bookName: "Luke", chapter: 12, verse: 34 };
const SOUND: VerseSound = { s: 4.5, at: [35, 60, 80, 110, 160, 190, 210, 230, 250, 300, 330, 386], wave: "z5crkcdjda700005wniaqwsvrcatmkifipna7mmfa8b1" };

describe("the row that travels with the day", () => {
  it("is read as it was made, and left out when it is not one or not of these words", () => {
    expect(readVerseSound(SOUND, ENTRY.text)).toEqual(SOUND);
    for (const bad of [
      null,
      "x",
      [],
      { ...SOUND, s: 0 },
      { ...SOUND, s: "4.5" },
      { ...SOUND, at: SOUND.at.slice(1) },
      { ...SOUND, at: [60, 35, ...SOUND.at.slice(2)] },
      { ...SOUND, at: [...SOUND.at.slice(0, -1), 460] },
      { ...SOUND, at: [35.5, ...SOUND.at.slice(1)] },
      { ...SOUND, wave: "" },
      { ...SOUND, wave: "url(https://elsewhere)" },
    ]) {
      expect(readVerseSound(bad, ENTRY.text)).toBeNull();
    }
    expect(readVerseSound(SOUND, null)).toBeNull();
    expect(readVerseSound(SOUND, "Other words.")).toBeNull();
  });

  it("comes through a content pack, so a verse chosen after an app was built is heard in it; a bad one costs the day nothing", () => {
    expect(readVerseEntry({ ...ENTRY, sound: { ...SOUND, more: 1 } })).toEqual({ ...ENTRY, sound: SOUND });
    expect(readVerseEntry({ ...ENTRY, sound: { ...SOUND, at: [1] } })).toEqual(ENTRY);
    expect(readVerseEntry(ENTRY)).toEqual(ENTRY);
  });

  it("is found by the words the card shows: other words, another name", () => {
    expect(verseSoundName(ENTRY)).toBe("luke-12-34-0b6847a8");
    expect(SOUNDS["luke-12-34-0b6847a8"]).toBeDefined();
    expect(verseSoundName({ ...ENTRY, text: "For where your treasure is." })).not.toBe("luke-12-34-0b6847a8");
    expect(verseSoundName({ ...ENTRY, text: null })).toBeNull();
    expect(verseSoundPath(ENTRY)).toBe("/audio/listen/verse/luke-12-34-0b6847a8.mp3");
  });
});

describe("what is lit as it is read", () => {
  it("a word from the moment it begins, and every one by the end", () => {
    expect(wordsSaid(SOUND, 0)).toBe(0);
    expect(wordsSaid(SOUND, 0.35)).toBe(1);
    expect(wordsSaid(SOUND, 0.59)).toBe(1);
    expect(wordsSaid(SOUND, 0.6)).toBe(2);
    expect(wordsSaid(SOUND, 3.3)).toBe(11);
    expect(wordsSaid(SOUND, 99)).toBe(11);
  });

  it("the shape fills from the first word to the last, and the silence either side is no part of it", () => {
    expect(shareSaid(SOUND, 0)).toBe(0);
    expect(shareSaid(SOUND, 0.35)).toBe(0);
    expect(shareSaid(SOUND, (0.35 + 3.86) / 2)).toBeCloseTo(0.5);
    expect(shareSaid(SOUND, 3.86)).toBe(1);
    expect(shareSaid(SOUND, 4.5)).toBe(1);
  });

  it("the full player lights the same word at the same moment", () => {
    for (const [, entry] of days) {
      const [line] = captionLines(verseSoundCaptions(entry.text!, entry.sound!), entry.sound!.s);
      expect(line.words).toHaveLength(wordsOf(entry.text!).length);
      for (let t = 0; t < entry.sound!.s; t += 0.25) {
        const said = wordsSaid(entry.sound!, t);
        if (said > 0) expect(wordAt(line.words!, t), `${entry.label} at ${t}`).toBe(said - 1);
      }
    }
  });

  it("the shape is a picture of its own, drawn here: nothing is asked of anybody for it", () => {
    const image = waveImage(SOUND.wave);
    expect(image).toMatch(/^url\("data:image\/svg\+xml,[^"]+"\)$/);
    expect(decodeURIComponent(image).match(/M[\d.]+ [\d.]+V[\d.]+/g)).toHaveLength(44);
    expect(halfWave("z5cr00a")).toBe("zr0a");
  });
});
