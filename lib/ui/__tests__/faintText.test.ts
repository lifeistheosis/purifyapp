// Faint text is legible on every palette (1.9, build 88 note 4).
//
// The app's grey lines are the palette's ink at 45 to 60 percent
// (text-paper/45 to /60, about 1,550 uses). On Light every one of them was
// under WCAG AA's 4.5:1, and on Candlelight, Monastery, Councils, Cappadocian
// and even Dark some fell short on a card. app/globals.css ("Faint text on
// every palette") draws each palette's short shares at the share it needs.
//
// This reads the stylesheet, as litPalette.test.ts does, and does the
// arithmetic: every palette's ink, at every faint share as the stylesheet
// finally draws it, against the page, a card and a 4 percent box, must be
// 4.5:1 or more. A new palette, or a nudge to a token or a share, that falls
// under fails here.
//
// What a reader would notice if this broke: captions, dates and counts too
// faint to read on one palette, most likely Light.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { READING_THEMES } from "@/lib/reader/readingModes";

const CSS = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");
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

const MODES = ["default", "parchment", "black", "candlelight", "monastery", "councils", "cappadocian"] as const;
type Mode = (typeof MODES)[number];

function colours(mode: Mode): { night: Rgb; soft: Rgb; paper: Rgb } {
  const pick = (name: string) => {
    const own = mode === "default" ? null : token(`html[data-reading-mode="${mode}"]`, name);
    const base = token("@theme", name) ?? token(":root", name);
    const raw = own ?? base;
    if (!raw) throw new Error(`${mode}: no ${name}`);
    return hex(raw);
  };
  return { night: pick("--color-night"), soft: pick("--color-night-soft"), paper: pick("--color-paper") };
}

const SHARES = [45, 50, 55, 60] as const;

/** Every text-paper share written in app/ and components/, read from the source so a share written tomorrow is held the day it is written. */
function sharesWritten(): number[] {
  const written = new Set<number>(SHARES);
  const walk = (dir: string) => {
    for (const e of readdirSync(join(process.cwd(), dir), { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (e.name !== "__tests__" && e.name !== "node_modules") walk(join(dir, e.name));
      } else if (e.name.endsWith(".tsx")) {
        for (const m of readFileSync(join(process.cwd(), dir, e.name), "utf8").matchAll(/\btext-paper\/(\d+)\b/g)) written.add(Number(m[1]));
      }
    }
  };
  walk("app");
  walk("components");
  return [...written].sort((x, y) => x - y);
}

/**
 * The share each palette finally draws text-paper/<share> at, from the stylesheet's own rules.
 * A look (1.9) is worn over Dark or over Light, so the rules of the palette
 * under it answer first and its own, which stand later in the file at the
 * same weight, answer last.
 */
function drawn(mode: Mode, share: number, look?: string): number {
  let out = share;
  const rule = /:where\(([^)]*(?:\([^)]*\)[^)]*)*)\)\s*(:is\(([^)]*)\)|\.text-paper\\\/(\d+))\s*\{\s*color:\s*([^;]+);/g;
  for (const m of BARE.matchAll(rule)) {
    const where = m[1];
    const forMode = mode === "default" ? /html:not\(\[data-reading-mode\]\)/.test(where) : where.includes(`data-reading-mode="${mode}"`);
    const forLook = look !== undefined && where.includes(`data-look="${look}"`);
    if (!forMode && !forLook) continue;
    const classes = m[3] ? [...m[3].matchAll(/\.text-paper\\\/(\d+)/g)].map((c) => Number(c[1])) : [Number(m[4])];
    if (!classes.includes(share)) continue;
    const value = m[5];
    const pct = /var\(--color-paper\)\s+(\d+(?:\.\d+)?)%/.exec(value);
    const alpha = /\/\s*(0?\.\d+)\s*\)/.exec(value);
    if (pct) out = Number(pct[1]);
    else if (alpha) out = Number(alpha[1]) * 100;
  }
  return out;
}

