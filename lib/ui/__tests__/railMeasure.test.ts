// Build 103 note 6, the owner, 2026-12-05: "going back from a book to the
// library has a lag delay". On Back the reading room's fourteen rows each
// measured itself as it arrived, its size read and its fades written in turn,
// so each row's read restyled the page again: at a phone's speed the library
// came after a freeze of over a second. Rows are now measured together, every
// row read before any fade is written (lib/ui/railMeasure.ts), and a fade's
// turn restyles the fades alone (app/globals.css, "A rail's edges"). Each test
// here fails on the code of build 103.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { measureRails, measureSoon, watchRail, type Write } from "../railMeasure";

/** A row that logs its read and its write. */
function row(name: string, log: string[]): () => Write {
  return () => {
    log.push(`read ${name}`);
    return () => log.push(`write ${name}`);
  };
}

describe("rows measured together", () => {
  it("are every one read before any is written", () => {
    const log: string[] = [];
    measureRails([row("a", log), row("b", log), () => null, row("c", log)]);
    expect(log).toEqual(["read a", "read b", "read c", "write a", "write b", "write c"]);
  });

  it("are asked of the page's one observer, a row once however many of its items changed", () => {
    const made: { cb: (entries: { target: object }[]) => void; seen: object[] }[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        seen: object[] = [];
        constructor(cb: (entries: { target: object }[]) => void) {
          made.push({ cb, seen: this.seen });
        }
        observe(el: object) {
          this.seen.push(el);
        }
        unobserve(el: object) {
          this.seen.splice(this.seen.indexOf(el), 1);
        }
        disconnect() {}
      },
    );
    const log: string[] = [];
    const [a, a1, a2, b, b1] = [{}, {}, {}, {}, {}] as Element[];
    const stopA = watchRail([a, a1, a2], row("a", log));
    const stopB = watchRail([b, b1], row("b", log));
    expect(made.length).toBe(1);
    expect(made[0].seen.length).toBe(5);
    // The first look at every row comes in one call, after the page is laid out.
    made[0].cb([a, a1, a2, b, b1].map((target) => ({ target })));
    expect(log).toEqual(["read a", "read b", "write a", "write b"]);
    stopA();
    stopB();
    expect(made[0].seen.length).toBe(0);
  });

  it("are measured in one pass when they open together", async () => {
    const log: string[] = [];
    measureSoon(row("a", log));
    measureSoon(row("b", log));
    expect(log).toEqual([]);
    await Promise.resolve();
    expect(log).toEqual(["read a", "read b", "write a", "write b"]);
  });

  afterEach(() => vi.unstubAllGlobals());
});

describe("the rail", () => {
  const rail = readFileSync(join(process.cwd(), "components/ui/ScrollRail.tsx"), "utf8");

  it("has no observer of its own and measures nothing of its own as it opens", () => {
    expect(rail).not.toContain("new ResizeObserver(");
    expect(rail).toMatch(/return watchRail\(\[el, \.\.\.Array\.from\(el\.children\)\], read\);/);
    // Its opening move (centring what is current, or a sweep given back) asks to be measured with the rest.
    expect(rail.match(/measureSoon\(read\);/g)?.length).toBe(2);
    expect(rail).not.toMatch(/^\s*measure\(\);$/m);
  });

  it("measures a row the reader moves at once", () => {
    expect(rail).toContain("onScroll={measure}");
    expect(rail).toContain("const measure = useCallback(() => read()?.(), [read]);");
  });

  // What a row's edges show is read with the edges named. Through a Tailwind
  // group variant (`group-data-[more-end]/rail:`, a `*` under the frame's
  // flag), each turn of the flag restyled the whole row: on Back the library's
  // 15 rows restyled 2,337 elements as they first measured.
  it("has its edges' state read with the edges named, so a turn restyles the edges alone", () => {
    expect(rail).not.toMatch(/group-data-|group\/rail/);
    expect(rail).toContain("data-rail-edge={side}");
    expect(rail).toContain("data-rail-arrow");
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toMatch(/\[data-more-start\] > \[data-rail-edge="start"\],\s*\[data-more-end\] > \[data-rail-edge="end"\] \{\s*opacity: 1;\s*\}/);
    expect(css).toMatch(
      /\[data-more-start\] > \[data-rail-edge="start"\] > \[data-rail-arrow\],\s*\[data-more-end\] > \[data-rail-edge="end"\] > \[data-rail-arrow\] \{\s*pointer-events: auto;\s*\}/,
    );
  });
});
