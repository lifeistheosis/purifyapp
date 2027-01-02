// The search's lists, made ready between frames (lib/search/library.ts, N18).
//
// What a reader would notice if this broke: the opening of the search
// stopping in its middle while a thousand names are folded; a search in the
// language chosen before this one; "no signal" that stays after the signal
// has come back.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mergeIndex, prepare, type TheologyEntry } from "../engine";
import { hurryLibrary, makeReady, readLibrary, readyLibrary, resetLibraryForTests, subscribeLibrary } from "../library";
import type { SearchItem } from "../types";

const corpus: SearchItem[] = Array.from({ length: 300 }, (_, i) => ({ id: `saint-${i}`, label: `St. Name ${i}`, href: `/saints/${i}`, group: "Saints", ...(i % 2 ? { labelKey: `k${i}` } : {}) }));
const theology: TheologyEntry[] = [{ slug: "a", title: "A study", href: "/theology/a", section: "Doctrine", summary: "On it." }];
const english = { t: (key: string) => key, tn: (key: string) => key };
const greek = { t: (key: string) => (key.startsWith("k") ? `Ὄνομα ${key.slice(1)}` : key), tn: (key: string) => key };

const answers = (ok = true) => vi.fn(async (url: string) => ({ ok, status: ok ? 200 : 503, json: async () => (url.includes("theology") ? theology : corpus) }));

beforeEach(() => resetLibraryForTests());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  resetLibraryForTests();
});

describe("made ready a little at a time", () => {
  it("is what it would be made at once, in the reader's language", async () => {
    const made = await makeReady({ corpus, theology }, greek, null);
    expect(made?.rows).toHaveLength(301);
    expect(made?.rows[1].label).toBe("Ὄνομα 1");
    expect(made?.rows[2].label).toBe("St. Name 2");
    const atOnce = prepare(mergeIndex(made!.rows.slice(0, 300), theology));
    expect(made?.prepared.map((p) => p.row.id)).toEqual(atOnce.map((p) => p.row.id));
  });

  it("lets the screen draw between its pieces", async () => {
    // A clock on which every look is 3ms later: no piece is allowed past the second look.
    let now = 0;
    vi.stubGlobal("performance", { now: () => (now += 3) });
    const waits = vi.spyOn(globalThis, "setTimeout");
    await makeReady({ corpus, theology }, english, null);
    expect(waits.mock.calls.filter(([, ms]) => ms === 0).length).toBeGreaterThan(8);
    waits.mockRestore();
  });

  it("waits for the app's idle moments until the search is asked for, and then for a frame alone", async () => {
    let now = 0;
    vi.stubGlobal("performance", { now: () => (now += 3) });
    const idle = vi.fn((run: () => void) => setTimeout(run, 1));
    vi.stubGlobal("window", { requestIdleCallback: idle });
    await makeReady({ corpus, theology }, english, null);
    const ahead = idle.mock.calls.length;
    expect(ahead).toBeGreaterThan(8);
    hurryLibrary();
    await makeReady({ corpus, theology }, english, null);
    expect(idle.mock.calls.length).toBe(ahead);
  });

  it("stops when it is no longer wanted", async () => {
    expect(await makeReady({ corpus, theology }, english, null, () => true)).toBeNull();
  });
});

describe("kept, and told to the screen", () => {
  it("reads the two lists once, by addresses the apps carry, and makes them again for another language alone", async () => {
    const fetched = answers();
    vi.stubGlobal("fetch", fetched);
    const told = vi.fn();
    const off = subscribeLibrary(told);
    await readyLibrary(english);
    await readyLibrary(english);
    expect(fetched.mock.calls.map(([url]) => url)).toEqual(["/search-corpus.json", "/theology-search.json"]);
    expect(told).toHaveBeenCalledTimes(1);
    expect(readLibrary().library?.rows[1].label).toBe("St. Name 1");
    await readyLibrary(greek);
    expect(fetched).toHaveBeenCalledTimes(2);
    expect(readLibrary().library?.rows[1].label).toBe("Ὄνομα 1");
    off();
  });

  it("gives the last language asked for, when two are asked for at once", async () => {
    vi.stubGlobal("fetch", answers());
    await Promise.all([readyLibrary(english), readyLibrary(greek)]);
    expect(readLibrary().library?.rows[1].label).toBe("Ὄνομα 1");
  });

  it("says when the lists could not be read, and reads them once they can be", async () => {
    vi.stubGlobal("fetch", answers(false));
    await readyLibrary(english);
    expect(readLibrary()).toMatchObject({ library: null, away: true });
    vi.stubGlobal("fetch", answers());
    await readyLibrary(english);
    expect(readLibrary().away).toBe(false);
    expect(readLibrary().library?.rows.length).toBe(301);
  });
});
