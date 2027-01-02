// The full player on a wide screen: a card beside the page
// (components/player/NowPlayingSheet.tsx, now-playing.css), from 768px up.
//
// Updates 19 measured it with checkMock's pixels at 800 and 1032 (build 95,
// note 25) and found two faults the voices did not bring:
//
//   - the dim behind the docked player was bg-black/55, a black typed in: on
//     Light it stays black where every other sheet's dim takes the palette's
//     own night (components/ui/Sheet.tsx), so checkMock's palette rule failed it;
//   - the docked player stayed on the right in Arabic, its edge on its left
//     (md:left-auto md:border-l md:translate-x-full): placed by left and
//     right, not by start and end, so checkMock's mirror rule failed it.
//
// Both fail here on the code before the mend. From 2.2 (N49) it is a card that
// stands clear of the window's edges, and what places it is in its stylesheet.

import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (rel: string) => readFileSync(path.join(ROOT, rel), "utf8");
const SHEET = read("components/player/NowPlayingSheet.tsx");
const CSS = read("components/player/now-playing.css").replace(/\/\*[\s\S]*?\*\//g, "");
/** The rules of the wide screen, whole. */
const WIDE = CSS.slice(CSS.indexOf("@media (min-width: 768px) and (min-height: 561px)"), CSS.indexOf("\n}", CSS.indexOf("@media (min-width: 768px) and (min-height: 561px)")));

describe("the full player beside the page on a wide screen", () => {
  it("dims the page with the one dim, the look's own, as every sheet does, and a tap on it puts the player away", () => {
    expect(SHEET).toMatch(/onClick=\{closeNowPlaying\} className="np-scrim" \/>/);
    expect(read("components/ui/Sheet.tsx")).toContain("bg-[var(--scrim)]");
    expect(CSS).toMatch(/\.np-scrim \{[^}]*background: var\(--scrim\);/);
    expect(CSS).not.toMatch(/rgba?\(|#[0-9a-f]{3,8}\b(?!,|\s*\d)|\bblack\b/i);
    expect(WIDE).toMatch(/\.np-scrim \{\s*display: block;/);
  });

  it("stands at the end of the line and leaves that way, so it mirrors in Arabic", () => {
    // Placed by start and end: the right in English, the left in Arabic.
    expect(WIDE).toMatch(/\.np-panel \{[^}]*inset-inline: auto 12px;/);
    expect(WIDE).not.toMatch(/[\s;](left|right):/);
    // It leaves toward its own side: right in English, left in Arabic.
    expect(WIDE).toMatch(/\.np-panel \{[^}]*transform: translateX\(calc\(100% \+ 24px\)\);/);
    expect(WIDE).toMatch(/html\[dir="rtl"\] \.np-panel \{\s*transform: translateX\(calc\(-100% - 24px\)\);/);
    expect(WIDE).toMatch(/html\[dir="rtl"\] \[data-now-playing\]\[data-up\] > \.np-panel \{\s*transform: none;/);
  });

  it("is a card on the page's own ground, with the one shadow of what floats, and no line down its side", () => {
    expect(WIDE).toMatch(/\.np-panel \{[^}]*border-radius: 28px;\s*background: var\(--card\);\s*box-shadow: var\(--shadow-float\);/);
    expect(CSS).not.toMatch(/border-(?:inline|left|right)/);
  });

  // Found on the website, 2027-01-02: `--inset-top` is the apps' own name (html.is-native), so in a browser the padding
  // that used it was no value at all, and the player's words began at the glass.
  it("names the phone's edges for a browser too, where the apps' own names for them are not", () => {
    for (const [name, edge] of [["--top-edge", "top"], ["--foot-edge", "bottom"]]) {
      expect(CSS).toContain(`${name}: var(--inset-${edge}, env(safe-area-inset-${edge}, 0px));`);
    }
    expect(CSS.match(/var\(--inset-(?:top|bottom)/g)).toHaveLength(2);
  });
});
