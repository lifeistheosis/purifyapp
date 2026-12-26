// The tour between two pages (build 108 note 5, his word of 2026-12-06: "the tour is buggy overrall and laggy"). Until
// 2.1 it went to black between pages. It darkens nothing now (his word of 2026-12-26), so a page follows a page as
// everywhere in the app: the browser's own switch, with the tour's bar standing still over it. What stays from that note
// is what made it lag: the outline comes, and the page is moved, only once the new page has gone still, and a page still
// laying itself out is not measured while it does.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { IDLE, atLastStop, reduceTour, tourFor, type TourState } from "@/lib/whatsNew/tour";
import { STILL_CAP_MS, STILL_FRAMES, STILL_FRAME_MS, pageStill } from "@/lib/whatsNew/tourDom";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").split("\r\n").join("\n");
const layer = read("components/whats-new/tour/TourLayer.tsx");
const css = read("app/globals.css");
const between = (from: string, to: string) => {
  const at = layer.indexOf(from);
  const end = layer.indexOf(to, at);
  expect(at, from).toBeGreaterThan(0);
  expect(end, to).toBeGreaterThan(at);
  return layer.slice(at, end);
};
/** The effect that goes to a stop not found yet, and the one that shows a stop found. */
const looking = () => between("// A stop not found yet: go to its page, and watch for its element.", "// A stop found: the page to it,");
const showing = () => between("// A stop found: the page to it,", "// The reader left the stop's page");

describe("a page the tour has come to", () => {
  it("is still once a few frames have passed with no change and the last was drawn in time", () => {
    expect(pageStill({ framesSinceChange: STILL_FRAMES, frameMs: 16.7, sinceFound: 50 })).toBe(true);
    expect(pageStill({ framesSinceChange: STILL_FRAMES - 1, frameMs: 16.7, sinceFound: 50 })).toBe(false);
    // A long frame is the page still laying itself out (John 1's 0.23 s): the outline waits for it.
    expect(pageStill({ framesSinceChange: STILL_FRAMES + 5, frameMs: STILL_FRAME_MS + 1, sinceFound: 50 })).toBe(false);
  });

  it("is outlined at the latest a little after its element was found, settled or not", () => {
    expect(pageStill({ framesSinceChange: 0, frameMs: 300, sinceFound: STILL_CAP_MS })).toBe(true);
    expect(STILL_CAP_MS).toBeLessThanOrEqual(1000);
  });
});

