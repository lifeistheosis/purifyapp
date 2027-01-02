import { describe, expect, it } from "vitest";

import { FIRST_DAY } from "../dates";
import { dayOf, FLOOR } from "../floor";
import { pavement, yearFloor } from "../stones/day";
import { copyStones, DEEP, Flight, inTheDark, makeStones, PART, READERS_WAYS, WAYS, type Stage, type Stones } from "../stones/flight";
import { lay, type Laid, type Mask } from "../stones/lay";

/** A ring, drawn without a canvas: a stroke `wide` cells broad. */
function ring(size: number, wide: number): Mask {
  const data = new Uint8Array(size * size);
  const m = size / 2;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    const d = Math.hypot(c - m, r - m);
    data[r * size + c] = d < size * 0.45 && d > size * 0.45 - wide ? 255 : 0;
  }
  return { data, cols: size, rows: size, q: 1, x0: 30, y0: 60 };
}

const stage: Stage = { w: 434, h: 964, cx: 217, cy: 330 };
const LISTS = ["x", "y", "z", "a", "over", "side", "w", "h", "tone"] as const;
const target = lay(ring(220, 30), { pitch: 6.4, seed: 3 });
const whole = (s: Stones) => LISTS.every((k) => s[k].every((v) => Number.isFinite(v)));

describe("stones are laid as a mosaic is", () => {
  it("lays the same picture the same way every time, and another seed another way", () => {
    const again = lay(ring(220, 30), { pitch: 6.4, seed: 3 });
    expect(again.n).toBe(target.n);
    expect([...again.x]).toEqual([...target.x]);
    expect([...lay(ring(220, 30), { pitch: 6.4, seed: 4 }).x]).not.toEqual([...target.x]);
  });

  it("covers the shape, and only the shape", () => {
    const area = Math.PI * (99 ** 2 - 69 ** 2);
    let covered = 0;
    for (let i = 0; i < target.n; i++) {
      covered += target.w[i] * target.h[i];
      const d = Math.hypot(target.x[i] - 140, target.y[i] - 170);
      expect(d).toBeGreaterThan(67);
      expect(d).toBeLessThan(101);
    }
    // The joints between the stones take about a quarter of a wall.
    expect(covered / area).toBeGreaterThan(0.66);
    expect(covered / area).toBeLessThan(0.95);
  });

  it("follows the shape's edge in rows, and is no grid", () => {
    // In a ring each stone lies along the ring: its own side is at a right angle to the way to the middle.
    let along = 0;
    for (let i = 0; i < target.n; i++) {
      const out = Math.atan2(target.y[i] - 170, target.x[i] - 140);
      if (Math.abs(Math.cos(target.a[i] - out)) < 0.2) along++;
    }
    expect(along / target.n).toBeGreaterThan(0.9);
    expect(Math.max(...target.row)).toBeGreaterThanOrEqual(1);
  });

  it("no two stones lie on each other", () => {
    for (let i = 0; i < target.n; i++)
      for (let j = i + 1; j < target.n; j++) {
        const d = Math.hypot(target.x[i] - target.x[j], target.y[i] - target.y[j]);
        expect(d).toBeGreaterThan((Math.min(target.w[i], target.h[i]) + Math.min(target.w[j], target.h[j])) * 0.4);
      }
  });
});

