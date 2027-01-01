import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A look's picture is for the reader's pages (2.0, his word of 2026-12-06, with a picture of the
 * admin's Traffic on his phone: "the Christmas theme is clashing with the admin panel and also the
 * front page on web. the front page on web should have no artifacts on the bottom from the theme").
 *
 * A look drew its picture twice: behind the page (body::before) and again at the foot of the screen
 * over the page's last lines (body::after). On January 1, 2027 both went from every look, and what is
 * left behind a page is Night sky's stars and a fast's light on Candlelight. Those two places carry
 * [data-no-room], and there it stands down. The apps' Today, the native half of the same front page
 * file, keeps its room.
 */

const ROOT = path.resolve(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

describe("a look's picture stands down where the page is not a reader's room", () => {
  const css = read("app/globals.css");

  it("hides what lies behind the page under [data-no-room]", () => {
    const rule = css.match(/([^{}]*:has\(\[data-no-room\]\)[^{}]*)\{([^}]*)\}/);
    expect(rule, "a rule under :has([data-no-room])").not.toBeNull();
    const [, selector, body] = rule!;
    expect(selector).toMatch(/:has\(\[data-no-room\]\)\s+body::before/);
    expect(selector).toContain("[data-candle-season]");
    expect(body).toMatch(/display:\s*none/);
  });

  it("is the only thing it has to hide: no look lays anything over a page's foot", () => {
    for (const sheet of ["app/globals.css", "app/pieces.css", "app/looks.css"]) {
      expect(read(sheet).replace(/\/\*[\s\S]*?\*\//g, ""), sheet).not.toMatch(/body::after|--foot-(?!shift)/);
    }
    // Said after the room's own rule, which it outweighs.
    const room = css.indexOf('html:is([data-look="nightsky"], [data-candle-season]) body::before {');
    expect(room).toBeGreaterThan(-1);
    expect(css.indexOf('html:is([data-look="nightsky"], [data-candle-season]):has([data-no-room]) body::before {')).toBeGreaterThan(room);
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
