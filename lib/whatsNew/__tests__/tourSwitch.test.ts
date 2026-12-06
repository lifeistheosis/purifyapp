// The tour between two pages of the story (build 108 note 5, his word of 2026-12-06: "the tour is buggy
// overrall and laggy"). Filmed on the export at a phone's size, slowed four times, build 108's tour showed at
// every stop on a page of its own: the quiet blinking white (the browser's picture of the page switch held the
// tour inside the page's, and the page passes through its own ground), the tab bar over Skip, Back and Next
// for about 0.4 s, and the light moving while the new page did its heaviest work (John 1's chapter laid out
// at once, 0.23 s and again 0.13 s). Now the browser pictures nothing while the tour is up, the tour goes to
// the night before the page changes, and the light comes up once the page has gone still.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lastShownStep } from "@/lib/whatsNew/tour";
import { DIP_MS, STILL_CAP_MS, STILL_FRAMES, STILL_FRAME_MS, pageStill } from "@/lib/whatsNew/tourDom";

const layer = readFileSync(join(process.cwd(), "components/whats-new/tour/TourLayer.tsx"), "utf8");

/** The body of the effect that goes to a stop not found yet. */
function lookingEffect(): string {
  const from = layer.indexOf("// A stop not found yet: go to its page, and watch for its element.");
  const to = layer.indexOf("// A stop found: plan it,");
  expect(from).toBeGreaterThan(0);
  expect(to).toBeGreaterThan(from);
  return layer.slice(from, to);
}

describe("a page that came under the night", () => {
  it("is still once a few frames have passed with no change and the last was drawn in time", () => {
    expect(pageStill({ framesSinceChange: STILL_FRAMES, frameMs: 16.7, sinceFound: 50 })).toBe(true);
    expect(pageStill({ framesSinceChange: STILL_FRAMES - 1, frameMs: 16.7, sinceFound: 50 })).toBe(false);
    // A long frame is the page still laying itself out (John 1's 0.23 s): the light waits for it.
    expect(pageStill({ framesSinceChange: STILL_FRAMES + 5, frameMs: STILL_FRAME_MS + 1, sinceFound: 50 })).toBe(false);
  });

  it("is lit at the latest a little after its element was found, settled or not", () => {
    expect(pageStill({ framesSinceChange: 0, frameMs: 300, sinceFound: STILL_CAP_MS })).toBe(true);
    expect(STILL_CAP_MS).toBeLessThanOrEqual(1000);
  });
});

describe("the tour's own page switch", () => {
  it("tells the browser to picture none while the layer is up, and gives that back after", () => {
    expect(layer).toContain('html.setAttribute(TOUR_ON_ATTR, "");');
    expect(layer).toContain("html.removeAttribute(TOUR_ON_ATTR);");
  });

  it("goes to the night before the page changes, never straight to the page", () => {
    const effect = lookingEffect();
    expect(effect).toContain("setDip(true);");
    expect(effect).toContain("goTimer = window.setTimeout(() => go(route, origin), DIP_MS);");
    // Straight to the page only with Purify's motion off.
    expect(effect).toContain("const dip = away && !prefersReducedMotion();");
    expect(effect.match(/go\(route, origin\)/g)).toHaveLength(2);
    expect(effect).toContain("window.clearTimeout(goTimer);");
    expect(DIP_MS).toBeLessThanOrEqual(240);
  });

  it("takes the page's own entrance to its end under the night, before it looks for its stop", () => {
    // Profiled on the export: John 1's rows rose in, unseen under the night, and the tour measured the
    // page through every step of them. A page that showed its outline first is put in after the address
    // changed, so the tour asks of the page as it stands, not only as the address changes.
    const effect = lookingEffect();
    const settle = effect.indexOf('if (dipRef.current) quietEntrance("back");');
    expect(settle).toBeGreaterThan(-1);
    expect(settle).toBeLessThan(effect.indexOf("if (findTarget(step.target)) {"));
    expect(layer).toContain('import { TOUR_ON_ATTR, quietEntrance } from "@/lib/ui/routeMotion";');
  });

  it("lights the new thing only once its page has gone still", () => {
    const effect = lookingEffect();
    expect(effect).toContain("pageStill({ framesSinceChange: frames, frameMs, sinceFound: now - foundAt })");
    expect(effect).toMatch(/if \(foundAt !== null && \(!dipRef\.current \|\| pageStill\(/);
  });

  it("counts the page still, never measures it every frame while it waits", () => {
    // Measured every frame while the light waited for John 1 to go still, each measure laid the
    // chapter out again: 1.7 s of a 2.3 s move, profiled on the export. It is looked for only after
    // the page changed, or while its element is fading in.
    const effect = lookingEffect();
    expect(effect).toContain("if (onPage && foundAt === null && (dirty || coming)) {");
    expect(effect).not.toMatch(/dirty \|\| coming \|\| foundAt/);
    // Found, it is fading in no longer: nothing keeps it being looked for every frame.
    expect(effect).toMatch(/foundAt = now;\s*coming = false;/);
    expect(effect.match(/findTarget\(step\.target\)/g)).toHaveLength(1);
  });

  it("puts the new page where the stop stands at once, unseen, and lifts the night as the light comes up", () => {
    const at = layer.indexOf("if (first && dipRef.current) {");
    expect(at).toBeGreaterThan(0);
    const body = layer.slice(at, layer.indexOf("return true;", at));
    expect(body).toContain('window.scrollTo({ top: plan.scrollTo, behavior: "auto" });');
    expect(body).toContain("setDip(false);");
    // The light alone travels: the page is already in place.
    expect(body).toContain("glide(to, null, GLIDE_MS,");
  });

  it("draws the night between pages in the layer, under the story's foot", () => {
    const dip = layer.indexOf('<div aria-hidden className="tour-dip" />');
    expect(dip).toBeGreaterThan(layer.indexOf("<TourHush"));
    expect(dip).toBeLessThan(layer.indexOf("<TourStoryFoot"));
  });
});

describe("the close", () => {
  it("keeps the last page shown under its night until Done", () => {
    expect(lastShownStep(4, [])).toBe(3);
    expect(lastShownStep(4, [3])).toBe(2);
    expect(lastShownStep(4, [2, 3])).toBe(1);
    expect(lastShownStep(2, [0, 1])).toBeNull();
    expect(layer).toContain('const covered = state.phase === "end" && !closing;');
    expect(layer).toContain("covered={covered}");
  });
});
