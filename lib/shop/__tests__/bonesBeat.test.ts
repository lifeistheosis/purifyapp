// The shop's home draws its bones only after a beat (Gate 2.1-2, 2026-12-18).
//
// The gate's motion walk with motion reduced and no network: the shop's
// Explore, tapped on the ambassador's page, an order's and the seller's
// application, went to the shop's home, which drew Shop by saint's held row
// and New in's bones for two frames before "We couldn't reach the shop" took
// their place: "something drawn for 2 frames and gone", 4 taps of 9 walked
// alone after the chain (the stills run the page left, the bones, the error).
// A read with no signal fails at once, so the bones stood for 34ms. With
// motion on the switch's own fade covered them.
//
// So both are hidden in their place for their first beat: an answer that
// comes at once, yes or no, is the first thing drawn there. The beat is short
// enough that a read that takes longer still shows them inside a fifth of a
// second, which is as long as the walk lets a changed screen stand bare
// (scripts/gate/frames.mjs, blank), and it is not motion, so reduced motion
// keeps it. Read here as the stylesheet and the pages write it, so the old
// code fails.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
const CSS = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
const home = read("components/shop/ShopHomeClient.tsx");
const saints = read("components/shop/ShopBySaint.tsx");

/** A top-level rule's body, by its exact selector. */
function rule(selector: string): string | null {
  const at = CSS.search(new RegExp(`^${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{`, "m"));
  return at < 0 ? null : CSS.slice(CSS.indexOf("{", at) + 1, CSS.indexOf("}", at));
}

describe("the shop's bones wait a beat", () => {
  it("are hidden in their place for their first beat, then drawn, whatever the motion", () => {
    const body = rule(".bones-beat");
    expect(body, ".bones-beat in app/globals.css").not.toBeNull();
    const animation = /animation:\s*([^;]+);/.exec(body!)?.[1].trim() ?? "";
    const [name, duration, , delay, fill] = animation.split(/\s+/);
    expect(duration, animation).toBe("0s");
    expect(fill, animation).toMatch(/^(both|backwards)$/);
    const ms = delay.endsWith("ms") ? Number(delay.slice(0, -2)) : Number(delay.slice(0, -1)) * 1000;
    // Long enough for a read that fails or answers at once (34ms on the export) and then some,
    // short enough to show a wait inside the fifth of a second a screen may stand bare.
    expect(ms, animation).toBeGreaterThanOrEqual(100);
    expect(ms, animation).toBeLessThan(200);
    // Hidden through the beat, then their own visibility (no "to": nothing here says visible of
    // itself, which a bar at the foot hiding its contents could not overrule).
    const frames = new RegExp(`@keyframes ${name} \\{\\s*from \\{\\s*visibility: hidden;\\s*\\}\\s*\\}`).test(CSS);
    expect(frames, `@keyframes ${name}: hidden through the beat, then their own`).toBe(true);
    // Nothing takes the beat away under reduced motion, the walk's lane that found the flash.
    expect(CSS).not.toMatch(/data-motion="reduce"[^{}]*\.bones-beat/);
  });

  it("is worn by New in's bones and by Shop by saint's held row", () => {
    // Since the front page was drawn again New in's bones are its own block, its heading with them (FrontBlock).
    const newIn = /\{waiting \? \(\s*<FrontBlock id="shop-new-in"[^>]*className="([^"]+)">\s*\{Array/.exec(home)?.[1] ?? "";
    expect(newIn.split(/\s+/), "New in's bones' block").toContain("bones-beat");
    expect(home, "the block wears it").toMatch(/<section aria-labelledby=\{id\} className=\{cn\([^)]*\bclassName\)\}>/);
    const held = /if \(!waiting\) return null;[\s\S]*?<div aria-hidden className=\{cn\("([^"]+)"/.exec(saints)?.[1] ?? "";
    expect(held.split(/\s+/), "Shop by saint's held row").toContain("bones-beat");
    // The pulse of the bars inside may stop under reduced motion; the wrapper's beat may not.
    for (const classes of [newIn, held]) expect(classes).not.toMatch(/motion-reduce:animate-none/);
  });
});
