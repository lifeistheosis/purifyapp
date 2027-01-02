// How Community is drawn and how it moves (1.8, the owner's pick of r3-02):
// the raised half slides between Pray together and Talk together, and with
// Purify's motion off it simply stands. What floats or is pressed stands on
// the look's own colors. The CSS sits beside the feature's own (the fold),
// not at the foot of the file.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");
const raw = read("app/globals.css");
const bare = (sheet: string) => sheet.replace(/\/\*[\s\S]*?\*\//g, "");
const css = bare(raw);
/** The feed's own sheet, where a post, the candle's tray and the reply field are drawn. */
const feed = bare(read("components/community/feed/feed.css"));

/** Every body of a rule whose selector list is exactly `selector`, together. */
function bodies(selector: string, sheet = css): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(^|[{};])\\s*${escaped}\\s*\\{([^}]*)\\}`, "g");
  return [...sheet.matchAll(re)].map((m) => m[2]).join("\n");
}

/** Community's block, from its heading to the next section's. */
const block = (() => {
  const start = raw.indexOf("/* ── Community: Pray together and Talk together (1.8)");
  expect(start).toBeGreaterThan(-1);
  return raw.slice(start, raw.indexOf("/* Route entrance.", start));
})();

describe("the switch", () => {
  it("slides its raised half with the house ease, and stands still with motion off", () => {
    expect(bodies(".community-half-thumb")).toMatch(/transition:\s*translate var\(--duration-base\) var\(--ease-house\);/);
    expect(bodies(':where([data-motion="reduce"]) .community-half-thumb')).toMatch(/transition:\s*none;/);
    // The class moves it with translate, the property the transition names.
    const sw = read("components/community/PrayTalkSwitch.tsx");
    expect(sw).toContain('half === "talk" && "translate-x-full rtl:-translate-x-full"');
    expect(sw).not.toMatch(/transition-\[[^\]]*transform/);
  });

});

describe("the colors", () => {
  it("are white, never gold or yellow", () => {
    expect(block).not.toMatch(/gold|#d4af37|#c9a25a|yellow/i);
  });

  it("stands on the look's own card, fill and line, which every WebView can draw", () => {
    for (const sel of [".community-tray", ".reply-box"]) {
      const body = bodies(sel, feed);
      expect(body, sel).toMatch(/var\(--(?:card|fill|line|accent|quiet|ink)\)/);
      expect(body, sel).not.toMatch(/background[^;]*color-mix\(/);
    }
  });

  it("each colour mix has a plain value before it, for a WebView without color-mix", () => {
    for (const sel of [".verified-tick-disc"]) {
      const body = bodies(sel);
      const mix = body.indexOf("color-mix(");
      expect(mix, sel).toBeGreaterThan(-1);
      const prop = body.slice(0, mix).split(";").pop()!.split(":")[0].trim();
      expect(body.slice(0, body.lastIndexOf(`${prop}:`)), `${sel}: a plain ${prop} first`).toContain(`${prop}:`);
    }
    // In the feed's own sheet every mix, should one come.
    for (const [, sel, body] of feed.matchAll(/([^{};]+)\{([^{}]*color-mix\([^{}]*)\}/g)) {
      const mix = body.split(";").findIndex((line) => line.includes("color-mix("));
      const prop = body.split(";")[mix].split(":")[0].trim();
      expect(body.split(";").slice(0, mix).some((line) => line.trim().startsWith(`${prop}:`)), `${sel.trim()}: a plain ${prop} first`).toBe(true);
    }
  });
});

describe("where it sits", () => {
  it("is beside the feature's own CSS, the fold, and not at the end of the file", () => {
    const fold = raw.indexOf(".post-fold[data-cut] {");
    const ours = raw.indexOf("/* ── Community: Pray together and Talk together (1.8)");
    expect(fold).toBeGreaterThan(-1);
    expect(ours).toBeGreaterThan(fold);
    expect(raw.slice(fold, ours).split("\n").length).toBeLessThan(8);
    expect(ours).toBeLessThan(raw.length * 0.9);
  });
});
