import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import { describe, expect, it } from "vitest";

import { DEFAULT_PALETTE_HERE, wearsDefaultPalette } from "../frontPage";
import { THEME_PREPAINT } from "../prepaint";

/**
 * The website's front page wears its own default palette, whatever a reader has chosen (2.0, his word of
 * 2026-12-06: "ensure the web design default is on default color for when users go to see it"). Until then a
 * reader who chose 2026 Christmas saw the front page white and green; every other page keeps the reader's
 * own, and so does the apps' "/", which is Today.
 *
 * The pre-paint script is run here as the browser runs it, on a stand-in page with 2026 Christmas chosen.
 */

function paint(where: { pathname: string; hostname: string; port: string }): Record<string, string> {
  const attributes: Record<string, string> = {};
  const stored: Record<string, string> = { "purify.reader.theme": "christmas2026" };
  const context = vm.createContext({
    localStorage: {
      getItem: (k: string) => (k in stored ? stored[k] : null),
      setItem: (k: string, v: string) => {
        stored[k] = String(v);
      },
    },
    document: { documentElement: { setAttribute: (k: string, v: string) => (attributes[k] = v) } },
    location: where,
  });
  vm.runInContext(THEME_PREPAINT, context);
  return attributes;
}

describe("the website's front page wears its own default palette", () => {
  it("is painted in the default palette on the website, whatever the reader chose", () => {
    const front = paint({ pathname: "/", hostname: "purifyapp.net", port: "" });
    expect(front["data-look"]).toBeUndefined();
    expect(front["data-reading-mode"]).toBeUndefined();
  });

  it("leaves every other page of the website in the reader's own", () => {
    const bible = paint({ pathname: "/bible/john/1", hostname: "purifyapp.net", port: "" });
    expect(bible["data-look"]).toBe("christmas2026");
    expect(bible["data-reading-mode"]).toBe("parchment");
  });

  it("leaves the apps' Today, their own \"/\", in the reader's own", () => {
    const today = paint({ pathname: "/", hostname: "localhost", port: "" });
    expect(today["data-look"]).toBe("christmas2026");
  });

  it("reads a local server as the website", () => {
    expect(paint({ pathname: "/", hostname: "localhost", port: "3000" })["data-look"]).toBeUndefined();
  });

  it("says the same rule in the script and in the module", () => {
    const cases = [
      { pathname: "/", hostname: "purifyapp.net", port: "" },
      { pathname: "", hostname: "purifyapp.net", port: "" },
      { pathname: "/saints", hostname: "purifyapp.net", port: "" },
      { pathname: "/", hostname: "localhost", port: "" },
      { pathname: "/", hostname: "localhost", port: "3111" },
    ];
    for (const location of cases) {
      const script = vm.runInContext(DEFAULT_PALETTE_HERE, vm.createContext({ location }));
      expect(script, JSON.stringify(location)).toBe(wearsDefaultPalette(location));
    }
  });

  it("is held by the app's own theme controller, on every page change", () => {
    const controller = fs.readFileSync(path.resolve(__dirname, "../../../components/theme/AppThemeController.tsx"), "utf8");
    expect(controller).toMatch(/wearsDefaultPalette\(window\.location\)\s*\?\s*\{\s*mode:\s*null,\s*look:\s*null\s*\}/);
    expect(controller).toContain("usePathname()");
    expect(controller).toMatch(/useEffect\(\(\) => \{\s*latest\.current\(\);\s*\}, \[pathname\]\);/);
  });
});
