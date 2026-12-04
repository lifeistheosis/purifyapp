// Build 102 note 7, the owner, 2026-12-04: "Turning on the interlinear Greek
// is a little buggy and it's a little low FPS."
//
// Measured on the export at a phone's speed, switched on from John 1's •••
// sheet: the chapter's Greek and the lexicon were read only on the tap; every
// verse was drawn again at once, inside the tap (the switch was read through
// useSyncExternalStore, which React draws at once whatever wraps it); the
// English rows were drawn first and the Greek a moment after them, a second
// drawing of the chapter; and the Greek face's parts came after that, a third
// laying out. The switch stood still for four long frames, the longest 400ms.
//
// What holds it now, each part failing on the code of build 102:
// - the ••• sheet reads the chapter's Greek and fetches its faces once it has
//   risen (lib/bible/warmInterlinear.ts), as the switch would;
// - what was read can be asked for without waiting (peekChapterGreek), so the
//   chapter turns with its Greek in one drawing when the Greek is already read;
// - the chapters hear the switch in a transition (useInterlinearDrawn), so the
//   switch moves first and the chapter follows in a drawing React can pause
//   for each frame; the switch's own row still hears it at once.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetChapterData, loadInterlinear, loadStrongs, loadWebGreek, peekChapterGreek, peekInterlinear, peekStrongs, peekWebGreek } from "../chapterData";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const asked: string[] = [];
beforeEach(() => {
  asked.length = 0;
  forgetChapterData();
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    if (url.includes("/missing/")) return { ok: false, json: async () => null };
    return { ok: true, json: async () => ({ text: { 1: `Ἐν ἀρχῇ (${url})` } }) };
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("what was read is there to draw at once", () => {
  it("is nothing before it is read, and the very object read once it is, with the lexicon", async () => {
    expect(peekChapterGreek("john", 1)).toBeNull();
    const [lines, strongs] = await Promise.all([loadInterlinear("john", 1), loadStrongs()]);
    // The chapter alone is not enough: the Greek is drawn with its lexicon or not yet.
    forgetChapterData();
    await loadInterlinear("john", 1);
    expect(peekInterlinear("john", 1)).not.toBeNull();
    expect(peekChapterGreek("john", 1)).toBeNull();
    const lexicon = await loadStrongs();
    const both = peekChapterGreek("john", 1);
    expect(both?.strongs).toBe(lexicon);
    expect(both?.lines).toBe(peekInterlinear("john", 1));
    expect(lines?.text[1]).toBe(both?.lines.text[1]);
    expect(strongs).toEqual(lexicon);
    expect(peekStrongs()).toBe(lexicon);
  });

  it("never asks for anything", async () => {
    peekChapterGreek("john", 2);
    peekWebGreek("john");
    expect(asked).toEqual([]);
  });

  it("forgets a chapter when the chapter is let go, and a miss is never there", async () => {
    await loadStrongs();
    for (let c = 1; c <= 12; c++) await loadInterlinear("john", c);
    expect(peekChapterGreek("john", 12)).not.toBeNull();
    // The oldest were let go: drawing them waits for their read again.
    expect(peekChapterGreek("john", 1)).toBeNull();
    await loadInterlinear("missing", 1);
    expect(peekInterlinear("missing", 1)).toBeNull();
    await loadWebGreek("john");
    expect(peekWebGreek("john")).not.toBeNull();
  });
});

describe("the ••• sheet reads the Greek the switch would draw", () => {
  it("once the sheet has risen: the chapter's Greek, the lexicon, and the Greek face's parts for its words", async () => {
    vi.resetModules();
    vi.useFakeTimers();
    const load = vi.fn(async () => []);
    vi.stubGlobal("window", { setTimeout, clearTimeout });
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("document", { fonts: { load }, documentElement: {} });
    vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: (v: string) => (v === "--font-greek" ? "'Cardo', 'Cardo Fallback'" : "") }));
    const data = await import("../chapterData");
    data.forgetChapterData();
    const { RISE_MS, warmInterlinear } = await import("../warmInterlinear");

    warmInterlinear("john", 1, false, true);
    await vi.advanceTimersByTimeAsync(RISE_MS - 1);
    expect(asked).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    await vi.runAllTimersAsync();
    expect(asked.sort()).toEqual(["/bible-data/interlinear/john/1.json", "/bible-data/strongs.json"]);
    expect(data.peekChapterGreek("john", 1)).not.toBeNull();
    // The Greek's own face, upright, for the Greek letters the chapter has.
    expect(load).toHaveBeenCalledTimes(1);
    const [font, text] = load.mock.calls[0] as unknown as [string, string];
    expect(font).toBe("16px 'Cardo', 'Cardo Fallback'");
    expect(text).toContain("ἀ");
    expect(text).toContain("ῇ");
  });

  it("on the World English Bible, the places first, then the app's chapters they point to", async () => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubGlobal("window", { setTimeout, clearTimeout });
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(url);
      // Malachi 4 of the WEB stands at the app's Malachi 3:19-24.
      if (url.includes("/web-greek/")) return { ok: true, json: async () => ({ bible: "en-web", book: "malachi", chapters: { 4: { at: [[1, 6, 3, 19]] } } }) };
      return { ok: true, json: async () => ({ text: {} }) };
    });
    const data = await import("../chapterData");
    data.forgetChapterData();
    const { RISE_MS, warmInterlinear } = await import("../warmInterlinear");
    warmInterlinear("malachi", 4, true, true);
    await vi.advanceTimersByTimeAsync(RISE_MS);
    await vi.runAllTimersAsync();
    expect(asked.sort()).toEqual(["/bible-data/interlinear/malachi/3.json", "/bible-data/strongs.json", "/bible-data/web-greek/malachi.json"]);
  });

  it("is called off when the sheet closes first, and stays away in a browser saving data", async () => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubGlobal("window", { setTimeout, clearTimeout });
    vi.stubGlobal("navigator", {});
    const { RISE_MS, warmInterlinear } = await import("../warmInterlinear");
    const off = warmInterlinear("john", 1, false, true);
    await vi.advanceTimersByTimeAsync(RISE_MS - 1);
    off();
    await vi.runAllTimersAsync();
    vi.stubGlobal("navigator", { connection: { saveData: true } });
    warmInterlinear("john", 1, false, false);
    await vi.runAllTimersAsync();
    expect(asked).toEqual([]);
  });

  it("the sheet does it while it is open, where the switch is, and the switch is off", () => {
    const sheet = read("components/bible/ReaderMoreSheet.tsx");
    expect(sheet).toMatch(/useEffect\(\(\) => \{\s*if \(!open \|\| !showInterlinear \|\| greek\) return;\s*return warmInterlinear\(book, chapter, webGreek, isNativeClient\(\)\);/);
    expect(sheet).toContain('const webGreek = shown?.id === "en-web";');
    // The switch itself still hears at once.
    expect(sheet).toContain("const { on: greek, toggle: toggleGreek } = useInterlinear();");
  });
});

