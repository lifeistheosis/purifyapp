// The look that is on is not cut by its row (build 102 note 2).
// His word, 2026-12-04 about 21:47 UTC, on screenshots of the Bible's reader
// settings and the Reading mode page: what marks the chosen look "is actually
// getting cut off in both images, fix it so that it doesn't get cut off."
//
// A row swept sideways (overflow-x: auto) cuts whatever reaches past its top,
// and the look that is on is lifted 3px and ringed. It had a white light round
// it too, until the one design took every glow out of the app (2027-01-01).
//
// What this holds:
//   - Settings' row gives the lift and the ring their room above;
//   - it is drawn higher by what it gained, so its swatches stand where they
//     stood (the offsets build 102 had);
//   - what stands above it is still a finger's: the row's head is drawn over the
//     row that reaches under it;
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

// The mark of the look that is on, read from its own rule.
const ON = decls('.set-mode[aria-pressed="true"] .set-mode-swatch');
const LIFT = -px(ON.translate.split(/\s+/)[1]);
const RING = (() => {
  const [x, y, blur, spread] = ON["box-shadow"].split(/\s+/);
  expect([x, y, blur], "a ring, with no light round it").toEqual(["0", "0", "0"]);
  return px(spread);
})();
/** What the mark needs above the look at rest: its lift, its ring, and 3px to spare. */
const ROOM = LIFT + RING + 3;

describe("the mark of the look that is on is never cut by its row (build 102 note 2)", () => {
  it("is lifted 3px, in a ring of 2px", () => {
    expect(LIFT).toBe(3);
    expect(RING).toBe(2);
  });

  it("the row that is swept with it gives it its room above", () => {
    const row = decls(".set-mode-row");
    expect(row["overflow-x"], "it is swept, so it cuts what reaches past it").toBe("auto");
    expect(top(row), `room above for a ${LIFT}px lift and a ${RING}px ring`).toBeGreaterThanOrEqual(ROOM);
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
