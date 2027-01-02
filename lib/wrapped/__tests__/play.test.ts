import { beforeEach, describe, expect, it, vi } from "vitest";

import { FILM_FRAME } from "../stones/scenery";

// The clock of the story, without a screen: each frame is a hundredth of a second, and nothing is drawn.
vi.mock("../stones/draw", async (real) => ({ ...(await real<typeof import("../stones/draw")>()), stonePainter: () => ({ paint: () => {}, size: () => {}, color: () => {}, dispose: () => {} }) }));

import { Play, roomOf, type Place } from "../play";
import type { Beat, Scene } from "../story";
import { oneStone } from "../stones/pictures";

let now = 0;
let frame: ((at: number) => void) | null = null;
const run = (ms: number) => {
  for (const end = now + ms; now < end; ) {
    now += 10;
    frame?.(now);
  }
};
const beat = (head: string): Beat => ({ picture: oneStone(), way: "fall", ms: 1500, hold: 1600, words: { head } });
const story: Scene[] = [{ id: "open", beats: [beat("first"), beat("second")] }, { id: "last", beats: [beat("third")] }];
const roomAt = (width: number, height: number, dpr = 2) => roomOf({ width, height }, { left: 20, top: 64, width: width - 40, height: height - 260 }, 72, dpr);

describe("the clock of the story", () => {
  const seen: [string, number][] = [];
  const play = () =>
    new Play({
      canvas: {} as HTMLCanvasElement,
      over: { style: {} } as HTMLElement,
      story,
      family: "sans",
      still: false,
      slow: false,
      colorsOf: () => ({}) as never,
      onDay: () => {},
      onPlace: ({ scene, beat }: Place) => seen.push([`${scene}.${beat}`, now]),
      onLanded: () => {},
      onFill: () => {},
      onTick: () => {},
    });
  beforeEach(() => {
    seen.length = 0;
    now = 0;
    frame = null;
    vi.stubGlobal("requestAnimationFrame", (f: (at: number) => void) => ((frame = f), 1));
    vi.stubGlobal("cancelAnimationFrame", () => (frame = null));
    vi.stubGlobal("performance", { now: () => now });
  });

  it("lets the first stone fall, though the page says how large it is once more as soon as it is watched", () => {
    const p = play();
    p.measure(roomAt(434, 964));
    run(20);
    p.measure(roomAt(434, 964));
    run(3040);
    expect(seen.map(([place]) => place)).toEqual(["0.0"]);
    run(80);
    expect(seen.map(([place]) => place)).toEqual(["0.0", "0.1"]);
    // Three seconds and a tenth: the flight, and the time its words need.
    expect(seen[1][1]).toBeGreaterThanOrEqual(3100);
  });

  it("stands in its new place at once when the phone is turned, and goes on from there", () => {
    const p = play();
    p.measure(roomAt(434, 964));
    run(200);
    p.measure(roomAt(964, 434));
    // What was in the air lies now: only its time to be read is left.
    run(1660);
    expect(seen.map(([place]) => place)).toEqual(["0.0", "0.1"]);
  });

  it("stands while it is held, and goes on and back by one picture", () => {
    const p = play();
    p.measure(roomAt(434, 964));
    p.hold("button", true);
    run(9000);
    expect(seen).toHaveLength(1);
    p.hold("button", false);
    p.step(1);
    p.step(1);
    p.step(-1);
    expect(seen.map(([place]) => place)).toEqual(["0.0", "0.1", "1.0", "0.1"]);
  });
});

it("the film's wall has the same room, but for what is said under it", () => {
  const { film, stage } = roomAt(434, 964);
  // Its frame is no wider than the page, and ends above its words.
  expect(film.k * FILM_FRAME.w).toBeLessThanOrEqual(394.01);
  expect(film.y + (FILM_FRAME.y + FILM_FRAME.h) * film.k).toBeLessThanOrEqual(64 + (964 - 260) - 72 + 0.01);
  expect(stage).toMatchObject({ w: 434, h: 964 });
});
