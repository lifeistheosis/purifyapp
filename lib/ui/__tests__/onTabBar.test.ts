// What stands on the tab bar goes down and up with it (his note 52, 2026-12-25, on build 118, with a picture of the
// Community profile's form: "the saved at the bottom is just floating").
//
// Since 20 December the apps' tab bar sinks away on a long page as the reader scrolls down. The save strip stood
// where the bar had been, the page passing under it; so did the mini player, the day's readings, a chant's player,
// the shop's buy bar and the cart's, the plans, a toast. The strip was also drawn for the square bar of build 103, a
// band the whole width of the screen, and "Saved." stood on it until the reader's next change.
//
// Read as text (vitest.config.ts runs on node); scripts/export-walk.mjs, 81, watches them go in a browser.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const code = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

const ON_IT = ":is(.now-playing-lift, .chant-dock, .shop-composer, .theology-search-pill, .on-tab-bar)";
const body = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return css.slice(css.indexOf("{", at) + 1, css.indexOf("}", at)).replace(/\s+/g, " ").trim();
};

describe("what stands on the tab bar goes with it (his note 52)", () => {
  it("goes down by one length for all, so two that stand one over the other keep their distance", () => {
    expect(body(`html.is-native:not(.reader-focus) body[data-bars-screen][data-bars-away] ${ON_IT}`)).toBe("translate: 0 calc(var(--tab-bar-h) - 0.375rem);");
    // The reader's own screens move the mini player by the same.
    expect(css).toMatch(/body\[data-reader-screen\]\[data-reader-going\] \.now-playing-lift \{\s*translate: 0 calc\(var\(--tab-bar-h\) - 0\.375rem\);/);
  });

  it("the top bar's words go up as the tab bar's go down: each part of each bar, by the bar's own row, cut where the strip over the clock begins (N22)", () => {
    const BARS = ":is([data-tab-topbar].tab-topbar, [data-mobile-topbar]:not([data-plates]), [data-back-bar])";
    const at = body(`body[data-bars-screen] ${BARS} [data-bar-part]`);
    const gone = body(`body[data-bars-screen][data-bars-away="all"] ${BARS}:not(:has(:focus-visible)) [data-bar-part]`);
    expect(at).toBe("clip-path: inset(calc(50% - var(--bar-row) / 2) -1rem -0.5rem -1rem);");
    expect(gone).toContain("translate: 0 calc(-1 * var(--bar-row)); clip-path: inset(calc(50% + var(--bar-row) / 2) -1rem -0.5rem -1rem);");
    // In the same time as the bar's foot, or the words would run ahead of it or be cut by it.
    for (const one of ["translate", "clip-path"]) expect(gone).toContain(`${one} var(--reader-away-duration) var(--reader-away-ease)`);
    // The bar's row: the tab's 0.5rem, 44, 0.5rem and hairline; every other bar's 48. And every bar says which its parts are.
    expect(body("body[data-bars-screen] [data-tab-topbar].tab-topbar")).toBe("--bar-row: 61px;");
    expect(body(`body[data-bars-screen] ${BARS}`)).toContain("--bar-row: 48px;");
    for (const [file, parts] of [["components/mobile/MobileHeader.tsx", 1], ["components/journal/JournalWritePage.tsx", 1], ["components/nav/NativeBackBar.tsx", 2], ["components/nav/MobileTopBar.tsx", 5]] as const) {
      expect(read(file).match(/data-bar-part=""/g), file).toHaveLength(parts);
    }
  });

  it("leaves and comes back in the bar's own time, and keeps its fade for a sheet", () => {
    const tab = (away: string) => body(`body[data-bars-screen]${away} [data-tab-bar]`);
    const on = (away: string) => body(`body[data-bars-screen]${away} ${ON_IT}`);
    expect(tab("")).toContain("transform var(--reader-back-duration) var(--ease-house)");
    expect(on("")).toContain("translate var(--reader-back-duration) var(--ease-house)");
    expect(tab("[data-bars-away]")).toContain("transform var(--reader-away-duration) var(--reader-away-ease)");
    expect(on("[data-bars-away]")).toContain("translate var(--reader-away-duration) var(--reader-away-ease)");
    for (const away of ["", "[data-bars-away]"]) expect(on(away)).toContain("opacity var(--duration-fast) var(--ease-house)");
    // The bar itself is as still, at rest and away, and says so after what it stills: at the same weight the later wins.
    const still = ':where([data-motion="reduce"]) body[data-bars-screen] [data-tab-bar],\n:where([data-motion="reduce"]) body[data-bars-screen][data-bars-away] [data-tab-bar]';
    expect(body(still)).toBe("transition: none;");
    expect(css.indexOf(`${still} {`)).toBeGreaterThan(css.indexOf("\nbody[data-bars-screen][data-bars-away] [data-tab-bar] {"));
    // Held still with motion off, by lib/ui/__tests__/stillMeansStill.test.ts, which weighs every such rule.
    expect(body(`:where([data-motion="reduce"]) body[data-bars-screen] ${ON_IT},\n:where([data-motion="reduce"]) body[data-bars-screen][data-bars-away] ${ON_IT}`)).toBe("transition: none;");
  });

  // Everything the components place by the tab bar's height is one of the two: it goes with the bar, or it is named
  // here with its reason. A new one that stands on the bar and stays behind fails this.
  it("is everything placed by the tab bar's height, but these, each with its reason", () => {
    const STAYS: Record<string, string> = {
      "components/bible/MobileChapterPill.tsx": "a reader's screen: its pill leaves with the bar, by the reader's own rules",
      "components/bible/ReaderDock.tsx": "a reader's screen: goes down by the reader's own rules",
      "components/bible/MobileVerseToolbar.tsx": "a reader's screen: a verse's tools, for as long as the verse is held",
      "components/saints/MobileWorkPill.tsx": "a reader's screen: leaves with the bar, by the reader's own rules",
      "components/reading/TextPill.tsx": "a reader's screen: leaves with the bar, by the reader's own rules",
      "components/reading/SelectionTools.tsx": "tools for words being held, for as long as they are held",
      "components/native/PressToCopy.tsx": "Copy for words being held, for as long as they are held",
      "components/reader/ReaderPrefs.tsx": "the way out of focus mode, where no tab bar stands",
      "components/pwa/InstallPrompt.tsx": "the website alone, where no tab bar stands",
      "components/prayers/RopeUpClose.tsx": "reads the height to size the rope",
      "components/journal/WriteButton.tsx": "",
      "components/billing/PlusPaywall.tsx": "",
    };
    const files = (dir: string): string[] =>
      fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "__tests__" ? [] : files(`${dir}/${e.name}`)) : e.name.endsWith(".tsx") ? [`${dir}/${e.name}`] : []));
    const placed = files("components").filter((f) => code(f).includes("--tab-bar-h"));
    expect(placed.length).toBeGreaterThan(5);
    for (const f of placed) {
      const goes = /\b(now-playing-lift|on-tab-bar)\b/.test(code(f));
      if (!goes) expect(STAYS[f], `${f} stands by the tab bar's height and does not go with it`).toBeTruthy();
    }
  });

  it("is the shop's bars, the box's card and the plans too, each where it does stand on the bar", () => {
    // On a tablet the buy bar is in the page itself.
    expect(code("components/shop/BuyBar.tsx")).toMatch(/"fixed inset-x-0 bottom-0 [^"]* on-tab-bar on-tab-bar-phone"/);
    expect(css).toMatch(/@media \(min-width: 768px\) \{\s*html\.is-native:not\(\.reader-focus\) body\[data-bars-screen\]\[data-bars-away\] \.on-tab-bar\.on-tab-bar-phone \{\s*translate: none;/);
    // The cart's waits under the foot by `translate` while the page's own button is in view.
    expect(code("components/shop/CartClient.tsx")).toContain('checkoutVisible ? "translate-y-full" : "on-tab-bar translate-y-0"');
    expect(code("components/eikonBox/EikonBoxBridge.tsx")).toContain('className="on-tab-bar fixed inset-x-0 bottom-0');
    expect(code("components/billing/PlusPaywall.tsx")).toContain('const HELD = "sticky z-10 mt-8 on-tab-bar [@media(max-height:600px)]:static";');
    // The plans have a flat foot: their ground runs to the screen's edge, and no further, or the page would grow.
    expect(body("[data-plans-dock].on-tab-bar::after")).toContain("height: calc(var(--inset-bottom, 0px) + var(--now-playing-h) + 0.375rem + 1px);");
    expect(body("body[data-bars-screen][data-bars-away] [data-plans-dock].on-tab-bar::after")).toContain("opacity: 1;");
    // On a wide screen they are a card beside the parts: it rests on no bar, so it follows none.
    expect(css).toMatch(
      /@media \(min-width: 1024px\) \{\s*\[data-dock-aside\]\.on-tab-bar::after \{\s*content: none;\s*\}\s*html\.is-native:not\(\.reader-focus\) body\[data-bars-screen\]\[data-bars-away\] \.on-tab-bar\[data-dock-aside\] \{\s*translate: none;/,
    );
  });

  it("the plans step back behind their button with it, under the same finger, and what the stores ask to see stays (the update notes' N72)", () => {
    const dock = code("components/billing/KeptPaywall.tsx");
    const plans = '[data-dock-held] [data-dock-plans]:not([data-said]):not([data-dock-keys])';
    // By `translate` and `opacity` alone, so lib/ui/followFinger.ts can hold them under the finger and nothing is laid out again.
    const moves = new RegExp(`\\n ${plans.replace(/[[\]()]/g, "\\$&")} \\{([^}]*)\\}`).exec(css)?.[1] ?? "";
    expect(moves.replace(/\s+/g, " ").trim()).toBe("translate: 0 calc(var(--plans-back, 0) * (100% - 1.375rem)); transition: translate var(--plans-turn, var(--reader-back-duration) var(--ease-house));");
    // With the tab bar in the apps' page; in a sheet and on the website, where no bar moves, by the same rule from their own scroll.
    expect(css).toMatch(/body\[data-bars-screen\]\[data-bars-away\] \.on-tab-bar\[data-dock-held\],\s*\[data-dock-held\]\[data-dock-away\] \{\s*--plans-back: 1;\s*--plans-turn: var\(--reader-away-duration\) var\(--reader-away-ease\);/);
    expect(dock).toContain("at = stepAway(at, page.scrollTop, true);");
    expect(dock).toContain("} else if (isNativeClient()) {");
    // Where they step back a finger reaches the page under them, and the button and its small print are still to be pressed.
    expect(css).toMatch(/\[data-dock-held\] :is\(\[data-dock-pay\], \[data-dock-plans\]\[data-said\], \[data-dock-plans\]\[data-dock-keys\]\) \{\s*pointer-events: auto;/);
    // Not with large letters, where the dock stands at the page's end, nor under a word said over the button, nor for a keyboard.
    expect(dock).toContain('data-dock-held={large ? undefined : ""}');
    expect(dock).toContain("said={Boolean(note)}");
    expect(dock).toContain('e.currentTarget.toggleAttribute("data-dock-keys", byKeyboard(e.target))');
    // No `:has()` here: it made every small change of a style weigh the whole page (lib/ui/__tests__/cheapHas.test.ts).
    expect(css.slice(css.indexOf("[data-plans-dock].on-tab-bar::after"), css.indexOf("\n.paywall-choice {"))).not.toContain(":has(");
  });

  it("stays where it is while a keyboard's focus keeps the tab bar in sight", () => {
    expect(code("lib/ui/scrollAway.ts")).toContain('return setsOut && keyedTabBar() ? "show" : null;');
  });
});

describe("the profile form's save strip (his note 52)", () => {
  const strip = code("components/community/profile/SaveStrip.tsx");
  const editor = code("components/community/profile/ProfileEditor.tsx");

  it("takes the tab bar's rounded form in the apps, as the toast has it", () => {
    const at = strip.indexOf("if (native) {");
    const apps = strip.slice(at, strip.indexOf("\n  }\n", at));
    expect(apps).toContain("now-playing-lift over-player pointer-events-none fixed inset-x-0 bottom-0");
    expect(apps).toContain('data-screen-edge="bottom"');
    expect(apps).not.toMatch(/border-t\b|\bbg-night\b(?!-)/);
    const form = ["mx-auto", "max-w-md", "rounded-[18px]", "bg-card", "ring-1", "ring-inset", "ring-line", "shadow-float"];
    const toast = code("components/ui/UndoBar.tsx");
    for (const c of form) {
      expect(apps, c).toContain(c);
      expect(toast, c).toContain(c);
    }
  });

  it('says "Saved." for a moment, and what went wrong until the next change', () => {
    expect(editor).toMatch(/if \(message\?\.tone !== "ok"\) return;\s*const id = window\.setTimeout\(\(\) => setMessage\(null\), message\.stays \?\? SAID_MS\);/);
    expect(Number(/const SAID_MS = (\d+);/.exec(editor)?.[1])).toBeLessThanOrEqual(3000);
    // It goes in the toast's own motion, holding its last words, and at once with motion off.
    expect(strip).toContain("motion-safe:animate-[undo-out_200ms");
    expect(strip).toMatch(/else if \(prefersReducedMotion\(\)\) setDrawn\(null\);\s*else setLeaving\(true\);/);
  });

  it("has no computer's drag corner on a text box under a finger", () => {
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*textarea \{\s*resize: none;/);
  });
});
