import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import ropeUpClose from "@/data/prayers/rope-up-close.json";
import { DEFAULT_SKIN, UP_CLOSE_FRAMES, upCloseFrame } from "@/lib/prayers/rope";
import { glide, handOver, pace, upCloseStrips } from "@/lib/prayers/ropeGlide";

// How the prayer rope moves (his note of 2026-12-23, "the movement isn't really that smooth"). What he would notice if this
// broke: a rope that stops dead at each knot, slips past it and comes back, or steps along in jumps.

/** The rope moved to `to` from rest, frame by frame. */
function run(to: number, ms: number, from = 0, speed = 0) {
  const path: { at: number; speed: number }[] = [{ at: from, speed }];
  while (path.at(-1)!.at < to && path.length < 2000) path.push(glide(path.at(-1)!.at, path.at(-1)!.speed, to, ms));
  return path;
}

describe("a tap's movement", () => {
  it("sets off softly, comes to rest softly, and is never past its knot nor back", () => {
    const path = run(1, 1000 / 60);
    const steps = path.slice(1).map((p, i) => p.at - path[i].at);
    expect(steps.every((s) => s >= 0)).toBe(true);
    expect(Math.max(...path.map((p) => p.at))).toBe(1);
    // The first frame moves less than half of the fastest, and so do the last: neither a jolt nor a dead stop.
    const fastest = Math.max(...steps);
    expect(steps[0]).toBeLessThan(fastest * 0.5);
    expect(steps.at(-1)!).toBeLessThan(fastest * 0.05);
    // From one frame to the next its speed changes by less than half of the fastest: the old start and stop were the whole.
    for (let i = 1; i < steps.length; i++) expect(Math.abs(steps[i] - steps[i - 1])).toBeLessThan(fastest / 2);
  });

  it("answers the finger at once: half the way in a tenth of a second and a bit, nine tenths in a quarter", () => {
    const at = (ms: number) => glide(0, 0, 1, ms).at;
    expect(at(125)).toBeGreaterThan(0.5);
    expect(at(270)).toBeGreaterThan(0.9);
    expect(run(1, 1000 / 60).length / 60).toBeLessThan(0.7);
  });

  it("ends where it would on any phone: one long frame is as many short ones", () => {
    let slow = { at: 0, speed: 0 };
    let quick = { at: 0, speed: 0 };
    for (let i = 0; i < 4; i++) slow = glide(slow.at, slow.speed, 1, 40);
    for (let i = 0; i < 20; i++) quick = glide(quick.at, quick.speed, 1, 8);
    expect(slow.at).toBeCloseTo(quick.at, 9);
    expect(slow.speed).toBeCloseTo(quick.speed, 9);
  });

  it("runs quick taps into one another, and still never passes the last of them", () => {
    let s = { at: 0, speed: 0 };
    let to = 0;
    let highest = 0;
    for (let i = 0; i < 90; i++) {
      if (i % 7 === 0 && to < 12) to += to === 9 ? 2 : 1;
      const before = s;
      s = glide(s.at, s.speed, to, 1000 / 60);
      expect(s.at).toBeGreaterThanOrEqual(before.at);
      expect(s.at).toBeLessThanOrEqual(to);
      highest = Math.max(highest, s.speed);
    }
    expect(highest).toBeGreaterThan(5);
    while (s.at < to) s = glide(s.at, s.speed, to, 1000 / 60);
    expect(s).toEqual({ at: 12, speed: 0 });
  });

  it("does nothing to a rope at rest, or behind the hand", () => {
    expect(glide(3, 0, 3, 16)).toEqual({ at: 3, speed: 0 });
    expect(glide(4, 2, 3, 16)).toEqual({ at: 3, speed: 0 });
  });
});

describe("a phone that cannot keep up", () => {
  it("is told by its late frames, once a third of two dozen are, and stays the plain way after", () => {
    const quick = pace();
    for (let i = 0; i < 200; i++) quick.frame(i % 9 === 0 ? 40 : 16.7);
    expect(quick.behind()).toBe(false);
    const slow = pace();
    for (let i = 0; i < 23; i++) slow.frame(33);
    expect(slow.behind()).toBe(false);
    slow.frame(33);
    expect(slow.behind()).toBe(true);
    for (let i = 0; i < 100; i++) slow.frame(16.7);
    expect(slow.behind()).toBe(true);
  });

  it("hands one picture over to the next midway, both drawn only then; a slow phone never draws two", () => {
    expect([0, 0.2, 0.3].map((s) => handOver(s, false))).toEqual([0, 0, 0]);
    expect(handOver(0.5, false)).toBeCloseTo(0.5, 9);
    expect([0.7, 0.9, 1].map((s) => handOver(s, false))).toEqual([1, 1, 1]);
    for (let s = 0; s <= 1; s += 0.05) expect([0, 1]).toContain(handOver(s, true));
  });
});

