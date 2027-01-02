// The running line over the reader's pill stands on a ground of its own,
// never across the words under it (fresh eyes L2, 2026-11-11: "The Bible's
// 'v 7 of 38 · 3 min left' line lies across the verse under it", and the
// same on a Father's work, "Hymn I of 19 · 13 min left").
//
// Until January 1, 2027 a fade of the page stood under it and the pill, and
// was made solid behind the line. The fade is gone ("certain themes create a
// shadow at the bottom that should be removed"), so the line stands on the
// pill's own card, with the pill's edge: a small thing that floats, as the
// pill under it does.
//
// What would go wrong if this broke: the verse shows on either side of the
// line's words again, and the line reads as written across it.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { foldingWords } from "@/components/saints/MobileWorkPill";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
const CSS = read("app/globals.css");
const STATUS = read("components/bible/ChapterVerseStatus.tsx");
const WORK = read("components/saints/MobileWorkPill.tsx");
const CHAPTER_PILL = read("components/bible/MobileChapterPill.tsx");

describe("the running line over the reader's pill", () => {
  it("says when it is open, on a chapter and on a Father's work", () => {
    expect(STATUS).toContain('data-running-line=""');
    expect(STATUS).toContain('data-open={show ? "" : undefined}');
    expect(WORK).toContain('data-running-line=""');
    expect(WORK).toContain('data-open={show && text ? "" : undefined}');
  });

  it("on a Father's work, keeps the words it showed while it folds away (a new chapter's line moved 31px as it went)", () => {
    // The render that turns the chapter still holds the last one's open state and minutes: it takes nothing.
    expect(foldingWords("Homily 1 of 11 · 6 min left", "Homily 2 of 11 · 6 min left", true, true)).toBe("Homily 1 of 11 · 6 min left");
    // Folding: the words it showed stay.
    expect(foldingWords("Homily 1 of 11 · 33 min left", "Homily 2 of 11", false, false)).toBe("Homily 1 of 11 · 33 min left");
    // Open, read on: it follows the reading.
    expect(foldingWords("Homily 2 of 11 · 6 min left", "Homily 2 of 11 · 5 min left", true, false)).toBe("Homily 2 of 11 · 5 min left");
    expect(WORK).toMatch(/const turned = seen !== head\.n;\s*if \(turned\) \{/);
    expect(WORK).toMatch(/const keep = foldingWords\(shown, text, show, turned\);\s*if \(keep !== shown\) setShown\(keep\);/);
    expect(WORK).toContain("{show && text ? text : shown}");
  });

  it("stands on the pill's own card, with the pill's edge, on a chapter and on a work alike", () => {
    for (const [file, src] of [["ChapterVerseStatus", STATUS], ["MobileWorkPill", WORK]] as const) {
      const line = /<span className="([^"]*rounded-pill[^"]*text-caption[^"]*)">/.exec(src)?.[1].split(" ") ?? [];
      expect(line, file).toEqual(expect.arrayContaining(["rounded-pill", "ring-1", "ring-line", "bg-card", "truncate", "max-w-full"]));
    }
    // The pill under it says the same two.
    for (const src of [CHAPTER_PILL, WORK]) expect(src).toMatch(/(?:reader-pill-in )?flex h-14 min-w-0 max-w-full items-center gap-0\.5 (?:rounded-pill )?bg-card px-1\.5 shadow-float ring-1 ring-inset ring-line/);
    // And nothing of the screen's foot is drawn for it.
    expect(CSS).not.toMatch(/--foot-raise|\[data-running-line\]/);
  });

  it("opens on the house curve over the pill, which keeps its place, and stays still on the reader's own motion switch", () => {
    expect(STATUS).toContain("grid max-w-full transition-[grid-template-rows,opacity] duration-300 ease-house motion-reduce:transition-none");
    expect(WORK).toContain("grid max-w-full motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-house");
  });
});
