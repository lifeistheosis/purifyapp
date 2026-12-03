// A book read to its end on a phone lets its place go, so it opens at its start (2.0). Found on the
// export with a finger on 2026-12-03 (scripts/walk-read-to-end.mjs): On the Incarnation's last
// paragraph is 1,160px tall over a foot of 334px, so on a 390 by 844 phone it could never rise above
// the reading line, its place was never let go, and the finished book opened at its end again. The
// page cases fail on the code before the mend.
import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { AT_FOOT_PX, paragraphAtReadingPlace, pastTheEnd } from "../paragraphInView";

const code = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("pastTheEnd", () => {
  const phone = { atLast: true, isEnd: true, line: 380, bandBottom: 760 };

  it("is past once the last paragraph's foot rises above the reading line, as before", () => {
    expect(pastTheEnd({ ...phone, lastBottom: 300, belowFold: 900 })).toBe(true);
  });

  it("is past at the page's foot with the last words on the screen, though they stand below the line", () => {
    expect(pastTheEnd({ ...phone, lastBottom: 510, belowFold: 0 })).toBe(true);
    expect(pastTheEnd({ ...phone, lastBottom: 510, belowFold: AT_FOOT_PX })).toBe(true);
    // A short last paragraph under the line at the foot, the paragraph before it at the line.
    expect(pastTheEnd({ ...phone, atLast: false, lastBottom: 600, belowFold: 0 })).toBe(true);
  });

  it("is not past while the page can still go down", () => {
    expect(pastTheEnd({ ...phone, lastBottom: 510, belowFold: AT_FOOT_PX + 1 })).toBe(false);
    expect(pastTheEnd({ ...phone, atLast: false, lastBottom: 2400, belowFold: 1500 })).toBe(false);
  });

  it("is not past while the last words are under the bars", () => {
    expect(pastTheEnd({ ...phone, lastBottom: 790, belowFold: 0 })).toBe(false);
  });

  it("is never past where the last place is not the work's last paragraph (a closed chapter's top)", () => {
    expect(pastTheEnd({ ...phone, isEnd: false, lastBottom: 300, belowFold: 0 })).toBe(false);
  });
});

/** A phone of 390 by 844 with a tab bar of 84px, and the reader's paragraphs where they stand. */
function phonePage({ rows, scrollY, scrollHeight }: { rows: { place: string; top: number; height: number; end?: true }[]; scrollY: number; scrollHeight: number }) {
  const elements = rows.map((r) => ({
    getAttribute: (name: string) => (name === "data-place" ? r.place : null),
    hasAttribute: (name: string) => name === "data-work-end" && r.end === true,
    getBoundingClientRect: () => ({ top: r.top, bottom: r.top + r.height, left: 0, right: 390, width: 390, height: r.height }),
  }));
  vi.stubGlobal("window", {
    innerHeight: 844,
    innerWidth: 390,
    scrollY,
    getComputedStyle: () => ({ paddingTop: "0px", paddingBottom: "0px", getPropertyValue: (name: string) => (name === "--tab-bar-h" ? "84px" : "") }),
  });
  vi.stubGlobal("document", {
    documentElement: { scrollHeight },
    body: { appendChild: () => undefined },
    createElement: () => ({ setAttribute: () => undefined, style: {}, remove: () => undefined }),
    querySelectorAll: (selector: string) => (selector === "[data-place]" ? elements : []),
  });
}

describe("the reader at On the Incarnation's end, on a phone", () => {
  // The last paragraph is 1,160px tall over a foot of 334px; at the page's foot its bottom stands at
  // 844 - 334 = 510, under the reading line (half of the 760px between the top and the tab bar).
  const end = { scrollY: 40000, scrollHeight: 40844 };

  it("reads the last paragraph as read past at the page's foot", () => {
    phonePage({ ...end, rows: [{ place: "1:40", top: -850, height: 200 }, { place: "1:41", top: -650, height: 1160, end: true }] });
    expect(paragraphAtReadingPlace()).toEqual({ sectionN: 1, paragraph: 41, last: true, past: true });
  });

  it("is not past a screen above the foot, in the same paragraph", () => {
    phonePage({ scrollY: 39500, scrollHeight: 40844, rows: [{ place: "1:40", top: -350, height: 200 }, { place: "1:41", top: -150, height: 1160, end: true }] });
    expect(paragraphAtReadingPlace()).toEqual({ sectionN: 1, paragraph: 41, last: true, past: false });
  });

  it("is not past a few lines in", () => {
    phonePage({ scrollY: 400, scrollHeight: 40844, rows: [{ place: "1:1", top: 120, height: 300 }, { place: "1:2", top: 420, height: 260 }, { place: "1:41", top: 38800, height: 1160, end: true }] });
    expect(paragraphAtReadingPlace()).toEqual({ sectionN: 1, paragraph: 1, last: false, past: false });
  });
});

describe("the keeper at a book's end", () => {
  const keeper = code("components/saints/useWorkPlace.ts");

  it("lets the place go once per visit, and keeps none for a look back at the last paragraph", () => {
    expect(keeper).toMatch(/if \(place\.past\) \{[\s\S]*?if \(ended\) return;\s*ended = true;[\s\S]*?clearPosition\(owner, slug\);/);
    expect(keeper).toContain("if (ended && place.last) return;");
  });
});
