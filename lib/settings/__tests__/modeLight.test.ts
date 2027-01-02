// The look that is on is not cut by its row (build 102 note 2).
// His word, 2026-12-04 about 21:47 UTC, on screenshots of the Bible's reader
// settings and the Reading mode page: what marks the chosen look "is actually
// getting cut off in both images, fix it so that it doesn't get cut off."
//
// A row swept sideways (overflow-x: auto) cuts whatever reaches past its top,
// and the look that is on is lifted 3px and ringed. It had a white light round
// it too, until the one design took every glow out of the app (2027-01-01).
//
// What this holds: on each of the three rows that are swept (Settings' row, the
// Reading mode page's shelves and the reader's shelf) a look is its tile
// (app/pieces.css, .look), which says it is on by its name's own ground. No
// light and no lift, so nothing is there to be cut. Settings' row drew swatches
// with a lift and a ring, and room above for them, until 2.3 (his note 10).
// What stands above each row is still a finger's.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const CSS = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** A rule's declarations, from the stylesheet's top level (not inside a media query). */
function decls(selector: string): Record<string, string> {
  const at = CSS.search(new RegExp(`^${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{`, "m"));
  expect(at, `${selector} is in app/globals.css`).toBeGreaterThanOrEqual(0);
  const body = CSS.slice(CSS.indexOf("{", at) + 1, CSS.indexOf("}", at));
  return Object.fromEntries(
    body
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => [d.slice(0, d.indexOf(":")).trim(), d.slice(d.indexOf(":") + 1).trim()]),
  );
}
describe("the mark of the look that is on is never cut by its row (build 102 note 2)", () => {
  it("a look's tile has no light and no lift, on the three rows that are swept", () => {
    const pieces = read("app/pieces.css").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, head, body] of pieces.matchAll(/^([^{}]*\.look\b[^{}]*)\{([^}]*)\}/gm)) {
      expect(body, head).not.toMatch(/translate:/);
      for (const [, shadow] of body.matchAll(/box-shadow: ([^;]*);/g)) expect(shadow, head).toMatch(/^inset /);
    }
    for (const selector of [".set-mode-row", ".set-shelf", ".reader-shelf[data-touch]"]) expect(decls(selector)["overflow-x"], selector).toBe("auto");
  });

  it("what stands above each row is still a finger's", () => {
    // Settings' head, the way to the Reading mode page, is a row of its own, and the looks begin under it.
    expect(decls(".set-mode-row")["margin-top"]).toBeUndefined();
    // The reader's head, with its See all, is drawn over the reader's shelf, which comes right after it.
    const chips = read("components/reader/ReadingModeChips.tsx");
    const headAt = chips.indexOf('<div className="relative z-[1] flex items-center justify-between gap-3">');
    expect(headAt, "the reader's head is drawn over the shelf").toBeGreaterThan(0);
    const shelfAt = chips.indexOf('className="reader-shelf"');
    expect(shelfAt).toBeGreaterThan(headAt);
    expect(chips.slice(headAt, shelfAt)).toContain('t("common.seeAll")');
    // Above the Reading mode page's shelves: a family's name, its Plus line and its line, nothing to tap.
    const gallery = read("components/settings/ReadingModeGallery.tsx");
    for (const section of gallery.split("<section").slice(1)) {
      const before = section.slice(0, section.indexOf("<Shelf"));
      expect(before, "nothing to tap above a shelf").not.toMatch(/<(Link|button|a)\b|onClick/);
    }
  });
});
