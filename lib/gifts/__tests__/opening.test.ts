// How a gift's box opens, by its geometry. What would go wrong if this broke: the box jumps as it begins or as it comes
// to rest, stands past the edge of a small phone, or its lid passes through its walls. The styles the sides are given
// are read here as a browser reads them, so what is tested is what is drawn.

import { describe, expect, it } from "vitest";

import { CARD_IN, CARD_OUT, closedPlace, closedPose, cord, curve, LIFT_MS, liftFrames, sides, view, type Pose, type Size } from "../opening";

type M = number[][];
const by = (a: M, b: M): M => a.map((r) => b[0].map((_, c) => r.reduce((n, v, i) => n + v * b[i][c], 0)));
const ONE: M = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];

/** A CSS transform, as a matrix. */
function matrix(css: string): M {
  return [...css.matchAll(/([\w]+)\(([^)]*)\)/g)].reduce((m, [, name, inner]) => {
    const n = inner.split(",").map(parseFloat);
    const [c, s] = [Math.cos((n[0] * Math.PI) / 180), Math.sin((n[0] * Math.PI) / 180)];
    const step: Record<string, M> = {
      translate3d: [[1, 0, 0, n[0]], [0, 1, 0, n[1]], [0, 0, 1, n[2]], [0, 0, 0, 1]],
      perspective: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, -1 / n[0], 1]],
      scale: [[n[0], 0, 0, 0], [0, n[0], 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
      rotateX: [[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1]],
      rotateY: [[c, 0, s, 0], [0, 1, 0, 0], [-s, 0, c, 0], [0, 0, 0, 1]],
      rotateZ: [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
    };
    if (!step[name]) throw new Error(`no such move: ${name}`);
    return by(m, step[name]);
  }, ONE);
}
/** Where a side's four corners fall on the screen, from the middle of the card. */
const corners = (css: string, s: Size) =>
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
    const p = by(matrix(css), [[(x * s.w) / 2], [(y * s.h) / 2], [0], [1]]).map((r) => r[0]);
    return [p[0] / p[3], p[1] / p[3]];
  });

const CARD: Size = { w: 326, h: 391.2 };
/** Every phone and card there is: the smallest phone to a computer, a card with no line to one with 280 letters. */
const CARDS: Size[] = [256, 296, 326, 380].flatMap((w) => [w * 1.2, w * 1.5, w * 2.1].map((h) => ({ w, h })));
const ROOM: Size = { w: 300, h: 330 };

describe("the closed box", () => {
  it("fits the room it is given, whatever its card, with its middle on the middle of where the card will rest", () => {
    for (const card of CARDS) {
      const pose = closedPose(card, ROOM);
      const at = sides(card).flatMap((s) => corners(`${view(pose)} ${s.at}`, s));
      const [xs, ys] = [at.map((p) => p[0]), at.map((p) => p[1])];
      const [left, right, top, foot] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      expect(right - left, `${card.w}x${card.h}`).toBeLessThan(ROOM.w + 2);
      expect(foot - top, `${card.w}x${card.h}`).toBeLessThan(ROOM.h + 2);
      expect(Math.abs(left + right)).toBeLessThan(3);
      expect(Math.abs(top + foot)).toBeLessThan(3);
    }
  });

  it("stands with its name in what the window shows over the button, on every phone", () => {
    for (const card of CARDS)
      for (const foot of [480, 652, 756, 827]) {
        const rest = 28 + Math.max(card.h, foot - 48) / 2;
        const { pose, name } = closedPlace(card, { top: 0, foot }, rest, 34);
        const at = sides(card).flatMap((s) => corners(`${view(pose)} ${s.at}`, s)).map((p) => p[1] + rest);
        expect(Math.min(...at), `${card.w}x${card.h} over ${foot}`).toBeGreaterThan(20);
        expect(name, `${card.w}x${card.h} over ${foot}`).toBeGreaterThan(Math.max(...at) + 30);
        expect(name + 34).toBeLessThan(foot - 20);
      }
  });

  it("keeps room under its name for the words of a failed opening, and moves for them only where they would stand on the button", () => {
    for (const card of CARDS)
      for (const foot of [480, 652, 756, 827])
        for (const [name, words] of [[34, 24], [34, 48], [102, 144]]) {
          const rest = 28 + Math.max(card.h, foot - 48) / 2;
          const [plain, kept] = [closedPlace(card, { top: 0, foot }, rest, name), closedPlace(card, { top: 0, foot }, rest, name, words)];
          // Its box is never drawn under 80 high, and in a window that small the page scrolls.
          if (foot - 40 - name - 28 - 8 - words - 12 >= 80) expect(kept.name + name + 8 + words, `${card.w}x${card.h} over ${foot}, ${words}`).toBeLessThanOrEqual(foot - 12 + 0.01);
          if (plain.name + name + 8 + words <= foot - 12) expect(kept).toEqual(plain);
        }
  });

  it("is tied once: down its front, and over its lid in two halves that end at its edges", () => {
    const tie = cord(CARD);
    const lid = sides(CARD).find((s) => s.name === "lid-top")!;
    expect(tie.lid.w).toBe(lid.w);
    expect(tie.lid.h - lid.h).toBeLessThan(2);
  });
});

