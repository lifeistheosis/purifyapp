// The card "Your browser asks for less motion" waits while a prayer stands.
//
// What a reader would notice if this broke: in a browser that asks for less
// motion the card came a second and a half after the first page, and where
// that page was a prayer's it lay over Begin and its row on a phone, and over
// the question about a chant on a computer (the checker of 122, 2026-12-29).
// A prayer begun from Today, with the card there unanswered, had it over its
// words. So while such a page stands, or a prayer's own screen is open, the
// card is not drawn, and since it is spent only by an answer, it comes on the
// next page that has neither.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { isPageCovered, setOverlayOpen, sheetLeaves, sheetRises } from "@/lib/ui/overlay";
import { dearSelectors } from "@/scripts/lib/dear-selectors.mjs";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
const NOTICE = read("components/ui/MotionNotice.tsx");
const STILL = "[body:has(:is([data-prayer-still],.prayer-screen[data-open]))_&]:hidden";

/** The card's own classes, as they are written. */
const card = /data-foot-bar\s+className="([^"]*)"/.exec(NOTICE)?.[1].split(/\s+/) ?? [];

describe("the motion notice while a prayer stands", () => {
  it("is not drawn over the still page or the open screen, by the marks they wear themselves", () => {
    expect(card).toContain("fixed");
    expect(card).toContain(STILL);
    expect(read("components/prayers/PrayerRuleReader.tsx")).toContain('<div data-prayer-still=""');
    const screen = read("components/prayers/screen/PrayerScreen.tsx");
    expect(screen).toMatch(/className=[^\n]*\bprayer-screen\b/);
    expect(screen).toContain('data-open={drawn ? "" : undefined}');
  });

  it("by a rule the stylesheet makes, and nothing on the card shows it again", async () => {
    const require = createRequire(join(process.cwd(), "package.json"));
    const { compile } = (await import(createRequire(require.resolve("@tailwindcss/postcss")).resolve("tailwindcss"))) as typeof import("tailwindcss");
    const home = dirname(require.resolve("tailwindcss/package.json"));
    const { build } = await compile('@import "tailwindcss/utilities";', {
      loadStylesheet: async (id, base) => ({ path: id, base, content: readFileSync(join(home, `${id.replace("tailwindcss/", "")}.css`), "utf8") }),
    });
    const css = build(card);
    expect(css).toMatch(/body:has\(:is\(\[data-prayer-still\],\s*\.prayer-screen\[data-open\]\)\) & \{\s*display: none;\s*\}/);
    expect(css.match(/display:/g)).toHaveLength(1);
    // And a rule that costs the page nothing (cheapHas.test.ts).
    expect(dearSelectors("body:has(:is([data-prayer-still], .prayer-screen[data-open])) .card { display: none; }")).toEqual([]);
  });

  it("is spent by an answer alone, so the next page has it still", () => {
    expect(NOTICE.match(/\bremember\(\)/g)).toHaveLength(2);
    expect(NOTICE).toMatch(/const close = \(turnOn: boolean\) => \{\s*remember\(\);/);
  });
});

// A sheet keeps its button at its foot, and the card stands at the foot of the screen over everything: it lay on that
// button (found on the website at January's update, 2027-01-01).
describe("the motion notice while a sheet stands open", () => {
  const body = { dataset: {} as Record<string, string> };
  beforeEach(() => {
    vi.stubGlobal("document", { body, documentElement: { style: {}, dataset: {} } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("is not drawn, and comes back once the sheet has gone", () => {
    expect(NOTICE).toMatch(/const covered = usePageCovered\(\);/);
    expect(NOTICE).toMatch(/if \(!show \|\| covered\) return null;/);
    expect(isPageCovered()).toBe(false);
    // As a sheet does it (useDraggableSheet.ts, Sheet.tsx): it rises, raises the flag, begins to leave, and is gone.
    const left = sheetRises();
    setOverlayOpen(true);
    expect(isPageCovered()).toBe(true);
    left();
    const gone = sheetLeaves();
    expect(isPageCovered()).toBe(true);
    setOverlayOpen(false);
    gone();
    expect(isPageCovered()).toBe(false);
  });

  it("so too for the sheets that never raise the overlay's flag, and with one sheet over another", () => {
    const first = sheetRises();
    const second = sheetRises();
    expect(body.dataset.overlayOpen).toBeUndefined();
    expect(isPageCovered()).toBe(true);
    second();
    expect(isPageCovered()).toBe(true);
    first();
    expect(isPageCovered()).toBe(false);
  });

  it("and every mark it reads is one it watches", () => {
    const watched = /function subscribePageCover[\s\S]*?attributeFilter: \[([^\]]*)\]/.exec(read("lib/ui/overlay.ts"))?.[1];
    expect(watched).toBe('"data-overlay-open", "data-sheet-up", "data-sheet-leaving"');
    expect(read("lib/ui/useDraggableSheet.ts")).toContain("return open ? sheetRises() : sheetLeaves();");
  });
});
