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
