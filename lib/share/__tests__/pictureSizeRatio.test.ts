// The verse picture's Size tab: the chosen shape's ratio is legible in every look (1.9, Updates 58's checkMock with pixels,
// mended by Updates 60). "9:16" beside Story, the shape every picture opens on, was drawn in the chip's ink at 55 percent and
// read 3.73:1 at its least. The chips are the one chip now (app/pieces.css, .ui-chip), and the ratio wears the chip's own
// ink whole: this holds it so, and holds both of the chip's pairs at 4.5:1 or more in all 23 looks.
//
// What a reader would notice if this broke: the chosen size's ratio too faint to read in most dark looks.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { READING_THEMES } from "@/lib/reader/readingModes";
import roles from "@/lib/looks/roles.json";
import { asWorn } from "@/lib/looks/__tests__/asWorn";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
const SHEET = read("components/share/PictureSheet.tsx");
const CSS = asWorn();
const BARE = CSS.replace(/\/\*[\s\S]*?\*\//g, "");

type Rgb = [number, number, number];

function hex(raw: string): Rgb {
  const m = /#([0-9a-f]{6})\b/i.exec(raw);
  if (!m) throw new Error(`not a colour: ${raw}`);
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as Rgb;
}

/** A custom property's value in the first rule whose selector is exactly `selector`. */
function token(selector: string, name: string): string | null {
  for (const m of BARE.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if ((m[1].split(";").pop() ?? "").trim() !== selector) continue;
    const d = new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(m[2]);
    if (d) return d[1].trim();
  }
  return null;
}

const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const mix = (fg: Rgb, bg: Rgb, a: number): Rgb => fg.map((v, i) => v * a + bg[i] * (1 - a)) as Rgb;
const ratio = (a: Rgb, b: Rgb) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** The five palettes and the two earned by reading, as data-reading-mode wears them, then the fourteen looks. */
function palettes(): { name: string; night: Rgb; paper: Rgb }[] {
  const worn: [string, string | null][] = [
    ["Dark", null],
    ["Light", "parchment"],
    ["Black", "black"],
    ["Candlelight", "candlelight"],
    ["Monastery", "monastery"],
    ...READING_THEMES.filter((theme) => theme.collection).map((theme): [string, string] => [theme.label, theme.id]),
  ];
  const own = (selector: string | null, name: string) => {
    const raw = (selector ? token(selector, name) : null) ?? token("@theme", name) ?? token(":root", name);
    if (!raw) throw new Error(`${selector ?? "Dark"}: no ${name}`);
    return hex(raw);
  };
  const all = worn.map(([name, mode]) => {
    const selector = mode ? `html[data-reading-mode="${mode}"]` : null;
    return { name, night: own(selector, "--color-night"), paper: own(selector, "--color-paper") };
  });
  for (const theme of READING_THEMES.filter((t) => t.look)) {
    const selector = `html[data-look="${theme.id}"]`;
    const pick = (name: string) => {
      const raw = token(selector, name);
      if (!raw) throw new Error(`${theme.id}: no ${name}`);
      return hex(raw);
    };
    all.push({ name: theme.label, night: pick("--color-night"), paper: pick("--color-paper") });
  }
  return all;
}

describe("the picture sheet's Size tab", () => {
  it("draws each shape as the one chip, its ratio in the chip's own ink at its whole strength", () => {
    expect(SHEET).toMatch(/aria-pressed=\{style\.shape === s\}[\s\S]{0,160}?className="tap-press ui-chip"/);
    const ratioMark = /<span className="([^"]*)">\{SHAPE_RATIOS\[s\]\}<\/span>/.exec(SHEET)?.[1];
    expect(ratioMark, "the ratio's own span").toBeDefined();
    expect(ratioMark).not.toMatch(/text-(?:night|paper|quiet|on)|opacity-/);
  });

  it("holds the chosen shape's ratio at 4.5:1 or more in every one of the 23 palettes", () => {
    const all = Object.entries(roles);
    // Twenty-one, and the two looks that are given once: 2026 Christmas and 2026 Marble.
    expect(all.length).toBe(23);
    const under = all
      .flatMap(([name, look]) => [
        { name: `${name}, chosen`, r: ratio(hex(look.on), hex(look.accent)) },
        { name: `${name}, at rest`, r: ratio(hex(look.ink), hex(look.fill)) },
      ])
      .filter(({ r }) => r < 4.5)
      .map(({ name, r }) => `${name} ${r.toFixed(2)}:1`);
    expect(under).toEqual([]);
  });
});
