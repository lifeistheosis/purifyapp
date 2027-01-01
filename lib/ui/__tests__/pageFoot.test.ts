import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";


/**
 * A page's foot (January 1, 2027).
 *
 * From 1.9 a look drew its picture a second time over the last 240px of the screen, with a fade that let words pass
 * under it. Every page then needed that much empty room at its end, every bar and button a layer over it, and a list of
 * the looks without one. His N14 (December 29, 2026): "certain themes create a shadow at the bottom that should be
 * removed". A look leaves one sign at the end of a page now, in the flow, where no word can lie under it.
 *
 * What a reader would notice if this broke: a page that ends in an empty band, a look's picture over the last words, or
 * a button hidden behind it.
 */
const bare = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const css = bare("app/globals.css");
const pieces = bare("app/pieces.css");

/** One rule's declarations, by its selector exactly as written. */
function body(sheet: string, selector: string): string {
  const at = sheet.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return sheet.slice(at + selector.length + 2, sheet.indexOf("}", at)).trim();
}
const px = (block: string, name: string) => Number(new RegExp(`${name}:\\s*(\\d+)px;`).exec(block)?.[1]);

describe("the foot of the screen", () => {
  it("is the page's own, in every look: nothing is drawn over it, and no look asks for room there", () => {
    // --foot-shift is the mini player's, from the card's foot to the pill's.
    for (const [name, sheet] of Object.entries({ css, pieces, looks: bare("app/looks.css") })) {
      expect(sheet, name).not.toMatch(/body::after|--foot-(?!shift\b)|pill-fade|dock-fade|data-over-foot/);
      // A rule that names a look and gives a page room at its end.
      for (const [, selector, said] of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/data-(look|reading-mode)/.test(selector) && /\.safe-pb|min-h-screen/.test(selector)) expect(said, selector.trim()).not.toMatch(/padding-bottom/);
      }
    }
  });

  it("keeps the bars' room under a page, once, for every look", () => {
    const bars = "var(--inset-bottom) + var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h)";
    expect(body(css, "html.is-native .safe-pb")).toBe(`padding-bottom: calc(${bars});`);
    expect(body(css, "html.is-native .safe-pb-reader")).toBe(`padding-bottom: calc(${bars} + var(--reader-dock-room, 0px) + var(--reader-pill-extra, 0px) + 68px);`);
    // The frame and Today carry the frame's own class.
    expect(readFileSync("components/layout/AppFrame.tsx", "utf8")).toContain('<main data-route-content className="flex-1 safe-pt safe-pb">');
    expect(readFileSync("app/page.tsx", "utf8")).toContain('<div data-route-content className="flex-1 safe-pt safe-pb">');
  });

  it("knows the tab bar's two sizes from the first paint", () => {
    // The bar's size (note 79): 80 on Android, 65 on an iPhone and an iPad, told by the engine. Everything reads that one
    // variable: the room under a page, the row and its gap, the tour's bar.
    const iphone = /@supports \(-webkit-touch-callout: none\) \{\s*:root \{([^}]*)\}/.exec(css)![1];
    const android = /:root \{([^}]*--tab-bar-full[^}]*)\}\s*@supports \(-webkit-touch-callout: none\)/.exec(css)![1];
    const three = (block: string) => ["--tab-bar-full", "--tab-bar-gap", "--tab-bar-took"].map((name) => px(block, name));
    expect(three(android)).toEqual([80, 6, 23]);
    expect(three(iphone)).toEqual([65, 4, 8]);
    expect(css.match(/--tab-bar-full: /g)).toHaveLength(2);
    expect(body(css, "html.is-native")).toContain("--tab-bar-h: var(--tab-bar-full);");
    expect(readFileSync("components/nav/MobileTabBar.tsx", "utf8")).toContain("flex h-[calc(var(--tab-bar-full)-1px)] flex-col items-center justify-center gap-[var(--tab-bar-gap)] ");
    expect(readFileSync("components/ui/icons/tab/BarIcon.tsx", "utf8")).toContain("size = 26");
  });
});