describe("from one stop to the next", () => {
  it("changes pages by the app's own switch: across, and back by its own Back where that is the page behind", () => {
    const go = between("const go = useCallback(", "// ---------------------------------------------------------------------------");
    expect(go).toMatch(/if \(pushedRef\.current && samePage\(route, origin\)\) \{\s*pushedRef\.current = false;\s*returnBy\(\(\) => router\.back\(\)\);\s*return;/);
    expect(go.indexOf('noteNav("swap");')).toBeLessThan(go.indexOf("router.push(route);"));
    // One entry in the history for the whole tour, so Back after it leads to where the reader was.
    expect(go.match(/router\.push\(/g)).toHaveLength(1);
    expect(go).toContain("router.replace(route);");
    // Never to black in between.
    expect(layer).not.toMatch(/\b[dD]ip\b|setDip|DIP_MS/);
  });

  it("keeps the browser from picturing a switch only while the title page covers the screen", () => {
    expect(layer).toContain('import { TOUR_ON_ATTR, noteNav, returnBy } from "@/lib/ui/routeMotion";');
    expect(layer).toMatch(/const covered = title !== null;\s*useLayoutEffect\(\(\) => \{\s*if \(!covered\) return;\s*const html = document\.documentElement;\s*html\.setAttribute\(TOUR_ON_ATTR, ""\);\s*return \(\) => html\.removeAttribute\(TOUR_ON_ATTR\);\s*\}, \[covered\]\);/);
  });

  it("holds the bar still while the page behind it changes, as the tab bar is held", () => {
    expect(css).toMatch(/\.tour-bar \{[^}]*view-transition-name: tour-bar;/);
    // Its name is all it needs: pictured apart, its two pictures are one and pass into each other in place.
    expect(read("components/nav/MobileTabBar.tsx")).toContain('viewTransitionName: "tab-bar"');
  });

  it("takes the outline off first, and gives it time to go", () => {
    const effect = looking();
    expect(effect.indexOf("drawRing(null);")).toBeLessThan(effect.indexOf("go(step.route, state.origin.route);"));
    expect(effect).toContain("const fadingMs = ringRef.current && !prefersReducedMotion() ? RING_OUT_MS : 0;");
  });

  it("outlines the new thing only once its page has gone still", () => {
    expect(looking()).toContain("if (foundAt !== null && now - began >= fadingMs && pageStill({ framesSinceChange: frames, frameMs, sinceFound: now - foundAt })) {");
  });

  it("counts the page still, never measures it every frame while it waits", () => {
    // Measured every frame while the tour waited for John 1 to go still, each measure laid the
    // chapter out again: 1.7 s of a 2.3 s move, profiled on the export. It is looked for only after
    // the page changed, or while its element is fading in.
    const effect = looking();
    expect(effect).toContain("if (onPage && foundAt === null && (dirty || coming)) {");
    expect(effect).not.toMatch(/dirty \|\| coming \|\| foundAt/);
    // Found, it is fading in no longer: nothing keeps it being looked for every frame.
    expect(effect).toMatch(/foundAt = now;\s*coming = false;/);
    expect(effect.match(/findTarget\(step\.target\)/g)).toHaveLength(1);
  });

  it("moves the page first and outlines after, so the outline never crosses a page", () => {
    const effect = showing();
    expect(effect).toContain("if (Math.abs(plan.scrollTo - window.scrollY) >= 0.5) drawRing(null);");
    expect(effect).toMatch(/glideTo\(plan\.scrollTo, \(\) => \{\s*if \(!alive\) return;\s*settled = true;\s*drawRing\(ringNow\(\)\);/);
    // The page's own move is not the reader's: the bars do not step aside for it.
    expect(layer).toMatch(/notePageMoved\(\);\s*window\.scrollTo\(\{ top, behavior: "auto" \}\);/);
  });
});

describe("Done", () => {
  /** The 2.1 tour, walked to its last stop. */
  const walked = () => {
    let s: TourState = reduceTour(IDLE, { type: "start", version: "2.1", origin: { route: "/", via: "offer" } });
    const n = tourFor("2.1")!.steps.length;
    for (let i = 0; i < n - 1; i++) s = reduceTour(reduceTour(s, { type: "found", index: i }), { type: "next" });
    return s;
  };

  it("stands on the last stop there is, and no page follows it", () => {
    const s = walked();
    expect(atLastStop(s)).toBe(true);
    expect(atLastStop(reduceTour(IDLE, { type: "start", version: "2.1", origin: { route: "/", via: "offer" } }))).toBe(false);
    // The stops after it passed over: the one before them is the last.
    expect(atLastStop({ phase: "step", version: "2.1", index: 0, dir: 1, found: true, missing: [1, 2, 3, 4], origin: { route: "/", via: "offer" } })).toBe(true);
    expect(layer).toContain("last={atLastStop(state)}");
    expect(layer).toMatch(/if \(atLastStop\(s\)\) finish\(\);\s*else dispatchTour\(\{ type: "next" \}\);/);
    expect(layer).not.toMatch(/TourClose|tour\.close/);
  });

  it("goes back to where the tour began, by the app's own Back", () => {
    const finish = between("const finish = useCallback(", "const next = useCallback(");
    expect(finish).toMatch(/if \(away\) \{\s*returnBy\(\(\) => \{\s*over\(\);\s*router\.back\(\);\s*\}\);\s*return;\s*\}\s*leaveBy\(over, EXIT_MS\);/);
    // Nothing left to show, every stop passed over: the same way out.
    expect(finish).toMatch(/if \(ended\) finish\(\);/);
  });
});
