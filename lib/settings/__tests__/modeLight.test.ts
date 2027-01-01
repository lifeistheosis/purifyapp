// The light of the reading mode that is on, never cut (build 102 note 2).
// His word, 2026-12-04 about 21:47 UTC, on screenshots of the Bible's reader
// settings and the Reading mode page: "when you look at the selected theme,
// there's a white glow in the back. The white glow is fine, but if you see
// that the white glow is actually getting cut off in both images, fix it so
// that it doesn't get cut off."
//
// A row swept sideways (overflow-x: auto) cuts whatever reaches past its top,
// and the page that is on is lifted 3px and lit by a white light blurred 22px.
// Settings' row gave it 16px above, the Reading mode page's shelves and the
// reader's shelf 14px, so the light stopped in a straight line 11 to 13px
// above the page. Measured on the export at 390 by 844 (Dark): the light is
// drawn to 21px past the page's edge, and with 28px above, what is drawn and
// what the light would be with nothing cutting it are the same to the pixel.
//
// What this holds:
//   - Settings' row gives the lift and the light their room above;
//   - it is drawn higher by what it gained, so its swatches stand where they
//     stood (the offsets build 102 had);
//   - what stands above it is still a finger's: the row's head is drawn over the
//     row that now reaches under it;
//   - the other two rows, the Reading mode page's shelves and the reader's shelf,
//     draw a look as its tile (app/pieces.css, .look), which says it is on by its
//     name's own ground: no light and no lift, so nothing is there to be cut.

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
const px = (v: string | undefined) => {
  expect(v, "a length").toMatch(/^-?\d+(\.\d+)?px$/);
  return Number.parseFloat(v as string);
};
const top = (d: Record<string, string>) => px((d["padding-block"] ?? "").split(/\s+/)[0]);

// The light of the page that is on, read from its own rule.
const ON = decls('.set-mode[aria-pressed="true"] .set-mode-swatch');
const LIFT = -px(ON.translate.split(/\s+/)[1]);
const LIGHT = (() => {
  const white = ON["box-shadow"].split(/,(?![^(]*\))/).find((s) => /rgb\(255 255 255/.test(s));
  expect(white, "the page that is on carries a white light").toBeTruthy();
  const [x, y, blur] = (white as string).trim().split(/\s+/);
  expect([x, y]).toEqual(["0", "0"]);
  return px(blur);
})();
/** What the light needs above the page at rest: its lift, its blur, and 3px to spare. */
const ROOM = LIFT + LIGHT + 3;

describe("the light of the reading mode that is on is never cut by its row (build 102 note 2)", () => {
  it("reads the light as the owner saw it: lifted 3px, blurred 22px", () => {
    expect(LIFT).toBe(3);
    expect(LIGHT).toBe(22);
  });

  it("the row that is swept with a light in it gives the lift and the light their room above", () => {
    const row = decls(".set-mode-row");
    expect(row["overflow-x"], "it is swept, so it cuts what reaches past it").toBe("auto");
    expect(top(row), `room above for a ${LIFT}px lift and a ${LIGHT}px light`).toBeGreaterThanOrEqual(ROOM);
  });

  it("a look's tile has no light and no lift, on the two rows that are swept without that room", () => {
    const pieces = read("app/pieces.css").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, head, body] of pieces.matchAll(/^([^{}]*\.look\b[^{}]*)\{([^}]*)\}/gm)) {
      expect(body, head).not.toMatch(/translate:/);
      for (const [, shadow] of body.matchAll(/box-shadow: ([^;]*);/g)) expect(shadow, head).toMatch(/^inset /);
    }
    for (const selector of [".set-shelf", ".reader-shelf[data-touch]"]) expect(decls(selector)["overflow-x"], selector).toBe("auto");
  });

  it("is drawn higher by what it gained, so the swatches stand where they stood", () => {
    // 16px above, under a head whose own margin is -6px. The two meet as one margin, the deeper of the
    // two, so the row stood 10px below the head's box and stands there still.
    const head = decls("a.set-lab.set-link");
    const below = px(head.margin.split(/\s+/)[2] ?? head.margin.split(/\s+/)[0]);
    expect(below).toBe(-6);
    const row = decls(".set-mode-row");
    expect(Math.min(below, px(row["margin-top"])) + top(row)).toBe(10);
  });

  it("what stands above each row is still a finger's", () => {
    // Settings' head, the way to the Reading mode page, is drawn over the row that reaches under it.
    const head = decls("a.set-lab.set-link");
    expect(head.position).toBe("relative");
    expect(Number(head["z-index"])).toBeGreaterThan(0);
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
