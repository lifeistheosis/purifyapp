// The reader's tools without pills (2.0; his word of 2026-11-29: "also im thinking of trying a new
// design rather than pills we should redo the buttons and the outline or design", and his yes;
// docs/plans/v2.0/reader-tools.md). Fails on the code before it: outlined capsules, gold when on.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { readerPillClass } from "@/components/bible/ReaderPill";

describe("a reader's control", () => {
  it("is its words and its icon: no outline and no capsule, a soft square-cornered fill under the pointer", () => {
    const rest = readerPillClass().split(/\s+/);
    expect(rest).not.toContain("border");
    expect(rest).not.toContain("rounded-pill");
    expect(rest).toContain("rounded-[10px]");
    expect(rest).toContain("hover:bg-paper/[0.08]");
    // Still 40 pixels tall in a 44 pixel touch box.
    expect(rest).toEqual(expect.arrayContaining(["h-10", "hit-44"]));
  });

  it("is the house's white when a toggle is on, never gold", () => {
    const on = readerPillClass({ pressed: true });
    expect(on).toContain("bg-paper text-night");
    expect(on).not.toMatch(/gold/);
  });
});

describe("the Bible's search on a computer", () => {
  it("takes the tools' corners, and the other pages' searches keep theirs", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toContain("[data-reader-chrome] .search-door {\n border-radius: 10px;\n}");
    expect(readFileSync(join(process.cwd(), "components/search/SearchField.tsx"), "utf8")).toContain("rounded-pill ps-[15px] pe-4 text-start");
  });
});

// His note of 2026-11-29 on Ambience while a sound plays: "hovering over a button that's already click/switched on turns the
// text white making it a fully white button, it should contrast nicely even when turned on and hovered on".
describe("a control that is on, under the pointer", () => {
  it("keeps its dark words: the on state names no hover colour for the words, and Ambience wears that state", () => {
    const on = readerPillClass({ pressed: true }).split(/\s+/);
    expect(on.some((c) => c.startsWith("hover:text-"))).toBe(false);
    const ambience = readFileSync(join(process.cwd(), "components/player/AmbienceButton.tsx"), "utf8");
    expect(ambience).toContain("<ReaderPill onClick={open} pressed={lit} aria-haspopup=\"dialog\" aria-label={label} className={className}>");
    expect(ambience).not.toContain("hover:border-paper hover:bg-paper");
  });
});

// His note of 2026-11-29 on the wheel over the book: "doing the first scroll should show it visually going from acts to the next
// book, not just starting on the next book and then it shows it to you".
describe("the wheel's first notch", () => {
  it("opens the column on the choice the reader is on, and rolls it to the next a frame later", () => {
    const wheel = readFileSync(join(process.cwd(), "components/bible/WheelPicker.tsx"), "utf8");
    expect(wheel).toMatch(/if \(!engaged && to !== from && !live\.current\.reduced\) \{[\s\S]*?setAt\(from\);\s*requestAnimationFrame\(\(\) =>\s*requestAnimationFrame\(\(\) => \{\s*if \(target !== null\) setAt\(target\);/);
    // The destination is its own, never overwritten by the draw that shows where the column stands.
    expect(wheel).toContain("let target: number | null = null;");
  });
});
