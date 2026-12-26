import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A look's picture is for the reader's pages (2.0, his word of 2026-12-06, with a picture of the
 * admin's Traffic on his phone: "the Christmas theme is clashing with the admin panel and also the
 * front page on web. the front page on web should have no artifacts on the bottom from the theme").
 *
 * A look draws its picture twice: behind the page (body::before) and again at the foot of the screen
 * over the page's last lines (body::after). On the admin and on the website's front page that drew
 * 2026 Christmas's holly and its white fade over the admin's map and over the front page's phone and
 * reviews. Those two places carry [data-no-room], and there both stand down. The apps' Today, the
 * native half of the same front page file, keeps its room.
 */

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

describe("a look's picture stands down where the page is not a reader's room", () => {
  const css = read("app/globals.css");

  it("hides the picture behind the page and the foot over it under [data-no-room]", () => {
    // The rule that names the picture itself: the website's top bar asks after the mark too (barGround.test.ts).
    const rule = css.match(/([^{}]*:has\(\[data-no-room\]\)\s+body::before[^{}]*)\{([^}]*)\}/);
    expect(rule, "a rule under :has([data-no-room])").not.toBeNull();
    const [, selector, body] = rule!;
    expect(selector).toMatch(/:has\(\[data-no-room\]\)\s+body::before/);
    expect(selector).toMatch(/:has\(\[data-no-room\]\)\s+body::after/);
    expect(selector).toContain("[data-candle-season]");
    expect(body).toMatch(/display:\s*none/);
  });

  it("comes after the foot's own rule, which it matches in weight, so it wins", () => {
    const foot = css.indexOf('html[data-look]:not([data-look="nightsky"], [data-look="linen"]) body::after {');
    const off = css.indexOf("html[data-look]:has([data-no-room]) body::after");
    expect(foot).toBeGreaterThan(-1);
    expect(off).toBeGreaterThan(foot);
  });

  it("is carried by every admin page, from the admin's layout", () => {
    expect(read("app/admin/layout.tsx")).toMatch(/<span hidden data-no-room=""\s*\/>/);
  });

  it("is carried by the website's front page alone, never by the apps' Today", () => {
    const page = read("app/page.tsx");
    const web = page.indexOf("<WebOnly>");
    const webEnd = page.indexOf("</WebOnly>", web);
    const mark = page.indexOf("data-no-room");
    expect(web).toBeGreaterThan(-1);
    expect(mark, "the mark is inside the web half").toBeGreaterThan(web);
    expect(mark).toBeLessThan(webEnd);
    const native = page.slice(page.indexOf("<NativeOnly>"), page.indexOf("</NativeOnly>"));
    expect(native).not.toContain("data-no-room");
  });
});
