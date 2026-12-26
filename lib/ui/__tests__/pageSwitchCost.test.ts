// What a page switch costs the phone (his word, 2026-12-24: "the app feels clunky in regards to things loading in and
// pages opening up. a reoptimization is needed to smooth out the app"). Measured on build 116, two faults styled the
// whole document again on every switch, and these hold them out. The record: docs/plans/v2.1/smooth.md.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

import { letGoOfTap } from "@/lib/nav/letGoOfTap";

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const code = (s: string) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("the page's colour scheme", () => {
  const layout = code(read("app/layout.tsx"));

  it("is said once, in the root layout's own head, which no page switch takes out", () => {
    expect(layout).toMatch(/<head>\s*<meta name="color-scheme" content="dark" \/>\s*<meta name="theme-color" content="#101013" \/>\s*<\/head>/);
  });

  it("is never a page's: Next takes a page's own out of the head and writes it again on every switch", () => {
    const pages: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(p);
        else if (/\.(tsx?|mts)$/.test(e.name)) pages.push(p);
      }
    };
    walk("app");
    expect(pages.length).toBeGreaterThan(100);
    for (const p of pages) expect(code(read(p)), p).not.toMatch(/\b(colorScheme|themeColor):\s*["'[]/);
  });
});

/** An element as letGoOfTap asks of it: the selectors it answers to, and whether it stands in the page. */
function held(kinds: string[], inPage = true) {
  const blur = vi.fn();
  const el = { matches: (list: string) => list.split(",").some((s) => kinds.includes(s.trim())), closest: (s: string) => (inPage && s === "[data-route-content]" ? {} : null), blur };
  return { el: el as unknown as Element, blur };
}

describe("the link a tap leaves focused", () => {
  it("lets go before its page is taken out", () => {
    for (const kind of ["a", "button", "summary", "[role=button]", "[tabindex]"]) {
      const { el, blur } = held([kind]);
      expect(letGoOfTap(el), kind).toBe(true);
      expect(blur, kind).toHaveBeenCalledTimes(1);
    }
  });

  it("is never a field, nor anything that stays on the screen", () => {
    for (const { el, blur } of [held(["input"]), held(["textarea", "[tabindex]"]), held(["[contenteditable]", "[tabindex]"]), held(["a"], false), held([])]) {
      expect(letGoOfTap(el)).toBe(false);
      expect(blur).not.toHaveBeenCalled();
    }
    expect(letGoOfTap(null)).toBe(false);
  });

  it("is let go of between the new page being ready and the old one going, and only as the page changes", () => {
    const route = code(read("components/nav/RouteTransition.tsx"));
    expect(route).toMatch(/getSnapshotBeforeUpdate\(before: \{ page: string \}\) \{\s*if \(before\.page !== this\.props\.page\) letGoOfTap\(\);/);
    expect(route).toContain("<LetGoOfTap page={pathname} />");
    expect(route).toContain("<LetGoOfTap page={page} />");
  });
});
