import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { GROUND_OVER, groundAt, nextGround } from "@/lib/nav/barGround";

/**
 * The website's top bar comes in smooth (his word, 2026-12-26, with two pictures of the front page, the bar clear and
 * then dark: "ensure the top bar comes in smooth").
 *
 * What went wrong: the bar waited for the page to go 32px and then put on its ground, its line and its blur in one frame.
 *
 * What would go wrong if this broke: the bar jumps in again; or it comes in softly over a page of words, which are then
 * read through it (2 Kings and Genesis, 2026-11-29); or it stands dark over the front page's picture from the start.
 */

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** The ground at each frame while the page moves: `y` says where the page is at a moment, in ms. */
function film(y: (ms: number) => number, { from = 0, hz = 60, ms = 1500 } = {}): { t: number; v: number }[] {
  const frame = 1000 / hz;
  const out = [{ t: 0, v: from }];
  for (let t = frame; t <= ms; t += frame) out.push({ t, v: nextGround(out.at(-1)!.v, groundAt(y(t)), frame) });
  return out;
}
const biggestStep = (rows: { v: number }[]) => Math.max(...rows.slice(1).map((r, i) => Math.abs(r.v - rows[i].v)));
const reaches = (rows: { t: number; v: number }[], v: number) => rows.find((r) => r.v >= v)!.t;

/** One turn of a mouse's wheel, as Chrome glides it: 100px in 200ms, slow at both ends. */
const wheel = (t: number) => 100 * (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, t / 200)));

describe("how the bar's ground comes in", () => {
  it("fades in over a quarter of a second at one turn of the wheel, with no step to be seen", () => {
    const rows = film(wheel);
    expect(biggestStep(rows)).toBeLessThan(0.12);
    expect(reaches(rows, 0.9) - reaches(rows, 0.1)).toBeGreaterThan(220);
    expect(rows.at(-1)!.v).toBe(1);
  });

  it("does so when the page jumps, too: a hand's fast glide, or a way down the page in one step", () => {
    for (const y of [(t: number) => 1500 * (1 - Math.exp(-t / 600)), () => 4000]) {
      const rows = film(y);
      expect(biggestStep(rows)).toBeLessThan(0.15);
      expect(rows.at(-1)!.v).toBe(1);
    }
  });

  it("goes the same way back, and is wholly gone at the top", () => {
    const rows = film((t) => 100 - wheel(t), { from: 1 });
    expect(biggestStep(rows)).toBeLessThan(0.12);
    expect(rows.at(-1)!.v).toBe(0);
  });

  it("follows a slow hand, and rests where the page rests", () => {
    expect(groundAt(0)).toBe(0);
    expect(groundAt(-80)).toBe(0);
    expect(groundAt(GROUND_OVER / 2)).toBe(0.5);
    expect(groundAt(GROUND_OVER)).toBe(1);
    expect(film(() => GROUND_OVER / 2).at(-1)!.v).toBe(0.5);
    // Whole before the front page's title meets the bar, 58px down in the lowest window tried.
    expect(GROUND_OVER).toBeLessThan(58);
  });

  it("is as quick on a screen of 120 frames a second as on one of 60", () => {
    const at = (rows: { t: number; v: number }[], t: number) => rows.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a)).v;
    const [slow, fast] = [film(wheel), film(wheel, { hz: 120 })];
    for (const t of [100, 200, 300, 400]) expect(Math.abs(at(slow, t) - at(fast, t))).toBeLessThan(0.05);
  });
});

describe("the bar that wears it", () => {
  const bar = code("components/nav/AppNav.tsx");
  const hook = code("components/nav/useBarGround.ts");
  const css = code("app/globals.css");

  it("has its ground and its line as two layers behind the row, and turns on no class for a scroll", () => {
    expect(bar).toContain('data-bar-ground="" className="absolute inset-x-0 -bottom-px top-0 -z-10 bg-night/85"');
    expect(bar).toContain('data-bar-line="" className="absolute inset-x-0 -bottom-px -z-10 border-b border-white/8"');
    expect(bar).toContain('className="sticky top-0 z-40 border-b border-transparent"');
    expect(bar).toContain("useBarGround(barRef, open);");
    expect(bar).not.toContain("useScrolled");
    // Written on the bar itself, never through React, and no frame is asked for while nothing moves.
    expect(hook).toContain('bar.style.setProperty("--bar-in"');
    expect(hook).not.toMatch(/useState|setState/);
    expect(hook).toContain("frame = ground.current === goal() ? 0 : requestAnimationFrame(step);");
    expect(hook).toContain('window.addEventListener("scroll", follow, { passive: true });');
    expect(hook).toContain("if (prefersReducedMotion())");
  });

  it("has the ground from the start on a page of words, so none is read through it", () => {
    expect(css).toMatch(/\[data-bar-ground\]\s*\{\s*opacity: var\(--bar-ground, 1\);\s*\}/);
    expect(css).toMatch(/\[data-bar-line\]\s*\{\s*opacity: var\(--bar-in, 0\);\s*\}/);
    // The ground waits for the page in two places only: over a look's picture and over the front page's. In Light the
    // front page's picture begins under the bar, so it is a page of words there.
    const waits = [...css.matchAll(/([^{}]+)\{[^{}]*--bar-ground:[^{}]*\}/g)].map((m) => m[1].trim().replace(/\s+/g, " "));
    expect(waits).toEqual([
      'html:is([data-look], [data-candle-season]):not(:has([data-no-room])) [data-appnav], html:not([data-reading-mode="parchment"]):has(.mist-hero) [data-appnav]',
    ]);
    expect(code("components/marketing/front/FrontOpening.tsx")).toContain('className="mist-hero"');
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.mist-hero \{\s*--mist-under: 0px;/);
  });

  it("keeps the blur on the bar itself: pictured apart, a layer inside it has no page to blur", () => {
    expect(css).toMatch(/\[data-appnav\]\s*\{\s*view-transition-name: app-nav;/);
    expect(css).toMatch(/\[data-appnav\]\[data-bar-in\]\s*\{[^}]*\n\s*backdrop-filter: var\(--bar-blur, blur\(8px\)\);/);
    expect(bar).not.toMatch(/data-bar-(ground|line)="" className="[^"]*backdrop-blur/);
  });

  it("blurs over a picture only once the ground is whole: a blur over a moving picture is drawn again on every frame", () => {
    expect(css).toMatch(/:has\(\.mist-hero\) \[data-appnav\]\s*\{\s*--bar-ground: var\(--bar-in, 0\);\s*--bar-blur: none;\s*\}/);
    expect(css).toMatch(/\[data-appnav\]\[data-bar-in="whole"\]\s*\{[^}]*\n\s*backdrop-filter: blur\(8px\);/);
    // It never grows with the ground, which would redraw it on each frame of the way.
    expect(css).not.toMatch(/backdrop-filter: blur\(calc\([^)]*var\(--bar-in/);
    expect(hook).toContain('bar.setAttribute("data-bar-in", value === 1 ? "whole" : "part");');
  });
});
