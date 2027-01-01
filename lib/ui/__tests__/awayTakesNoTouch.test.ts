// A control stepping away takes no touch (Gate 6c, 2026-11-17).
//
// The tap walk as a new reader failed a council document's "The council's
// page" (/councils/first-nicaea/the-synodal-letter/, 2 of 2 on that screen,
// docs/handoffs/updates-98s.md): the touch changed nothing. With the touch's
// events logged inside the walk (Updates 98u), pointerdown, touchstart,
// pointerup and touchend all met the link, and the click after them met the
// reader's pill: the walk's scroll to the page's foot had sent the controls
// away (lib/ui/scrollAway.ts), and the pill, at rest just where the last line
// stands, was fading down over it (opacity 0.68 to 0.49, 4 to 6px of its
// 12px) and still drawn, since visibility goes only at the end of the 560ms
// leave (app/globals.css). Its own controls set pointer-events: auto, so the
// rule lets each of them go, with the pill, the top bar's plates and the tab
// bar that leave with it. Nothing changes in how anything looks.
//
// Build 103 note 6 (2026-12-05): the rule once said it to every part by `*`
// after the flag on <body>, and each turn of the flag restyled the whole page
// (Genesis 1: 2,161 of 2,414 elements, 74 to 157ms at a phone's speed). The
// bar now says it once, in --bar-touch, and each control that sets its own
// touch reads it. Walked on the export the same day, against build 103's: at
// rest all ten controls take a tap; 60ms into the leave none of the bars'
// 88 parts does, on both.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("the reader's controls while they step away", () => {
  it("take no touch, they and every control in them, for the whole of the leave", () => {
    // The three bars take none, and say so to what is in them.
    expect(css).toMatch(
      /body\[data-reader-away\] \[data-mobile-topbar\]\[data-plates\] \[data-plates-row\],\s*body\[data-reader-away\] \[data-reader-pill\],\s*body\[data-reader-screen\]\[data-reader-going\] \[data-tab-bar\] \{\s*pointer-events: none;\s*--bar-touch: none;\s*\}/,
    );
    // Each control that sets its own touch reads the bar's word: the plates
    // by their rule, the pill's and the tab bar's inner box by their class.
    expect(css).toMatch(/\[data-mobile-topbar\]\[data-plates\] :is\(a, button\) \{\s*pointer-events: var\(--bar-touch, auto\);/);
    expect(css).toMatch(/\[data-reader-pill\] \.pointer-events-auto,\s*\[data-tab-bar\] \.pointer-events-auto \{\s*pointer-events: var\(--bar-touch, auto\);\s*\}/);
    // And there is no other way in: inside the pills and the tab bar a
    // control is let take touch only by that class, which the rule reads.
    for (const f of ["components/bible/MobileChapterPill.tsx", "components/saints/MobileWorkPill.tsx", "components/reading/TextPill.tsx", "components/nav/MobileTabBar.tsx"]) {
      const src = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(src, f).not.toMatch(/pointerEvents|pointer-events-(?!auto\b|none\b)|\w:pointer-events-auto/);
    }
    // Never again said to every part.
    expect(css).not.toMatch(/\[data-reader-away\][^{},]*\*\s*[,{]/);
  });

  it("is a rule outside every layer, so it holds over the pills' own pointer-events-auto", () => {
    for (const rule of ["[data-reader-pill] .pointer-events-auto,", "body[data-reader-screen][data-reader-going] [data-tab-bar] {\n pointer-events: none;"]) {
      const at = css.indexOf(rule);
      expect(at, rule).toBeGreaterThan(0);
      const before = css.slice(0, at);
      const opened = (before.match(/@layer [a-z]+ \{/g) ?? []).length;
      expect(opened, rule).toBe(0);
    }
  });

  it("still lets them go hidden only at the end of the leave, as they fade", () => {
    expect(css).toMatch(
      /body\[data-reader-away\] \[data-reader-pill\] \{\s*opacity: 0;\s*visibility: hidden;\s*transition:\s*opacity var\(--reader-turn\) var\(--reader-away-ease\),\s*transform var\(--reader-turn\) var\(--reader-away-ease\),\s*visibility 0s linear var\(--reader-turn\);/,
    );
    expect(css).toMatch(/body\[data-reader-screen\]\[data-reader-going\] \[data-tab-bar\] \{\s*visibility: hidden;\s*transform: translateY\(100%\);\s*transition:[^}]*visibility 0s linear var\(--reader-away-duration\);/);
  });
});