describe("the lift", () => {
  const pose: Pose = closedPose(CARD, ROOM);
  const all = [...sides(CARD), { name: "card", part: "card" as const, at: "", ...CARD }];
  const frames = all.map((s) => ({ s, moves: liftFrames(pose, s.part, s.at) }));

  it("begins where the box stands and ends where the open box stands, so nothing jumps at either end", () => {
    for (const { s, moves } of frames) {
      const [first, last] = [moves[0].transform as string, moves[moves.length - 1].transform as string];
      const near = (a: string, b: string) => corners(a, s).forEach((p, i) => p.forEach((v, k) => expect(v, s.name).toBeCloseTo(corners(b, s)[i][k], 1)));
      near(first, `${view(pose)} ${s.part === "card" ? CARD_IN : s.at}`);
      if (s.part !== "lid") near(last, `${view(pose, 1)} ${s.part === "card" ? CARD_OUT : s.at}`);
      else expect(moves[moves.length - 1].opacity).toBe(0);
    }
  });

  it("brings the card to rest flat, straight and at its own size, so its words are sharp", () => {
    const moves = frames.find((f) => f.s.name === "card")!.moves;
    corners(moves[moves.length - 1].transform as string, CARD).forEach(([x, y]) => {
      expect(Math.abs(x)).toBeCloseTo(CARD.w / 2, 3);
      expect(Math.abs(y)).toBeCloseTo(CARD.h / 2, 3);
    });
  });

  it("moves evenly: between two moments no corner leaps", () => {
    for (const { s, moves } of frames)
      for (let i = 1; i < moves.length; i++) {
        if (moves[i].opacity === 0) continue;
        const [was, is] = [moves[i - 1], moves[i]].map((m) => corners(m.transform as string, s));
        for (let k = 0; k < 4; k++) expect(Math.hypot(is[k][0] - was[k][0], is[k][1] - was[k][1]), `${s.name} at ${Math.round((LIFT_MS * i) / (moves.length - 1))}`).toBeLessThan(90);
      }
  });

  it("raises the lid clear of the walls before it goes back over them", () => {
    const lid = frames.find((f) => f.s.name === "lid-top")!;
    const still = lid.s.at;
    for (const m of lid.moves) {
      // Its own move is what stands between the view and its place on the box.
      const own = (m.transform as string).slice(0, -still.length).trimEnd().match(/translate3d\(0px,(-?[\d.]+)px,(-?[\d.]+)px\) rotateX\((-?[\d.]+)deg\)$/)!;
      const [back, up] = [-Number(own[1]), Number(own[2])];
      if (back > 6) expect(up).toBeGreaterThan(27);
    }
  });

  it("has the lid gone before the card has come to rest", () => {
    const { moves } = frames.find((f) => f.s.name === "lid-top")!;
    const gone = moves.findIndex((m) => m.opacity === 0);
    expect((LIFT_MS * gone) / (moves.length - 1)).toBeLessThan(700);
  });
});

describe("a curve", () => {
  it("runs from 0 to 1 and never turns back", () => {
    const f = curve(0.5, 0, 0.14, 1);
    expect([f(0), f(1)]).toEqual([0, 1]);
    for (let i = 1; i <= 50; i++) expect(f(i / 50)).toBeGreaterThanOrEqual(f((i - 1) / 50));
    // The straight one gives back what it is given.
    expect(curve(0.25, 0.25, 0.75, 0.75)(0.3)).toBeCloseTo(0.3, 5);
  });
});
