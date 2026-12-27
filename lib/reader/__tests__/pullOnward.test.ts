// A reader's report, 2026-11-30 (Android 1.9): "immediately after I release my
// finger, the page automatically jumps back to the top". The page was turning
// to the next chapter at the end of every swipe that reached an end. The turn
// asks now for a pull begun with the page at its end (lib/reader/pullOnward.ts).

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { NEW_WHEEL_GAP_MS, newPullState, noteEnd, noteKey, noteTouchMove, noteTouchStart, noteWheel, pullingOnward } from "../pullOnward";

describe("the pull onward", () => {
  it("does not turn the page for a swipe that runs out at the end (the reported jump)", () => {
    const s = newPullState();
    noteTouchStart(s, 0);
    noteTouchMove(s, 100);
    noteEnd(s, true, 300); // the swipe's fling reaches the end
    noteTouchMove(s, 320);
    expect(pullingOnward(s, 400)).toBe(false);
    expect(pullingOnward(s, 900)).toBe(false);
  });

  it("turns it for a pull that begins with the page resting at its end", () => {
    const s = newPullState();
    noteTouchStart(s, 0);
    noteEnd(s, true, 300);
    noteTouchStart(s, 2000); // a new finger, at the end
    noteTouchMove(s, 2050);
    expect(pullingOnward(s, 2100)).toBe(true);
    // ...and not once the gesture is long over.
    expect(pullingOnward(s, 2050 + 1600)).toBe(false);
  });

  it("forgets the end once the page leaves it", () => {
    const s = newPullState();
    noteEnd(s, true, 100);
    noteEnd(s, false, 200);
    noteTouchStart(s, 300);
    noteTouchMove(s, 310);
    expect(pullingOnward(s, 320)).toBe(false);
  });

  it("takes a trackpad's glide as one gesture, and a new turn of the wheel at the end as a pull", () => {
    const s = newPullState();
    for (let t = 0; t <= 600; t += 50) noteWheel(s, t); // one glide
    noteEnd(s, true, 400); // it reaches the end mid-glide
    expect(pullingOnward(s, 620)).toBe(false);
    noteWheel(s, 600 + NEW_WHEEL_GAP_MS + 50); // a fresh turn after a pause
    expect(pullingOnward(s, 950)).toBe(true);
  });

  it("takes a key pressed at the end as a pull", () => {
    const s = newPullState();
    noteEnd(s, true, 0);
    noteKey(s, 500);
    expect(pullingOnward(s, 520)).toBe(true);
  });

  it("is what both turns ask: the Bible's and a work's", () => {
    for (const p of ["components/bible/KeepScrolling.tsx", "components/saints/KeepReading.tsx"]) {
      const src = readFileSync(join(process.cwd(), p), "utf8");
      expect(src, p).toContain("if (pullingOnward(pull, now)) {");
      expect(src, p).toContain('window.addEventListener("touchstart", touchStart, { passive: true });');
      expect(src, p).not.toContain("lastGesture < GESTURE_MS");
    }
  });

  it("is never a gesture in a sheet or a menu, and a sheet that opens while the end is held keeps the page", () => {
    for (const p of ["components/bible/KeepScrolling.tsx", "components/saints/KeepReading.tsx"]) {
      const src = readFileSync(join(process.cwd(), p), "utf8");
      expect(src, p).toContain("taken = takenByPanel(e.target);");
      expect(src, p).toContain("if (!taken) noteTouchStart(pull, performance.now());");
      expect(src, p).toContain("if (taken) return;");
      expect(src, p).toContain("if (takenByPanel(e.target)) {");
      expect(src, p).toContain("if (!scrollsOn(e)) return;");
      expect(src, p).toContain("if (panelsOpen() > panels) {");
    }
  });
});
