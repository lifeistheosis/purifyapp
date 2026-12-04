// Build 102 note 4, the owner, 2026-12-04: "the patristic commentary, when it
// does come up, it's also buggy and not smooth."
//
// Measured on the export at a phone's speed: John 1:1's commentary sheet took
// three parts of the serif while it rose (Noto Serif's polytonic Greek and its
// combining marks, Lora's combining marks), and each laid the whole sheet out
// again, 42 to 73ms a time. A part of a face is fetched only when a page first
// draws a character in its range, and the sheet was the first to draw them.
// Now the faces a chapter's commentary needs are asked for once the chapter
// has settled (lib/ui/warmFaces.ts, lib/bible/warmCommentary.ts), and the sheet
// rises in faces already there. Each test here fails on the code of build 102.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const { loadChapterCommentary } = vi.hoisted(() => ({ loadChapterCommentary: vi.fn() }));
vi.mock("@/lib/bible/chapterData", () => ({ loadChapterCommentary }));

import { IDLE_LIMIT_MS, SETTLE_MS, warmCommentaryFaces, warmCommentaryFacesWhenIdle, warmCommentaryWhenIdle } from "@/lib/bible/warmCommentary";
import { familyOf, partsText, warmFaces } from "@/lib/ui/warmFaces";

const VARS: Record<string, string> = {
  "--font-lora": "'Lora', 'Lora Fallback'",
  "--font-noto-serif-x": "'Noto Serif', 'Noto Serif Fallback'",
  "--font-dm-sans": "'DM Sans', 'DM Sans Fallback'",
  "--font-noto-sans-x": "'Noto Sans', 'Noto Sans Fallback'",
};
const SERIF = `${VARS["--font-lora"]}, ${VARS["--font-noto-serif-x"]}`;
const SANS = `${VARS["--font-dm-sans"]}, ${VARS["--font-noto-sans-x"]}`;

let load: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.useFakeTimers();
  loadChapterCommentary.mockReset();
  load = vi.fn(async () => []);
  vi.stubGlobal("window", { setTimeout, clearTimeout });
  vi.stubGlobal("navigator", {});
  vi.stubGlobal("document", { fonts: { load }, documentElement: {} });
  vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: (v: string) => VARS[v] ?? "" }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// John 1:1 as the sheet draws it: a Father's words with their Greek, and our summary over them.
const JOHN_1 = {
  "1": [
    {
      author: "St John Chrysostom",
      work: "Homilies on John, 2",
      digest: "He begins with the Word, not with the birth.",
      text: "“In the beginning was the Word” (Ἐν ἀρχῇ ἦν ὁ λόγος); the Evangelist says “was”, not “came to be”.",
      passages: ["θεὸς ἦν ὁ λόγος"],
    },
  ],
};

describe("the parts of a face a text needs", () => {
  it("are its characters past plain ASCII, each once, with one Latin letter for the base part", () => {
    expect(partsText(["Ἐν ἀρχῇ", "abc Ἐν"])).toBe("aἘνἀρχῇ");
    expect(partsText([null, undefined, "plain"])).toBe("a");
    expect(partsText(["αβγδε"], 3)).toHaveLength(3);
  });

  it("are asked of the family the page names, in each style, and never throw", async () => {
    expect(familyOf("--font-lora", "--font-noto-serif-x")).toBe(SERIF);
    warmFaces(SERIF, "aἘ");
    expect(load.mock.calls).toEqual([
      [`16px ${SERIF}`, "aἘ"],
      [`italic 16px ${SERIF}`, "aἘ"],
    ]);
    load.mockImplementation(() => Promise.reject(new Error("offline")));
    expect(() => warmFaces(SERIF, "aἘ")).not.toThrow();
    load.mockImplementation(() => {
      throw new SyntaxError("bad font");
    });
    expect(() => warmFaces(SERIF, "aἘ")).not.toThrow();
    expect(() => warmFaces(null, "aἘ")).not.toThrow();
  });
});

describe("a chapter's commentary: its faces before its sheet rises", () => {
  it("the Fathers' words in the serif, upright and in italic; our summaries and the cards' lines in the sans", () => {
    warmCommentaryFaces(JOHN_1 as never);
    const asked = load.mock.calls as [string, string][];
    const serif = asked.filter(([font]) => font.endsWith(SERIF));
    const sans = asked.filter(([font]) => font.endsWith(SANS));
    expect(serif.map(([font]) => font)).toEqual([`16px ${SERIF}`, `italic 16px ${SERIF}`]);
    for (const [, text] of serif) {
      for (const ch of ["Ἐ", "ῇ", "θ", "ὸ", "“"]) expect(text).toContain(ch);
    }
    expect(sans.map(([font]) => font)).toEqual([`16px ${SANS}`, `italic 16px ${SANS}`]);
  });

  it("in the apps: read once the chapter has settled, then its faces asked for", async () => {
    loadChapterCommentary.mockResolvedValue(JOHN_1);
    warmCommentaryWhenIdle("john", 1, true);
    await vi.advanceTimersByTimeAsync(SETTLE_MS + IDLE_LIMIT_MS);
    expect(loadChapterCommentary).toHaveBeenCalledExactlyOnceWith("john", 1);
    expect(load.mock.calls.some(([font]) => String(font).endsWith(SERIF))).toBe(true);
  });

  it("on the website, where the page brought it: its faces once the chapter has settled, and not where data would be spent", async () => {
    warmCommentaryFacesWhenIdle(JOHN_1 as never, false);
    await vi.advanceTimersByTimeAsync(SETTLE_MS - 1);
    expect(load).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(load).toHaveBeenCalled();
    load.mockClear();
    vi.stubGlobal("navigator", { connection: { saveData: true } });
    warmCommentaryFacesWhenIdle(JOHN_1 as never, false);
    await vi.advanceTimersByTimeAsync(SETTLE_MS + IDLE_LIMIT_MS);
    expect(load).not.toHaveBeenCalled();
  });

  it("each chapter screen asks: the English with its commentary in the page, and the World English Bible after its read", () => {
    const reader = read("components/bible/ChapterReader.tsx");
    expect(reader).toMatch(/if \(!commentary\) return;\s*return warmCommentaryFacesWhenIdle\(commentary, isNativeClient\(\)\);/);
    const web = read("components/bible/DownloadedChapter.tsx");
    expect(web).toMatch(/setReadNotes\(\{ key: `\$\{book\}\/\$\{chapter\}`, data \}\);[\s\S]{0,200}stopFaces = warmCommentaryFacesWhenIdle\(data, isNativeClient\(\)\);/);
    expect(web).toMatch(/live = false;\s*stopFaces\(\);/);
  });
});
