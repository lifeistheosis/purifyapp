// The verse's light (the soft pool behind the verse of the day, the verse to
// remember and a kept verse) was 380px wide, centred: on a 360px phone it stood
// 10px past each edge, cut by the page's own clip (the 2.0 gate's export walk,
// section 8, on Today at 360, 2026-12-04). It is never wider than the screen
// now. This test fails on the code of build 102.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const FILES = ["components/today/VerseOfDayView.tsx", "components/today/RememberCard.tsx", "components/you/KeptVerse.tsx"];

describe("the verse's light stays inside the screen", () => {
  it("is as wide as the screen at most, wherever it is drawn", () => {
    let lights = 0;
    for (const file of FILES) {
      const source = readFileSync(join(process.cwd(), file), "utf8");
      for (const m of source.matchAll(/className="(verse-light [^"]*)"/g)) {
        lights += 1;
        expect(m[1], file).toContain("w-[min(380px,100vw)]");
        expect(m[1], file).not.toMatch(/\bw-\[\d+px\]/);
      }
    }
    // Three: a fourth stood on You's empty Learn by heart card, which became a row (2.1, round 12, 19).
    expect(lights).toBe(3);
  });
});
