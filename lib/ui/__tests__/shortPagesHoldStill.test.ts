import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A short page in the apps does not scroll (2.1, N7: "extra scroll is not
 * needed", his Profile, where everything fitted and the page still went up
 * over nothing).
 *
 * A page's ground asks for the height of the screen, so that on the website
 * it reaches the footer. In the apps it stands under a top bar and over the
 * room kept for the tab bar, and the three together were taller than the
 * screen on every page that fitted: 42 of them on 2027-01-01, by 129px on
 * Profile and 201 on each part of Settings. In the apps the ground is as tall
 * as what stands on it.
 */
const css = readFileSync("app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const body = (selector: string) => {
  const at = css.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return css.slice(at + selector.length + 2, css.indexOf("}", at)).trim();
};
const GROUNDS = ["min-h-screen", "min-h-dvh", "min-h-[calc(100dvh-72px)]"];
const LIST = ":is(.min-h-screen, .min-h-dvh, .min-h-\\[calc\\(100dvh-72px\\)\\])";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "__tests__" ? [] : files(path);
    return path.endsWith(".tsx") ? [path] : [];
  });
}

describe("a short page in the apps", () => {
  it("is as tall as what stands on it: its ground asks for no height of its own", () => {
    expect(body(`html.is-native main.safe-pb ${LIST}`)).toBe("min-height: 0;");
    expect(readFileSync("components/layout/AppFrame.tsx", "utf8")).toContain('<main data-route-content className="flex-1 safe-pt safe-pb">');
  });

  it("one that is dark on every palette reaches the tab bar, one that stands its words in the middle has a middle, and each asks for the room between the bars alone", () => {
    // What the frame keeps under a page, written again here: if the frame's sum changes, this fails until it does too.
    const frame = /calc\(([^;]+)\);/.exec(body("html.is-native .safe-pb"))![1].split(" + ");
    expect(frame.length).toBeGreaterThan(3);
    const rule = body(`html.is-native main.safe-pb :is(.dark-island, .items-center.justify-center)${LIST}`);
    expect(rule).toBe(`min-height: calc(100dvh - var(--inset-top) - 3rem - ${frame.join(" - ")});`);
  });

  it("the page for an address that leads nowhere stands in the middle inside the apps' frame too (components/campaigns/CampaignsGate.tsx)", () => {
    expect(readFileSync("components/layout/NotFoundScreen.tsx", "utf8")).toContain('className="min-h-screen bg-night flex items-center justify-center ');
  });

  it("every page's ground is one the rule knows", () => {
    const seen = new Set<string>();
    for (const file of files("app/(app)")) {
      // An outline that stands in while a page comes holds the screen's height, so the way back finds its place.
      if (file.endsWith("loading.tsx")) continue;
      for (const [cls] of readFileSync(file, "utf8").matchAll(/(?<![\w:-])min-h-(?:screen|dvh|svh|lvh|\[(?:calc\()?100[sdl]?vh[^\]]*\])/g)) {
        expect(GROUNDS, `${file}: ${cls}`).toContain(cls);
        seen.add(cls);
      }
    }
    expect([...seen].sort()).toEqual([...GROUNDS].sort());
  });
});
