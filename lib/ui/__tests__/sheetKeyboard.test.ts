// Build 97 note 2, the owner: "and it's a jump and a flash for the typing bug". A field in a sheet's
// body, tapped: the keyboard comes, the sheet moves the page only as far as the line being written
// needs, and the WebView's own scroll of the field's whole box into view is put back
// (lib/ui/sheetKeyboard.ts). The numbers are the walk's, at 390 by 844 with a keyboard of 300px, on
// a journal page with a cover (scripts/keyboard-sheet-walk.mjs).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { goesWithKeys, heldHeight, keptScroll } from "@/lib/ui/sheetKeyboard";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("a field in a sheet while the keyboard comes", () => {
  // The page's last field stood at 476 to 729 with the body at 0; the cursor on its first line (31px
  // of words); the keyboard left the body's foot at 470.8. The WebView then scrolled the body to 259.
  const afterWebView = { fieldTop: 217.3, fieldBottom: 470.3, wordsHeight: 31, scrollerBottom: 470.8 };

  it("moves the page only as far as the line being written needs, not as the WebView did", () => {
    // The line ends at 507 with the body at 0: 60px up brings it 24px above the foot.
    expect(keptScroll(0, 259, afterWebView)).toBe(61);
  });

  it("leaves a line already in view where it is", () => {
    // No cover: the field at 247 to 500, the line at 278, in view; the WebView had scrolled 30px.
    expect(keptScroll(0, 30, { fieldTop: 217.4, fieldBottom: 470.4, wordsHeight: 31, scrollerBottom: 470.8 })).toBe(0);
  });

  it("keeps where the reader had scrolled the page to, not the top", () => {
    expect(keptScroll(120, 320, { fieldTop: 150, fieldBottom: 403, wordsHeight: 31, scrollerBottom: 470.8 })).toBe(120);
  });

  it("is the sheet's, so every sheet with a field in its body has it, and the journal keeps no second copy", () => {
    const hook = read("lib/ui/useDraggableSheet.ts");
    expect(hook).toMatch(/holdFieldOnKeyboard\(body, /);
    const composer = read("components/journal/JournalComposer.tsx");
    expect(composer).not.toMatch(/visualViewport|scrollForWritingLine\(/);
  });
});

// For the living's sheet (a `keyboard` sheet) at 390 by 844: 733.4px tall, its edge at rest at 110.6,
// its name field 155.7 to 206.7 below that edge. A 300px keyboard left 544, and the edge rose to the cap
// at 12.8 in one frame (scripts/keyboard-sheet-walk.mjs living, which fails on the old code).
//
// Since build 98 the Android app brings the keys in a step for every frame. A gathering's name and the note
// on a line are as docs/plans/update-notes/own/checks/keyboard.mjs measured them, at 434 by 964.
describe("a sheet that stands on the keyboard", () => {
  const living = { height: 733.4, fieldTop: 155.7, fieldBottom: 206.7, wordsHeight: 51, under: 0 };
  const naming = { height: 323, fieldTop: 79, fieldBottom: 131, wordsHeight: 52, under: 34 };
  const note = { height: 345, fieldTop: 102, fieldBottom: 228, wordsHeight: 24, under: 34 };

  it("goes up with the keys when all of it will stand above them", () => {
    expect(goesWithKeys({ ...naming, foot: 964 })).toBe(true);
    expect(goesWithKeys({ ...note, foot: 964 })).toBe(true);
    // And on the smallest phone it is read on.
    expect(goesWithKeys({ ...note, foot: 640 })).toBe(true);
  });

  it("keeps its edge when it is tall and its field stands high in it: it ends at the keyboard and its body scrolls", () => {
    expect(goesWithKeys({ ...living, foot: 844 })).toBe(false);
    expect(heldHeight({ ...living, rise: 300 })).toBeCloseTo(433.4);
  });

  it("goes up with them when they would cover its field, or a field with much standing under the body", () => {
    expect(goesWithKeys({ ...living, fieldTop: 600, fieldBottom: 651, foot: 844 })).toBe(true);
    expect(goesWithKeys({ ...living, fieldTop: 309, fieldBottom: 360, under: 60, foot: 844 })).toBe(true);
    // The line being written is what counts, not the foot of a tall field.
    expect(goesWithKeys({ ...living, fieldBottom: 500, wordsHeight: 31, foot: 844 })).toBe(false);
  });

  it("never ends above the line being written, however tall the keys", () => {
    // The field ends at 206.7, and 24px are kept under it.
    expect(heldHeight({ ...living, rise: 520 })).toBe(231);
    expect(heldHeight({ ...living, rise: 700 })).toBe(231);
    expect(heldHeight({ ...living, rise: 520, under: 60 })).toBe(291);
  });

  it("moves no further in a step than the keys did, whatever its height and wherever its field", () => {
    for (const foot of [640, 844, 964]) {
      for (let height = 160; height <= foot - 60; height += 37) {
        for (let fieldTop = 60; fieldTop <= height - 60; fieldTop += 41) {
          const field = { fieldTop, fieldBottom: fieldTop + 52, wordsHeight: 52, under: 0 };
          const goes = goesWithKeys({ height, foot, ...field });
          const edge = (rise: number) => Math.max(60, foot - rise - (goes ? height : heldHeight({ height, rise, ...field })));
          const keys = Array.from({ length: 19 }, (_, i) => foot * 0.4 * (1 - (1 - i / 18) ** 3));
          for (let i = 1; i < keys.length; i++) expect(edge(keys[i - 1]) - edge(keys[i])).toBeLessThanOrEqual(keys[i] - keys[i - 1] + 0.01);
        }
      }
    }
  });

  it("is asked once in a rise, for `keyboard` sheets only, through the sheet's hook", () => {
    expect(read("components/ui/Sheet.tsx")).toMatch(/keyboardFoot: keyboard && frame \? frame\.top \+ frame\.height : null/);
    const hook = read("lib/ui/useDraggableSheet.ts");
    expect(hook).toMatch(/from\.goes \?\?= goesWithKeys\(\{/);
    expect(hook).toMatch(/if \(!from\.goes\) panel\.style\.maxHeight = `min\(\$\{heldHeight\(/);
  });
});
