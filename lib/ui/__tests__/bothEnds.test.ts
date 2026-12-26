import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Build 117's gate, the walk with a chant playing (docs/plans/v2.1/smooth.md, "The page missing from a frame"). A fade
// that says one end only is begun anew by the browser on every frame of a page switch, about sixty times in each, and
// now and then the page was missing from the switch's last frame: blank between the bars, on five taps of sixty. With
// both ends said each is begun once, and no tap of sixty was blank.

const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const keyframes = new Map(
  [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\}\s*)*)\}/g)].map((m) => [m[1], [...m[2].matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((s) => s[1].split(",").map((k) => k.trim()))]),
);
const pictured = [...css.matchAll(/((?:[^{};]*::view-transition-(?:old|new|group|image-pair)\([^)]*\)[^{};,]*,?)+)\{([^}]*)\}/g)].map((m) => ({ who: m[1].trim(), says: m[2] }));
const names = new Set(pictured.flatMap((r) => [...r.says.matchAll(/animation(?:-name)?:\s*([\w-]+)/g)].map((m) => m[1])).filter((n) => n !== "none"));

describe("what moves a page switch says both of its ends", () => {
  it("reads the rules there are", () => {
    expect(pictured.length).toBeGreaterThan(20);
    for (const n of ["route-arrive", "route-leave", "route-settle", "route-sink"]) expect(names, n).toContain(n);
  });

  it("in every movement a picture wears", () => {
    for (const name of names) {
      const stops = keyframes.get(name);
      expect(stops, `@keyframes ${name}`).toBeDefined();
      expect(stops!.some((s) => s === "from" || s === "0%"), `${name} says where it starts`).toBe(true);
      expect(stops!.some((s) => s === "to" || s === "100%"), `${name} says where it ends`).toBe(true);
    }
  });

  it("and the browser's own fades, which leave one out, move nothing", () => {
    // Whatever is pictured and has no fade of its own (the tab bar, the player at the foot) wears these two.
    expect(css).toMatch(/\n::view-transition-old\(\*\) \{\s*animation-name: route-leave;\s*mix-blend-mode: plus-lighter;\s*\}/);
    expect(css).toMatch(/\n::view-transition-new\(\*\) \{\s*animation-name: route-arrive;\s*mix-blend-mode: plus-lighter;\s*\}/);
    // One alone has nothing to be added to: the page under it would shine through it.
    expect(css).toMatch(/::view-transition-old\(\*\):only-child,\s*::view-transition-new\(\*\):only-child \{\s*mix-blend-mode: normal;/);
    expect(css).not.toContain("-ua-view-transition");
  });
});
