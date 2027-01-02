// A long list's first rows come with the page and the rest a moment after it has opened (2.1's reoptimization): Saints
// drew all of its saints before it showed any. The record: docs/plans/v2.1/smooth.md.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

/** The hook's first draw, on a page that comes the way the module says. */
async function firstDraw(way: { bySwitch: boolean; isReturning?: boolean; inBrowserStep?: boolean; over?: boolean; putBack?: boolean; moves?: Promise<void> }, total: number, first: number) {
  vi.resetModules();
  vi.doMock("@/lib/ui/returnPlace", () => ({ isReturning: () => way.putBack ?? false }));
  vi.doMock("@/lib/ui/inPageMove", () => ({ isMovingInPage: () => way.moves !== undefined, afterMoves: () => way.moves ?? Promise.resolve() }));
  vi.doMock("@/lib/ui/routeMotion", () => ({ bySwitch: () => way.bySwitch, isReturning: () => way.isReturning ?? false, inBrowserStep: () => way.inBrowserStep ?? false, untilSettled: () => 340 }));
  let effect: (() => unknown) | null = null;
  const sets: unknown[] = [];
  vi.doMock("react", () => ({ useState: (init: () => unknown) => [init(), (v: unknown) => sets.push(v)], useSyncExternalStore: (_: unknown, now: () => unknown, server: () => unknown) => (way.over ? server() : now()), useEffect: (f: () => unknown) => (effect = f), startTransition: (f: () => void) => f() }));
  // Under a plain name: React is stood in for here, so this is a function called, and no hook.
  const { useRowsNow: rowsNow } = await import("../useRowsNow");
  return { rows: rowsNow(total, first), run: () => effect?.(), sets };
}

describe("the rows drawn as a page opens", () => {
  afterEach(() => {
    vi.doUnmock("react");
    for (const way of ["routeMotion", "returnPlace", "inPageMove"]) vi.doUnmock(`@/lib/ui/${way}`);
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("all of them on the server and as a visit starts, so the website's page carries every row", async () => {
    expect((await firstDraw({ bySwitch: false }, 700, 18)).rows).toBe(700);
    // And a part React takes over after the frame, when the first page counts as open already (error 418 on Saints).
    expect((await firstDraw({ bySwitch: true, over: true }, 700, 18)).rows).toBe(700);
  });

  it("all of them on a step back, the app's own and the browser's: the place left may be far down", async () => {
    expect((await firstDraw({ bySwitch: true, isReturning: true }, 700, 18)).rows).toBe(700);
    expect((await firstDraw({ bySwitch: true, inBrowserStep: true }, 700, 18)).rows).toBe(700);
    // And a list that comes over the network after its page has: the page is still being put back to the place.
    expect((await firstDraw({ bySwitch: true, putBack: true }, 50, 8)).rows).toBe(50);
  });

  it("the first ones on a page a reader has just asked for, and the rest once its picture is over and the browser is idle", async () => {
    vi.useFakeTimers();
    const idle: (() => void)[] = [];
    vi.stubGlobal("window", { setTimeout, clearTimeout, requestIdleCallback: (f: () => void) => idle.push(f), cancelIdleCallback: () => {} });
    const d = await firstDraw({ bySwitch: true }, 700, 18);
    expect(d.rows).toBe(18);
    expect((await firstDraw({ bySwitch: true }, 5, 18)).rows).toBe(5);
    d.run();
    vi.advanceTimersByTime(339);
    expect(idle).toHaveLength(0);
    vi.advanceTimersByTime(2);
    expect(idle).toHaveLength(1);
    expect(d.sets).toEqual([]);
    idle[0]();
    expect(d.sets).toEqual([true]);
  });

  it("the rest wait for a change inside the page that brought the list in, and never come to a part that is gone", async () => {
    vi.useFakeTimers();
    const idle: (() => void)[] = [];
    vi.stubGlobal("window", { setTimeout, clearTimeout, requestIdleCallback: (f: () => void) => idle.push(f), cancelIdleCallback: () => {} });
    let moved = () => {};
    const moves = new Promise<void>((resolve) => (moved = resolve));
    const stays = await firstDraw({ bySwitch: true, moves }, 50, 8);
    stays.run();
    const goes = await firstDraw({ bySwitch: true, moves }, 50, 8);
    const leave = goes.run() as () => void;
    await vi.advanceTimersByTimeAsync(5000);
    expect(idle).toHaveLength(0);
    leave();
    moved();
    await vi.advanceTimersByTimeAsync(1);
    expect(idle).toHaveLength(1);
  });

  it("a saint's shut doors are drawn once his page has opened, and a door that is open with it", () => {
    const doors = read("components/saints/SaintDoors.tsx");
    expect(doors).toContain("const opened = useAfterOpening();");
    expect(doors).toContain("{id === current || opened ? panels[id] : null}");
  });

  it("Saints' rows are drawn so, with the room of the rest held", () => {
    const row = read("components/saints/SaintRow.tsx");
    expect(row).toContain("const now = useRowsNow(saints.length, FIRST_ROWS);");
    expect(row).toContain("saints.slice(0, now).map(");
    expect(row).toMatch(/data-saint-rest=""\s*style=\{\{ "--rest": rest \} as CSSProperties\}/);
    // The room is a row's own height and gap.
    // (an icon 64 tall, in the one row.)
    expect(row).toMatch(/className="ui-row[^"]*"[\s\S]{0,120}<SaintIcon saint=\{saint\} size="xs" \/>/);
    expect(row).toContain("gap-y-1");
    expect(row).toContain("h-[calc(var(--rest)*68px)]");
  });
});
