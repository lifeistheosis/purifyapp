// Build 102 note 3, the owner, 2026-12-04: "Clicking continue reading actually
// is very buggy in terms of it revealing the text and unrevealing the text."
//
// Measured on the export, on St John Chrysostom's card at John 1:16: the fade
// at the teaser's foot vanished in the first frame of the opening and came
// back whole in the first frame of the closing, while only the box's height
// moved; on Show less the card became its teaser at once and the box shrank
// after it; and Continue reading opened about four lines. The card now opens
// and closes in one glide with its fade, keeps his words while it closes, and
// shows a note only a little longer than its teaser whole
// (components/bible/MobileCommentarySheet.tsx). The probe's frames are in
// docs/plans/v2.0/build-102.md, note 3. Each test here fails on build 102.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const card = read("components/bible/MobileCommentarySheet.tsx");
const toggle = card.slice(card.indexOf("const toggle = (button: HTMLElement) => {"), card.indexOf("const visible = brief"));

describe("the teaser's fade glides with the words", () => {
  it("is a length the page registers, so it can move", () => {
    expect(read("app/globals.css")).toMatch(/@property --teaser-fade \{\s*syntax: "<length>";\s*inherits: false;\s*initial-value: 0px;\s*\}/);
  });

  it("the mask fades over --teaser-fade: the teaser's last 4.75rem, and nothing once the card is open", () => {
    expect(card).toContain('const TEASER_FADE = "linear-gradient(to bottom, black calc(100% - var(--teaser-fade)), transparent)";');
    expect(card).toContain('"--teaser-fade": teaser || closing ? FADE : "0px",');
    expect(card).not.toContain('black 62%, transparent');
  });

  it("opening: the fade's glide is set before the card is drawn open, then the box grows with it", () => {
    const start = toggle.indexOf("if (deeper) {");
    const open = toggle.slice(start, toggle.indexOf("return;", start));
    expect(open.indexOf("el.style.transition = FADE_GLIDE;")).toBeGreaterThan(-1);
    expect(open.indexOf("el.style.transition = FADE_GLIDE;")).toBeLessThan(open.indexOf("setDepth("));
    expect(card).toContain("return glide(el, from, to);");
  });
});

describe("closing keeps his words until the box has closed over them", () => {
  it("the box glides to the teaser's height first, and the card turns back to its teaser at the end", () => {
    const close = toggle.slice(toggle.lastIndexOf("setClosing(true);"));
    expect(close).toMatch(/setClosing\(true\);\s*stopClose\.current = glide\(el, el\.offsetHeight, brief \? 0 : restHeight\.current, \(\) => \{[\s\S]*?setClosing\(false\);\s*setDepth\(0\);/);
    // Nothing turns the card back before the glide has run.
    expect(toggle.slice(0, toggle.lastIndexOf("setClosing(true);"))).not.toMatch(/setDepth\(0\);\s*cardRef/);
    expect(toggle).toContain("if (closing) return;");
  });

  it("the room above a brief card's words closes with them, and the button keeps its words while it closes", () => {
    expect(card).toContain('<div className={"space-y-2.5" + (brief && visible.length > 0 ? " pt-4" : "")}>');
    expect(card).toContain("aria-expanded={depth > 0 && !closing}");
  });

  it("with motion reduced, it is still: the card turns back at once", () => {
    expect(toggle).toMatch(/if \(!el \|\| reduced\) \{\s*setDepth\(0\);\s*return;\s*\}/);
    expect(card).toMatch(/if \(!el \|\| from === null \|\| reduced\) return;/);
  });
});

describe("a door to something", () => {
  it("a note no more than 6rem taller than its teaser is shown whole, with no Continue reading", () => {
    expect(card).toContain("const SHORT_REM = 6;");
    expect(card).toContain("setClipped(hidden > 0 || over > SHORT_REM * rem);");
  });
});
