// A page opened by going forward starts at its top and is held there until
// the reader touches it; going back is not this module's (returnPlace.test.ts
// has that half). The measurements that asked for this are in
// ../scrollReset.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  HOLD_MS,
  TRAVERSAL_MS,
  cameBack,
  endScrollHold,
  noteReturn,
  noteTraversal,
  onRouteCommitted,
  resetScrollResetForTests,
  takeReturnDown,
} from "../scrollReset";

type Listener = () => void;

function stubBrowser(hash = "", pathname = "/discover/", names: string[] = []) {
  const listeners = new Map<string, Set<Listener>>();
  const style = new Map<string, string>();
  const scrolls: [number, number][] = [];
  const win = {
    location: { hash, pathname },
    scrollTo: (x: number, y: number) => {
      scrolls.push([x, y]);
    },
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
    addEventListener: (type: string, fn: Listener) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener: (type: string, fn: Listener) => {
      listeners.get(type)?.delete(fn);
    },
  };
  const doc = {
    getElementById: (id: string) => (names.includes(id) ? {} : null),
    getElementsByName: () => [],
    documentElement: {
      style: {
        setProperty: (k: string, v: string) => void style.set(k, v),
        removeProperty: (k: string) => void style.delete(k),
      },
    },
  };
  (globalThis as { window?: unknown }).window = win;
  (globalThis as { document?: unknown }).document = doc;
  return {
    win,
    style,
    scrolls,
    fire: (type: string) => {
      for (const fn of [...(listeners.get(type) ?? [])]) fn();
    },
    listening: (type: string) => listeners.get(type)?.size ?? 0,
  };
}

describe("scroll reset on a forward navigation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetScrollResetForTests();
  });

  afterEach(() => {
    resetScrollResetForTests();
    vi.useRealTimers();
    delete (globalThis as { window?: unknown }).window;
    delete (globalThis as { document?: unknown }).document;
  });

  it("puts the new page at its top and switches scroll anchoring off", () => {
    const b = stubBrowser();
    expect(onRouteCommitted()).toBe("reset");
    expect(b.scrolls).toEqual([[0, 0]]);
    expect(b.style.get("overflow-anchor")).toBe("none");
  });

  it("gives anchoring back the moment the reader touches the page", () => {
    const b = stubBrowser();
    onRouteCommitted();
    b.fire("touchstart");
    expect(b.style.has("overflow-anchor")).toBe(false);
    // And stops listening: nothing is left behind on the window.
    for (const type of ["touchstart", "wheel", "keydown", "pointerdown"]) {
      expect(b.listening(type)).toBe(0);
    }
  });

  it("gives anchoring back by itself when nothing is touched", () => {
    const b = stubBrowser();
    onRouteCommitted();
    vi.advanceTimersByTime(HOLD_MS - 1);
    expect(b.style.get("overflow-anchor")).toBe("none");
    vi.advanceTimersByTime(2);
    expect(b.style.has("overflow-anchor")).toBe(false);
  });

  it("leaves a step back through history where the browser puts it", () => {
    const b = stubBrowser();
    noteTraversal();
    expect(onRouteCommitted()).toBe("traversal");
    expect(b.scrolls).toEqual([]);
    expect(b.style.has("overflow-anchor")).toBe(false);
    // The mark is spent: the next page, opened forward, starts at its top.
    expect(onRouteCommitted()).toBe("reset");
  });

  it("does not let a stale popstate excuse a later navigation", () => {
    const b = stubBrowser();
    // A popstate that committed no route: back from a #hash on the same page.
    noteTraversal();
    vi.advanceTimersByTime(TRAVERSAL_MS + 1);
    expect(onRouteCommitted()).toBe("reset");
    expect(b.scrolls).toEqual([[0, 0]]);
  });

  it("leaves a link to a place on a page to the router", () => {
    const b = stubBrowser("#post-123", "/community/", ["post-123"]);
    expect(onRouteCommitted()).toBe("hash");
    expect(b.scrolls).toEqual([]);
    expect(b.style.has("overflow-anchor")).toBe(false);
  });

  it("starts at its top a page that has no such place: a study's part, a prayer that opens over its page", () => {
    // Begin on a study opened its first part as far down as the study's own page stood, 445 to 784px (the check of Android 127).
    for (const [hash, pathname] of [["#part-1", "/theology/filioque/read/"], ["#begin", "/prayers/morning/"], ["#morning", "/prayers/personal/"], ["#%", "/prayers/"]]) {
      resetScrollResetForTests();
      const b = stubBrowser(hash, pathname, ["study-part-1", "begin-again"]);
      expect(onRouteCommitted(), hash).toBe("reset");
      expect(b.scrolls, hash).toEqual([[0, 0]]);
    }
  });

  it("finds a place whose name is not in English letters", () => {
    const b = stubBrowser(`#${encodeURIComponent("Γένεσις")}`, "/bible/", ["Γένεσις"]);
    expect(onRouteCommitted()).toBe("hash");
    expect(b.scrolls).toEqual([]);
  });

  it("a second navigation during the hold starts a fresh one, and one release ends it", () => {
    const b = stubBrowser();
    onRouteCommitted();
    vi.advanceTimersByTime(HOLD_MS - 500);
    onRouteCommitted();
    expect(b.scrolls).toEqual([
      [0, 0],
      [0, 0],
    ]);
    // The first hold's timer must not end the second one early.
    vi.advanceTimersByTime(600);
    expect(b.style.get("overflow-anchor")).toBe("none");
    expect(b.listening("touchstart")).toBe(1);
    endScrollHold();
    expect(b.style.has("overflow-anchor")).toBe(false);
    expect(b.listening("touchstart")).toBe(0);
  });

  it("does nothing where there is no window", () => {
    expect(onRouteCommitted()).toBe("none");
  });
});

