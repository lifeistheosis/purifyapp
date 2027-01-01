// The bars, the reader's controls and the mini player go with the finger
// (2.1, N22). His words: "the bars hide on scroll on long pages, like Today,
// the Bible and prayers, and always stay on short pages, like Settings and
// Profile. They ignore tiny movements and always finish fully open or fully
// hidden"; "following the finger, at the same pace in both directions. No long
// delay going down and no sudden pop going up."
//
// What a reader would notice if this broke: the bars waiting for a long
// scroll and then leaving by themselves, popping back at a nudge, twitching
// under a still thumb, or left standing half way.
//
// Fails on the code before the mend: there was no way between, only a turn
// after 80px down and 32px up.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HALF_COMING, HALF_GOING, chase, followDraw, GLIDE_MS, nearerEnd, REST_MS, SLOP_DOWN_PX, SLOP_UP_PX, stepFollow, TRAVEL_PX, type Follow } from "@/lib/ui/followFinger";
import { barsStay, END_PX, keepsBars, TOP_PX, watchScrollAway } from "@/lib/ui/scrollAway";

const TOP = 24;
const SHOWN: Follow = { p: 0, run: 0, y: 1000 };
const AWAY: Follow = { p: 1, run: 0, y: 1000 };
/** The page goes through each place in turn, by the reader's hand unless told. */
const go = (from: Follow, places: number[], byHand = true) => places.reduce((s, y) => stepFollow(s, y, byHand, TOP), from);
/** Every `step` px from the one place to the other. */
const walk = (from: number, to: number, step = 4) => Array.from({ length: Math.ceil(Math.abs(to - from) / step) }, (_, i) => from + Math.sign(to - from) * Math.min((i + 1) * step, Math.abs(to - from)));

describe("how far gone the finger has taken them", () => {
  it("a tiny movement moves nothing, either way, and a thumb resting on the glass neither", () => {
    expect(go(SHOWN, walk(1000, 1000 + SLOP_DOWN_PX)).p).toBe(0);
    expect(go(AWAY, walk(1000, 1000 - SLOP_UP_PX)).p).toBe(1);
    expect(go(SHOWN, [1008, 1002, 1009, 1003, 1010, 1004]).p).toBe(0);
    // A thumb rolls back as it lifts, and the page went back by as much as 27 (2026-12-28).
    expect(SLOP_UP_PX).toBeGreaterThan(27);
  });

  it("past it they go with the page, px for px, and the same amount takes them either way", () => {
    const down = (px: number) => go(SHOWN, walk(1000, 1000 + SLOP_DOWN_PX + px)).p;
    const up = (px: number) => go(AWAY, walk(1000, 1000 - SLOP_UP_PX - px)).p;
    for (const px of [12, 24, 36, 60]) {
      expect(down(px), `${px} down`).toBeCloseTo(px / TRAVEL_PX, 5);
      expect(up(px), `${px} up`).toBeCloseTo(1 - px / TRAVEL_PX, 5);
    }
    expect(down(TRAVEL_PX)).toBe(1);
    expect(up(TRAVEL_PX)).toBe(0);
  });

  it("no long delay: they have begun within a line of text, and are away by what it once took to begin", () => {
    expect(SLOP_DOWN_PX).toBeLessThan(20);
    expect(SLOP_DOWN_PX + TRAVEL_PX).toBeLessThanOrEqual(84);
  });

  it("part of the way there, they follow a turn of the finger at once", () => {
    const half = go(SHOWN, walk(1000, 1048));
    expect(half.p).toBeCloseTo(0.5, 5);
    expect(go(half, [1044]).p).toBeLessThan(half.p);
    expect(go(half, [1044, 1048]).p).toBeCloseTo(half.p, 5);
  });

  it("at the page's top they stand in sight, and come back to it with the page, whoever moved it", () => {
    expect(go({ ...AWAY, y: 200 }, [TOP]).p).toBe(0);
    expect(go({ ...AWAY, y: 200 }, [0], false).p).toBe(0);
    expect(go({ ...AWAY, y: 200 }, [TOP + TRAVEL_PX / 2], false).p).toBeCloseTo(0.5, 5);
  });

  it("a scroll the page makes by itself moves nothing, and the reader's next one starts from there", () => {
    expect(go(SHOWN, [2400], false)).toEqual({ p: 0, run: 0, y: 2400 });
    expect(go(AWAY, [800], false).p).toBe(1);
  });

  it("left half way, they go to the nearer end", () => {
    expect([0.05, 0.49, 0.5, 0.9].map(nearerEnd)).toEqual([0, 0, 1, 1]);
  });
});