const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: Rgb) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const mix = (fg: Rgb, bg: Rgb, a: number): Rgb => fg.map((v, i) => v * a + bg[i] * (1 - a)) as Rgb;
const ratio = (a: Rgb, b: Rgb) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("faint text on every palette", () => {
  it("reads the seven palettes from the stylesheet", () => {
    for (const mode of MODES) {
      const c = colours(mode);
      expect(c.night.every(Number.isFinite) && c.paper.every(Number.isFinite), mode).toBe(true);
    }
    // Light is the one light palette: ink darker than the page.
    expect(lum(colours("parchment").paper)).toBeLessThan(lum(colours("parchment").night));
  });

  for (const mode of MODES) {
    it(`${mode}: every share from 45 to 60 percent is 4.5:1 or more on the page, a card and a 4 percent box`, () => {
      const { night, soft, paper } = colours(mode);
      const grounds: Record<string, Rgb> = { page: night, card: soft, box: mix(paper, night, 0.04) };
      const short: string[] = [];
      for (const share of SHARES) {
        const at = drawn(mode, share) / 100;
        for (const [where, ground] of Object.entries(grounds)) {
          const r = ratio(mix(paper, ground, at), ground);
          if (r < 4.5) short.push(`text-paper/${share} drawn at ${Math.round(at * 100)}% on the ${where}: ${r.toFixed(2)}:1`);
        }
      }
      expect(short, short.join("\n")).toEqual([]);
    });
  }

  // Every share the app writes above 40 and under 70 percent (1.9, the
  // Themes chat's sweep, section 25 of its notes). The rules above named 45,
  // 50, 55 and 60; the app also writes 42, 52, 56 and 58 (about twenty
  // places), which a palette drew as written: Theology's "7 citations from
  // the Fathers", at 52, was 2.93:1 on Light, 4.10:1 on Candlelight and
  // 4.43:1 on Monastery. 40 stays out, as above (decorative or disabled marks;
  // words once there are held below).
  const WRITTEN = sharesWritten().filter((share) => share > 40 && share < 70);

  it("reads the shares the app writes above 40 and under 70 percent, the odd ones too", () => {
    for (const share of [42, 45, 50, 52, 55, 56, 58, 60, 65]) expect(WRITTEN).toContain(share);
  });

  for (const mode of MODES) {
    it(`${mode}: every share the app writes above 40 and under 70 percent is 4.5:1 or more on the page, a card and a 4 percent box`, () => {
      const { night, soft, paper } = colours(mode);
      const grounds: Record<string, Rgb> = { page: night, card: soft, box: mix(paper, night, 0.04) };
      const short: string[] = [];
      for (const share of WRITTEN) {
        const at = drawn(mode, share) / 100;
        for (const [where, ground] of Object.entries(grounds)) {
          const r = ratio(mix(paper, ground, at), ground);
          if (r < 4.5) short.push(`text-paper/${share} drawn at ${Math.round(at * 100)}% on the ${where}: ${r.toFixed(2)}:1`);
        }
      }
      expect(short, short.join("\n")).toEqual([]);
    });
  }

  it("the rules sit in the utilities layer, under :where(), so a hover still wins", () => {
    const block = CSS.slice(CSS.indexOf("Faint text on every palette"));
    const layer = block.slice(block.indexOf("@layer utilities {"), block.indexOf("@layer utilities {") + 1200);
    expect(layer).toContain(':where(html[data-reading-mode="parchment"])');
    expect(layer).toContain(":where(html:not([data-reading-mode]))");
    expect(layer).not.toMatch(/!important/);
  });
});

