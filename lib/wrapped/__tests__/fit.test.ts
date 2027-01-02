import { describe, expect, it } from "vitest";

import { HEAD_LEAST, setIn } from "@/components/wrapped/fit";
import { roomOf } from "../play";
import { BOX } from "../stones/shapes";

/** Words as the page sets them, 318 points wide: a head of 28 on 1.16, a line of 17 on 1.45, and something to do under them. */
const words = (head: number, line: number, end = 0, letters = 1) => (h: number, all: number) => {
  const lines = (chars: number, size: number, wide: number) => Math.ceil((chars * size * wide) / 318);
  const [large, small] = [28 * h * all * letters, 17 * all * letters];
  return lines(head, large, 0.52) * large * 1.16 + (line ? 8 + lines(line, small, 0.49) * small * 1.45 : 0) + (end ? 16 + end : 0) + 12;
};
const ROOM = 176;

describe("the words of a scene in their room", () => {
  it("leaves alone what has room", () => {
    expect(setIn(words(24, 80), { room: ROOM, rise: 60, letters: 1 })).toEqual({ head: 1, all: 1, up: 0, long: false });
  });

  it("begins higher first, where the picture leaves room over the words, and by no more than they need", () => {
    const set = setIn(words(50, 130), { room: ROOM, rise: 60, letters: 1 });
    expect(set).toMatchObject({ head: 1, all: 1, long: false });
    expect(set.up).toBeCloseTo(words(50, 130)(1, 1) - ROOM);
  });

  it("then lets the head give way, to the system's next size and no further, and never the line under it", () => {
    const set = setIn(words(48, 130), { room: ROOM, rise: 0, letters: 1 });
    expect(set.head).toBeLessThan(1);
    expect(set.head).toBeGreaterThanOrEqual(HEAD_LEAST);
    expect(set).toMatchObject({ all: 1, up: 0, long: false });
    expect(setIn(words(200, 400), { room: ROOM, rise: 0, letters: 1 })).toMatchObject({ head: HEAD_LEAST, all: 1, long: true });
  });

  it("gives way as a whole where one word of it is wider than its line, and says so when it cannot", () => {
    const narrow = (least: number) => (head: number, all: number) => (head * all > least ? Infinity : 100);
    expect(setIn(narrow(0.9), { room: ROOM, rise: 60, letters: 1 })).toMatchObject({ head: expect.closeTo(0.88), all: 1, up: 0, long: false });
    expect(setIn(narrow(0.5), { room: ROOM, rise: 60, letters: 1 })).toMatchObject({ head: HEAD_LEAST, all: 1, up: 60, long: true });
    expect(setIn(narrow(0.5), { room: ROOM, rise: 60, letters: 1.6 })).toMatchObject({ long: false });
  });

  it("sets a phone's larger letters as large as there is room for, and never under their own size", () => {
    const some = setIn(words(40, 90, 0, 1.5), { room: ROOM * 1.5, rise: 0, letters: 1.5 });
    expect(some).toMatchObject({ long: false });
    const set = setIn(words(60, 200, 52, 1.5), { room: ROOM, rise: 0, letters: 1.5 });
    expect(set.all).toBeCloseTo(1 / 1.5);
    expect(set.long).toBe(true);
  });
});

describe("the room the pictures have", () => {
  const SIZES = [[320, 568], [360, 640], [360, 780], [390, 844], [412, 915], [434, 964]] as const;
  const at = (w: number, h: number, lift = 72) => {
    const box = { left: 20, top: 88, width: w - 40, height: h - 88 - 24 - 176 - 8 };
    return { box, room: roomOf({ width: w, height: h }, box, lift, 2) };
  };

  it("stands a picture higher where something is done under its words, and clear of them", () => {
    for (const [w, h] of SIZES) {
      const { box, room } = at(w, h);
      const words = box.top + box.height + 8 - (72 * 6) / 7;
      expect(room.raised.y + BOX.h * room.raised.k, `${w} by ${h}`).toBeLessThanOrEqual(words);
      expect(room.raised.y + (BOX.h * room.raised.k) / 2).toBeLessThan(room.y + (BOX.h * room.k) / 2);
      // And it stays a picture: on the smallest phone three quarters of its size, on a tall one as large as ever.
      expect(room.raised.k / room.k).toBeGreaterThan(h > 700 ? 0.99 : 0.7);
    }
  });

  it("leaves room over the last picture on a tablet and a computer, whose wave comes out of its box", () => {
    const upright = at(820, 1180).room.raised, wide = roomOf({ width: 1280, height: 800 }, { left: 20, top: 64, width: 645, height: 716 }, 0, 2).raised;
    expect(upright.y).toBeGreaterThanOrEqual(88 + 50 * upright.k - 0.001);
    expect(wide.y).toBeGreaterThanOrEqual(64 + 50 * wide.k - 0.001);
    for (const { k } of [upright, wide]) expect(k).toBeGreaterThan(1.3);
  });

  it("lets words begin higher by no more than is free under the picture, so that none of it is covered", () => {
    for (const [w, h] of SIZES) {
      const { box, room } = at(w, h);
      expect(room.rise).toBeGreaterThanOrEqual(0);
      expect(room.y + BOX.h * room.k, `${w} by ${h}`).toBeLessThanOrEqual(box.top + box.height - room.rise + 0.001);
    }
    expect(at(360, 640).room.rise).toBe(0);
    expect(at(434, 964).room.rise).toBeGreaterThan(50);
  });

  it("raises nothing on a phone that lies on its side, where the words stand beside the picture", () => {
    const { room } = at(844, 390, 0);
    expect(room.rise).toBe(0);
    expect(room.raised).toEqual({ k: room.k, x: room.x, y: room.y });
  });
});
