// What scripts/slow-phone.mjs counts (N56). If this broke, a screen that stutters on an older phone would be passed as
// smooth, or one that glides would be sent back.
import { describe, expect, it } from "vitest";

import { FRAME_MS, longPieces, middle, readFrames, readGlass } from "../../../scripts/lib/frames.mjs";

const steady = (n: number, from = 0) => Array.from({ length: n }, (_, i) => from + (i + 1) * FRAME_MS);

describe("the page's own frames", () => {
  it("are all there when one comes every 17 ms", () => {
    expect(readFrames(steady(59), 0, 1000)).toEqual({ drawn: 59, lost: 0, longest: 17 });
  });

  it("are lost for as long as the screen stood still", () => {
    // Ten frames, then nothing for a fifth of a second, then ten more.
    const times = [...steady(10), ...steady(10, 10 * FRAME_MS + 200)];
    const read = readFrames(times, 0, times.at(-1)! + FRAME_MS);
    expect(read.lost).toBe(12);
    expect(read.longest).toBe(217);
  });

  it("are lost at either end too: a page that stops as the finger lifts has stopped", () => {
    expect(readFrames([500, 517], 0, 1000)).toMatchObject({ drawn: 2, longest: 500 });
    expect(readFrames([], 0, 1000).lost).toBe(59);
  });
});

describe("what reached the glass", () => {
  const report = (id: string, state: string, moving = false, at = 10) => ({ id, state, moving, at });

  it("is lost when something should have moved and nothing came", () => {
    expect(readGlass([report("1", "PRESENTED_ALL", true), report("2", "DROPPED", true), report("3", "NO_UPDATE_DESIRED")], 0, 100)).toEqual({ came: 1, lost: 1 });
  });

  it("is not lost when nothing was to move, or when the scroll came and only the page was late", () => {
    expect(readGlass([report("1", "DROPPED"), report("2", "DROPPED", true), report("2", "PRESENTED_PARTIAL", true)], 0, 100)).toEqual({ came: 1, lost: 0 });
  });

  it("is counted only in its own stretch", () => {
    expect(readGlass([report("1", "DROPPED", true, 5), report("2", "DROPPED", true, 500)], 10, 400)).toEqual({ came: 0, lost: 0 });
  });
});

it("counts the long work that touches the stretch, and takes the middle try", () => {
  expect(longPieces([{ at: 0, ms: 60 }, { at: 90, ms: 80.4 }, { at: 300, ms: 51 }], 70, 200)).toEqual({ pieces: 1, worst: 80, all: 80 });
  const t = (glass: number, lost: number) => ({ glass: { lost: glass }, lost, longest: 20 });
  expect(middle([t(9, 1), t(2, 30), t(3, 1)])).toEqual(t(3, 1));
  expect(middle([t(2, 30), t(2, 4)])).toEqual(t(2, 30));
});
