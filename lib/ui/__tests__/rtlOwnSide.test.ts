// Three things that stood on the wrong side in Arabic and Urdu, seen on 2026-12-26 while the app's words were read
// (docs/plans/v2.1/words/README.md, "Seen on the way"): a post's "..." menu opened past the screen's left edge with its
// words cut off, an empty search field's word stood across the field from its glass, and the saint of the day stood at
// the far side of its row from its picture. The walk that measures them: scripts/rtl-walk.mjs.

import fs from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => fs.readFileSync(file, "utf8");

describe("in Arabic and Urdu", () => {
  it("a menu opens from the edge its button stands at, never past the screen", () => {
    const menu = read("components/community/ActionMenu.tsx");
    expect(menu).toMatch(/getComputedStyle\(buttonRef\.current!\)\.direction === "rtl" \? \{ left: Math\.max\(8, r\.left\) \} : \{ right: Math\.max\(8, window\.innerWidth - r\.right\) \}/);
    expect(menu.match(/\.\.\.end \}/g)).toHaveLength(2);
  });

  it("an empty field's word stands on the page's side, and the words typed choose theirs", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/\nhtml\[dir="rtl"\] :is\(input, textarea\)\[dir="auto"\]:placeholder-shown \{\n direction: rtl;\n\}/);
    // The contact form's hints are in English for everyone: "How can we help?" keeps its mark at its end.
    expect(css).toMatch(/\nhtml\[dir="rtl"\] :is\(input, textarea\)\[dir="auto"\]::placeholder \{\n text-align: right;\n unicode-bidi: plaintext;\n\}/);
  });

  it("the day's saint begins beside its picture: its line is the page's, and the English name reads from the left on it", () => {
    const calendar = read("components/calendar/PhoneCalendar.tsx");
    for (const word of ["c.name", "c.note"]) {
      expect(calendar).toMatch(new RegExp(`<span className=[^\\n]*\\bblock\\b[^\\n]*>\\n\\s*<span lang="en" dir="ltr">\\{${word.replace(".", "\\.")}\\}</span>`));
    }
  });

  // Found on January 2, 2027: the foot of a letter was cut in every tab's title and every bar's.
  it("a shortened line is cut at its side and never under its letters, and still gives way in a row", () => {
    const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const line = ".truncate:is(:lang(ar), :lang(ur)) {";
    expect(css).toContain(`@layer utilities {\n ${line}\n  overflow: clip visible;\n }\n}`);
    // In the layer under the utilities', so a page that says how narrow a line may be has the last word.
    expect(css).toContain(`@layer base {\n ${line}\n  min-width: 0;\n  min-height: 0;\n }\n}`);
  });
});
