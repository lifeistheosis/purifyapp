// A page arrives whole (his word, 2026-12-24: "the app feels clunky in regards to things loading in and pages opening
// up. a reoptimization is needed to smooth out the app"). One movement brings a page in, and nothing inside it waits
// for a turn of its own; the tap that asked for it is answered at once. The record: docs/plans/v2.1/smooth.md.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { bySwitch, pageOpened, quietEntrance, resetRouteMotionForTests } from "@/lib/ui/routeMotion";
import { GOING_ATTR, GOING_MS, ON_THE_WAY_MS, going, goingDone, leaves, onTheWay } from "@/lib/nav/going";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const code = (p: string) => read(p).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** Every entrance a page played as it opened, by the class that wears it, found by opening the export's pages. */
const ENTRANCES = [
  ".cascade > *",
  ".title-in",
  ".page-open-title",
  ".page-open-sub",
  ".page-open-rule",
  ".page-open-after",
  ".page-open-words > *",
  ".saint-icon-in",
  ".saint-head-in",
  ".prayers-hero-img",
  ".prayers-hero-in",
  ".you-hero-img",
  ".you-hero-in",
  ".profile-top-in",
  ".reveal-rise",
  "li.rise-in",
  "[data-community-picture] .community-head-img",
];

describe("the one rule", () => {
  const at = css.indexOf("\n.route-fade .cascade > *,");
  const [selectors, body] = css.slice(at, css.indexOf("}", at)).split("{");
  const list = selectors.split(",").map((s) => s.trim());

  it("names every entrance a page has, and plays none of them", () => {
    expect(at).toBeGreaterThan(0);
    for (const e of ENTRANCES) expect(list, e).toContain(`.route-fade ${e}`);
    expect(body.trim()).toBe("animation: none;");
    // Today, outside the (app) group, by its own mark.
    expect(list).toContain("[data-arrives-whole] .cascade > *");
    expect(list).toContain("[data-arrives-whole] .title-in");
  });

  it("says each plainly: a list inside one :is() is tried on every element of every page", () => {
    expect(selectors).not.toMatch(/:is\(|:where\(|:not\(/);
  });

  it("is said after every entrance it stills, which weigh as much as it does", () => {
    for (const base of [".cascade > * {", ".title-in {", ".page-open-words > :nth-child(-n + 8) {", ".prayers-hero-verse.prayers-hero-in {", ".you-hero-who.you-hero-in {", ".saint-icon-in {", ".profile-top-in {", ".reveal-rise {", ".rise-in {", ".community-head-img {", "animation-name: cascade-rise-in;"]) {
      const last = css.lastIndexOf(`\n${base}`) >= 0 ? css.lastIndexOf(`\n${base}`) : css.lastIndexOf(base);
      expect(last, base).toBeGreaterThan(0);
      if (base !== ".profile-top-in {") expect(last, base).toBeLessThan(at);
    }
  });

  it("a screen that opens over Today from among its parts has an entrance of its own: the welcome's question alone", () => {
    const own = css.indexOf("\n.cascade > [data-second-chance] {");
    expect(own).toBeGreaterThan(at);
    expect(css.slice(own, css.indexOf("}", own))).toMatch(/animation: cascade-in var\(--duration-base\) var\(--ease-house\) backwards;/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.cascade > \[data-second-chance\] \{\s*animation: none;/);
    expect(read("components/onboarding/RoadCards.tsx")).toContain('data-second-chance=""');
  });

  it("and nothing is left of the waits it replaced: no part of a page begins after the route's own fade", () => {
    expect(css).not.toMatch(/--(cascade|page-open|saint-head)-start: var\(--duration-route-enter\)/);
    expect(css).not.toContain("data-after-outline");
    expect(read("lib/ui/outlineLeave.ts")).not.toContain("after-outline");
  });
});

describe("how a page arrives is known at its first draw, so it is styled once", () => {
  beforeEach(() => resetRouteMotionForTests());
  afterEach(() => vi.unstubAllGlobals());

  it("the first page of a visit is not brought by a switch, and every page after it is", () => {
    expect(bySwitch()).toBe(false);
    pageOpened();
    expect(bySwitch()).toBe(true);
    expect(code("components/nav/RouteTransition.tsx")).toContain("useEffect(() => pageOpened(), []);");
    expect(code("components/nav/RouteFade.tsx")).toContain('useState(() => (over ? undefined : isReturning() ? "back" : bySwitch() && canMove() ? "in" : undefined))');
    // Today, outside the (app) group, is whole every time, as the app starts too.
    expect(code("components/today/TodayMobileV3.tsx")).toContain('<div data-arrives-whole="" className="flex flex-col bg-night">');
  });

  it("and is asked only of what the server did not draw: a part React takes over late is not a page switch", () => {
    // Every component that asks how its page came asks first whether it is taking over the server's markup.
    const asks = ["components/nav/RouteFade.tsx", "lib/ui/useRowsNow.ts"];
    for (const p of asks) expect(code(p), p).toMatch(/const over = useTakingOver\(\);\s*const \[\w+(, \w+)?\] = useState\(\(\) => \(?!?over\b/);
    const others: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (e.isDirectory()) { if (e.name !== "__tests__") walk(p); }
        else if (/\.tsx?$/.test(e.name) && p !== "lib/ui/routeMotion.ts" && /\bbySwitch\(/.test(code(p)) && !asks.includes(p)) others.push(p);
      }
    };
    ["app", "components", "lib"].forEach(walk);
    expect(others).toEqual([]);
    expect(code("lib/ui/useTakingOver.ts")).toContain("useSyncExternalStore(never, () => false, () => true)");
  });

  it("and the word is never written over: a second writing styled the whole page again", () => {
    const drawn = { dataset: { carried: "in" } as Record<string, string> };
    const kept = { dataset: {} as Record<string, string> };
    let writes = 0;
    const seen = { dataset: new Proxy(drawn.dataset, { set: (o, k, v) => ((writes += 1), Reflect.set(o, k, v)) }) };
    vi.stubGlobal("document", { querySelectorAll: () => [seen, kept] });
    quietEntrance("forward");
    expect(writes).toBe(0);
    expect(kept.dataset.carried).toBe("forward");
  });
});

describe("the tap is answered at once", () => {
  afterEach(() => {
    goingDone();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const here = { origin: "https://localhost", pathname: "/discover/", search: "" };
  const plain = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false } as MouseEvent;
  const link = (over: Record<string, unknown> = {}, inPage = true) => {
    const attrs = new Set<string>();
    const el = { origin: here.origin, pathname: "/saints/", search: "", target: "", hasAttribute: () => false, closest: (s: string) => (inPage && s === "[data-route-content]" ? {} : null), setAttribute: (n: string) => attrs.add(n), removeAttribute: (n: string) => attrs.delete(n), attrs, ...over };
    return el as unknown as HTMLAnchorElement & { attrs: Set<string> };
  };

  it("a card or a row that leads to another page is held until the page is there, and let go of if it never comes", () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { location: here });
    const a = link();
    going(a, plain);
    expect(a.attrs.has(GOING_ATTR)).toBe(true);
    // A second tap holds the second alone.
    const b = link({ pathname: "/history/" });
    going(b, plain);
    expect([a.attrs.has(GOING_ATTR), b.attrs.has(GOING_ATTR)]).toEqual([false, true]);
    goingDone();
    expect(b.attrs.has(GOING_ATTR)).toBe(false);
    going(a, plain);
    vi.advanceTimersByTime(GOING_MS + 1);
    expect(a.attrs.has(GOING_ATTR)).toBe(false);
  });

  it("never a link that stays here, opens elsewhere or is a bar's", () => {
    vi.stubGlobal("window", { location: here });
    expect(leaves(link(), plain, here)).toBe(true);
    expect(leaves(link({ pathname: "/discover/" }), plain, here)).toBe(false);
    expect(leaves(link({ pathname: "/discover/", search: "?a=1" }), plain, here)).toBe(true);
    expect(leaves(link({ target: "_blank" }), plain, here)).toBe(false);
    expect(leaves(link({ origin: "https://example.org" }), plain, here)).toBe(false);
    expect(leaves(link({ hasAttribute: (n: string) => n === "download" }), plain, here)).toBe(false);
    expect(leaves(link(), { ...plain, ctrlKey: true }, here)).toBe(false);
    const bar = link({}, false);
    going(bar, plain);
    expect(bar.attrs.has(GOING_ATTR)).toBe(false);
  });

  it("a reader who has tapped a link is on their way until its page comes, a bar's link too, so that nothing brings them back meanwhile", () => {
    // lib/errors/staleReload.ts: a part of the page being left that does not come loads that page again.
    vi.useFakeTimers();
    vi.stubGlobal("window", { location: here });
    expect(onTheWay()).toBe(false);
    for (const tapped of [link(), link({}, false)]) {
      going(tapped, plain);
      expect(onTheWay()).toBe(true);
      // Longer than the link looks held: a page that is slow to come is still coming.
      vi.advanceTimersByTime(GOING_MS + 1);
      expect(onTheWay()).toBe(true);
      goingDone();
      expect(onTheWay()).toBe(false);
    }
    going(link(), plain);
    vi.advanceTimersByTime(ON_THE_WAY_MS + 1);
    expect(onTheWay()).toBe(false);
    // Not by a link that stays here, nor by one that something has asked about first.
    going(link({ pathname: "/discover/" }), plain);
    going(link(), { ...plain, defaultPrevented: true } as MouseEvent);
    expect(onTheWay()).toBe(false);
  });

  it("a tap the website's app sheet takes for itself leaves no card held behind it", () => {
    vi.stubGlobal("window", { location: here });
    const a = link();
    going(a, { ...plain, defaultPrevented: true } as MouseEvent);
    expect(a.attrs.has(GOING_ATTR)).toBe(false);
    expect(code("components/marketing/AppNudge.tsx")).toMatch(/e\.preventDefault\(\);\s*goingDone\(\);\s*setTarget\(/);
  });

  it("the link is let go of as its page commits, and the sheet says how it looks", () => {
    const route = code("components/nav/RouteTransition.tsx");
    expect(route).toContain("going(link, event);");
    expect(route.match(/goingDone\(\);/g)).toHaveLength(2);
    expect(css).toMatch(/\na\[data-going\] \{\s*opacity: 0\.55;\s*transition: opacity var\(--duration-instant\) var\(--ease-house\);\s*\}/);
  });

  it("the tapped tab is lit at the tap, and the page a reader is on is still the one said aloud", () => {
    const bar = code("components/nav/MobileTabBar.tsx");
    expect(bar).toContain("const shown = going && going.from === pathname ? going.key : lit;");
    expect(bar).toContain("const active = key === shown;");
    expect(bar).toContain('aria-current={here ? "page" : undefined}');
    expect(bar).toMatch(/if \(!here \|\| open\) \{\s*haptic\("light"\);\s*beginRouteExit\(\);\s*setStood\(null\);\s*setGoing\(\{ key, from: pathname \}\);/);
    // The bar put in as Today is left does not pop a tab that is lit already.
    expect(bar).toContain('className={cn(active && key !== stood && "tab-pop")}');
  });
});