describe("Up close, between two pictures", () => {
  const FRAMINGS = Object.keys(ropeUpClose.framings) as (keyof typeof ropeUpClose.framings)[];
  const line = (name: keyof typeof ropeUpClose.framings, k: number) => {
    const p = ropeUpClose.framings[name].path;
    const at = (k - p.from) / p.step;
    const i = Math.floor(at);
    return p.y[i] + (p.y[i + 1] - p.y[i]) * (at - i);
  };

  it("has the rope's line from its render, the hand where the picture has it", () => {
    for (const name of FRAMINGS) {
      const f = ropeUpClose.framings[name];
      expect(line(name, 0)).toBeCloseTo(f.hand.y, -0.5);
      expect(f.path.x.length).toBe(f.path.y.length);
      expect(f.path.d.length).toBe(f.path.y.length);
    }
  });

  it("leaves a picture as it is where it was taken", () => {
    for (const name of FRAMINGS) {
      for (const [sx, sy, sw, sh, dx, dy, dw, dh] of upCloseStrips(name, 0)) {
        expect(sx).toBeCloseTo(dx, 3);
        expect(sy).toBeCloseTo(dy, 3);
        expect(sw).toBeCloseTo(dw, 3);
        expect(sh).toBeCloseTo(dh, 3);
      }
    }
  });

  it("leaves no part of the rope out, in any of its pictures", async () => {
    for (const name of FRAMINGS) {
      const { w, h } = ropeUpClose.framings[name];
      const kept = new Uint8Array(w * h);
      for (const [, , , , dx, dy, dw, dh] of upCloseStrips(name, 0)) {
        for (let y = Math.ceil(dy); y < Math.min(h, dy + dh); y++) kept.fill(1, y * w + Math.max(0, Math.ceil(dx)), y * w + Math.min(w, Math.floor(dx + dw)));
      }
      for (let i = 0; i < UP_CLOSE_FRAMES; i += 5) {
        const { data } = await sharp(path.join(process.cwd(), "public", upCloseFrame(DEFAULT_SKIN, name, i))).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
        let lost = 0;
        for (let p = 0; p < data.length; p++) if (data[p] > 12 && !kept[p]) lost++;
        expect(lost, `${name} ${i}`).toBe(0);
      }
    }
  });

  it("asks a picture for nothing past its own edge, where the iPhone's engine would draw none of the piece (2.1, N8)", () => {
    // WebKit lays an ImageBitmap only when the piece asked for lies whole inside it, counted in single precision.
    const f = Math.fround;
    for (const name of FRAMINGS) {
      const { w, h } = ropeUpClose.framings[name];
      for (let by = -1 / 16; by <= 1 / 16; by += 1 / 640) {
        for (const [sx, sy, sw, sh, dx, dy, dw, dh] of upCloseStrips(name, by)) {
          const inside = f(sx) >= 0 && f(sy) >= 0 && f(f(sx) + f(sw)) <= w && f(f(sy) + f(sh)) <= h;
          expect(inside, `${name}, ${by.toFixed(4)}: ${[sx, sy, sw, sh].map((n) => n.toFixed(2))} of ${w} by ${h}`).toBe(true);
          for (const n of [dx, dy, dw, dh]) expect(Number.isFinite(n)).toBe(true);
        }
      }
    }
  });

  it("covers the rope's line whole, no ground between two bands, however far it has moved", () => {
    for (const name of FRAMINGS) {
      const { h, hand } = ropeUpClose.framings[name];
      for (const by of [-1 / 16, -1 / 40, 0, 1 / 40, 1 / 16]) {
        const strips = upCloseStrips(name, by);
        for (const x of [hand.x - 60, hand.x, hand.x + 60]) {
          const rows = strips.filter(([, , , , dx, , dw]) => dx <= x && x < dx + dw).map(([, , , , , dy, , dh]) => [dy, dy + dh]).sort((a, b) => a[0] - b[0]);
          let to = 0;
          for (const [top, foot] of rows) {
            expect(top, `${name} ${by} at column ${x}`).toBeLessThanOrEqual(to + 0.01);
            to = Math.max(to, foot);
          }
          // Down to the foot; or, drawn back a little, to where the picture's own last row has come (at most a knot's sixteenth,
          // under the tab bar, and the picture before it still lies there until the rope is past the middle).
          const last = h - 36 * 16 * Math.max(0, -by);
          expect(to, `${name} ${by} at column ${x}`).toBeGreaterThanOrEqual(last);
        }
      }
    }
  });

  it("brings the knot in hand down to where the rope has moved it, larger as it nears the eye", () => {
    for (const name of FRAMINGS) {
      const { hand } = ropeUpClose.framings[name];
      // A sixteenth of a knot on: what is now on the hand's line was a sixteenth up the rope from it.
      const [, sy, sw, sh, , dy, dw, dh] = upCloseStrips(name, 1 / 16).filter(([, , , , dx, , dww]) => dx <= hand.x && hand.x < dx + dww).findLast(([, , , , , top, , tall]) => top <= hand.y && hand.y < top + tall)!;
      expect(sy + ((hand.y - dy) / dh) * sh).toBeCloseTo(line(name, 1 / 16), -0.7);
      expect(line(name, 1 / 16)).toBeLessThan(hand.y - 15);
      expect(dw).toBeGreaterThan(sw);
    }
  });
});
