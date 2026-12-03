// How far a reader is in a work (lib/reading/progress.ts): what the room's
// Continue row and a book's Continue button read.

import { describe, expect, it } from "vitest";

import { shareRead, withProgress } from "@/lib/reading/progress";

describe("a reader's progress in a work", () => {
  it("keeps the section, its place and the work's length", () => {
    const store = withProgress({}, "john-cassian/institutes", { n: 157, i: 156, of: 268 }, 1000);
    expect(store["john-cassian/institutes"]).toEqual({ n: 157, i: 156, of: 268, at: 1000 });
  });

  it("is done once read past its last words, and stays done when the reader looks back", () => {
    let store = withProgress({}, "a/b", { n: 12, i: 11, of: 12 }, 1, true);
    expect(store["a/b"].done).toBe(true);
    store = withProgress(store, "a/b", { n: 3, i: 2, of: 12 }, 2);
    expect(store["a/b"]).toMatchObject({ n: 3, i: 2, done: true });
  });

  it("is not done for its last section merely reached (2026-12-03)", () => {
    expect(withProgress({}, "a/b", { n: 12, i: 11, of: 12 }, 1)["a/b"].done).toBeUndefined();
  });

  it("keeps how far through the whole work, under 1 until read past its last words (2026-12-03)", () => {
    expect(withProgress({}, "a/b", { n: 1, i: 0, of: 1, f: 12 / 153 }, 1)["a/b"].f).toBe(0.078);
    expect(withProgress({}, "a/b", { n: 1, i: 0, of: 1, f: 1 }, 1)["a/b"].f).toBe(0.999);
    expect(withProgress({}, "a/b", { n: 1, i: 0, of: 1, f: 0.4 }, 1, true)["a/b"].f).toBe(1);
    expect(withProgress({}, "a/b", { n: 1, i: 0, of: 1, f: Number.NaN }, 1)["a/b"]).not.toHaveProperty("f");
  });

  it("refuses what is not a place in a work, and lets the oldest go", () => {
    expect(withProgress({}, "a/b", { n: 1, i: -1, of: 3 }, 1)).toEqual({});
    expect(withProgress({}, "a/b", { n: 1, i: 0, of: 0 }, 1)).toEqual({});
    let store = {};
    for (let k = 0; k < 70; k++) store = withProgress(store, `s/w${k}`, { n: 1, i: 0, of: 5 }, k);
    expect(Object.keys(store)).toHaveLength(60);
    expect(store).not.toHaveProperty("s/w0");
    expect(store).toHaveProperty("s/w69");
  });
});

describe("how much of a work its bar fills", () => {
  it("is how far the reader is, by the paragraph", () => {
    expect(shareRead({ i: 0, of: 1, f: 0.078 })).toBe(0.078);
    expect(shareRead({ i: 3, of: 12, f: 0.29 })).toBe(0.29);
  });

  it("is never full for a one-section work begun: no bar for a reading kept before 2.0, which counted its one section (2026-12-03)", () => {
    // The old bar, (i + 1) / of, filled On the Incarnation at its first scroll.
    expect(shareRead({ i: 0, of: 1 })).toBeUndefined();
    expect(shareRead({ i: 3, of: 12 })).toBeCloseTo(4 / 12);
    expect(shareRead(undefined)).toBeUndefined();
  });
});
