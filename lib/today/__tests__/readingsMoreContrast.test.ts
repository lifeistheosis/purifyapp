// "· 2 more" beside For today's saints, on Today's readings card, reads 4.5:1 or more on every palette and every look.
//
// It stands on no plain colour: the band's ground is the Bible tab's own picture, seen through two fades, so the farther
// from the line's start the harder it is to read, and that is where the longer languages have it (Polish, Greek,
// Georgian). Until 2.1's last build this test read the number in the class and no more (65 or over). So 65 passed at
// 4.45:1 on Light, and then 70, which changed nothing on Light (the stylesheet draws 65 at 70 there) and made seven
// light looks fainter, 4.1 to 4.3 (each lifts 65 to its own 76 and more, and leaves 70 as written): found by 2.1's last
// checker, 2026-12-27. At 75 English and Arabic pass, and Polish reads 4.30. So the sum is done here as the phone does
// it: the picture's pixels, the two fades, the share as the stylesheet finally draws it.
import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { beforeAll, describe, expect, it } from "vitest";

import { sectionMedia } from "@/lib/media/sections";
import { READING_THEMES } from "@/lib/reader/readingModes";

const ROOT = path.join(__dirname, "..", "..", "..");
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const RAIL = read("components/today/ChurchTodayRail.tsx");
const CSS = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

type Rgb = [number, number, number];
const lin = (c: number) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const over = (top: Rgb, under: Rgb, a: number): Rgb => top.map((v, i) => v * a + under[i] * (1 - a)) as Rgb;
const ratio = (a: Rgb, b: Rgb) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** A colour of the palette worn: the look's own, then its palette's, then the app's. */
function colour(name: string, worn: string[]): Rgb {
  for (const selector of [...worn, "@theme", ":root"]) {
    for (const m of CSS.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
      if ((m[1].split(";").pop() ?? "").trim() !== selector) continue;
      const d = new RegExp(`${name}\\s*:\\s*#([0-9a-f]{6})\\b`, "i").exec(m[2]);
      if (d) return [0, 2, 4].map((i) => parseInt(d[1].slice(i, i + 2), 16)) as Rgb;
    }
  }
  throw new Error(`no ${name} for ${worn.join(", ")}`);
}