// Two grounds the page's shares were not measured on (1.9, 2026-11-11). The
// mock checker began to measure a word on a gradient that day
// (scripts/mock-check.mjs), and two grounds that had been "not measured,
// look" turned out to be harder to read on than the page, a card and a box:
// the graphite card, lit at one corner, on Candlelight ("~5 min" on a row of
// Prayers' card, 4.42:1), and the saint web's sheet on Light (the line under
// a saint's name, 4.41:1). Each has a rule of its own, scoped by a second
// :where() so the reader above takes the page's shares as the page's.
describe("faint text on a graphite card and on the saint web's sheet", () => {
  const WRITTEN = sharesWritten().filter((share) => share > 40 && share < 70);
  /** The shares a palette draws otherwise on one ground, and the share it draws them at there. */
  const scoped = (mode: string, scope: string): { shares: number[]; at: number } => {
    const m = new RegExp(
      `:where\\(html\\[data-reading-mode="${mode}"\\](?:[^()]|\\([^()]*\\))*\\) :where\\(${scope}\\) (?::is\\(([^)]*)\\)|\\.text-paper\\\\\\/(\\d+)) \\{\\s*color: color-mix\\(in oklab, var\\(--color-paper\\) (\\d+)%`,
    ).exec(BARE);
    if (!m) throw new Error(`no rule for faint text on ${scope} on ${mode}`);
    const shares = m[1] ? [...m[1].matchAll(/\.text-paper\\\/(\d+)/g)].map((c) => Number(c[1])) : [Number(m[2])];
    return { shares, at: Number(m[3]) };
  };

  // The graphite card where it is lightest: its first colour with the corner's white over it at its fullest.
  const GRAPHITE = readFileSync(join(process.cwd(), "components", "ui", "Graphite.tsx"), "utf8");
  const cardBg = /export const CARD_BG = \{[\s\S]*?\};/.exec(GRAPHITE)?.[0] ?? "";
  const glow = Number(/rgba\(255,\s*255,\s*255,\s*(0?\.\d+)\)/.exec(cardBg)?.[1]);
  const litCorner = mix([255, 255, 255], hex(cardBg), glow);

  it("reads the graphite card from the component that draws it", () => {
    expect(glow).toBeGreaterThan(0);
    expect(glow).toBeLessThan(0.2);
    // Lighter than a card of any dark palette: that is the whole of the trouble.
    expect(lum(litCorner)).toBeGreaterThan(lum(colours("default").soft));
  });

  it("candlelight: every share the app writes above 40 and under 70 percent is 4.5:1 or more at a graphite card's lightest point", () => {
    const { paper } = colours("candlelight");
    const rule = scoped("candlelight", "\\.lm-card");
    const short: string[] = [];
    for (const share of WRITTEN) {
      const at = (rule.shares.includes(share) ? rule.at : drawn("candlelight", share)) / 100;
      const r = ratio(mix(paper, litCorner, at), litCorner);
      if (r < 4.5) short.push(`text-paper/${share} drawn at ${Math.round(at * 100)}% on the lit corner: ${r.toFixed(2)}:1`);
    }
    expect(short, short.join("\n")).toEqual([]);
    // The page's own share is what fell short there: without the rule this is the row that was found.
    expect(ratio(mix(paper, litCorner, drawn("candlelight", 50) / 100), litCorner)).toBeLessThan(4.5);
  });

  it("light: the line under a saint's name is 4.5:1 or more on the web's sheet where it is darkest", () => {
    const { soft, paper } = colours("parchment");
    const sheet = /\.saint-web-card \{[^}]*linear-gradient\(180deg, color-mix\(in srgb, var\(--color-paper\) (\d+(?:\.\d+)?)%, var\(--color-night-soft\)\), color-mix\(in srgb, #000 (\d+(?:\.\d+)?)%, var\(--color-night-soft\)\)\)/.exec(BARE);
    if (!sheet) throw new Error("no ground for .saint-web-card");
    const stops: Rgb[] = [mix(paper, soft, Number(sheet[1]) / 100), mix([0, 0, 0], soft, Number(sheet[2]) / 100)];
    const darkest = stops.reduce((a, b) => (lum(a) < lum(b) ? a : b));
    const rule = scoped("parchment", "\\.saint-web-card");
    expect(rule.shares).toContain(60);
    expect(ratio(mix(paper, darkest, rule.at / 100), darkest)).toBeGreaterThanOrEqual(4.5);
    // Light's own share for the page is what fell short on it.
    expect(ratio(mix(paper, darkest, drawn("parchment", 60) / 100), darkest)).toBeLessThan(4.5);
    // Light alone: a light look draws its faint text at a share of its own.
    expect(BARE).toContain(':where(html[data-reading-mode="parchment"]:not([data-look])) :where(.saint-web-card) .text-paper\\/60');
  });

  // The Plus page's plan cards (app/(app)/premium/page.tsx), typed in too: Pro's is lit at its head by a glow and at
  // its corner by a second, over its first colour. On a tablet its price line read 4.31:1 there on Candlelight (Admin's
  // run at 1032, 2026-11-12).
  it("candlelight: every share the app writes above 40 and under 70 percent is 4.5:1 or more at a plan card's lightest point", () => {
    const UI = readFileSync(join(process.cwd(), "components", "premium", "PremiumUI.tsx"), "utf8");
    const bg = /export function premiumCardBg[\s\S]*?\n\}/.exec(UI)?.[0] ?? "";
    const head = Number(/strength === "full"\s*\?\s*"radial-gradient\([^"]*rgba\(255,255,255,(0?\.\d+)\)/.exec(bg)?.[1]);
    const corner = Number(/radial-gradient\(115% 90% at 88% 8%, rgba\(255,255,255,(0?\.\d+)\)/.exec(bg)?.[1]);
    const first = /linear-gradient\(155deg, (#[0-9a-f]{6})/i.exec(bg)?.[1] ?? "";
    expect(head > 0 && corner > 0 && first).toBeTruthy();
    // Both lights at their fullest over the first colour: the lightest any of its words can stand on.
    const lit = mix([255, 255, 255], mix([255, 255, 255], hex(first), corner), head);
    const { paper } = colours("candlelight");
    const rule = scoped("candlelight", "\\.premium-plan-card");
    const short: string[] = [];
    for (const share of WRITTEN) {
      const at = (rule.shares.includes(share) ? rule.at : drawn("candlelight", share)) / 100;
      const r = ratio(mix(paper, lit, at), lit);
      if (r < 4.5) short.push(`text-paper/${share} drawn at ${Math.round(at * 100)}% on Pro's lit head: ${r.toFixed(2)}:1`);
    }
    expect(short, short.join("\n")).toEqual([]);
    // A graphite card's own share falls short there: Pro's head is lighter than its corner.
    expect(ratio(mix(paper, lit, scoped("candlelight", "\\.lm-card").at / 100), lit)).toBeLessThan(4.5);
    // The plans page's cards stand in their own file since 2.0 (docs/plans/v2.0/pricing-revamp.md).
    const page = readFileSync(join(process.cwd(), "components", "premium", "PlanCards.tsx"), "utf8");
    expect(page).toContain('"premium-plan-card dark-island relative flex');
  });

  it("each sits in the utilities layer with the page's rules, weighing what they weigh", () => {
    const block = CSS.slice(CSS.indexOf("Faint text on every palette"));
    const from = block.indexOf("@layer utilities {");
    const layer = block.slice(from, block.indexOf("\n}\n", from));
    expect(layer).toContain(':where(html[data-reading-mode="candlelight"]) :where(.lm-card) :is(');
    expect(layer).toContain(':where(html[data-reading-mode="candlelight"]) :where(.premium-plan-card) :is(');
    expect(layer).toContain(':where(html[data-reading-mode="parchment"]:not([data-look])) :where(.saint-web-card) .text-paper\\/60');
    expect(layer).not.toMatch(/!important/);
  });
});

// The looks (1.9): fourteen Plus themes, each worn as data-look over Dark or
// over Light (lib/reader/readingModes.ts, themeAttributes). Each draws its
// faint text at a share of its own, and has two grounds the seven do not: its
// cards and its bands are gradients (--surface-card, --surface-band), with a
// soft light in one corner. Faint text is held to 4.5:1 on the page, a card
// in the palette's flat colour, a 4 percent box, and the card and the band
// where they are hardest to read on: their lightest point on a dark look,
// their darkest on a light one.
const LOOKS = READING_THEMES.filter((theme) => theme.look).map((theme) => ({ id: theme.id as string, light: theme.look === "light" }));

function lookColours(id: string): { night: Rgb; soft: Rgb; deep: Rgb; paper: Rgb; card: Rgb; band: Rgb } {
  const own = (name: string) => {
    const raw = token(`html[data-look="${id}"]`, name);
    if (!raw) throw new Error(`${id}: no ${name}`);
    return raw;
  };
  const paper = hex(own("--color-paper"));
  const night = hex(own("--color-night"));
  const light = lum(paper) < lum(night);
  // A surface where it is hardest to read on: of its gradient's stops, the
  // lightest on a dark look with the corner's white over it at its fullest,
  // the darkest on a light look (where the corner's white only helps).
  const hardest = (name: string): Rgb => {
    const value = own(name);
    const stops = [...value.matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => hex(m[0]));
    if (stops.length < 2) throw new Error(`${id}: ${name} is not a gradient of plain colours`);
    const stop = stops.reduce((a, b) => ((light ? lum(a) < lum(b) : lum(a) > lum(b)) ? a : b));
    if (light) return stop;
    const glow = /rgb\(255 255 255 \/ (0?\.\d+)\)/.exec(value);
    return glow ? mix([255, 255, 255], stop, Number(glow[1])) : stop;
  };
  return { night, soft: hex(own("--color-night-soft")), deep: hex(own("--color-night-deep")), paper, card: hardest("--surface-card"), band: hardest("--surface-band") };
}

describe("faint text on every look", () => {
  it("reads the fifteen looks from the registry, seven dark and eight light, each as the stylesheet draws it", () => {
    // The fourteen of the families, and the season's look, 2026 Christmas (2.0), over Light.
    expect(LOOKS.length).toBe(15);
    expect(LOOKS.filter((look) => look.light).length).toBe(8);
    expect(LOOKS.filter((look) => !look.light).length).toBe(7);
    for (const look of LOOKS) {
      const c = lookColours(look.id);
      // The registry says which palette a look is worn over; its colours must agree.
      expect(lum(c.paper) < lum(c.night), look.id).toBe(look.light);
    }
  });

  // On a look every share the app writes from 40 up to 70 percent is held,
  // not only the four above: the odd ones (42, 52, 56, 58, about twenty
  // uses) and the ones between 60 and 70 (62, 65, 66, 68, about 170). Light's
  // darker ink carries 68 percent (62 to 66 fell short on its cards and are
  // lifted since the Themes chat's sweep); a look's own ink, a shade lighter, was
  // measured a hair under on the export (4.37:1 to 4.45:1 on eight light
  // looks, scripts/mock-check.mjs --looks). The list is read from the source,
  // so a share written tomorrow is held the day it is written: where a look
  // cannot carry it as written, the look's rule in app/globals.css ("The
  // looks (1.9)") has to name it.
  const LOOK_SHARES = sharesWritten().filter((share) => share >= 40 && share < 70);

  it("reads the shares the app writes from 40 up to 70 percent", () => {
    for (const share of [40, 45, 50, 55, 60, 65]) expect(LOOK_SHARES).toContain(share);
    expect(LOOK_SHARES.length).toBeGreaterThanOrEqual(10);
  });

  for (const look of LOOKS) {
    it(`${look.id}: every share the app writes from 40 up to 70 percent is 4.5:1 or more on the page, a card, a 4 percent box, and its own card and band`, () => {
      const c = lookColours(look.id);
      const grounds: Record<string, Rgb> = {
        page: c.night,
        card: c.soft,
        box: mix(c.paper, c.night, 0.04),
        "look's card": c.card,
        "look's band": c.band,
        "box on the look's card": mix(c.paper, c.card, 0.04),
      };
      const short: string[] = [];
      for (const share of LOOK_SHARES) {
        const at = drawn(look.light ? "parchment" : "default", share, look.id) / 100;
        for (const [where, ground] of Object.entries(grounds)) {
          const r = ratio(mix(c.paper, ground, at), ground);
          if (r < 4.5) short.push(`text-paper/${share} drawn at ${Math.round(at * 100)}% on the ${where}: ${r.toFixed(2)}:1`);
        }
      }
      expect(short, short.join("\n")).toEqual([]);
    });
  }

  // A light look draws every quiet share at one share of its own, as the seven
  // light looks of the families do (72 to 78 percent). A share left out of a
  // look's list falls back to Light's 70 percent, which was set for Light's
  // near-black ink: 2026 Christmas left out 62, 65 and 66, and on Today's
  // readings band, the day's ground with the Bible's picture over it, its
  // green ink at 70 percent read 4.29:1 ("· 1 more", text-paper/65; Gate
  // 2.1-2's light walk). The plain grounds above held it at 4.54:1, so only
  // the walk, on the pixels, saw it.
  it("each light look draws every quiet share the app writes from 40 up to 70 percent at one share of its own", () => {
    const uneven: string[] = [];
    for (const look of LOOKS.filter((l) => l.light)) {
      const at = new Map(LOOK_SHARES.map((share) => [share, drawn("parchment", share, look.id)]));
      if (new Set(at.values()).size !== 1) uneven.push(`${look.id}: ${[...at].map(([share, pct]) => `/${share} at ${pct}%`).join(", ")}`);
    }
    expect(uneven, uneven.join("\n")).toEqual([]);
  });

  it("a light look's ink holds 4.5:1 at 70 percent, the share Light's own rules draw its quiet lines at", () => {
    // Light writes some of its quiet text at 70 percent of the ink in rules of
    // its own (text-paper/70 is drawn as it is). A light look takes those
    // rules unchanged, so its ink has to be dark enough for them.
    const short: string[] = [];
    for (const look of LOOKS.filter((l) => l.light)) {
      const c = lookColours(look.id);
      for (const [where, ground] of Object.entries({ page: c.night, card: c.soft, box: mix(c.paper, c.night, 0.04), "look's card": c.card, "look's band": c.band })) {
        const r = ratio(mix(c.paper, ground, 0.7), ground);
        if (r < 4.5) short.push(`${look.id}: 70% on the ${where}: ${r.toFixed(2)}:1`);
      }
    }
    expect(short, short.join("\n")).toEqual([]);
  });

  it("each look's rule sits in the utilities layer, under :where(), after Dark's and Light's", () => {
    const base = Math.max(BARE.lastIndexOf(':where(html[data-reading-mode="parchment"]) :is(.text-paper'), BARE.lastIndexOf(":where(html:not([data-reading-mode])) :is(.text-paper"));
    expect(base).toBeGreaterThan(0);
    for (const look of LOOKS) {
      const at = BARE.indexOf(`:where(html[data-look="${look.id}"]) :is(.text-paper`);
      expect(at, look.id).toBeGreaterThan(base);
      expect(BARE.lastIndexOf("@layer utilities {", at), look.id).toBeGreaterThan(BARE.lastIndexOf("@layer base {", at));
    }
  });
});

// Light's accent and a light look's (1.9). Light's own accent is a graphite,
// dark enough to be written at 85 percent and hold 4.5:1, but not at the 65
// to 80 the app writes for words (3.0:1 to 4.2:1, the Themes chat's sweep). A look's accent is a colour
// (the wine of Roses, the green of Olive), and the app writes accent words
// at shares from 65 to 90 percent (text-gold/NN, text-gold-pale/NN). A look
// draws the shares under 85 at 85, by one rule for every light look, so an
// accent word is 4.5:1 or more on the page, a card and a 4 percent box on
// each. The fainter shares are ornaments (a dot between two links, a rule's
// diamond), each hidden from a screen reader: held here to stay so, since a
// word written at one of them would be too faint to read on a light look.
describe("a light look's accent, at the shares the app writes for words", () => {
  const sources = (dir: string): string[] =>
    readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? (e.name === "__tests__" || e.name === "node_modules" ? [] : sources(join(dir, e.name))) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : [],
    );
  const FILES = [...sources("app"), ...sources("components")];
  type Use = { file: string; token: "gold" | "gold-pale"; share: number; before: string };
  const USES: Use[] = FILES.flatMap((file) => {
    const src = readFileSync(join(process.cwd(), file), "utf8");
    return [...src.matchAll(/\btext-(gold-pale|gold)\/(\d+)\b/g)].map((m) => ({ file, token: m[1] as Use["token"], share: Number(m[2]), before: src.slice(Math.max(0, m.index - 220), m.index) }));
  });
  const rule = (token: string) => {
    const m = new RegExp(`:where\\(html\\[data-reading-mode="parchment"\\]\\) (?::is\\(([^)]*)\\)|(\\.text-${token}\\\\\\/\\d+)) \\{\\s*color: color-mix\\(in oklab, var\\(--color-${token}\\) (\\d+)%, transparent\\);`).exec(BARE);
    if (!m) throw new Error(`no rule for a light look's text-${token} shares`);
    const lifted = [...(m[1] ?? m[2]).matchAll(new RegExp(`\\.text-${token}\\\\\\/(\\d+)`, "g"))].map((c) => Number(c[1]));
    return { lifted, to: Number(m[3]) };
  };
  const GOLD = rule("gold");
  const PALE = rule("gold-pale");
  const WORDS_FROM = 65;

  it("the app writes accent words at shares the rules know, and anything fainter is an ornament hidden from a screen reader", () => {
    // Enough that the reading is not empty: 40 on 2026-12-18, when the saints' cards and their gold lines left the
    // Saints page for rows (the page in three layers), and 30 once the front page's old sections had gone too (2.1).
    expect(USES.length).toBeGreaterThan(20);
    // The calendar's ornaments (its rule and colophon) were the last faint accents, gone in 2.1
    // (docs/plans/v2.1/calendar-revamp/); none is written now, and one that comes back is held below.
    const faint = USES.filter((use) => use.share < WORDS_FROM);
    for (const use of faint) expect(use.before, `${use.file}: text-${use.token}/${use.share} is on something a reader reads`).toMatch(/aria-hidden/);
    // Every share written for words is either lifted by the rule or already at or over what the rule lifts to.
    for (const use of USES.filter((u) => u.share >= WORDS_FROM)) {
      const { lifted, to } = use.token === "gold" ? GOLD : PALE;
      expect(lifted.includes(use.share) || use.share >= to, `${use.file}: text-${use.token}/${use.share} is neither lifted nor at ${to} percent`).toBe(true);
    }
  });

  // Light itself first (1.9, the Themes chat's sweep): its graphite accent at
  // 65 to 80 percent was 3.0:1 to 4.2:1 on its page, so the rule is Light's too.
  const LIGHT = { id: "light (the palette)", colours: () => ({ ...colours("parchment") }), ink: (name: string) => hex(token('html[data-reading-mode="parchment"]', name) ?? "") };
  const SUBJECTS = [
    LIGHT,
    ...LOOKS.filter((l) => l.light).map((look) => ({ id: look.id, colours: () => lookColours(look.id), ink: (name: string) => hex(token(`html[data-look="${look.id}"]`, name) ?? "") })),
  ];
  for (const subject of SUBJECTS) {
    it(`${subject.id}: an accent word is 4.5:1 or more on the page, a card and a 4 percent box`, () => {
      const c = subject.colours();
      const inks = { gold: subject.ink("--color-gold"), "gold-pale": subject.ink("--color-gold-pale") };
      const grounds: Record<string, Rgb> = { page: c.night, card: c.soft, box: mix(c.paper, c.night, 0.04), "box on a card": mix(c.paper, c.soft, 0.04) };
      const short: string[] = [];
      for (const [name, set] of [["gold", GOLD], ["gold-pale", PALE]] as const) {
        const shares = new Set(USES.filter((u) => u.token === name && u.share >= WORDS_FROM).map((u) => u.share));
        for (const share of shares) {
          const at = (set.lifted.includes(share) ? set.to : share) / 100;
          for (const [where, ground] of Object.entries(grounds)) {
            const r = ratio(mix(inks[name], ground, at), ground);
            if (r < 4.5) short.push(`text-${name}/${share} drawn at ${Math.round(at * 100)}% on the ${where}: ${r.toFixed(2)}:1`);
          }
        }
      }
      expect(short, short.join("\n")).toEqual([]);
    });
  }

  it("the rule is Light's and every light look's, under :where() in the utilities layer", () => {
    const at = BARE.indexOf(':where(html[data-reading-mode="parchment"]) :is(.text-gold');
    expect(at).toBeGreaterThan(0);
    expect(BARE.lastIndexOf("@layer utilities {", at)).toBeGreaterThan(BARE.lastIndexOf("@layer base {", at));
    // Not the looks' alone any more: no copy of it narrowed to [data-look].
    expect(BARE).not.toMatch(/:where\(html\[data-look\]\[data-reading-mode="parchment"\]\) [^{]*\.text-gold/);
  });
});

// Two lines of words were left at 40 percent, under the shares above, as
// though decorative: the week's day letters under the streak (the prayer rope,
// on Today, on You and on the evening card) and the Bible's name after the
// Verse of the Day's reference (", King James Version"). The Themes chat
// measured them on 2026-11-10 at 3.8:1 on Dark and True black, 2.3:1 on
// Light, 2.9:1 on Candlelight and 3.3:1 on Monastery. They are words a reader
// reads, so they wear the faintest share the rules above hold to 4.5:1.
// A Father's work's source line ("Source: Translation: E. B. Pusey, 1838")
// joined them on the same day: checkMock read it at 2.31:1 on Light and 3.82
// on Dark (components/saints/WritingReader.tsx).
describe("words once drawn at 40 percent", () => {
  for (const file of ["components/streak/PrayerRope.tsx", "components/today/VerseOfDayView.tsx", "components/saints/WritingReader.tsx"]) {
    it(`${file}: every text share is one the rules hold`, () => {
      const src = readFileSync(join(process.cwd(), file), "utf8");
      const shares = [...src.matchAll(/\btext-paper\/(\d+)\b/g)].map((m) => Number(m[1]));
      expect(shares.length, file).toBeGreaterThan(0);
      const under = shares.filter((share) => share < SHARES[0]);
      expect(under, `${file}: text-paper/${under.join(", /")} is under the faintest share held to 4.5:1`).toEqual([]);
    });
  }
});

// The theology tray (app/globals.css, .theology-tray) stands a little above a
// 4 percent box: a gradient from the ink at 5 percent over the page, at its
// top, to 2 at its foot. Its rows' kind lines (Theology's four ways as rows
// and the Creed's row, components/theology/TheologyLibrary.tsx) were
// text-paper/52, outside the shares above: 3.07:1 on Light and 4.24:1 on
// Candlelight, as the Theology chat measured on 2026-11-10. They wore /55,
// and since the fifteen screens' row (1.9, rule 4: the Heresies row's form)
// the detail size at /65; each palette draws either at a share that holds
// 4.5:1 on the tray's top.
describe("the theology tray's rows", () => {
  it("draw their kind lines at a share that holds 4.5:1 on the tray's lightest ground, on every palette", () => {
    expect(CSS).toMatch(/\.theology-tray \{[^}]*color-mix\(in srgb, var\(--color-paper\) 5%, var\(--color-night\)\) 0%/);
    const src = readFileSync(join(process.cwd(), "components/theology/TheologyLibrary.tsx"), "utf8");
    const lines = [...src.matchAll(/mt-0\.5 block truncate font-sans text-detail text-paper\/(\d+)/g)].map((m) => Number(m[1]));
    expect(lines).toHaveLength(2);
    const short: string[] = [];
    for (const share of lines) {
      for (const mode of MODES) {
        const { night, paper } = colours(mode);
        const tray = mix(paper, night, 0.05);
        const r = ratio(mix(paper, tray, drawn(mode, share) / 100), tray);
        if (r < 4.5) short.push(`${mode}: text-paper/${share} at ${r.toFixed(2)}:1`);
      }
    }
    expect(short, short.join("\n")).toEqual([]);
  });
});

// Settings' quiet words (build 89's guardrail list of 2026-11-10): the hint
// under a section's title, the line under a row's name, what a chosen answer
// means, and a track's unchosen choices; and since the Themes chat's sweep
// (1.9, section 25) the size preview's caption, "John 1" over the verse,
// and its verse numbers; and the names under the size slider that are not
// the chosen one ("Small", "Medium", "Extra large": the ink at 50 percent
// until then, 2.97:1 on Light where the letters are).
// Each is held to 4.5:1 on its own ground on every palette: the hint and the
// caption on the page's own ground (the preview's well is drawn in it), the
// track's choices on the track (night-deep), the row's lines and the
// slider's names on the panel where it is lightest (on Light, the panel's
// own cream at its darkest stop).
describe("Settings' quiet words", () => {
  const share = (re: RegExp, what: string): number => {
    const m = re.exec(BARE);
    if (!m) throw new Error(`no rule for ${what}`);
    return Number(m[1]);
  };
  const ink = (selector: string) => new RegExp(`(?:^|\\})\\s*${selector} \\{[^}]*?color: color-mix\\(in srgb, var\\(--color-paper\\) (\\d+)%`);
  const BASE = {
    hint: share(ink("\\.set-hint"), ".set-hint"),
    desc: share(ink("\\.set-desc"), ".set-desc"),
    sub: share(ink("\\.set-sub"), ".set-sub"),
    track: share(ink("\\.set-track > :is\\(button, a\\)"), ".set-track > :is(button, a)"),
    caption: share(ink("\\.set-well-ref"), ".set-well-ref"),
    numbers: share(ink("\\.set-well \\.set-vn"), ".set-well .set-vn"),
    slider: share(ink("\\.set-slider-names > span"), ".set-slider-names > span"),
    letters: share(ink("\\.set-slider-a1,\\s*\\.set-slider-a2"), ".set-slider-a1, .set-slider-a2"),
  };
  const quiet = (mode: string) =>
    new RegExp(`html\\[data-reading-mode="${mode}"\\] :is\\(\\.set-hint, \\.set-desc, \\.set-sub, \\.set-well-ref, \\.set-well \\.set-vn, \\.set-slider-names > span:not\\(\\[data-on\\]\\), \\.set-slider-a1, \\.set-slider-a2, \\.set-track > :is\\(button, a\\):not\\(:is\\(\\[aria-checked="true"\\], \\[aria-pressed="true"\\], \\[aria-selected="true"\\]\\)\\):not\\(:hover\\)\\) \\{\\s*color: color-mix\\(in srgb, var\\(--color-paper\\) (\\d+)%`);
  const OWN: Partial<Record<Mode, number>> = { parchment: share(quiet("parchment"), "Light"), candlelight: share(quiet("candlelight"), "Candlelight") };
  const TRIO = share(/:where\(html\[data-reading-mode="monastery"\], html\[data-reading-mode="councils"\], html\[data-reading-mode="cappadocian"\]\) \.set-desc \{\s*color: color-mix\(in srgb, var\(--color-paper\) (\d+)%/, "the trio's .set-desc");
  const lightPanel = hex(/html\[data-reading-mode="parchment"\] \.set-panel \{[^}]*linear-gradient\([^;]*?(#[0-9a-f]{6}) 100%\)/.exec(BARE)?.[1] ?? "");
  const deep = (mode: Mode) => hex((mode === "default" ? null : token(`html[data-reading-mode="${mode}"]`, "--color-night-deep")) ?? token("@theme", "--color-night-deep") ?? token(":root", "--color-night-deep") ?? "");

  for (const mode of MODES) {
    it(`${mode}: every quiet line holds 4.5:1 on its own ground`, () => {
      const { night, soft, paper } = colours(mode);
      const panel = mode === "parchment" ? lightPanel : mix([255, 255, 255], mix(paper, soft, 0.04), 0.065);
      const own = OWN[mode];
      const trio = mode === "monastery" || mode === "councils" || mode === "cappadocian";
      const lines: [string, number, Rgb][] = [
        ["the section's hint", own ?? BASE.hint, night],
        ["a row's line", own ?? (trio ? TRIO : BASE.desc), panel],
        ["what a chosen answer means", own ?? BASE.sub, panel],
        ["a track's unchosen choice", own ?? BASE.track, deep(mode)],
        ["the size preview's caption", own ?? BASE.caption, night],
        ["the size preview's verse numbers", own ?? BASE.numbers, night],
        ["the size slider's names", own ?? BASE.slider, panel],
        ["the size slider's two letters", own ?? BASE.letters, panel],
      ];
      const short = lines
        .map(([what, at, ground]) => ({ what, at, r: ratio(mix(paper, ground, at / 100), ground) }))
        .filter((l) => l.r < 4.5)
        .map((l) => `${l.what} at ${l.at}%: ${l.r.toFixed(2)}:1`);
      expect(short, short.join("\n")).toEqual([]);
    });
  }

  it("the slider's chosen name is the ink whole, and the quiet lists leave it alone", () => {
    expect(BARE).toMatch(/\.set-slider-names > span\[data-on\] \{[^}]*color: var\(--color-paper\);/);
    // Each of the three lists (Light, Candlelight, a dark look) names only the ones not chosen: a
    // list weighs more than the chosen name's own rule, and would dim it.
    expect(BARE.match(/\.set-slider-names > span:not\(\[data-on\]\), \.set-slider-a1, \.set-slider-a2, \.set-track/g)).toHaveLength(3);
    expect(BARE).not.toMatch(/:is\([^{]*\.set-slider-names > span[,)]/);
    expect(BASE.slider).toBeGreaterThanOrEqual(62);
  });

  // The looks (1.9). A dark look draws all four lines at one share of its
  // own (--look-quiet), as Candlelight does; a light look takes Light's rule
  // unchanged. A dark look's panel is the app's own; a light look's is its
  // own paper, a gradient that ends on its page colour, where it is darkest.
  it("a dark look draws them at its own share, by one rule that reads it", () => {
    expect(BARE).toMatch(/html\[data-look\]:not\(\[data-reading-mode\]\) :is\(\.set-hint, \.set-desc, \.set-sub, \.set-well-ref, \.set-well \.set-vn, \.set-slider-names > span:not\(\[data-on\]\), \.set-slider-a1, \.set-slider-a2, \.set-track > :is\(button, a\):not\(:is\(\[aria-checked="true"\], \[aria-pressed="true"\], \[aria-selected="true"\]\)\):not\(:hover\)\) \{\s*color: color-mix\(in srgb, var\(--color-paper\) var\(--look-quiet\), transparent\);/);
    expect(BARE).toMatch(/html\[data-look\]\[data-reading-mode="parchment"\] \.set-panel \{[^}]*linear-gradient\(155deg, var\(--look-paper-high\) 0%, [^;]*var\(--color-night\) 100%\)/);
  });

  for (const look of LOOKS) {
    it(`${look.id}: every quiet line holds 4.5:1 on its own ground`, () => {
      const c = lookColours(look.id);
      const own = look.light ? OWN.parchment : Number(/^(\d+)%$/.exec(token(`html[data-look="${look.id}"]`, "--look-quiet") ?? "")?.[1]);
      expect(Number.isFinite(own), `${look.id}: no share for its quiet words`).toBe(true);
      const at = own as number;
      const panel = look.light ? c.night : mix([255, 255, 255], mix(c.paper, c.soft, 0.04), 0.065);
      const lines: [string, Rgb][] = [
        ["the section's hint", c.night],
        ["a row's line", panel],
        ["what a chosen answer means", panel],
        ["a track's unchosen choice", c.deep],
        ["the size preview's caption", c.night],
        ["the size preview's verse numbers", c.night],
        ["the size slider's names", panel],
      ];
      const short = lines
        .map(([what, ground]) => ({ what, r: ratio(mix(c.paper, ground, at / 100), ground) }))
        .filter((l) => l.r < 4.5)
        .map((l) => `${l.what} at ${at}%: ${l.r.toFixed(2)}:1`);
      expect(short, short.join("\n")).toEqual([]);
    });
  }
});

// The house's lit row (1.9, Gate 2's first fault, 2026-11-14). A chooser
// lights the reader's own row with a fine edge and the house's fill,
// bg-gold/15 (the Bible's translation, components/bible/TranslationList.tsx
// and BibleRow.tsx; the patron chooser; the language sheet), in a sheet whose
// ground is the page's. On the two palettes earned by reading the accent is a
// silver white over a cream ink, so the fill is a step lighter than a card,
// and the Translation sheet's note under the Bible being read ("Public
// domain. The Greek Old Testament used by the Apostles."), at 50 percent,
// read 4.32:1 on Councils and on Cappadocian. Each line under a name on a lit
// row holds 4.5:1 or more on every palette and every look.
describe("faint text on the house's lit row", () => {
  const FILL = 0.15;
  const goldOf = (selector: string | null): Rgb =>
    hex((selector ? token(selector, "--color-gold") : null) ?? token("@theme", "--color-gold") ?? token(":root", "--color-gold") ?? "");
  /** The share a palette draws text-paper/<share> at inside the lit fill: the page's, unless a rule scoped to the fill names it. */
  const onLit = (mode: Mode, share: number, look?: string): number => {
    let out = drawn(mode, share, look);
    const rule = /:where\(([^()]*(?:\([^()]*\)[^()]*)*)\) :where\(\.bg-gold\\\/15\) :is\(([^)]*)\) \{\s*color: color-mix\(in oklab, var\(--color-paper\) (\d+)%/g;
    for (const m of BARE.matchAll(rule)) {
      const forMode = mode === "default" ? /html:not\(\[data-reading-mode\]\)/.test(m[1]) : m[1].includes(`data-reading-mode="${mode}"`);
      const forLook = look !== undefined && m[1].includes(`data-look="${look}"`);
      if (!forMode && !forLook) continue;
      if ([...m[2].matchAll(/\.text-paper\\\/(\d+)/g)].some((c) => Number(c[1]) === share)) out = Number(m[3]);
    }
    return out;
  };
  const source = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
  const LIST = source("components/bible/TranslationList.tsx");
  const ROW = source("components/bible/BibleRow.tsx");
  // The note under each translation's name and each Bible's, as the two rows write it.
  const NOTES = [
    Number(/text-caption text-paper\/(\d+)">\s*\{t\(`bible\.translationNote\.\$\{tr\.id\}`\)\}/.exec(LIST)?.[1]),
    Number(/text-caption text-paper\/(\d+)">\s*\{note\}/.exec(ROW)?.[1]),
  ];

  it("reads the note's share and the lit fill from the rows that draw them", () => {
    expect(NOTES.every((share) => share > 40 && share < 70), String(NOTES)).toBe(true);
    // The note stands inside the fill, so a rule scoped to the fill reaches it.
    expect(LIST).toContain('? "border-gold/45 bg-gold/15"');
    expect(ROW).toContain('current ? "border-gold/45 bg-gold/15"');
  });

  for (const mode of MODES) {
    it(`${mode}: the note under the Bible being read is 4.5:1 or more on its lit row`, () => {
      const { night, paper } = colours(mode);
      const lit = mix(goldOf(mode === "default" ? null : `html[data-reading-mode="${mode}"]`), night, FILL);
      const short = NOTES.map((share) => ({ share, r: ratio(mix(paper, lit, onLit(mode, share) / 100), lit) }))
        .filter((n) => n.r < 4.5)
        .map((n) => `text-paper/${n.share} drawn at ${onLit(mode, n.share)}% on the lit row: ${n.r.toFixed(2)}:1`);
      expect(short, short.join("\n")).toEqual([]);
    });
  }

  it("every look: the note under the Bible being read is 4.5:1 or more on its lit row", () => {
    const short: string[] = [];
    for (const look of LOOKS) {
      const c = lookColours(look.id);
      const lit = mix(goldOf(`html[data-look="${look.id}"]`), c.night, FILL);
      for (const share of NOTES) {
        const at = onLit(look.light ? "parchment" : "default", share, look.id);
        const r = ratio(mix(c.paper, lit, at / 100), lit);
        if (r < 4.5) short.push(`${look.id}: text-paper/${share} drawn at ${at}% on the lit row: ${r.toFixed(2)}:1`);
      }
    }
    expect(short, short.join("\n")).toEqual([]);
  });

  it("the earned palettes' page share is what fell short there, and their rule sits with the page's rules", () => {
    for (const mode of ["councils", "cappadocian"] as const) {
      const { night, paper } = colours(mode);
      const lit = mix(goldOf(`html[data-reading-mode="${mode}"]`), night, FILL);
      expect(ratio(mix(paper, lit, drawn(mode, 50) / 100), lit), mode).toBeLessThan(4.5);
    }
    const block = CSS.slice(CSS.indexOf("Faint text on every palette"));
    const from = block.indexOf("@layer utilities {");
    const layer = block.slice(from, block.indexOf("\n}\n", from));
    expect(layer).toContain(':where(html[data-reading-mode="councils"], html[data-reading-mode="cappadocian"]) :where(.bg-gold\\/15) :is(');
  });
});