// A page that keeps its own place asks how it was reached, and puts the place
// back on Back alone: Orthodox History, opened from Discover, jumped to the
// last visit's place after it had arrived (the owner's note 66 of build 80).
describe("whether the reader came back", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetScrollResetForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetScrollResetForTests();
    vi.useRealTimers();
    delete (globalThis as { window?: unknown }).window;
    delete (globalThis as { document?: unknown }).document;
  });

  it("is yes for the page a step back through history brought, and no for one opened forward", () => {
    const b = stubBrowser("", "/history/");
    noteTraversal();
    onRouteCommitted();
    expect(cameBack()).toBe(true);
    // Discover, from the tab bar, then the timeline again from Discover.
    b.win.location.pathname = "/discover/";
    onRouteCommitted();
    b.win.location.pathname = "/history/";
    onRouteCommitted();
    expect(cameBack()).toBe(false);
  });

  it("is yes before the bridge has looked, while the popstate's mark is fresh", () => {
    stubBrowser("", "/history/");
    noteTraversal();
    expect(cameBack()).toBe(true);
    vi.advanceTimersByTime(TRAVERSAL_MS + 1);
    expect(cameBack()).toBe(false);
  });

  it("is for the page it was asked about: Back to one page says nothing of the next", () => {
    const b = stubBrowser("", "/history/first-council-of-nicaea/");
    noteTraversal();
    onRouteCommitted();
    b.win.location.pathname = "/history/";
    expect(cameBack()).toBe(false);
  });

  it("on the visit's first page, takes the browser's word: a reload or its Back to the site", () => {
    stubBrowser("", "/history/");
    const entries = vi.spyOn(performance, "getEntriesByType");
    const visit = (type: NavigationTimingType) => [{ type }] as unknown as PerformanceEntryList;
    entries.mockReturnValue(visit("navigate"));
    expect(cameBack()).toBe(false);
    entries.mockReturnValue(visit("reload"));
    expect(cameBack()).toBe(true);
    entries.mockReturnValue(visit("back_forward"));
    expect(cameBack()).toBe(true);
  });

  it("is no where there is no window", () => {
    expect(cameBack()).toBe(false);
  });
});

// A page opened again as the page behind (1.9, lib/nav/readerWay.ts: the way
// out of a chapter where the browser cannot say how far back the page is).
// To the reader it is a step back, so it is not put at its top.
describe("a page opened again as the page behind", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetScrollResetForTests();
  });
  afterEach(() => {
    resetScrollResetForTests();
    vi.useRealTimers();
    delete (globalThis as { window?: unknown }).window;
    delete (globalThis as { document?: unknown }).document;
  });

  it("is treated as a step through history: not put at its top, and known to have come back", () => {
    const b = stubBrowser("", "/bible/");
    noteReturn(697);
    expect(onRouteCommitted()).toBe("traversal");
    expect(b.scrolls).toEqual([]);
    expect(b.style.has("overflow-anchor")).toBe(false);
    expect(cameBack()).toBe(true);
  });

  it("says how far down it stood once, and nothing for any other route", () => {
    stubBrowser("", "/bible/");
    expect(takeReturnDown()).toBeNull();
    noteReturn(697);
    onRouteCommitted();
    expect(takeReturnDown()).toBe(697);
    expect(takeReturnDown()).toBeNull();
    // The browser's own step has no number of ours.
    noteTraversal();
    onRouteCommitted();
    expect(takeReturnDown()).toBeNull();
  });

  it("and the route after it is a page opened forward again", () => {
    const b = stubBrowser("", "/bible/");
    noteReturn(0);
    onRouteCommitted();
    expect(onRouteCommitted()).toBe("reset");
    expect(b.scrolls).toEqual([[0, 0]]);
  });
});
