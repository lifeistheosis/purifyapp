// The Bible reader's controls step away while the reader reads on and come
// back when they scroll up (1.8, the owner's pick B of round 2, "The page":
// "The floating pill comes back when you scroll up, with Listen").
//
// What a reader would notice if this broke: the pill and the round buttons
// flickering in and out on a small wobble of the thumb, staying away at the
// top of the chapter, hiding as the page lands on a verse it was sent to,
// coming back over the last lines of a chapter as they are read, or never
// coming back.

import { readFileSync } from "node:fs";

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { closePage, here, openPage, put, settle } from "@/lib/community/__tests__/standIn";
import { SLOP_DOWN_PX, SLOP_UP_PX, TRAVEL_PX } from "@/lib/ui/followFinger";
import {
  AWAY_AFTER_PX,
  AWAY_ATTR,
  BACK_AFTER_PX,
  BARS_AWAY_ATTR,
  FOOT_SETTLE_MS,
  GOING_ATTR,
  TOP_PX,
  barsInSight,
  focusLeft,
  noteFootMoved,
  stepAway,
  useBarsAway,
  useScrollAway,
  watchScrollAway,
  type Away,
} from "@/lib/ui/scrollAway";

// The bars follow the finger now (2.1, N22), and followFinger.test.ts holds
// that. The first three groups here are the rule with motion reduced, where
// nothing follows: the controls are there or not.

const SHOWN: Away = { away: false, run: 0, y: 1000 };

/** Scrolls through each place in turn, from `from`, by hand unless told. */
function scroll(from: Away, places: number[], byHand = true): Away {
  return places.reduce((s, y) => stepAway(s, y, byHand), from);
}

describe("reading on", () => {
  it("puts the controls away after a run of a few lines down, and not on a small scroll (his word, 2026-11-09)", () => {
    // "Make it so that you need to scroll just a little bit more": 80px, a few
    // lines (it was 24, about one); a scroll up still brings them straight back.
    expect(AWAY_AFTER_PX).toBe(80);
    expect(scroll(SHOWN, [1030, 1060, 1079]).away).toBe(false);
    expect(scroll(SHOWN, [1005, 1010]).away).toBe(false);
    expect(scroll(SHOWN, [1010, 1020, 1000 + AWAY_AFTER_PX]).away).toBe(true);
    // Up and down by a few pixels, as a thumb resting on the glass does.
    expect(scroll(SHOWN, [1008, 1002, 1009, 1003, 1010, 1004]).away).toBe(false);
  });

  it("brings them back after a shorter run up", () => {
    const away = scroll(SHOWN, [1100]);
    expect(away.away).toBe(true);
    expect(BACK_AFTER_PX).toBeLessThan(AWAY_AFTER_PX);
    // A thumb's own roll as it lifts is no wish: it sent the page back 27 px at most, by 8 px of roll.
    expect(BACK_AFTER_PX).toBe(32);
    expect(scroll(away, [1096]).away).toBe(true);
    expect(scroll(away, [1090, 1080, 1073]).away).toBe(true);
    expect(scroll(away, [1100 - BACK_AFTER_PX]).away).toBe(false);
  });

  it("starts the run again when the reader turns", () => {
    // Down 20, up 4, down 20: neither run reaches the line on its own.
    expect(scroll(SHOWN, [1020, 1016, 1036]).away).toBe(false);
  });

  it("leaves them away to the chapter's foot, over which they would lie", () => {
    expect(scroll(SHOWN, [3000, 6000, 9000]).away).toBe(true);
  });
});

describe("the top of the chapter", () => {
  it("always shows the controls, by hand or not", () => {
    const away = scroll(SHOWN, [1200]);
    expect(away.away).toBe(true);
    expect(scroll(away, [TOP_PX]).away).toBe(false);
    expect(stepAway(away, 0, false).away).toBe(false);
  });

  it("and so does a chapter shorter than the screen", () => {
    expect(stepAway(SHOWN, 40, true).away).toBe(false);
  });
});

describe("a scroll the page makes by itself", () => {
  it("leaves the controls as they were", () => {
    // A verse landed on from a link, or the reading kept in view.
    expect(scroll(SHOWN, [2400], false).away).toBe(false);
    const away = scroll(SHOWN, [1200]);
    expect(scroll(away, [800], false).away).toBe(true);
  });

  it("and the reader's next run starts from where the page went", () => {
    const jumped = scroll(SHOWN, [2400], false);
    expect(jumped.y).toBe(2400);
    expect(jumped.run).toBe(0);
    expect(scroll(jumped, [2400 + AWAY_AFTER_PX]).away).toBe(true);
  });
});

