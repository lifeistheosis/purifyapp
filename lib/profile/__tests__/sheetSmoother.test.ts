// Build 95 note 13 (the owner, 2026-11-13, a screenshot of a reader's
// profile sheet): "make the profile system even smoother". Recorded frame by
// frame on the export with motion on, before:
//   - the card slid up holding its loading lines, and when the profile came
//     its top jumped 432px in one frame, and 10px more when the verse came;
//   - a door's panel swapped for the next in one frame;
//   - flicked away, the card stood almost still for two frames (395, 399,
//     408px after a release at 2.4px a millisecond) and was then pulled off.
// Since then a flicked card leaves at the finger's speed, and what arrives
// after its loading lines fades in. The other two are gone with what caused
// them (N41, N47): the card is as tall from its first frame as it will be
// (profileStill.test.ts), and its parts stand one under another.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ARRIVE } from "@/components/community/profile/ProfileCard";
import { throwMs } from "@/lib/ui/useDraggableSheet";

const ROOT = process.cwd();
const read = (...p: string[]) => readFileSync(join(ROOT, ...p), "utf8");

describe("the profile sheet, smoother (build 95 note 13)", () => {
  it("lets a flicked sheet go at the finger's speed, and a slow release from a stop", () => {
    // 2.4px a millisecond (the export's flick), 540px to the screen's edge.
    expect(throwMs(540, 2.4)).toBe(225);
    // A very fast flick still takes a moment; a long, slow one no longer than a close.
    expect(throwMs(100, 5)).toBe(120);
    expect(throwMs(2000, 0.8)).toBe(300);
    // No flick: the ordinary close, which starts from a stop.
    expect(throwMs(540, 0.3)).toBeNull();
    expect(throwMs(0, 3)).toBeNull();
    // It begins in the frame it is let go, and a frame along its way: the close
    // in a layout effect (a passive one began after the next frame was drawn),
    // the throw with a frame's head start (a transition's first frame is where
    // it starts). Before, it stood still under the lifted finger.
    const hook = read("lib", "ui", "useDraggableSheet.ts");
    expect(hook).toMatch(/useLayoutEffect\(\(\) => \{\s*if \(open\) \{\s*closing\.current = false;\s*setMounted\(true\);/);
    expect(hook).toMatch(/kind === "throw"\s*\?\s*`transform \$\{ms\}ms \$\{ease\} -\$\{THROW_HEAD_START_MS\}ms`/);
    expect(hook).toMatch(/const THROW_HEAD_START_MS = 16;/);
  });

  it("fades in what arrives after its loading lines: opacity only, filling backwards, motion on", () => {
    expect(ARRIVE).toBe("pf-fade");
    const css = read("components", "community", "profile", "profile.css");
    expect(css).toMatch(/@keyframes pf-fade \{\s*from \{ opacity: 0; \}\s*\}/);
    expect(css).toMatch(/\.pf-fade \{\s*animation: pf-fade var\(--duration-base\) var\(--ease-house\) backwards;/);
    const viewer = read("components", "community", "profile", "ProfileViewer.tsx");
    expect(viewer).toMatch(/<div className=\{cn\("grid gap-3", ARRIVE\)\}>\s*<ProfileAbout/);
    const card = read("components", "community", "profile", "ProfileCard.tsx");
    expect(card).toMatch(/words\?\.text \? \(\s*<p dir="auto" className=\{cn\([^)]*ARRIVE\)\}>\{words\.text\}<\/p>/);
  });
});