/** The share text-paper/<share> is finally drawn at: a palette's lift first, then a look's, which stands later. */
function drawn(share: number, mode: string | null, look: string | null): number {
  let out = share;
  for (const m of CSS.matchAll(/:where\((html[^{}]*?)\)\s*:is\(((?:\s*\.text-paper\\\/\d+,?)+)\)\s*\{\s*color:\s*color-mix\(in oklab, var\(--color-paper\) (\d+)%/g)) {
    const mine = mode ? m[1].includes(`data-reading-mode="${mode}"`) : m[1].includes("html:not([data-reading-mode])");
    if (!mine && !(look && m[1].includes(`data-look="${look}"`))) continue;
    // A rule for one ground alone (a second :where) is not the page's.
    if (/\)\s*:where\(/.test(m[1])) continue;
    if (new RegExp(`\\.text-paper\\\\/${share}(?!\\d)`).test(m[2])) out = Number(m[3]);
  }
  return out;
}

const PALETTES = [null, "parchment", "black", "candlelight", "monastery", "councils", "cappadocian"].map((mode) => ({ name: mode ?? "default", mode, look: null as string | null }));
const LOOKS = READING_THEMES.filter((t) => t.look).map((t) => ({ name: t.id as string, mode: t.look === "light" ? "parchment" : null, look: t.id as string }));
const WORN = [...PALETTES, ...LOOKS];

// Where the count stands, measured on the export in all 21 languages: 93 to 285px from the line's start (Arabic nearest,
// Polish farthest), 68 to 85px down, on a card of 317.5px (a phone of 360) and of 347.5px (390).
const FROM = 93;
const TO = 285;
const TOP = 68;
const FOOT = 85;
const CARDS = [
  { width: 318, height: 178 },
  { width: 348, height: 178 },
  { width: 348, height: 234 },
];

const line = RAIL.split("\n").find((l) => l.includes('tn("today.readings.more"')) ?? "";
const SHARE = Number(/text-paper\/(\d+)/.exec(line)?.[1]);

/** The fade across, and the picture's own strength, as the stylesheet and the card write them. */
const across = /\.today-readings-picture\s*\{[^}]*?linear-gradient\(to right, rgb\(0 0 0 \/ ([\d.]+)\) (\d+)%, rgb\(0 0 0 \/ ([\d.]+)\)\)/.exec(CSS);
const down = /\.today-readings-calm\s*\{[^}]*?linear-gradient\(to bottom, rgb\(0 0 0\) (\d+)px/.exec(CSS);
const strength = Number(/today-readings-picture[^"]*\bopacity-(\d+)/.exec(RAIL)?.[1]) / 100;

/** Each pixel of the picture under the count, with how much of it shows there. */
const under: { pixel: Rgb; shows: number }[] = [];

beforeAll(async () => {
  const [near, from, far] = [Number(across?.[1]), Number(across?.[2]) / 100, Number(across?.[3])];
  const src = sectionMedia("bible")?.src ?? "";
  for (const { width, height } of CARDS) {
    const { data, info } = await sharp(path.join(ROOT, "public", src)).resize(width, height, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const rtl of [false, true])
      for (let y = TOP; y < FOOT; y++)
        for (let d = FROM; d < Math.min(TO, width); d++) {
          const x = rtl ? width - 1 - d : d;
          const k = (y * info.width + x) * info.channels;
          const at = d / width;
          under.push({ pixel: [data[k], data[k + 1], data[k + 2]], shows: strength * (at <= from ? near : near + ((far - near) * (at - from)) / (1 - from)) });
        }
  }
});

/** The count's contrast where it is hardest to read, the outermost hundredth left out: a speck is not a ground. */
function worst(share: number, worn: (typeof WORN)[number]): number {
  const own = [worn.look && `html[data-look="${worn.look}"]`, worn.mode && `html[data-reading-mode="${worn.mode}"]`].filter(Boolean) as string[];
  const [paper, deep] = [colour("--color-paper", own), colour("--color-night-deep", own)];
  const at = drawn(share, worn.mode, worn.look) / 100;
  const all = under.map(({ pixel, shows }) => over(pixel, deep, shows)).map((ground) => ratio(over(paper, ground, at), ground)).sort((a, b) => a - b);
  return all[Math.floor(all.length / 100)];
}

describe("Today's readings card, the count of the rest", () => {
  it("reads the card, its two fades and its picture as they are", () => {
    expect(SHARE).toBeGreaterThan(0);
    expect(strength).toBeGreaterThan(0);
    expect(across).not.toBeNull();
    // The count stands above where the picture begins to calm, so all of what the fade across leaves is under it.
    expect(Number(down?.[1])).toBeGreaterThan(FOOT);
    expect(WORN.length).toBe(22);
    expect(under.length).toBeGreaterThan(10_000);
  });

  it.each(WORN)("$name: 4.5:1 or more, over the picture, wherever a language has it", (worn) => {
    expect(worst(SHARE, worn), `text-paper/${SHARE}`).toBeGreaterThanOrEqual(4.5);
  });

  it("sees what the phone's own pixels said: 65 and 70 are too faint on Light, and 70 on the seven light looks", () => {
    const at = (share: number, name: string) => worst(share, WORN.find((w) => w.name === name)!);
    for (const share of [65, 70]) expect(at(share, "parchment")).toBeLessThan(4.5);
    for (const look of ["christmas2026", "jordan", "blush", "rose", "lavender", "olive", "stone"]) expect(at(70, look), look).toBeLessThan(4.5);
  });
});