// The mini player steps aside by the same rule (1.8, the owner's pick B of
// r3-05): drawn in, it gives 16px of the page's foot back, and at the very
// end of a page the browser then moves the page back to its new end. That
// move happens while the reader's thumb is still on the glass, so it read as
// a scroll up: the card came straight back, drew in again on the next run
// down, and the Bible's own controls came back with it.
describe("the page's foot moving", () => {
  type Listener = () => void;
  let clock = 0;
  let frames: FrameRequestCallback[] = [];
  let listeners: Map<string, Set<Listener>>;
  let win: { scrollY: number; addEventListener: (t: string, f: Listener) => void; removeEventListener: (t: string, f: Listener) => void };

  const fire = (type: string) => {
    for (const fn of [...(listeners.get(type) ?? [])]) fn();
  };
  /** Every frame the watcher asks for, a phone's sixteen milliseconds apart, until it asks for none. */
  const flush = () => {
    for (let i = 0; frames.length && i < 200; i += 1) {
      const due = frames;
      frames = [];
      clock += 16;
      for (const cb of due) cb(clock);
    }
  };
  /** The reader's thumb moves the page to `y`. */
  const byHand = (y: number) => {
    fire("touchmove");
    win.scrollY = y;
    fire("scroll");
    flush();
  };
  /** The page moves to `y` with no new touch, as the browser moves it. */
  const byItself = (y: number) => {
    win.scrollY = y;
    fire("scroll");
    flush();
  };

  beforeEach(() => {
    clock += 100_000;
    frames = [];
    listeners = new Map();
    win = {
      scrollY: 1000,
      addEventListener: (type, fn) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(fn);
      },
      removeEventListener: (type, fn) => {
        listeners.get(type)?.delete(fn);
      },
    };
    (globalThis as { window?: unknown }).window = win;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.spyOn(performance, "now").mockImplementation(() => clock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete (globalThis as { window?: unknown }).window;
  });

  /** Well past what takes it away, and what brings it back. */
  const DOWN = 1000 + 2 * (SLOP_DOWN_PX + TRAVEL_PX);
  const BACK = SLOP_UP_PX + TRAVEL_PX + 4;

  it("is what brought the card back at a page's end, with nothing said", () => {
    const seen: boolean[] = [];
    const stop = watchScrollAway((away) => seen.push(away));
    byHand(DOWN);
    expect(seen).toEqual([true]);
    // The room given back, a moment later, the thumb still down.
    clock += 30;
    byItself(DOWN - BACK);
    expect(seen).toEqual([true, false]);
    stop();
  });

  it("is the page's own once it is said, so the card stays drawn in", () => {
    const seen: boolean[] = [];
    const stop = watchScrollAway((away) => seen.push(away));
    byHand(DOWN);
    expect(seen).toEqual([true]);
    noteFootMoved();
    clock += 30;
    byItself(DOWN - BACK);
    expect(seen).toEqual([true]);
    stop();
  });

  it("and the reader's own scroll up after it still brings it back", () => {
    const seen: boolean[] = [];
    const stop = watchScrollAway((away) => seen.push(away));
    byHand(DOWN);
    noteFootMoved();
    clock += 30;
    byItself(DOWN - 16);
    clock += FOOT_SETTLE_MS;
    byHand(DOWN - 16 - BACK);
    expect(seen).toEqual([true, false]);
    stop();
  });

  it("never keeps it away at the top of the page", () => {
    const seen: boolean[] = [];
    const stop = watchScrollAway((away) => seen.push(away));
    byHand(DOWN);
    noteFootMoved();
    byItself(TOP_PX);
    expect(seen).toEqual([true, false]);
    stop();
  });
});

// A post of Community opens over the feed inside one address (2.1, his note 44), so the bars' watcher does not start anew
// with it, as it does on every other page that opens.
describe("a page that opens inside one address", () => {
  beforeEach(() => {
    openPage("/community/");
    vi.spyOn(performance, "now").mockImplementation(() => Date.now());
    here.doc.documentElement.scrollHeight = 9000;
  });
  afterEach(async () => {
    await closePage();
    vi.restoreAllMocks();
  });

  function Bars() {
    useBarsAway("/community/");
    return null;
  }
  const away = () => here.doc.body.hasAttribute(BARS_AWAY_ATTR);
  const pageGoes = async (y: number) => {
    here.win.scrollY = y;
    here.win.dispatchEvent(new Event("scroll"));
    await settle(600);
  };
  const readerGoes = (y: number) => {
    here.win.dispatchEvent(new Event("touchmove"));
    return pageGoes(y);
  };

  // Left by the round button, Focus gave the chapter back with no bar on it at all: they had gone while it was read in Focus
  // (the builds' checker on Android 128).
  it.each([
    ["the chapter's own screen", () => useScrollAway(), [AWAY_ATTR, GOING_ATTR]],
    ["the apps' bars", () => useBarsAway("/community/"), [BARS_AWAY_ATTR]],
  ] as const)("has every bar in sight as Focus is left, and lets them go as the reader reads on: %s", async (_, bars, attrs) => {
    function Screen() {
      bars();
      return null;
    }
    const gone = () => attrs.filter((a) => here.doc.body.hasAttribute(a));
    await put(createElement(Screen));
    await readerGoes(900);
    expect(gone()).toEqual(attrs);
    here.win.dispatchEvent(new Event("pointerdown"));
    await settle(16);
    focusLeft();
    expect(gone()).toEqual([]);
    // The text moves as the bars take their room.
    await pageGoes(860);
    expect(gone()).toEqual([]);
    await readerGoes(1300);
    expect(gone()).toEqual(attrs);
    expect(readFileSync("components/reader/ReaderPrefs.tsx", "utf8")).toContain("if (!focus) focusLeft();");
  });

  it("has its bars in sight at once, keeps them as it goes to its own place, and lets them go as the reader reads on", async () => {
    await put(createElement(Bars));
    await readerGoes(900);
    expect(away()).toBe(true);
    // The tap that opens it is a hand on the glass, and no wish to read on.
    here.win.dispatchEvent(new Event("pointerdown"));
    await settle(16);
    barsInSight();
    expect(away()).toBe(false);
    await pageGoes(2000);
    expect(away()).toBe(false);
    await readerGoes(2400);
    expect(away()).toBe(true);
  });
});