describe("a look's sign, at the end of a tab's page", () => {
  const ENDS = {
    Today: "components/today/TodayMobileV3.tsx",
    "Discover, Prayers and You": "components/mobile/MobileShell.tsx",
    "the Bible's front": "app/(app)/bible/page.tsx",
    "Today on the website": "app/(app)/prayers/today/page.tsx",
    "Discover on a computer": "app/(app)/discover/page.tsx",
    "Prayers on a computer": "app/(app)/prayers/page.tsx",
  };

  it("stands after the last card, in the flow: nothing lies under it, and it is not pinned to anything", () => {
    for (const [where, file] of Object.entries(ENDS)) expect(readFileSync(file, "utf8"), where).toMatch(/<span aria-hidden className="page-end" \/>/);
    const rule = body(pieces, ".page-end");
    expect(rule).not.toMatch(/position:\s*(fixed|sticky|absolute)|z-index|margin[^;]*-\d/);
    expect(rule).toMatch(/height: var\(--end-h\);/);
    expect(rule).toMatch(/background: var\(--end\)/);
    // Its parents span the page. Made as wide as the window it would reach past the scrollbar, and a computer's page slid 8 pixels sideways.
    expect(rule).toMatch(/margin: 0 0 var\(--end-gap\);/);
    expect(rule).not.toMatch(/vw/);
  });

  it("is a band that runs on past a phone's width: on a computer a garland as wide as the screen stood a whole screen high", () => {
    const looks = readFileSync("app/looks.css", "utf8");
    for (const [, h] of looks.matchAll(/--end-h: ([^;]*);/g)) expect(h).toMatch(/^(\d+px|min\(\d+vw, \d+px\))$/);
    for (const [, h] of looks.matchAll(/--end-h: min\(\d+vw, (\d+)px\)/g)) expect(Number(h)).toBeLessThan(320);
    expect(looks).not.toMatch(/--end: [^;]*\/ 100% auto/);
  });
});

describe("a bar fixed at the screen's foot", () => {
  it("is the shop's buy bar and the cart's: fixed at the foot, each marked a foot bar on its own element, so it steps away from a keyboard", () => {
    for (const file of ["components/shop/BuyBar.tsx", "components/shop/CartClient.tsx"]) {
      const src = readFileSync(file, "utf8");
      const at = src.indexOf("data-foot-bar");
      expect(at, file).toBeGreaterThan(-1);
      // The element that carries the mark carries the fixed bar's classes too (its className follows within it).
      const el = src.slice(at, src.indexOf(">", src.indexOf("className", at)));
      expect(el, file).toMatch(/fixed inset-x-0 bottom-0 z-30 [^"]*safe-pb/);
    }
  });

  it("and the cart drawer's foot", () => {
    const src = readFileSync("components/shop/CartDrawer.tsx", "utf8");
    expect(src).toContain('"fixed inset-y-0 end-0 z-50 flex w-full max-w-[400px] flex-col');
    const feet = [...src.matchAll(/<div\b[^>]*className="[^"]*\bsafe-pb\b[^"]*"[^>]*>/g)].map((m) => m[0]);
    expect(feet.length).toBe(1);
    expect(feet[0]).toContain("data-foot-bar");
  });

  it("no screen still marks a thing to lie over a look's picture", () => {
    const marked = ["app", "components"]
      .flatMap((root) => readdirSync(root, { recursive: true, encoding: "utf8" }).map((f) => `${root}/${f}`))
      .filter((f) => f.endsWith(".tsx") && /data-over-foot|data-in-frame/.test(readFileSync(f, "utf8")));
    expect(marked).toEqual([]);
  });
});

describe("a thread with the shop", () => {
  it("opens with its last message clear of the bars and of the field's own room", () => {
    // The end stands under the room the field keeps (64px and more, components/shop/threadParts.tsx).
    expect(readFileSync("components/shop/threadParts.tsx", "utf8")).toContain("useState(64)");
    expect(body(css, "html.is-native .shop-thread-end")).toContain("var(--tab-bar-h) + var(--now-playing-h) + var(--readings-flow-h) + 16px");
  });
});