describe("the switch moves first, and the chapter follows in one drawing", () => {
  const CHAPTER_SIDE = [
    "components/bible/VerseRow.tsx",
    "components/bible/ChapterReader.tsx",
    "components/bible/ChapterScreen.tsx",
    "components/bible/DownloadedChapter.tsx",
    "components/bible/HebrewNote.tsx",
    "components/bible/GreekNumberingNote.tsx",
  ];

  it("everything a chapter draws hears the switch in a transition, never through the store's own hook", () => {
    for (const file of CHAPTER_SIDE) {
      const source = read(file);
      expect(source, file).toContain("useInterlinearDrawn()");
      expect(source, file).not.toMatch(/\buseInterlinear\(\)/);
    }
    const hook = read("lib/bible/interlinear.ts");
    const drawn = hook.slice(hook.indexOf("export function useInterlinearDrawn"));
    // Only "is the page live yet" comes through the store's way of hearing, never the switch.
    expect(drawn).toContain("useSyncExternalStore(nothingToHear, () => true, () => false)");
    expect(drawn).not.toContain("useSyncExternalStore(subscribe");
    expect(hook).toMatch(/function drawAll\(\): void \{\s*const on = read\(\);\s*startTransition\(\(\) => \{\s*for \(const draw of drawers\) draw\(on\);/);
  });

  it("a chapter whose Greek is already read draws it in the same turn, and a Greek read later arrives as a transition", () => {
    const reader = read("components/bible/ChapterReader.tsx");
    expect(reader).toMatch(/if \(greekWanted && greek\?\.key !== key\) \{\s*const ready = peekChapterGreek\(book, chapter\);\s*if \(ready\) setGreek\(\{ key, data: ready \}\);/);
    expect(reader).toContain("startTransition(() => setGreek(");
    const web = read("components/bible/WebVerse.tsx");
    expect(web).toMatch(/if \(key && read\?\.key !== key\) \{[\s\S]{0,120}const ready = webGreekReady\(slug, list\.split\(","\)\.map\(Number\)\);\s*if \(ready\) setRead\(\{ key, page: ready\.page \}\);/);
    expect(web).toContain("startTransition(() => setRead(");
  });
});
