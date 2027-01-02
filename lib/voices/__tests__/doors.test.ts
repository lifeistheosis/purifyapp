// The sheet where the voice is chosen, and the ways to it (N35).
//
// What a reader would notice if this broke: no way to change who reads, a voice with no sound or with another's, words lit
// that are not the ones being said, or nothing that says a computer reads.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import samples from "@/data/voices/samples.json";
import en from "@/lib/i18n/messages/en.json";
import { wordsOf } from "@/lib/player/captions";
import { readVerseSound } from "@/lib/today/verseSound";
import { SAMPLE, sampleOf } from "@/lib/voices/samples";
import { FIRST_VOICE, VOICES } from "@/lib/voices/voices";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const words = en as Record<string, string>;
const rows = samples.voices as Record<string, { file: string }>;

describe("what each voice says of itself", () => {
  it("is one verse for all of them, word for word as the app has it", () => {
    const chapter = JSON.parse(read(`data/bible/${SAMPLE.book}/${SAMPLE.chapter}.json`)) as unknown;
    expect(JSON.stringify(chapter)).toContain(SAMPLE.text);
  });

  it("has its sound, its shape and a time for each word", () => {
    expect(Object.keys(rows)).toContain(FIRST_VOICE);
    for (const [id, row] of Object.entries(rows)) {
      expect(VOICES.map((v) => v.id), id).toContain(id);
      expect(row.file, id).toMatch(new RegExp(`^${id}-[0-9a-f]{8}$`));
      expect(fs.existsSync(path.join(ROOT, "public/audio/listen/voices", `${row.file}.mp3`)), row.file).toBe(true);
      expect(readVerseSound(row, SAMPLE.text), id).not.toBeNull();
      const sound = sampleOf(id as (typeof VOICES)[number]["id"])!;
      expect(sound.at, id).toHaveLength(wordsOf(SAMPLE.text).length + 1);
      expect([...sound.at].sort((a, b) => a - b), id).toEqual(sound.at);
      expect(sound.at.at(-1)! / 100, id).toBeLessThanOrEqual(sound.s);
    }
  });

  it("leaves no sound behind that no voice says", () => {
    const named = Object.values(rows).map((r) => `${r.file}.mp3`);
    expect(fs.readdirSync(path.join(ROOT, "public/audio/listen/voices")).sort()).toEqual(named.sort());
  });
});

describe("the sheet", () => {
  it("says of every voice whose it is like, and that a computer reads in it", () => {
    for (const v of VOICES) expect(words[v.line], v.id).toBeTruthy();
    expect(words["voices.computer"]).toContain("computer");
    expect(words["voices.readBy"]).toContain("{voice}");
    expect(words["voices.notBy"]).toMatch(/\{voice\}.*\{reader\}/);
    expect(read("components/reader/voices/VoicesSheet.tsx")).toContain('t("voices.computer")');
  });

  it("is mounted once, for every page that opens it", () => {
    expect(read("components/layout/RootFrame.tsx").match(/<VoicesSheet \/>/g)).toHaveLength(1);
  });

  it("is opened from the reading bar while a chapter is read, and from the reader's settings on a phone and a computer", () => {
    const dock = read("components/bible/ReaderDock.tsx");
    expect(dock).toMatch(/\{voice \? \(\s*<button\s+type="button"\s+data-voice-door=""\s+onClick=\{\(\) => openVoices\(\)\}/);
    expect(read("components/bible/ReaderSheet.tsx")).toContain("<VoiceRow at={{ book, chapter,");
    expect(read("components/bible/ReaderSettingsMenu.tsx")).toContain("<VoiceRow at={at} onLeave={() => setOpen(false)} />");
  });
});
