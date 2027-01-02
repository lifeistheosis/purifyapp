import fs, { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { cropTables, tileCrop } from "../iconCrops";
import { PRAYER_ICONS } from "../icons";

// Gate 2.1-3, finding B (docs/handoffs/gate-2.1-3-walks/FINDINGS.md): on Prayers, "Learn to pray" breaks onto two
// lines on a 360 to 390px phone, and its first line stood on the three Hierarchs' white omophoria at 2.19:1 on
// Candlelight (2.24:1 in the gate's own walk at 390px), under the 3:1 its large words need. Its tile now starts its
// shade higher; measured on build 114's export with the mend laid in: 4.08:1 at 360px, 4.17 at 375, 6.26 at 390.
const read = (p: string) => readFileSync(path.join(process.cwd(), p), "utf8");

describe("a pale icon's tile starts its shade higher", () => {
  it("marks the Hierarchs' tile cut as needing it, and no other", () => {
    expect(tileCrop("three-hierarchs").deepShade).toBe(true);
    for (const slug of ["pentecost", "theotokos-of-vladimir", "christ-pantocrator"]) expect(tileCrop(slug).deepShade, slug).toBeUndefined();
  });

  it("draws the deeper shade on a tile whose cut asks for it", () => {
    const tile = read("components/mobile/SoftTiles.tsx");
    expect(tile).toMatch(/className=\{cn\("tile-shade absolute inset-0 rounded-\[inherit\] pointer-events-none", crop\?\.deepShade && "tile-shade-deep"\)\}/);
  });

  it("darkens the middle of the tile on every dark palette, Candlelight with them, and leaves Parchment its wash", () => {
    const css = read("app/globals.css");
    const rule = css.match(/\.tile-shade-deep,\s*html\[data-reading-mode="candlelight"\] \.tile-shade-deep \{\s*background: ([^;]+);/);
    expect(rule, "the deeper shade's rule").not.toBeNull();
    const stops = [...rule![1].matchAll(/var\(--color-night\) (\d+)%, transparent\) (\d+)%/g)].map((m) => ({ shade: +m[1], at: +m[2] }));
    // Some shade by the middle of the tile, where a second line of the name stands, and the foot as deep as before.
    expect(stops[0].at).toBeLessThanOrEqual(45);
    expect(stops[0].shade).toBeGreaterThanOrEqual(40);
    expect(stops[stops.length - 1].shade).toBeGreaterThanOrEqual(85);
    // Parchment's own rule outranks it (html[...] .tile-shade against one class), so its wash and dark ink stand.
    expect(rule![0]).not.toContain("parchment");
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.tile-shade \{/);
  });
});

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

  it("lights the tile that is now in white, the ink on Parchment, its words over the picture on the page's own ground", () => {
    const css = read("app/globals.css");
    // The shade rises with the phone's letters, and where they are at their own size it stands from 26% to the foot.
    expect(css).toMatch(/\.tile-shade \{\s*--rise: calc\(\(var\(--letters, 1\) - 1\) \* 50%\);\s*background: linear-gradient\(180deg, transparent calc\(26% - var\(--rise\)\), rgb\(16 16 19 \/ 0\.82\) 100%\);\s*background: linear-gradient\(180deg, transparent calc\(26% - var\(--rise\)\), color-mix\(in srgb, var\(--color-night\) 82%, transparent\) calc\(100% - var\(--rise\)\)\);/);
    // On Parchment the shade is paper, laid deeper under the ink, and the words' shadow is a halo of it.
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.tile-shade \{\s*background: linear-gradient\(180deg, transparent calc\(30% - var\(--rise\)\), color-mix\(in srgb, var\(--color-night\) 70%, transparent\) calc\(62% - 1\.4 \* var\(--rise\)\), color-mix\(in srgb, var\(--color-night\) 92%, transparent\) 100%\);/);
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.tile-name,\s*html\[data-reading-mode="parchment"\] \.tile-line \{\s*text-shadow: 0 0 8px color-mix\(in srgb, var\(--color-night\) 90%, transparent\);/);
    expect(css).toMatch(/\.tile-lit \{\s*box-shadow: 0 0 0 1\.5px [^,;]*;/);
    const parchmentLit = /html\[data-reading-mode="parchment"\] \.tile-lit \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(parchmentLit).toContain("var(--color-paper) 70%");
    expect(parchmentLit).not.toMatch(/rgb\(255 255 255/);
    const tiles = read("components/mobile/SoftTiles.tsx");
    expect(tiles).toContain('lit && "tile-lit"');
    // Cut to the tile's corners itself, and said to stand on the picture: it is pictured apart from the
    // picture while that travels to its page and back (1.9, lib/ui/routeMotion.ts, data-carry-over).
    expect(tiles).toContain('<span aria-hidden data-carry-over="" className={cn("tile-shade absolute inset-0 rounded-[inherit] pointer-events-none", crop?.deepShade && "tile-shade-deep")} />');
    // The picture arrives whole, over the tile's own ground.
    expect(tiles).toMatch(/<ArrivingImage\s+src=\{picture\}/);
  });
});
