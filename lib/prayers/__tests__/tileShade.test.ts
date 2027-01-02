import fs, { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { cropTables } from "../iconCrops";
import { PRAYER_ICONS } from "../icons";

const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

/** Every prayer icon's own width and height, read from its file. */
function jpegSize(file: string): { w: number; h: number } {
  const b = fs.readFileSync(file);
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = b[i + 1];
    // A start-of-frame marker carries the size; the others are skipped by their length.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`${file}: no size`);
}

describe("the icons of the shared tile, and of What's new", () => {
  it("are each cut where their meaning is, on an icon the app has, and never smaller than their box", () => {
    for (const [slug, crop] of Object.entries(cropTables().tile)) {
      expect(PRAYER_ICONS[slug], slug).toBeDefined();
      expect(crop.zoom, slug).toBeGreaterThanOrEqual(1);
      expect(crop.zoom, slug).toBeLessThanOrEqual(2.5);
      expect(crop.focus, slug).toMatch(/^\d{1,3}% \d{1,3}%$/);
    }
  });

  it("never draws a tile's icon far past its own pixels on a phone", () => {
    // The owner's rule on picture crops: sharp or not at all. On a 390px
    // phone the tile is 169 wide, and a phone of three pixels to the point
    // (his is about 3.1) draws it 507 wide. These icons are 456 to 749
    // pixels wide, so the four on the sheet and the afternoon Hours stand at
    // most a third past their own.
    const { tile } = cropTables();
    for (const [slug, crop] of Object.entries(tile)) {
      const { w, h } = jpegSize(path.join(process.cwd(), "public", PRAYER_ICONS[slug].src));
      // Covering a box 169 by 146: as wide as the box, or as tall, whichever is more.
      const drawn = Math.max(169, (146 * w) / h) * crop.zoom * 3;
      expect(drawn / w, slug).toBeLessThanOrEqual(1.4);
    }
  });

  it("rings the saints' group that is open in the look's own ink, with one rule for every look", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/\.tile-lit \{[^}]*box-shadow: 0 0 0 1\.5px color-mix\(in srgb, var\(--ink\) 70%, transparent\);\s*\}/);
    expect(css).not.toMatch(/\] \.tile-lit/);
    expect(read("components/saints/SaintsBrowser.tsx")).toContain("tile-lit");
  });
});