describe("how it is drawn", () => {
  /** Every place it is drawn at on the way from one end to the other, at 60 frames a second. */
  function frames(from: number, want: number, ms = 1000 / 60) {
    const seen = [from];
    let at = from;
    let speed = 0;
    for (let i = 0; i < 400 && at !== want; i += 1) {
      ({ at, speed } = chase(at, speed, want, ms));
      seen.push(at);
    }
    return seen;
  }

  it("a throw is a slide, never a jump, and takes as long down as up", () => {
    const down = frames(0, 1);
    const up = frames(1, 0);
    expect(up.map((p) => 1 - p).map((p) => p.toFixed(6))).toEqual(down.map((p) => p.toFixed(6)));
    const steps = down.slice(1).map((p, i) => p - down[i]);
    // The old way back went a fifth of the way in one frame.
    expect(Math.max(...steps)).toBeLessThan(0.08);
    expect(Math.min(...steps)).toBeGreaterThan(0);
    const took = (down.length - 1) * (1000 / 60);
    expect(took).toBeGreaterThan(GLIDE_MS);
    expect(took).toBeLessThan(GLIDE_MS + 160);
  });

  it("keeps to the same time on a screen of 120 frames a second, and a lost frame is not a leap", () => {
    const sixty = (frames(0, 1).length - 1) * (1000 / 60);
    const twice = (frames(0, 1, 1000 / 120).length - 1) * (1000 / 120);
    expect(Math.abs(sixty - twice)).toBeLessThan(40);
    expect(chase(0.2, 1 / GLIDE_MS, 1, 900).at).toBeLessThan(0.2 + 0.2);
  });

  it("never goes past where the finger is", () => {
    for (const want of [0.1, 0.33, 0.7]) for (const p of frames(0, want)) expect(p).toBeLessThanOrEqual(want);
  });
});

describe("the movements the stylesheet asks for, held and moved by hand", () => {
  type Part = { transitionProperty?: string; playState: string; currentTime: number; pause(): void; play(): void; finish(): void; cancel(): void; effect: { getComputedTiming(): { endTime: number }; updateTiming(t: object): void } };
  let running: Part[] = [];
  const part = (transitionProperty: string | undefined, endTime: number): Part => {
    const made: Part = {
      transitionProperty,
      playState: "running",
      currentTime: 0,
      pause: () => void (made.playState = "paused"),
      play: () => void (made.playState = "running"),
      finish: () => void (made.playState = "finished"),
      cancel: () => void (made.playState = "idle"),
      effect: { getComputedTiming: () => ({ endTime }), updateTiming: () => {} },
    };
    return made;
  };
  afterEach(() => vi.unstubAllGlobals());

  it("turns once as it sets out, holds only what the turn started, sets its time by the finger, and ends it at the end", () => {
    const another = part("transform", 900);
    running = [another];
    vi.stubGlobal("document", { getAnimations: () => running });
    const turns: boolean[] = [];
    const rests: boolean[] = [];
    const bar = part("transform", 320);
    const wash = part("background-color", 200);
    const drawn = followDraw(
      (away) => {
        turns.push(away);
        running = away ? [another, bar, wash] : [another];
      },
      { rest: (away) => rests.push(away) },
    );
    drawn.step(0.5, 16);
    expect(turns).toEqual([true]);
    expect(bar.playState).toBe("paused");
    expect(another.playState).toBe("running");
    expect(wash.playState).toBe("running");
    for (let i = 0; i < 100; i += 1) drawn.step(0.5, 16);
    expect(bar.currentTime).toBeCloseTo(160, 5);
    expect(rests).toEqual([]);
    while (drawn.step(1, 16));
    expect(bar.playState).toBe("finished");
    expect(turns).toEqual([true]);
    expect(rests).toEqual([true]);
  });

  it("taken part of the way and back, it turns back, and nothing is left held", () => {
    running = [];
    vi.stubGlobal("document", { getAnimations: () => running });
    const turns: boolean[] = [];
    const bar = part("transform", 320);
    const stood: number[] = [];
    const drawn = followDraw((away) => {
      turns.push(away);
      stood.push(bar.currentTime);
      running = [bar];
    });
    for (let i = 0; i < 20; i += 1) drawn.step(0.3, 16);
    while (drawn.step(0, 16));
    expect(turns).toEqual([true, false]);
    // At its first moment when the stylesheet says so again. Cancelled by hand instead, it came back from the far end: a jump of a whole way in one frame.
    expect(stood[1]).toBe(0);
    expect(bar.playState).toBe("paused");
    expect(drawn.away()).toBe(false);
  });

  it("what cannot be drawn half way turns past the middle, and a thumb that trembles there turns it once", () => {
    running = [];
    vi.stubGlobal("document", { getAnimations: () => running });
    const past: boolean[] = [];
    const drawn = followDraw(() => {}, { half: (now) => past.push(now) });
    const hold = (p: number) => {
      for (let i = 0; i < 60; i += 1) drawn.step(p, 16);
    };
    // A thumb that stops anywhere up to the middle holds it whole.
    hold(0.5);
    expect(past).toEqual([]);
    hold(HALF_GOING + 0.01);
    expect(past).toEqual([true]);
    for (const p of [0.55, 0.62, 0.5, 0.61, 0.45]) hold(p);
    expect(past).toEqual([true]);
    hold(HALF_COMING - 0.01);
    expect(past).toEqual([true, false]);
    for (const p of [0.45, 0.38, 0.55]) hold(p);
    expect(past).toEqual([true, false]);
    // Room between the two, about the middle, so each end the bars finish at is its own.
    expect((HALF_GOING - HALF_COMING) * TRAVEL_PX).toBeGreaterThan(12);
    expect((HALF_GOING + HALF_COMING) / 2).toBeCloseTo(0.5, 5);
    // And there at once with nothing between, as with motion reduced.
    drawn.jump(1);
    drawn.jump(0);
    expect(past).toEqual([true, false, true, false]);
  });

  it("let go of half way, it goes on by itself and is not left standing there", () => {
    running = [];
    vi.stubGlobal("document", { getAnimations: () => running });
    const bar = part("transform", 320);
    const drawn = followDraw(() => void (running = [bar]));
    for (let i = 0; i < 20; i += 1) drawn.step(0.4, 16);
    expect(bar.playState).toBe("paused");
    drawn.drop();
    expect(bar.playState).toBe("running");
  });
});

