// Find a parish's lands (N29): components/parishes/lands/ParishLands.tsx and its maps.
//
// A map says something without a word. So these hold it to what it was drawn to say: here is a land, and under it stand
// the directories of the Churches there. Not whose land it is, not where one Church ends, not which comes first.

import { existsSync, readFileSync, statSync } from "node:fs";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { PARISH_REGIONS } from "@/lib/parishes/finders";
import { traded } from "@/lib/parishes/landPlaces";
import { LAND_BOX, LAND_SHAPES } from "@/lib/parishes/landShapes.generated";

const LANDS = readFileSync("components/parishes/lands/ParishLands.tsx", "utf8");
const IDS = PARISH_REGIONS.map((r) => r.id);
const picture = (id: string) => `public/art/lands/${id}.v1.webp`;

describe("the lands", () => {
  it("are the page's own regions, each with its coast and its picture", () => {
    expect(Object.keys(LAND_SHAPES).sort()).toEqual([...IDS].sort());
    for (const id of IDS) expect(existsSync(picture(id)), id).toBe(true);
  });

  it("weigh little: every app carries them, and the coasts stand in the page itself", () => {
    expect(Object.values(LAND_SHAPES).join("").length).toBeLessThan(50_000);
    expect(IDS.reduce((sum, id) => sum + statSync(picture(id)).size, 0)).toBeLessThan(200_000);
  });

  it("are read by every phone: a drawing names one file, and an iPhone on iOS 15 knows no AVIF", () => {
    expect(LANDS).toContain("href={`/art/lands/${id}.v1.webp`}");
    expect(LANDS).not.toContain(".avif");
    expect(LANDS).toContain("onError={flat}");
  });

  it("draw each coast inside its picture, so no land is cut by the picture's own edge", () => {
    for (const id of IDS) {
      // The path is written as one absolute move and then steps: walk it, and every point is inside.
      let x = 0;
      let y = 0;
      for (const ring of LAND_SHAPES[id].split("z").filter(Boolean)) {
        const numbers = (ring.match(/-?\d+/g) ?? []).map(Number);
        numbers.forEach((n, i) => {
          const from = i < 2 ? 0 : i % 2 ? y : x;
          if (i % 2) y = from + n;
          else x = from + n;
          if (i % 2) {
            expect(x, id).toBeGreaterThanOrEqual(6);
            expect(y, id).toBeGreaterThanOrEqual(6);
            expect(x, id).toBeLessThanOrEqual(LAND_BOX.width - 6);
            expect(y, id).toBeLessThanOrEqual(LAND_BOX.height - 6);
          }
        });
      }
    }
  });

  it("have no color of their own: the relief is grey, and the look gives the color", async () => {
    for (const id of IDS) {
      const { data, info } = await sharp(picture(id)).resize({ width: 124 }).raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height], id).toEqual([124, 83]);
      let widest = 0;
      for (let i = 0; i < data.length; i += info.channels) if (info.channels >= 3) widest = Math.max(widest, Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]));
      expect(widest, id).toBeLessThanOrEqual(3);
    }
  });

  it("have a color on a phone that mixes none: a variable keeps what the phone cannot read, and the land is drawn black", () => {
    const css = readFileSync("components/parishes/lands/lands.css", "utf8");
    const [plain, mixed] = css.split("@supports (color: color-mix(in srgb, red, blue))");
    expect(plain).toMatch(/--land: var\(--fill\);\s*--coast: var\(--line\);/);
    expect(plain).not.toMatch(/--[a-z-]+: color-mix/);
    expect(mixed).toMatch(/--land: color-mix/);
  });

  it("name no place and draw no border: a map that says whose land is whose takes a side between the Churches", () => {
    expect(LANDS).not.toMatch(/<text\b|<circle\b|<line\b|<marker\b/);
    const builder = readFileSync("scripts/maps/build_parish_lands.py", "utf8");
    expect(builder).not.toMatch(/admin_[01]|boundary|populated_places|countries/);
  });
});

describe("a tap on a small land", () => {
  it("trades it with the great one, and the two others stay where they stand", () => {
    expect(traded([0, 1, 2, 3], 2)).toEqual([2, 1, 0, 3]);
    expect(traded([2, 1, 0, 3], 3)).toEqual([3, 1, 0, 2]);
  });

  it("changes nothing where there is nothing to trade", () => {
    for (const place of [0, -1, 4]) expect(traded([1, 0, 2, 3], place)).toEqual([1, 0, 2, 3]);
  });

  it("never loses a land, however often it is tapped", () => {
    let places = [0, 1, 2, 3];
    for (const place of [1, 3, 2, 2, 1, 3, 1]) places = traded(places, place);
    expect([...places].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe("a land's button", () => {
  it("says what it opens, and the open one that it is open", () => {
    expect(LANDS).toContain("aria-expanded={open}");
    expect(LANDS).toContain("aria-controls={`land-${id}`}");
    expect(LANDS).toContain("<section id={`land-${id}`} aria-labelledby={`parishes-${id}`} hidden={!open}");
  });

  it("is the land and its name, and its map is not read aloud", () => {
    expect(LANDS).toContain('<span aria-hidden className="land-map">');
  });
});
