// Back from a text's next part stands the reader where they left the one before (the checker of 2.1's last build,
// 2026-12-28, on a council's twenty-five canons). The browser brings the page's old place back with the step; what a
// reader would notice if this broke: they stood at the top instead, because the landing asked "has the reader touched
// the page since it opened?" and took the step itself for the opening. The hook is driven as React drives it, each
// render with the address the page has, over a window made of nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const react = vi.hoisted(() => ({ refs: [] as { current: unknown }[], deps: [] as unknown[][], undo: [] as (undefined | (() => void))[], ref: 0, effect: 0 }));
vi.mock("react", async (real) => {
  const effect = (run: () => undefined | (() => void), deps: unknown[]) => {
    const i = react.effect++;
    if (react.deps[i] && deps.every((d, k) => Object.is(d, react.deps[i][k]))) return;
    react.undo[i]?.();
    react.deps[i] = deps;
    react.undo[i] = run();
  };
  return { ...(await real<object>()), useEffect: effect, useLayoutEffect: effect, useRef: (first: unknown) => (react.refs[react.ref++] ??= { current: first }) };
});

import * as place from "@/components/saints/useWorkPlace";

// Called as a plain function: the hook's own React is the one above.
const land = place.useLanding;

const scrolled = vi.fn();
let win: EventTarget;

/** The page drawn on an address, and the frame after it. */
function show(target: string, n: number, openedAt?: number, slug = "the-twenty-five-canons") {
  react.ref = react.effect = 0;
  land("councils/ancyra-314", slug, target, { n, paragraph: null }, openedAt);
  scrolled.mockClear();
  vi.advanceTimersByTime(40);
}
const touch = () => {
  vi.advanceTimersByTime(500);
  win.dispatchEvent(new Event("touchstart"));
  vi.advanceTimersByTime(500);
};

beforeEach(() => {
  vi.useFakeTimers();
  // One window for every test: what hears a touch is put on it once (lib/ui/lastInput.ts).
  win ??= Object.assign(new EventTarget(), { scrollTo: scrolled, location: { pathname: "/councils/ancyra-314/the-twenty-five-canons", hash: "" }, innerHeight: 800 });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", { documentElement: { removeAttribute() {}, setAttribute() {} }, querySelectorAll: () => [], getElementById: () => null, querySelector: () => null });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => setTimeout(f, 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  react.refs = [];
  react.deps = [];
  react.undo = [];
  vi.advanceTimersByTime(1000);
});
afterEach(() => {
  react.undo.forEach((u) => u?.());
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("a long text's parts", () => {
  it("opens at its top while nobody has touched it", () => {
    show("first", 1);
    expect(scrolled).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  it("is left where the browser puts it on the way back from the next part", () => {
    show("first", 1);
    touch();
    show("#s2", 2);
    expect(scrolled, "the next part, at its top").toHaveBeenCalled();
    show("first", 1);
    expect(scrolled, "Back").not.toHaveBeenCalled();
  });

  it("and another text opened in the same place is a new opening", () => {
    show("first", 1);
    touch();
    show("first", 1, undefined, "the-canons-of-another");
    expect(scrolled).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  it("a work whose words came late still counts from the page's own opening", () => {
    const opened = performance.now();
    touch();
    show("first", 1, opened);
    expect(scrolled, "a thumb already on its way is left alone").not.toHaveBeenCalled();
  });
});
