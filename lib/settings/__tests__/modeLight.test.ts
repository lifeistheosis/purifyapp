// The look that is on is not cut by its row (build 102 note 2).
// His word, 2026-12-04 about 21:47 UTC, on screenshots of the Bible's reader
// settings and the Reading mode page: what marks the chosen look "is actually
// getting cut off in both images, fix it so that it doesn't get cut off."
//
// A row swept sideways (overflow-x: auto) cuts whatever reaches past its top,
// and the look that is on is lifted 3px and ringed. It had a white light round
// it too, until the one design took every glow out of the app (2027-01-01).
//
// What this holds: on the two rows that are swept in Settings (its own and the
// Reading mode page's shelves) a look is its tile (app/pieces.css, .look),
// which says it is on by its name's own ground. No light and no lift, so
// nothing is there to be cut. Settings' row drew swatches with a lift and a
// ring, and room above for them, until 2.3 (his note 10). The reader's own
// shelf (2.1, his note 23) rings its small page, and has room for the whole
// ring. What stands above each row is still a finger's.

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
  it("a look's tile has no light and no lift, on the two rows that are swept", () => {
    const pieces = read("app/pieces.css").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, head, body] of pieces.matchAll(/^([^{}]*\.look\b[^{}]*)\{([^}]*)\}/gm)) {
      expect(body, head).not.toMatch(/translate:/);
      for (const [, shadow] of body.matchAll(/box-shadow: ([^;]*);/g)) expect(shadow, head).toMatch(/^inset /);
    }
    for (const selector of [".set-mode-row", ".set-shelf"]) expect(decls(selector)["overflow-x"], selector).toBe("auto");
  });

  it("the reader's own shelf has room for the whole ring of the one that is on", () => {
    const css = read("components/reader/settings/settings.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf("}", css.indexOf(`${selector} {`)));
    const ring = Math.max(...[...rule('.rs-look[aria-pressed="true"] .rs-page.rs-page').matchAll(/0 0 0 (\d+)px/g)].map((m) => Number(m[1])));
    expect(ring).toBe(4);
    // Above it the shelf's own room, below it the page's name; at the row's two ends the sheet's own sides.
    expect(Number(/padding-block: (\d+)px/.exec(rule(".rs-shelf"))?.[1])).toBeGreaterThanOrEqual(ring);
    expect(Number(/gap: (\d+)px/.exec(rule(".rs-look"))?.[1])).toBeGreaterThanOrEqual(ring);
    expect(Number(/gap: (\d+)px/.exec(rule(".rs-family"))?.[1])).toBeGreaterThanOrEqual(ring);
    expect(rule(".rs-shelf")).toContain("padding-inline: calc(var(--spacing) * 5);");
    // And no lift: the swatch it is drawn on has one in the Plus preview.
    expect(rule(".rs-page.rs-page")).toContain("translate: none;");
  });

  it("what stands above each row is still a finger's", () => {
    // Settings' head, the way to the Reading mode page, is a row of its own, and the looks begin under it.
    expect(decls(".set-mode-row")["margin-top"]).toBeUndefined();
    // Over the reader's own shelf stand the face and the spacing, and the sheet's own room between the two.
    expect(read("components/reader/settings/settings.css")).toMatch(/\[data-rs\] \{[^}]*gap: 14px;/);
    // Above the Reading mode page's shelves: a family's name, its Plus line and its line, nothing to tap.
    const gallery = read("components/settings/ReadingModeGallery.tsx");
    for (const section of gallery.split("<section").slice(1)) {
      const before = section.slice(0, section.indexOf("<Shelf"));
      expect(before, "nothing to tap above a shelf").not.toMatch(/<(Link|button|a)\b|onClick/);
    }
  });
});
