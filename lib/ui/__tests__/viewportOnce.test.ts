// The visible part of the screen is read once, and again only when it moves (2.1's reoptimization): each reading makes
// the browser lay the page out there and then, and React reads a store again at every change it makes.
import { afterEach, describe, expect, it, vi } from "vitest";

type Listener = () => void;

/** A visual viewport that counts what is asked of it. */
function screen(width: number, height: number) {
  const heard: Record<string, Listener[]> = {};
  const seen = { reads: 0, width, height, offsetTop: 0, scale: 1 };
  const vv = { addEventListener: (k: string, f: Listener) => void (heard[k] ??= []).push(f), removeEventListener: () => {} } as Record<string, unknown>;
  for (const k of ["width", "height", "offsetTop", "scale"] as const) Object.defineProperty(vv, k, { get: () => ((seen.reads += 1), seen[k]) });
  const win = { visualViewport: vv, innerHeight: height, addEventListener: () => {}, removeEventListener: () => {} };
  return { win, seen, move: (to: Partial<typeof seen>) => { Object.assign(seen, to); for (const f of heard.resize ?? []) f(); } };
}

describe("the visible part of the screen", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    vi.doUnmock("react");
  });

  it("is read once for any number of askers, and again when the screen says it moved", async () => {
    const s = screen(390, 844);
    vi.stubGlobal("window", s.win);
    let read: () => unknown = () => null;
    vi.doMock("react", () => ({ useSyncExternalStore: (_: unknown, get: () => unknown) => ((read = get), get()) }));
    const { useVisibleFrame, useKeyboardUp } = await import("../viewport");
    expect(useVisibleFrame()).toEqual({ top: 0, height: 844 });
    const first = s.seen.reads;
    const frame = read();
    for (let i = 0; i < 20; i += 1) expect(read()).toBe(frame);
    expect(s.seen.reads).toBe(first);
    s.move({ height: 520 });
    expect(read()).toEqual({ top: 0, height: 520 });
    // The keyboard's own store, the same: up while the screen is shorter, read once for it.
    s.move({ height: 844 });
    expect(read()).toEqual({ top: 0, height: 844 });
    expect(useKeyboardUp()).toBe(false);
    s.move({ height: 520 });
    expect(read()).toBe(true);
    const after = s.seen.reads;
    expect(read()).toBe(true);
    expect(s.seen.reads).toBe(after);
    // A pinch is the reader's own doing: the last frame unzoomed stands.
    s.move({ height: 844 });
    expect(useVisibleFrame()).toEqual({ top: 0, height: 844 });
    s.move({ scale: 2, height: 420 });
    expect(read()).toEqual({ top: 0, height: 844 });
  });

  it("tells a phone on its side from a tablet whose keys are up", async () => {
    const aside = async (width: number, height: number, keys: number) => {
      vi.resetModules();
      const s = screen(width, height);
      Object.assign(s.win, { innerWidth: width });
      vi.stubGlobal("window", s.win);
      const { onItsSide } = await import("../viewport");
      const before = onItsSide();
      // The Android app's window grows shorter with the keys, a step for every frame (build 98).
      for (const left of [height - keys / 2, height - keys]) {
        Object.assign(s.win, { innerHeight: left });
        s.move({ height: left });
        expect(onItsSide()).toBe(before);
      }
      return before;
    };
    expect(await aside(964, 434, 220)).toBe(true);
    expect(await aside(844, 390, 200)).toBe(true);
    expect(await aside(1024, 768, 350)).toBe(false);
    expect(await aside(1280, 800, 400)).toBe(false);
    expect(await aside(390, 844, 336)).toBe(false);
    expect(await aside(320, 548, 260)).toBe(false);
  });
});
