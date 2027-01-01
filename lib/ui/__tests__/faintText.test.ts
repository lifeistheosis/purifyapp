// Quiet words are legible in every look (the one design, January 1, 2027;
// before it, 1.9, build 88 note 4).
//
// The pages still write a word's grey as a share of the ink (text-paper/45 to
// /75, about 2,500 uses). No share is a color any more: app/pieces.css draws
// every one of them as one of two voices, the ink (76 and more) or the quiet
// (40 to 75), and the quiet of each look holds 4.5:1 on its page, its cards
// and its fill (lib/looks/__tests__/looks.test.ts does those sums).
//
// This holds the rest: that no share is written outside the two lists, that
// the lists weigh what they should, and that the quiet holds 4.5:1 on the
// grounds that are none of the three: a graphite card's lit corner, the web
// saint's sheet, a tray, a 4 percent box, Settings' panel.
//
// What a reader would notice if this broke: captions, dates and counts too
// faint to read in one look, most likely a light one.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import roles from "@/lib/looks/roles.json";

const bare = (file: string) => readFileSync(join(process.cwd(), file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const CSS = bare("app/globals.css");
const PIECES = bare("app/pieces.css");

type Rgb = [number, number, number];
type Look = (typeof roles)["default"];
const LOOKS = Object.entries(roles) as [string, Look][];

function hex(raw: string): Rgb {
  const m = /#([0-9a-f]{6})\b/i.exec(raw);
  if (!m) throw new Error(`not a color: ${raw}`);
  return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as Rgb;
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
const isLight = (look: Look) => lum(hex(look.ink)) < lum(hex(look.page));
const WHITE: Rgb = [255, 255, 255];

/** Every .tsx the app is made of, read from the source, so that a share written tomorrow is held the day it is written. */
const sources = (dir: string): string[] =>
  readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "__tests__" || e.name === "node_modules" ? [] : sources(join(dir, e.name))) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : [],
  );
const FILES = [...sources("app"), ...sources("components")];

/** The rule of one voice in app/pieces.css: the shares it lists, where it does not reach, and its color. */
function voice(color: string, lead = "") {
  const m = new RegExp(`:is\\((\\.${lead}text-paper[^)]*)\\):where\\(([^{]*)\\)(?:::placeholder)? \\{\\s*color: var\\(${color}\\);\\s*\\}`).exec(PIECES);
  if (!m) throw new Error(`no voice on ${color}`);
  return { shares: [...m[1].matchAll(/text-paper\\\/(\d+)/g)].map((c) => Number(c[1])), but: m[2], at: m.index };
}
const INK = voice("--color-paper");
const QUIET = voice("--quiet");
const FIELD = voice("--quiet", "placeholder\\\\:");

describe("the two voices", () => {
  const written = (re: RegExp) => [...new Set(FILES.flatMap((file) => [...readFileSync(join(process.cwd(), file), "utf8").matchAll(re)].map((m) => Number(m[1]))))].sort((a, b) => a - b);

  it("every share of the ink the app writes from 40 up is the ink or the quiet", () => {
    const shares = written(/(?<![:\w-])text-paper\/(\d+)\b/g).filter((share) => share >= 40);
    expect(shares.length).toBeGreaterThan(15);
    for (const share of shares) expect((share > 75 ? INK : QUIET).shares, `text-paper/${share}`).toContain(share);
    expect(QUIET.shares.every((share) => share >= 40 && share <= 75), String(QUIET.shares)).toBe(true);
    expect(INK.shares.every((share) => share > 75), String(INK.shares)).toBe(true);
  });

  it("every share a field's example is written at is the quiet", () => {
    const shares = written(/placeholder:text-paper\/(\d+)\b/g);
    expect(shares.length).toBeGreaterThan(0);
    for (const share of shares) expect(FIELD.shares, `placeholder:text-paper/${share}`).toContain(share);
  });

  it("weigh what a class weighs, in the utilities' layer, so that a word under a pointer still turns to ink", () => {
    for (const { at } of [INK, QUIET, FIELD]) {
      const layer = PIECES.lastIndexOf("@layer utilities {", at);
      expect(layer).toBeGreaterThan(0);
      expect(PIECES.slice(layer, at)).not.toContain("\n}");
    }
    expect(PIECES.slice(INK.at, PIECES.indexOf("\n}", INK.at))).not.toContain("!important");
  });

  it("leave alone, by name, the places that keep the colors they had", () => {
    for (const { but } of [INK, QUIET, FIELD]) for (const place of [".adm *", "[data-front-page] *"]) expect(but).toContain(place);
    // A themed profile card stands on the reader's own colors: its quiet lines have a rule of their own (gateWordsOnPictures).
    expect(QUIET.but).toContain(".theme-island *");
  });
});

describe("the quiet, on the grounds that are none of a look's three", () => {
  /** A card's lights at their fullest over its first color: the lightest any of its words can stand on. */
  const graphite = (() => {
    const bg = /export const CARD_BG = \{[\s\S]*?\};/.exec(readFileSync(join(process.cwd(), "components/ui/Graphite.tsx"), "utf8"))?.[0] ?? "";
    const glow = Number(/rgba\(255,\s*255,\s*255,\s*(0?\.\d+)\)/.exec(bg)?.[1]);
    expect(glow > 0 && glow < 0.2).toBe(true);
    return mix(WHITE, hex(bg), glow);
  })();
  const plan = (() => {
    const bg = /export function premiumCardBg[\s\S]*?\n\}/.exec(readFileSync(join(process.cwd(), "components/premium/PremiumUI.tsx"), "utf8"))?.[0] ?? "";
    const head = Number(/strength === "full"\s*\?\s*"radial-gradient\([^"]*rgba\(255,255,255,(0?\.\d+)\)/.exec(bg)?.[1]);
    const corner = Number(/radial-gradient\(115% 90% at 88% 8%, rgba\(255,255,255,(0?\.\d+)\)/.exec(bg)?.[1]);
    expect(head > 0 && corner > 0).toBe(true);
    return mix(WHITE, mix(WHITE, hex(/linear-gradient\(155deg, (#[0-9a-f]{6})/i.exec(bg)?.[1] ?? ""), corner), head);
  })();
  const sheet = /\.saint-web-card \{[^}]*linear-gradient\(180deg, color-mix\(in srgb, var\(--color-paper\) (\d+(?:\.\d+)?)%, var\(--color-night-soft\)\), color-mix\(in srgb, #000 (\d+(?:\.\d+)?)%, var\(--color-night-soft\)\)\)/.exec(CSS);
  const tray = /\.theology-tray \{[^}]*color-mix\(in srgb, var\(--color-paper\) (\d+)%, var\(--color-night\)\) 0%/.exec(CSS);
  if (!sheet || !tray) throw new Error("no ground for the web saint's sheet, or for a tray");

  it.each(LOOKS)("%s: 4.5:1 or more on each of them", (_id, look) => {
    const [page, card, ink, quiet] = [look.page, look.card, look.ink, look.quiet].map(hex);
    const grounds: Record<string, Rgb> = {
      "a 4 percent box on the page": mix(ink, page, 0.04),
      "a 4 percent box on a card": mix(ink, card, 0.04),
      "a face with no picture, on the page": mix(ink, page, 0.06),
      "a face with no picture, on a card": mix(ink, card, 0.06),
      "the web saint's sheet, at its top": mix(ink, card, Number(sheet[1]) / 100),
      "the web saint's sheet, at its foot": mix([0, 0, 0], card, Number(sheet[2]) / 100),
      "a tray, at its top": mix(ink, page, Number(tray[1]) / 100),
      // These two are dark by design: a light look wears Dark's colors on them, which the first of the looks holds.
      ...(isLight(look) ? {} : { "a graphite card's lit corner": graphite, "Settings' panel where it is lightest": mix(WHITE, mix(ink, card, 0.04), 0.065) }),
    };
    const short = Object.entries(grounds)
      .map(([where, ground]) => ({ where, r: ratio(quiet, ground) }))
      .filter(({ r }) => r < 4.5)
      .map(({ where, r }) => `${where}: ${r.toFixed(2)}:1`);
    expect(short).toEqual([]);
  });

  it("a plan card is a dark island, and Dark's quiet holds 4.5:1 on its lit head", () => {
    expect(readFileSync(join(process.cwd(), "components/premium/PlanCards.tsx"), "utf8")).toContain('"premium-plan-card dark-island relative flex');
    expect(ratio(hex(roles.default.quiet), plan)).toBeGreaterThanOrEqual(4.5);
  });

  // A chooser lights the reader's own row (the Bible's translation, the patron, the language, the church). The accent at 15
  // percent, which it was, left the line under the name at 4.3 to 4.5:1 in six looks; it is the look's fill now.
  it("the row lit as the chosen one is the look's fill, on which the quiet is held", () => {
    expect(PIECES).toMatch(/\.bg-gold\\\/15:where\([^{]*\) \{\s*background-color: var\(--fill\);/);
    expect(readFileSync(join(process.cwd(), "components/bible/TranslationList.tsx"), "utf8")).toContain('? "border-gold/45 bg-gold/15"');
    expect(readFileSync(join(process.cwd(), "components/bible/BibleRow.tsx"), "utf8")).toContain('current ? "border-gold/45 bg-gold/15"');
  });
});

// Settings' quiet words: the hint under a section's title, the line under a row's name, what a chosen answer means, a
// track's unchosen choices, the size preview's caption and verse numbers, the slider's two letters and the names not chosen.
describe("Settings' quiet words", () => {
  it.each([".set-hint", ".set-desc", ".set-sub", ".set-track > :is(button, a)", ".set-well-ref", ".set-well .set-vn", ".set-slider-a1,\n.set-slider-a2", ".set-slider-names > span"])("%s is the quiet, in every look", (selector) => {
    const at = CSS.indexOf(`\n${selector} {`);
    expect(at).toBeGreaterThan(0);
    expect(CSS.slice(at, CSS.indexOf("\n}", at))).toMatch(/\n\s*color: var\(--quiet\);/);
  });

  it("no look says another color for them, and the slider's chosen name is the ink", () => {
    expect(CSS).not.toMatch(/html\[data-[^{]*\.set-(hint|desc|sub|well-ref|vn|slider-names|slider-a[12])\b[^{]*\{[^}]*\bcolor: color-mix/);
    expect(CSS).toMatch(/\.set-slider-names > span\[data-on\] \{[^}]*color: var\(--color-paper\);/);
  });
});

// The accent of a look with a hue (the wine of Roses, the green of Olive) is a color, and the pages write accent words at
// shares from 70 to 90 percent (text-gold/NN). A word in the accent is the accent itself, which each look holds at 4.5:1
// (lib/looks/__tests__/looks.test.ts). A fainter share is an ornament, hidden from a screen reader: a word written at one
// of them would be too faint to read.
describe("the accent, at the shares the app writes for words", () => {
  const USES = FILES.flatMap((file) => {
    const src = readFileSync(join(process.cwd(), file), "utf8");
    return [...src.matchAll(/(?<![:\w-])text-gold((?:-pale)?\/(\d+))\b/g)].map((m) => ({ file, name: m[1], share: Number(m[2]), before: src.slice(Math.max(0, m.index - 220), m.index) }));
  });
  const WORDS_FROM = 65;

  it("is the accent whole, and anything fainter is an ornament hidden from a screen reader", () => {
    const m = /:is\((\.text-gold[^)]*)\):where\([^{]*\) \{\s*color: var\(--color-gold\);\s*\}/.exec(PIECES);
    const held = [...(m?.[1] ?? "").matchAll(/\.text-gold((?:-pale)?)\\\/(\d+)/g)].map((c) => `${c[1]}/${c[2]}`);
    expect(USES.length).toBeGreaterThan(20);
    for (const use of USES) {
      if (use.share < WORDS_FROM) expect(use.before, `${use.file}: text-gold${use.name} is on something a reader reads`).toMatch(/aria-hidden/);
      else expect(held, `${use.file}: text-gold${use.name}`).toContain(use.name);
    }
  });
});
