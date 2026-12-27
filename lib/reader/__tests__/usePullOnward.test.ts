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
const pull = { wheel: () => send("wheel"), key: () => send("keydown", { key: "ArrowDown", shiftKey: false }), finger: () => { send("touchstart"); send("touchmove"); } };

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
      expect(held.has("data-held")).toBe(true);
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
