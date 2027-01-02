// "How long do you have?" moves as a page switch does (January 2027): the walk of Android 127 saw 54 and 61% of the screen's
// change in one frame as another time was chosen. Now the shelf is drawn along. The gate's motion walk watches the frames
// (scripts/motion-walk.mjs); this holds the rules.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { drawAlong } from "@/components/reading/drawAlong";
import { buildRoom } from "@/lib/reading/cards";
import { TIMES, forTime } from "@/lib/reading/deck";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

type Row = { transform: string; moved: string[][]; cancelled: number; end: () => void; getAnimations: () => { cancel: () => void }[]; animate: (frames: { transform: string }[]) => unknown };
function row(transform = "none"): Row {
  const r: Row = {
    transform,
    moved: [],
    cancelled: 0,
    end: () => {},
    getAnimations: () => [{ cancel: () => void (r.cancelled += 1) }],
    animate: (frames) => {
      r.moved.push(frames.map((f) => f.transform));
      return { finished: new Promise<void>((done) => (r.end = done)), cancel: () => {} };
    },
  };
  return r;
}
function shelf(was: Row, now: Row, direction = "ltr") {
  vi.stubGlobal("getComputedStyle", (el: Row | object) => ({ transform: (el as Row).transform ?? "none", direction }));
  vi.stubGlobal(
    "DOMMatrix",
    class {
      m41: number;
      constructor(t: string) {
        this.m41 = Number(t.match(/matrix\(1, 0, 0, 1, (-?[\d.]+), 0\)/)![1]);
      }
    },
  );
  return { clientWidth: 390, querySelector: (s: string) => (s.includes(":not(") ? now : was) } as unknown as HTMLElement;
}

describe("a shelf drawn along to other books", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("goes as one band: the new ones come from the end for more time, from the start for less", () => {
    for (const [way, from] of [[1, 390], [-1, -390]] as const) {
      const [was, now] = [row(), row()];
      drawAlong(shelf(was, now), way, () => {});
      expect(was.moved).toEqual([["translateX(0px)", `translateX(${-from}px)`]]);
      expect(now.moved).toEqual([[`translateX(${from}px)`, "translateX(0px)"]]);
    }
  });

  it("goes the other way in a right-to-left page", () => {
    const [was, now] = [row(), row()];
    drawAlong(shelf(was, now, "rtl"), 1, () => {});
    expect(was.moved).toEqual([["translateX(0px)", "translateX(390px)"]]);
    expect(now.moved).toEqual([["translateX(-390px)", "translateX(0px)"]]);
  });

  it("is taken on from where it is by a choice made while it moves", () => {
    const [was, now] = [row("matrix(1, 0, 0, 1, 120, 0)"), row()];
    drawAlong(shelf(was, now), 1, () => {});
    expect(was.cancelled).toBe(1);
    expect(was.moved).toEqual([["translateX(120px)", "translateX(-390px)"]]);
    expect(now.moved).toEqual([["translateX(510px)", "translateX(0px)"]]);
  });

  it("says once that the old ones have gone, and not to a shelf that has moved on", async () => {
    const gone = vi.fn();
    const now = row();
    drawAlong(shelf(row(), now), 1, gone);
    now.end();
    await new Promise((r) => setTimeout(r, 0));
    expect(gone).toHaveBeenCalledTimes(1);

    const stale = vi.fn();
    const next = row();
    const stop = drawAlong(shelf(row(), next), 1, stale);
    stop();
    next.end();
    await new Promise((r) => setTimeout(r, 0));
    expect(stale).not.toHaveBeenCalled();
  });

  it("needs to carry no book from one time to the other: none answers two of them", () => {
    const room = buildRoom(true);
    const keys = TIMES.flatMap((time) => forTime(room, time).map((c) => c.key));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("with motion off is another shelf at once, and what stands under it glides where the height changes", () => {
    const src = read("components/reading/TimeShelf.tsx");
    expect(src).toContain("glide(() => setShelf({ at: i, was: canGlide() ? at : null }), { moves: under });");
    // The first books of the others are read ahead, so they come along with their pictures.
    expect(src).toContain("warmCovers(");
  });
});