describe("the watcher: always fully open or fully hidden", () => {
  let clock = 0;
  let frames: FrameRequestCallback[] = [];
  let listeners: Map<string, Set<(e?: unknown) => void>>;
  let win: { scrollY: number; addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void };
  const fire = (type: string, event?: unknown) => {
    for (const fn of [...(listeners.get(type) ?? [])]) fn(event);
  };
  const frame = (ms = 16) => {
    clock += ms;
    const due = frames;
    frames = [];
    for (const cb of due) cb(clock);
  };
  const drag = (to: number) => {
    for (const y of walk(win.scrollY, to)) {
      fire("touchmove");
      win.scrollY = y;
      fire("scroll");
      frame();
    }
  };

  beforeEach(() => {
    clock += 100_000;
    frames = [];
    listeners = new Map();
    win = {
      scrollY: 1000,
      addEventListener: (type, fn) => void (listeners.get(type) ?? listeners.set(type, new Set()).get(type)!).add(fn),
      removeEventListener: (type, fn) => void listeners.get(type)?.delete(fn),
    };
    vi.stubGlobal("window", win);
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.spyOn(performance, "now").mockImplementation(() => clock);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("held half way they wait for the finger; let go, they finish, and the watcher is at rest", () => {
    const turns: boolean[] = [];
    const rests: boolean[] = [];
    const stop = watchScrollAway((away) => turns.push(away), { rest: (away) => rests.push(away) });
    fire("touchstart", { touches: [1] });
    drag(1000 + SLOP_DOWN_PX + TRAVEL_PX * 0.7);
    for (let i = 0; i < 60; i += 1) frame();
    expect(turns).toEqual([true]);
    expect(rests).toEqual([]);
    fire("touchend", { touches: [] });
    for (let i = 0; i < 60; i += 1) frame();
    expect(rests).toEqual([true]);
    // Nothing asks for a frame while nothing moves.
    expect(frames).toHaveLength(0);
    stop();
  });

  it("let go before half way, they come back into sight", () => {
    const turns: boolean[] = [];
    const rests: boolean[] = [];
    const stop = watchScrollAway((away) => turns.push(away), { rest: (away) => rests.push(away) });
    fire("touchstart", { touches: [1] });
    drag(1000 + SLOP_DOWN_PX + TRAVEL_PX * 0.3);
    fire("touchend", { touches: [] });
    for (let i = 0; i < REST_MS; i += 1) frame();
    expect(turns).toEqual([true, false]);
    expect(rests).toEqual([false]);
    expect(frames).toHaveLength(0);
    stop();
  });
});

describe("where they always stand", () => {
  it("a short page, and a long one's end", () => {
    expect(barsStay(300, 799, 800)).toBe(true);
    expect(barsStay(300, 4000, 800)).toBe(false);
    expect(barsStay(4000 - END_PX, 4000, 800)).toBe(true);
    expect(TOP_PX).toBe(24);
  });

  it("Settings with each of its parts, You and Profile, however small the phone: at 360 by 640 Settings scrolls a screen and a half", () => {
    for (const path of ["/settings", "/settings/", "/settings/about/", "/account", "/account/", "/account/profile/"]) expect(keepsBars(path), path).toBe(true);
    // The profile's editor is five screens long, and every other page goes by its length.
    for (const path of ["/", "/account/profile/edit/", "/account/notifications/", "/prayers/", "/settingsx/"]) expect(keepsBars(path), path).toBe(false);
  });
});
