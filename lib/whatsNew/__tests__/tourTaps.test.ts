// A tap while the guided tour shows a stop (2.0, his word of 2026-11-29: "when
// on the guided update showcase make it lock click anywhere else other than
// the buttons"). One clear sheet stands over the whole page, the outlined thing
// too, so a tap anywhere but the tour's own bar changes nothing and the tour
// stays. From 2.1 the page under it is no longer dark, so nothing on it says
// that it waits: the bar answers the tap with a small rise, and the reader sees
// it was heard (docs/plans/v2.1/herald.md).
//
// What a reader would notice if this broke: a tap beside the bar that leaves the
// tour or opens what is under it, or a tap that does nothing at all.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8").split("\r\n").join("\n");
const layer = read("components/whats-new/tour/TourLayer.tsx");
const css = read("app/globals.css");

describe("a tap while the tour shows a stop", () => {
  it("meets one clear sheet over the whole page, everywhere but the tour's own bar", () => {
    expect(layer.match(/className="tour-block"/g)).toHaveLength(1);
    expect(layer).toContain('<div aria-hidden className="tour-block" onPointerDown={nudge} />');
    expect(css).toMatch(/\.tour-block \{\s*position: absolute;\s*inset: 0;\s*pointer-events: auto;\s*touch-action: none;\s*\}/);
    // The sheet takes the tap; the tour's root, which holds it and the bar, takes none of its own.
    expect(css).toMatch(/\.tour-root \{\s*position: fixed;\s*inset: 0;[\s\S]*?pointer-events: none;/);
    // The bar is drawn after it, so it stands over it and its buttons are reached.
    expect(layer.indexOf("<TourBar")).toBeGreaterThan(layer.indexOf('className="tour-block"'));
    expect(css).toMatch(/\.tour-bar-card \{[^}]*pointer-events: auto;/);
  });

  it("lets nothing through to the page, and nothing end the tour but its own words", () => {
    expect(layer).not.toContain('document.addEventListener("pointerdown"');
    const nudge = layer.slice(layer.indexOf("const nudge = useCallback("), layer.indexOf("/** Skip, Escape and Android's back"));
    expect(nudge).not.toMatch(/dispatchTour|router|leave|skip/);
  });

  it("is answered by the bar: a small rise, or its edge alone where motion is off", () => {
    const nudge = layer.slice(layer.indexOf("const nudge = useCallback("), layer.indexOf("/** Skip, Escape and Android's back"));
    expect(nudge).toContain('barRef.current?.querySelector<HTMLElement>("[data-tour-bar]")');
    // The bar's ground stays at the screen's foot, and what is in it rises: the page would show under it.
    expect(nudge).toContain('(still ? card : (card.querySelector<HTMLElement>("[data-tour-row]") ?? card)).animate(');
    expect(nudge).toMatch(/still \? \[\{ borderColor: ink \}/);
    expect(nudge).toContain('transform: "translateY(-5px)"');
    // It ends where it began, so nothing is left moved.
    expect(nudge.match(/\{ transform: "translateY\(0\)" \}/g)).toHaveLength(2);
  });

  it("leaves a field the reader is in with its focus as the tour goes", () => {
    expect(layer).toMatch(/const onThePage = now instanceof HTMLElement && now !== document\.body && !root\?\.contains\(now\);\s*if \(back\?\.isConnected && !onThePage\) back\.focus\(\{ preventScroll: true \}\);/);
  });
});
