// The arch of the users' Vault is built of a reader's own days, one stone for each (the update notes' N86).
//
// What a reader would notice if this broke: a stone that is not laid on the day they came, an arch that loses stones after a
// day missed, or one that stands otherwise each time it is opened.

import { describe, expect, it } from "vitest";

import { ARCH, ARCH_STONES, archPaths, archStones, OPENING, openingPath, stonesLaid, wholeArch } from "../arch";

const count = (tones: readonly string[]): number => tones.join("").split("M").length - 1;

describe("the arch", () => {
  it("is a year of days: the last one closes the crown, and no day after it takes anything away", () => {
    expect(archStones()).toHaveLength(ARCH_STONES);
    for (const [days, stones] of [[0, 0], [1, 1], [212, 212], [365, 365], [366, 365], [2000, 365], [-3, 0], [Number.NaN, 0]]) expect(stonesLaid(days), String(days)).toBe(stones);
  });

  it("is laid from the ground up, left and right in turn, and only ever grows", () => {
    const mid = (i: number) => {
      const c = archStones()[i].corners;
      return { x: c.reduce((n, [x]) => n + x, 0) / 4, y: c.reduce((n, [, y]) => n + y, 0) / 4 };
    };
    // A whole first row before the second one is begun, on both sides.
    for (let i = 0; i < ARCH.rings * 2; i++) expect(mid(i).y, `stone ${i}`).toBeGreaterThan(ARCH.h - ARCH.pitch);
    expect(mid(0).x).toBeLessThan(ARCH.w / 2);
    expect(mid(1).x).toBeGreaterThan(ARCH.w / 2);
    // The last one stands at the very top.
    expect(Math.abs(mid(ARCH_STONES - 1).x - ARCH.w / 2)).toBeLessThan(ARCH.pitch);
    for (const days of [1, 40, 211]) {
      const now = archPaths(days), next = archPaths(days + 1);
      expect(count(next.laid)).toBe(count(now.laid) + 1);
      // The one that was the newest lies where it lay.
      expect(next.laid.join("")).toContain(now.newest!);
    }
  });

  it("keeps the stones a reader has not seen laid apart, and the newest by itself", () => {
    const { laid, fresh, newest } = archPaths(212, 205);
    expect(count(laid)).toBe(205);
    expect(count(fresh)).toBe(6);
    expect(newest).toMatch(/^M/);
    expect(count(archPaths(212).fresh)).toBe(0);
    expect(archPaths(0)).toEqual({ laid: ["", "", ""], fresh: ["", "", ""], newest: null });
    // Seen on another phone, or after days were counted anew: never more than there are.
    expect(count(archPaths(10, 300).laid)).toBe(9);
  });

  it("is the same arch each time it is drawn, whole and inside its picture, with room left for what stands in it", () => {
    expect(wholeArch()).toBe(wholeArch());
    expect(count([wholeArch()])).toBe(ARCH_STONES);
    for (const { corners } of archStones())
      for (const [x, y] of corners) {
        expect(x).toBeGreaterThan(-1);
        expect(x).toBeLessThan(ARCH.w + 1);
        expect(y).toBeGreaterThan(-1);
        expect(y).toBeLessThan(ARCH.h + 1);
      }
    expect(OPENING.x).toBeGreaterThan(ARCH.rings * ARCH.pitch);
    expect(openingPath()).toMatch(/^M43 323V/);
  });

  it("is light: a phone draws the whole of it from a few thousand letters", () => {
    expect(wholeArch().length).toBeLessThan(16_000);
  });
});
