/**
 * The window's height, asked once in Android's app (2.1). What would go wrong: the keyboard comes, the web view is made
 * shorter, one `@media (max-height: …)` somewhere in the sheet changes its answer, and the whole page is styled again
 * while the reader waits for the first letter: 187 ms on Community on a slow phone, 173 on Saints, none now.
 */
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { askTheWindow, asksOnce } from "@/scripts/lib/asks-once.mjs";

const M = (n: number) => `:where(html[data-asks~="${n}"] *,html[data-asks~="${n}"])`;

describe("a rule that asks the window's height", () => {
  const once = (css: string, asks: string[] = []) => [asksOnce(css, asks), asks] as const;

  it("asks the mark in place of the window, where it stood, and weighs what it weighed", () => {
    const [css, asks] = once(".a{color:red}@media (max-height:700px){.a{color:blue}}.b{color:green}");
    expect(css).toBe(`.a{color:red}.a${M(0)}{color:blue}.b{color:green}`);
    expect(asks).toEqual(["(max-height:700px)"]);
  });

  it("goes before a pseudo-element, and into each of a list", () => {
    expect(once("@media (min-height:900px){.a:hover:after,html .b::before,.c:is(.d,.e){top:0}}")[0]).toBe(`.a:hover${M(0)}:after,html .b${M(0)}::before,.c:is(.d,.e)${M(0)}{top:0}`);
    // A class name that holds a colon of its own is no pseudo-element.
    expect(once("@media (max-height:550px){.\\[\\@media\\(max-height\\:550px\\)\\]\\:before{top:0}}")[0]).toContain(`\\:before${M(0)}{`);
  });

  it("inside another asks both, and a rule that asks only the width is left to ask it", () => {
    const [css, asks] = once("@media (min-width:1024px) and (min-height:600px){.a{top:0}@media (max-height:719px){.a{top:1px}}}@media (min-width:768px){.b{top:0}}");
    const [inner, outer] = [asks.indexOf("(max-height:719px)"), asks.indexOf("(min-width:1024px) and (min-height:600px)")];
    expect(css).toContain(`.a${M(outer)}{top:0}`);
    expect(css).toContain(`.a${M(inner)}${M(outer)}{top:1px}`);
    expect(css).toContain("@media (min-width:768px){.b{top:0}}");
  });

  it("of its shape too, and never the screen's own height, nor a movement's steps", () => {
    const [css, asks] = once("@media (min-aspect-ratio:1/2){@keyframes k{0%{top:0}}.a{top:0}}@media (orientation:portrait){.b{top:0}}@media (max-device-height:700px){.c{top:0}}");
    expect(asks).toHaveLength(2);
    expect(css).toContain("@keyframes k{0%{top:0}}");
    expect(css).toContain("@media (max-device-height:700px){.c{top:0}}");
  });

  it("keeps its number from one sheet to the next", () => {
    const asks: string[] = [];
    asksOnce("@media (max-height:700px){.a{top:0}}", asks);
    expect(asksOnce("@media (max-height:560px){.a{top:0}}@media (max-height:700px){.b{top:0}}", asks)).toContain(`.b${M(0)}{`);
    expect(asks).toEqual(["(max-height:700px)", "(max-height:560px)"]);
  });
});

describe("the script that answers", () => {
  afterEach(() => void vi.useRealTimers());

  /** A window that can be made another size, with a field that can be taken and let go of. */
  function phone() {
    vi.useFakeTimers();
    const on: (() => void)[] = [];
    let said: string | null = null;
    let times = 0;
    const g = { innerWidth: 434, innerHeight: 964, field: false };
    const root = { getAttribute: () => said, setAttribute: (_: string, v: string) => ((said = v), (times += 1)) };
    const doc = { documentElement: root, get activeElement() { return { tagName: g.field ? "TEXTAREA" : "BODY", isContentEditable: false }; } };
    const match = (q: string) => ({ matches: q === "short" ? g.innerHeight <= 700 : g.innerHeight > g.innerWidth });
    // As the phone runs it: its own text, with the window's names round it.
    const run = new Function("window", "document", "matchMedia", "addEventListener", "setTimeout", "clearTimeout", `with (window) { (${askTheWindow})(["short", "upright"]); }`);
    run(new Proxy(g, { has: (_, k) => k === "innerWidth" || k === "innerHeight" }), doc, match, (_: string, fn: () => void) => on.push(fn), setTimeout, clearTimeout);
    return {
      size: (w: number, h: number) => { g.innerWidth = w; g.innerHeight = h; on.forEach((fn) => fn()); },
      field: (is: boolean) => { g.field = is; },
      get said() { return said; },
      get times() { return times; },
    };
  }

  it("says it as the app opens, and nothing as the keyboard comes, changes and goes", () => {
    const p = phone();
    expect(p.said).toBe("1");
    p.field(true);
    for (const h of [800, 624, 590]) p.size(434, h);
    // Let go of while the keyboard is still on its way down.
    p.field(false);
    for (const h of [700, 964]) p.size(434, h);
    vi.advanceTimersByTime(2000);
    expect([p.said, p.times]).toEqual(["1", 1]);
  });

  it("says it again when the screen is shared, when the phone is turned, and when a field is let go of and the window stays short", () => {
    const p = phone();
    p.size(434, 460);
    expect(p.said).toBe("0 1");
    p.size(434, 964);
    p.field(true);
    p.size(434, 624);
    p.size(964, 200);
    expect(p.said).toBe("0");
    p.size(434, 964);
    p.size(434, 624);
    expect(p.said).toBe("1");
    p.field(false);
    vi.advanceTimersByTime(1100);
    expect(p.said).toBe("0 1");
  });
});

describe("the build", () => {
  it("does it in Android's export alone, and the apps' sheets hold nothing it cannot read", () => {
    const build = readFileSync("scripts/native-build.mjs", "utf8");
    expect(build).toMatch(/if \(PLATFORM === "android"\) \{\s*const \{ asks, sheets \} = asksOnceIn\(path\.join\(ROOT, "out"\)\);/);
    const asks: string[] = [];
    expect(asksOnce(readFileSync("app/globals.css", "utf8"), asks)).not.toMatch(/@media[^{]*(?<![\w-])(?:min-|max-)?(?:height|aspect-ratio)/);
    expect(asks.length).toBeGreaterThan(10);
  });
});
