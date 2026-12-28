// The pull itself, driven as a reader drives it: the hook over a window made of nothing. What a reader would notice if
// this broke: a wheel, a key or a finger past the end that no longer opens the next chapter, or a page that turns before
// its foot, or after they have gone back up from it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const effect = vi.hoisted(() => ({ undo: undefined as undefined | (() => void) }));
vi.mock("react", async (real) => ({ ...(await real<object>()), useEffect: (run: () => () => void) => { effect.undo = run(); } }));

import { HOLD_MS, usePullOnward } from "../usePullOnward";

const HEIGHT = 3000;
const FOOT = HEIGHT - 800;
let win: EventTarget & { innerHeight: number; scrollY: number };
let panels = 0;
const onGo = vi.fn();
const onSeen = vi.fn();
const held = new Set<string>();

const frame = () => vi.advanceTimersByTime(20);
const send = (type: string, more: object = {}) => {
  win.dispatchEvent(Object.assign(new Event(type), more));
  frame();
};
const scrollTo = (y: number) => {
  win.scrollY = y;
  send("scroll");
};
/** A finger of the phone, told of as a phone tells: which one, and how high. */
const touch = (type: string, y: number, identifier = 0) => send(type, { changedTouches: [{ identifier, clientY: y }] });
const pull = { wheel: () => send("wheel"), key: () => send("keydown", { key: "ArrowDown", shiftKey: false }), finger: () => { touch("touchstart", 700); touch("touchmove", 600); } };

beforeEach(() => {
  vi.useFakeTimers();
  win = Object.assign(new EventTarget(), { innerHeight: 800, scrollY: 0, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", { documentElement: { scrollHeight: HEIGHT, style: { overflow: "" } }, querySelectorAll: () => ({ length: panels }) });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => setTimeout(f, 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  panels = 0;
  held.clear();
  onGo.mockClear();
  const el = { getBoundingClientRect: () => ({ top: 100 }), toggleAttribute: (n: string, is: boolean) => (is ? held.add(n) : held.delete(n)) };
  usePullOnward({ current: el as unknown as HTMLElement }, { on: true, onSeen, onGo });
  frame();
});
afterEach(() => {
  effect.undo?.();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("the pull at the end of a page", () => {
  for (const [name, go] of Object.entries(pull)) {
    it(`opens what comes next by the ${name}, once, when the end has been held`, () => {
      scrollTo(FOOT);
      go();
      expect(held.has("data-end-held")).toBe(true);
      vi.advanceTimersByTime(HOLD_MS - 60);
      expect(onGo).not.toHaveBeenCalled();
      vi.advanceTimersByTime(60);
      expect(onGo).toHaveBeenCalledTimes(1);
      go();
      vi.advanceTimersByTime(HOLD_MS * 2);
      expect(onGo).toHaveBeenCalledTimes(1);
    });
  }

  it("takes the last 4 px for the foot, and no more", () => {
    scrollTo(FOOT - 5);
    pull.wheel();
    vi.advanceTimersByTime(HOLD_MS * 2);
    expect(onGo).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    scrollTo(FOOT - 4);
    pull.wheel();
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("opens under a thumb that rolls back as it lifts, the page drifting 22 px off its end", () => {
    scrollTo(FOOT);
    touch("touchstart", 760);
    touch("touchmove", 470);
    touch("touchmove", 474);
    touch("touchend", 474);
    scrollTo(FOOT - 22);
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("opens under one begun where the last one's roll left the page", () => {
    scrollTo(FOOT - 22);
    vi.advanceTimersByTime(1000);
    pull.finger();
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("opens under a flick so quick that the phone tells only where it lifted", () => {
    scrollTo(FOOT);
    touch("touchstart", 700);
    touch("touchend", 520);
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it.each([[null, 1], ["touchend", 0], ["touchcancel", 0]] as const)("goes on with one long drag while it is held, and not once it is let go (%s)", (last, times) => {
    scrollTo(FOOT - 200);
    touch("touchstart", 860);
    touch("touchmove", 660);
    scrollTo(FOOT);
    touch("touchmove", 400);
    expect(held.has("data-end-held")).toBe(true);
    vi.advanceTimersByTime(HOLD_MS - 100);
    if (last) touch(last, 400);
    expect(held.has("data-end-held")).toBe(!last);
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(times);
  });

  it("stays for a finger that draws the page back up, or goes up and back", () => {
    scrollTo(FOOT);
    touch("touchstart", 500);
    touch("touchmove", 540);
    scrollTo(FOOT - 40);
    vi.advanceTimersByTime(HOLD_MS * 2);
    scrollTo(FOOT);
    touch("touchstart", 700);
    touch("touchmove", 420);
    touch("touchmove", 510);
    vi.advanceTimersByTime(HOLD_MS * 2);
    expect(onGo).not.toHaveBeenCalled();
  });

  it("follows the finger that came down last, with another at rest on the phone's edge", () => {
    scrollTo(FOOT);
    touch("touchstart", 300, 0);
    touch("touchstart", 700, 1);
    touch("touchmove", 301, 0);
    expect(held.size).toBe(0);
    touch("touchmove", 600, 1);
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("never wears the ring of a post held by a finger", () => {
    // Until 2026-12-28 the mark was `data-held`, which app/globals.css rings and washes: a box flashed round the next chapter's name.
    scrollTo(FOOT);
    pull.wheel();
    expect([...held]).toEqual(["data-end-held"]);
  });

  it("stays where the reader has gone back up, told by a scroll or not", () => {
    scrollTo(FOOT);
    pull.wheel();
    win.scrollY = FOOT - 300;
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).not.toHaveBeenCalled();
    expect(held.size).toBe(0);
  });

  it("stays while a sheet opens in the hold, and waits for a new pull", () => {
    scrollTo(FOOT);
    pull.wheel();
    panels = 1;
    vi.advanceTimersByTime(HOLD_MS);
    send("scroll");
    vi.advanceTimersByTime(HOLD_MS * 2);
    expect(onGo).not.toHaveBeenCalled();
    pull.finger();
    vi.advanceTimersByTime(HOLD_MS);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("is over once the page is gone", () => {
    scrollTo(FOOT);
    pull.wheel();
    effect.undo?.();
    vi.advanceTimersByTime(HOLD_MS * 2);
    expect(onGo).not.toHaveBeenCalled();
  });
});
