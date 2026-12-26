// The top bar over a picture fades to solid (his note 51, 2026-12-25, on build 118, with two pictures of Prayers:
// "I want this top bar to fade in rather than instantly show").
//
// It had its fade, and the apps lost it: the rule of 20 December that rolls the bars aside on a long page set a
// `transition` of its own, for the clip alone, and a transition takes the place of whatever stood before it. Looked
// into with it: the roll itself never moved either, because no browser moves between no clip and one; and on a page
// with a row of its own pinned under the bar, the bar left the row hanging.
//
// Read as text (vitest.config.ts runs on node); scripts/export-walk.mjs, 81, watches the bar turn in a browser.

import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { UNDER_BAR_ATTR, barsThatGo } from "@/lib/ui/scrollAway";

const ROOT = process.cwd();
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** Splits at the top level only, outside (), [] and "". */
function split(text: string, at: RegExp): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    if ("([".includes(text[i])) depth++;
    else if (")]".includes(text[i])) depth--;
    else if (depth === 0 && at.test(text[i])) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  return [...out, text.slice(from)].map((s) => s.trim()).filter(Boolean);
}
type Rule = { selectors: string[]; body: string };
const rules: Rule[] = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selectors: split(m[1], /,/), body: m[2] }));
/** What a selector styles: its last part. */
const subject = (selector: string) => split(selector, /[\s>+~]/).at(-1) ?? "";
/** The bar itself, any of the three: a tab's, a page's, the older back bar. */
const isTopBar = (selector: string) => /\[data-(tab-topbar|mobile-topbar|back-bar)\]/.test(subject(selector));
const value = (body: string, prop: string) => new RegExp(`(?:^|[;{\\s])${prop}:\\s*([^;]+);`).exec(body)?.[1].replace(/\s+/g, " ").trim();
const ruleFor = (part: string) => rules.filter((r) => r.selectors.some((s) => s.includes(part)));

describe("the top bar over a picture fades to solid (his note 51)", () => {
  it("has a turn of its own, its ground and its line, in the house's time", () => {
    expect(css).toMatch(/--bar-fade:\s*var\(--duration-base\)/);
    const turns = rules.filter((r) => value(r.body, "--bar-turn"));
    expect(turns.length).toBeGreaterThan(0);
    for (const r of turns) {
      const turn = value(r.body, "--bar-turn")!;
      expect(turn).toMatch(/background-color var\(--bar-fade\) var\(--ease-house\)/);
      expect(turn).toMatch(/border-color var\(--bar-fade\) var\(--ease-house\)/);
      // Only with Purify's motion on: with it off, a bar turns at once.
      for (const s of r.selectors) expect(s).toMatch(/^:where\(\[data-motion="full"\]\)/);
    }
    // Both bars that stand over a picture have it.
    const all = turns.flatMap((r) => r.selectors).join(" ");
    expect(all).toContain("[data-tab-topbar]");
    expect(all).toContain("[data-mobile-topbar][data-overlay]");
  });

  it("keeps it in every rule that sets a transition on a top bar", () => {
    const set = rules.filter((r) => r.selectors.some(isTopBar) && /(?:^|[;{\s])transition(-property)?:/.test(r.body));
    // The turn itself, the bars at rest on a long page, and the bars away.
    expect(set.length).toBeGreaterThanOrEqual(3);
    for (const r of set) {
      expect(value(r.body, "transition-property"), r.selectors.join(", ")).toBeUndefined();
      expect(value(r.body, "transition"), r.selectors.join(", ")).toContain("var(--bar-turn");
    }
  });

  it("turns what stands on it in the same time: the plates, the pill, the name's halo, a chant's button", () => {
    const with_ = (part: string, prop: string) => ruleFor(part).some((r) => new RegExp(`${prop} var\\(--bar-fade\\)`).test(value(r.body, "transition") ?? ""));
    expect(with_("[data-tab-actions] > button", "background-color")).toBe(true);
    expect(with_("[data-pill-plate]", "background-color")).toBe(true);
    expect(with_(":is(a, button):not(.chant-in-bar)", "background-color")).toBe(true);
    expect(with_("[data-tab-topbar] h1", "text-shadow")).toBe(true);
    expect(rules.some((r) => r.selectors.includes(".chant-in-bar") && /background-color var\(--bar-fade\)/.test(value(r.body, "transition") ?? ""))).toBe(true);
    // A press still springs as .tap-press says.
    for (const r of ruleFor("[data-tab-actions] > button")) if (value(r.body, "transition")) expect(value(r.body, "transition")).toContain("transform 220ms");
  });
});

describe("the bars that step aside on a long page (found with it)", () => {
  const clips = rules.filter((r) => r.selectors.some((s) => isTopBar(s) && s.startsWith("body[data-bars-screen]")) && value(r.body, "clip-path"));

  it("roll up and down: the bar's shape is said at rest too, never as no shape", () => {
    expect(clips.length).toBeGreaterThanOrEqual(2);
    for (const r of clips) expect(value(r.body, "clip-path")).toMatch(/^inset\(/);
    expect(clips.some((r) => r.selectors.some((s) => !s.includes("data-bars-away")))).toBe(true);
  });

  it("take every kind of top bar", () => {
    for (const r of clips) for (const bar of ["[data-tab-topbar]", "[data-mobile-topbar]", "[data-back-bar]"]) expect(r.selectors.join(" ")).toContain(bar);
    expect(read("components/nav/NativeBackBar.tsx")).toMatch(/data-back-bar=""/);
  });

  it("leave the top bar where a page has a row of its own pinned under it", () => {
    const away = clips.filter((r) => /calc\(100%/.test(value(r.body, "clip-path")!));
    expect(away).toHaveLength(1);
    for (const s of away[0].selectors) expect(s).toContain('[data-bars-away="all"]');
    // Every such row says so: the ones that stop at the foot of the bar, by any of the ways they are placed there.
    const files = (dir: string): string[] =>
      fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "__tests__" ? [] : files(`${dir}/${e.name}`)) : e.name.endsWith(".tsx") ? [`${dir}/${e.name}`] : []));
    const rows = files("components").filter((f) => /["'` ](below-topbar|under-back-bar|history-era-head|sticky-safe-top)["'` ]|sticky[^"'`]*--history-sticky-top/.test(read(f).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "")));
    expect(rows.length).toBeGreaterThan(5);
    for (const f of rows) expect(read(f), f).toContain(`${UNDER_BAR_ATTR}=""`);
  });
});

describe("which bars go", () => {
  const page = (rows: { shown: boolean }[]) => {
    (globalThis as unknown as { document: unknown }).document = {
      querySelectorAll: (q: string) => (q === `[${UNDER_BAR_ATTR}]` ? rows.map((r) => ({ getClientRects: () => (r.shown ? [{}] : []) })) : []),
    };
  };
  afterEach(() => {
    delete (globalThis as unknown as { document?: unknown }).document;
  });
  it("is all of them on a page with nothing pinned under the top one", () => {
    page([]);
    expect(barsThatGo()).toBe("all");
    // A row this device does not draw (a computer's) holds nothing.
    page([{ shown: false }]);
    expect(barsThatGo()).toBe("all");
  });
  it("is the foot's alone under a row that is drawn", () => {
    page([{ shown: false }, { shown: true }]);
    expect(barsThatGo()).toBe("foot");
  });
});