describe("a flight is a function of its moment", () => {
  const n = target.n + 60;
  const dark = inTheDark(n, stage, 6.4);

  it.each(WAYS)("%s begins where the stones are, and ends with the picture laid", (way) => {
    const flight = new Flight(dark, target, way, stage);
    expect(copyStones(flight.at(0, makeStones(n)))).toEqual(dark);
    const end = flight.at(1, makeStones(n));
    const lying = Array.from({ length: n }, (_, i) => i).filter((i) => end.z[i] > DEEP * 0.5);
    expect(lying).toHaveLength(target.n);
    const places = new Set(Array.from(target.x, (x, k) => `${x.toFixed(3)} ${target.y[k].toFixed(3)}`));
    for (const i of lying) {
      expect(places.has(`${end.x[i].toFixed(3)} ${end.y[i].toFixed(3)}`)).toBe(true);
      expect(end.z[i]).toBe(0);
      expect(end.over[i]).toBe(0);
      expect(end.side[i]).toBe(0);
    }
  });

  it.each(WAYS)("%s leaves in the dark what the picture has no place for", (way) => {
    const flight = new Flight(dark, target, way, stage);
    const end = copyStones(flight.at(1, makeStones(n)));
    const spare = Array.from({ length: n }, (_, i) => i).filter((i) => end.z[i] <= DEEP * 0.5);
    expect(spare).toHaveLength(60);
    for (let t = 0.05; t < 1; t += 0.05) {
      const now = flight.at(t, makeStones(n));
      for (const i of spare) for (const k of ["x", "y", "z"] as const) expect(now[k][i]).toBe(dark[k][i]);
    }
  });

  it.each(WAYS)("%s is the same at the same moment, in any order, and never breaks", (way) => {
    const flight = new Flight(dark, target, way, stage);
    const late = copyStones(flight.at(0.7, makeStones(n)));
    for (let t = 0; t <= 1; t += 0.05) expect(whole(flight.at(t, makeStones(n)))).toBe(true);
    expect(copyStones(flight.at(0.7, makeStones(n)))).toEqual(late);
  });

  it.each(READERS_WAYS)("%s goes on from the middle of another flight without a jump", (way) => {
    const first = new Flight(dark, target, "gather", stage);
    const midway = copyStones(first.at(0.5, makeStones(n)));
    const next = new Flight(midway, target, way, stage);
    expect(copyStones(next.at(0, makeStones(n)))).toEqual(midway);
    const soon = next.at(0.004, makeStones(n));
    for (let i = 0; i < n; i++) expect(Math.hypot(soon.x[i] - midway.x[i], soon.y[i] - midway.y[i])).toBeLessThan(12);
  });

  it("asks for no more stones than there are", () => {
    expect(() => new Flight(inTheDark(10, stage, 6.4), target, "gather", stage)).toThrow(/only 10/);
  });

  it("only what lives moves on after it is laid, and it stays near its place", () => {
    const still = new Flight(dark, target, "gather", stage);
    expect(still.lives).toBe(false);
    expect(copyStones(still.at(1, makeStones(n), 9))).toEqual(copyStones(still.at(1, makeStones(n), 0)));
    for (const part of [PART.flame, PART.water, PART.ship]) {
      const living: Laid = { ...target, part: new Uint8Array(target.n).fill(part) };
      const flight = new Flight(dark, living, "gather", stage);
      expect(flight.lives).toBe(true);
      const laid = flight.at(1, makeStones(n), 0);
      let moved = 0;
      for (let s = 0; s < 20; s += 0.7) {
        const now = flight.at(1, makeStones(n), s);
        for (let i = 0; i < n; i++) moved = Math.max(moved, Math.hypot(now.x[i] - laid.x[i], now.y[i] - laid.y[i]));
      }
      expect(moved).toBeGreaterThan(1);
      expect(moved).toBeLessThan(60);
    }
  });
});

describe("the white page at the end", () => {
  it.each([
    [stage, 2600],
    [stage, 1400],
    [{ w: 360, h: 640, cx: 180, cy: 260 }, 2600],
    [{ w: 1194, h: 834, cx: 400, cy: 400 }, 2600],
  ])("is paved from edge to edge with the stones there are (%#)", (stage, most) => {
    const wall = pavement(stage, most);
    expect(wall.n).toBeLessThanOrEqual(most);
    expect(wall.n).toBeGreaterThan(most * 0.9);
    let covered = 0;
    for (let i = 0; i < wall.n; i++) covered += wall.w[i] * wall.h[i];
    expect(covered / (stage.w * stage.h * 1.21)).toBeGreaterThan(0.88);
    // No place of the screen is further from a stone than the stone is wide.
    for (const [x, y] of [[0, 0], [stage.w, 0], [0, stage.h], [stage.w, stage.h], [stage.w / 2, stage.h / 2]]) {
      const near = Math.min(...Array.from({ length: wall.n }, (_, i) => Math.max(Math.abs(wall.x[i] - x) - wall.w[i] * 0.6, Math.abs(wall.y[i] - y) - wall.h[i] * 0.6)));
      expect(near).toBeLessThanOrEqual(0);
    }
    // The courses go up from the foot.
    const foot = Array.from({ length: wall.n }, (_, i) => i).filter((i) => wall.y[i] > stage.h * 0.9);
    const head = Array.from({ length: wall.n }, (_, i) => i).filter((i) => wall.y[i] < stage.h * 0.1);
    expect(Math.max(...foot.map((i) => wall.at[i]))).toBeLessThan(Math.min(...head.map((i) => wall.at[i])));
  });

  it("bears the year, a stone for each day, the days they were here the darkest", () => {
    const here = new Set(Array.from({ length: 365 }, (_, i) => dayOf(i)).filter((d, i) => d >= FIRST_DAY && i % 3 === 0));
    for (const days of [here, null]) {
      let step;
      const steps = yearFloor(days).steps({ pitch: 6.4, most: 2600, family: "sans-serif" });
      do step = steps.next(); while (!step.done);
      const floor = step.value;
      expect(floor.n).toBe(FLOOR.days);
      for (let i = 0; i < floor.n; i++) {
        const day = dayOf(i), black = days ? days.has(day) : day >= FIRST_DAY;
        expect(floor.tone[i], day).toBeGreaterThan(black ? 0.9 : 0.1);
        expect(floor.tone[i], day).toBeLessThan(black ? 1.01 : day >= FIRST_DAY ? 0.4 : 0.2);
        // All of it in the words' sight: nothing under the picture's box, and nothing behind the tracks.
        expect(floor.y[i]).toBeLessThan(440);
        expect(floor.y[i]).toBeGreaterThan(0);
      }
      expect([floor.z, floor.over, floor.side].every((list) => list?.length === floor.n)).toBe(true);
    }
  });
});
