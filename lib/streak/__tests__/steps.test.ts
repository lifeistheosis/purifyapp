// The steps of a streak (N21, his note of December 29, 2026: "7 days to 40 days is impractical"). What a reader would notice
// if this broke: weeks with nothing to reach, a flame with no name, a sheet that counts to a day already past.

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";

import { FLAME_STEPS, flameOf, nextStep } from "../steps";
import { tierLevel } from "../tiers";

const words = en as Record<string, string>;

describe("the next step of a streak", () => {
  it("is never far: under three weeks away until the fortieth day, and fifty days at most after it", () => {
    for (let days = 0; days < 365; days++) {
      const next = nextStep(days);
      expect(next, `${days}`).not.toBeNull();
      expect(next!.to, `${days}`).toBe(days + next!.left);
      expect(next!.from, `${days}`).toBeLessThanOrEqual(days);
      expect(next!.left, `${days}`).toBeGreaterThan(0);
      expect(next!.left, `${days}`).toBeLessThan(days < 40 ? 20 : 51);
    }
    expect(nextStep(365)).toBeNull();
  });

  it("brings two candles at fourteen days and three at twenty-one, between the candle and the lamp", () => {
    expect(FLAME_STEPS.map((f) => f.at)).toEqual([1, 7, 14, 21, 40, 100, 365]);
    expect([7, 13, 14, 20, 21, 39, 40].map((d) => flameOf(d).id)).toEqual(["candle", "candle", "twoCandles", "twoCandles", "threeCandles", "threeCandles", "lamp"]);
    expect([14, 21].map((d) => flameOf(d).lights)).toEqual([2, 3]);
  });

  it("wears the flame that the bar, the rope and the profile have for that day: two more steps, and no other flame", () => {
    for (let days = 1; days <= 400; days++) expect(flameOf(days).flame, `${days}`).toBe(tierLevel(days));
  });

  it("has a name, and a name inside the sentence that counts to it", () => {
    for (const f of FLAME_STEPS) for (const key of [f.name, f.the]) expect(words[key], key).toBeTruthy();
    expect(words["todayNew.toStep.one"]).toContain("{step}");
    expect(words["todayNew.toStep.other"]).toMatch(/\{count\}.*\{step\}/);
  });
});
