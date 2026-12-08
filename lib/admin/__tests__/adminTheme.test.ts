// A source-reading guard, in the idiom of lib/ui/__tests__/touchTargets.test.ts
// and lib/saints/__tests__/iconRights.test.ts.
//
// app/admin/admin-theme.css carries two palettes now, and its comments make
// contrast claims ("all three clear 5:1 on every surface above, verified").
// Until this file existed, "verified" meant someone did the arithmetic once by
// hand and wrote it down. Nothing re-ran it, so the next nudge to a token
// could quietly break the claim and nobody would know.
//
// This parses the stylesheet and does the arithmetic. It is the only automated
// check the theme can have: vitest here is a node environment with no DOM and
// no layout, so nothing can measure a rendered pixel.
//
// What it cannot do: judge whether two adjacent SERIES colours stay apart under
// deuteranopia. That needs a CVD simulation this repo does not have, which is
// exactly why the light palette's comment refuses to claim the dark set's
// "worst adjacent deutan dE 9.0" figure.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const CSS = readFileSync(
  join(process.cwd(), "app", "admin", "admin-theme.css"),
  "utf8",
);

type Rgb = { r: number; g: number; b: number; a: number };

/** #rgb, #rrggbb, rgb(r g b), rgb(r g b / a). Anything else is not a colour. */
function parseColor(raw: string): Rgb | null {
  const v = raw.trim();

  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (hex) {
    const h = hex[1];
    const full =
      h.length === 3
        ? h
            .split("")
            .map((c) => c + c)
            .join("")
        : h;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
      a: 1,
    };
  }

  const fn = /^rgba?\(([^)]+)\)$/i.exec(v);
  if (fn) {
    const [rgbPart, alphaPart] = fn[1].split("/");
    const n = rgbPart.trim().split(/[\s,]+/).map(Number);
    if (n.length < 3 || n.some(Number.isNaN)) return null;
    const a = alphaPart === undefined ? 1 : Number(alphaPart.trim());
    return { r: n[0], g: n[1], b: n[2], a: Number.isNaN(a) ? 1 : a };
  }

  return null;
}

/** Flatten a translucent colour onto an opaque one, as the compositor would. */
function over(fg: Rgb, bg: Rgb): Rgb {
  const a = fg.a;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function luminance(c: Rgb): number {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
}

function contrast(fg: Rgb, bg: Rgb): number {
  const f = fg.a < 1 ? over(fg, bg) : fg;
  const l1 = luminance(f);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// Comments are stripped before any brace matching. The stylesheet explains
// itself at length, and prose about things like hover:bg-white/[0.03] or a
// nested selector will happily contain a brace that ends the block early and
// silently drops half the palette from this check.
const BARE = CSS.replace(/\/\*[\s\S]*?\*\//g, "");

/** Pull the declarations out of one rule block, found by its selector text. */
function block(selector: string): Record<string, string> {
  const at = BARE.indexOf(selector);
  if (at === -1) throw new Error(`selector not found in admin-theme.css: ${selector}`);
  const open = BARE.indexOf("{", at);
  const close = BARE.indexOf("}", open);
  const body = BARE.slice(open + 1, close);

  const out: Record<string, string> = {};
  for (const m of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    out[m[1]] = m[2].trim();
  }
  return out;
}

/**
 * Every declaration in one rule block, ordinary properties included. block()
 * above keeps custom properties only, which is all the palette needs; the
 * rules that style the document behind the panel set real properties.
 */
function declarations(selector: string): Record<string, string> {
  const at = BARE.indexOf(selector);
  if (at === -1) throw new Error(`selector not found in admin-theme.css: ${selector}`);
  const open = BARE.indexOf("{", at);
  const close = BARE.indexOf("}", open);
  const out: Record<string, string> = {};
  for (const m of BARE.slice(open + 1, close).matchAll(/([a-z-]+)\s*:\s*([^;]+);/gi)) {
    out[m[1]] = m[2].trim();
  }
  return out;
}

const darkTokens = block(".adm {");
const lightTokens = { ...darkTokens, ...block(':root[data-adm-theme="light"] .adm {') };

function color(tokens: Record<string, string>, name: string): Rgb {
  const raw = tokens[name];
  if (raw === undefined) throw new Error(`missing token ${name}`);
  const parsed = parseColor(raw);
  if (!parsed) throw new Error(`token ${name} is not a plain colour: ${raw}`);
  return parsed;
}

const THEMES: [string, Record<string, string>][] = [
  ["dark", darkTokens],
  ["light", lightTokens],
];

// WCAG 1.4.3 for text, 1.4.11 for graphical objects.
const TEXT_MIN = 4.5;
const GRAPHIC_MIN = 3;

const SURFACES = ["--adm-bg", "--adm-panel", "--adm-panel-2", "--adm-rail", "--adm-bar", "--adm-sheet"];
const INKS = ["--adm-ink", "--adm-ink-2", "--adm-ink-3"];

describe("admin theme contrast", () => {
  // v6 is one ink. The look is the owner's ruling for the SSM board, "black
  // and white", applied here on 2026-10-10, and the way it erodes is one
  // token at a time: a helpful green for "paid", a red for "failed". Each
  // would pass every contrast check in this file. This is the check that
  // says no. To bring a hue back on purpose, change the stylesheet and this
  // test in the same commit, with the owner's words for it.
  // One hue, by his choice: a reader on the site now is green (his pick C on
  // sheet r3-37, 2026-11-04), because white points vanished into the busiest
  // countries. Held to green, so it can never drift to the yellow or gold he
  // ruled out.
  const LIVE_HUE = new Set(["--adm-live", "--adm-live-ring"]);
  // One more, on Money alone, by his word of 2026-12-08: "better colors for the chart?
  // white/grey/etc", then "do red for expenses". Money that went out is one red (refunds
  // under the chart's line, the bank's minus lines, Went out); the sources that came in are
  // greys again, which the next test holds apart. It replaces the three source hues of his
  // word of 2026-11-12 (the shop blue, Plus green, the EIKON Box magenta).
  const MONEY_OUT = "--adm-money-out";
  const MONEY_GREYS = ["--adm-money-plus", "--adm-money-shop", "--adm-money-all", "--adm-money-box"];
  // Five more, on his Goals page alone, by his word of 2026-11-24: "make the
  // design nice and incorporate colors. the high tier (gold). and green for
  // easy stuff. and other colors usually applied to certain tiers". The tiers
  // of his goals game, easiest to highest: green, blue, purple, orange, gold.
  // Gold is his own exception for his own panel; the reader app keeps his
  // rule of 2026-10-28 (lib/ui/__tests__/noGold.test.ts walks no admin file).
  const TIER_HUE = ["--adm-tier-1", "--adm-tier-2", "--adm-tier-3", "--adm-tier-4", "--adm-tier-5"];

  it("has no hue in either palette but the live green, Money's red for money out and the Goals tiers", () => {
    for (const [theme, tokens] of THEMES) {
      for (const [name, raw] of Object.entries(tokens)) {
        const c = parseColor(raw);
        if (!c) continue;
        if (LIVE_HUE.has(name)) {
          expect(c.g > c.r * 1.5 && c.g > c.b * 1.5, `${theme}: ${name} is ${raw}, which is not the live green`).toBe(true);
          continue;
        }
        if (name === MONEY_OUT) {
          expect(c.r > c.g * 1.8 && c.r > c.b * 1.8, `${theme}: ${name} is ${raw}, which is not the red for money out`).toBe(true);
          continue;
        }
        if (TIER_HUE.includes(name)) continue;
        expect(
          c.r === c.g && c.g === c.b,
          `${theme}: ${name} is ${raw}, which is not a grey`,
        ).toBe(true);
      }
    }
  });

  // Held in both palettes: each is a real hue (a grey would stop telling its
  // source apart), none is the yellow, gold or amber he ruled out in 1.7.1
  // (no hue from orange to yellow-green, 20 to 80 degrees), the three sit far
  // apart round the wheel, and each clears 3:1 on the card, as a mark must.
  it("gives the Goals game five tiers, each a real hue apart from the others and readable as text on every surface", () => {
    const hue = ({ r, g, b }: Rgb) => {
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      const s = max === 0 ? 0 : d / max;
      if (d === 0) return { h: 0, s };
      const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return { h: (h * 60 + 360) % 360, s };
    };
    for (const [theme, tokens] of THEMES) {
      const hues = TIER_HUE.map((name) => {
        const c = parseColor(tokens[name]);
        expect(c, `${theme}: ${name} is not set`).toBeTruthy();
        const { h, s } = hue(c as Rgb);
        expect(s, `${theme}: ${name} is ${tokens[name]}, which reads as grey`).toBeGreaterThan(0.4);
        for (const surface of SURFACES) {
          const ratio = contrast(c as Rgb, color(tokens, surface));
          expect(Number(ratio.toFixed(2)), `${theme}: ${name} on ${surface}`).toBeGreaterThanOrEqual(TEXT_MIN);
        }
        return h;
      });
      for (let i = 0; i < hues.length; i++) {
        for (let j = i + 1; j < hues.length; j++) {
          const apart = Math.min(Math.abs(hues[i] - hues[j]), 360 - Math.abs(hues[i] - hues[j]));
          expect(apart, `${theme}: ${TIER_HUE[i]} and ${TIER_HUE[j]} are too close a hue`).toBeGreaterThanOrEqual(15);
        }
      }
    }
  });

  it("gives Money's sources four greys apart, each readable on the card, and money out one red readable as text", () => {
    for (const [theme, tokens] of THEMES) {
      const panel = color(tokens, "--adm-panel");
      const greys = MONEY_GREYS.map((name) => {
        const c = color(tokens, name);
        expect(c.r === c.g && c.g === c.b, `${theme}: ${name} is ${tokens[name]}, which is not a grey`).toBe(true);
        expect(Number(contrast(c, panel).toFixed(2)), `${theme}: ${name} on --adm-panel`).toBeGreaterThanOrEqual(GRAPHIC_MIN);
        return c;
      });
      // In a stack any source can touch any other, so every pair keeps a step of light between them.
      for (let i = 0; i < greys.length; i++) {
        for (let j = i + 1; j < greys.length; j++) {
          expect(
            Number(contrast(greys[i], greys[j]).toFixed(2)),
            `${theme}: ${MONEY_GREYS[i]} and ${MONEY_GREYS[j]} are too close a grey`,
          ).toBeGreaterThanOrEqual(1.5);
        }
      }
      // The red is read as text (the bank's minus lines, Went out), so it holds 4.5:1 on every surface.
      const out = color(tokens, MONEY_OUT);
      for (const surface of SURFACES) {
        expect(Number(contrast(out, color(tokens, surface)).toFixed(2)), `${theme}: ${MONEY_OUT} on ${surface}`).toBeGreaterThanOrEqual(TEXT_MIN);
      }
      expect(tokens["--adm-money-back"], `${theme}: refunds under the line follow the red`).toBe(`var(${MONEY_OUT})`);
    }
  });

  // The document behind the panel is styled by two rules that cannot read the
  // tokens: they sit on <html>, and the tokens are declared on .adm inside
  // it. So they restate two of them as literals, and a restated value is one
  // that drifts. This holds the pairs together.
  it("the page behind the panel restates the ground and the scrollbar exactly", () => {
    const pages: [string, Record<string, string>, Record<string, string>][] = [
      ["dark", declarations(":root:has(.adm-page) {"), darkTokens],
      ["light", declarations(':root[data-adm-theme="light"]:has(.adm-page) {'), lightTokens],
    ];
    for (const [theme, page, tokens] of pages) {
      expect(page.background, `${theme}: page background`).toBe(tokens["--adm-bg"]);
      expect(page["scrollbar-color"], `${theme}: page scrollbar`).toBe(
        `${tokens["--adm-line-strong"]} transparent`,
      );
    }
  });

  it("defines both palettes", () => {
    expect(Object.keys(darkTokens).length).toBeGreaterThan(20);
    // The light block forks colour only. If it ever redefines structure, the
    // "one structure, two palettes" split has quietly broken.
    const lightOnly = block(':root[data-adm-theme="light"] .adm {');
    for (const structural of [
      "--adm-radius",
      "--adm-radius-sm",
      "--adm-radius-lg",
      "--adm-radius-pill",
      "--adm-ease",
    ]) {
      expect(lightOnly[structural]).toBeUndefined();
    }
  });

  for (const [theme, tokens] of THEMES) {
    describe(theme, () => {
      it("every ink clears 4.5:1 on every surface", () => {
        for (const ink of INKS) {
          for (const surface of SURFACES) {
            const ratio = contrast(color(tokens, ink), color(tokens, surface));
            expect(
              Number(ratio.toFixed(2)),
              `${theme}: ${ink} on ${surface}`,
            ).toBeGreaterThanOrEqual(TEXT_MIN);
          }
        }
      });

      it("ink on the accent, and on the nav and badge pairs, clears 4.5:1", () => {
        const pairs: [string, string][] = [
          ["--adm-on-accent", "--adm-accent"],
          ["--adm-nav-active-fg", "--adm-nav-active-bg"],
        ];
        for (const [fg, bg] of pairs) {
          const ratio = contrast(color(tokens, fg), color(tokens, bg));
          expect(
            Number(ratio.toFixed(2)),
            `${theme}: ${fg} on ${bg}`,
          ).toBeGreaterThanOrEqual(TEXT_MIN);
        }

        // The badge wash is translucent on dark, so it has to be flattened
        // onto the rail it actually sits on before the ratio means anything.
        const badgeBg = color(tokens, "--adm-badge-bg");
        const flattened = badgeBg.a < 1 ? over(badgeBg, color(tokens, "--adm-rail")) : badgeBg;
        const badgeRatio = contrast(color(tokens, "--adm-badge-fg"), flattened);
        expect(
          Number(badgeRatio.toFixed(2)),
          `${theme}: --adm-badge-fg on --adm-badge-bg over the rail`,
        ).toBeGreaterThanOrEqual(TEXT_MIN);
      });

      it("every categorical series clears 3:1 on the card surface", () => {
        for (const n of [1, 2, 3, 4, 5, 6]) {
          const ratio = contrast(color(tokens, `--adm-s${n}`), color(tokens, "--adm-panel"));
          expect(
            Number(ratio.toFixed(2)),
            `${theme}: --adm-s${n} on --adm-panel`,
          ).toBeGreaterThanOrEqual(GRAPHIC_MIN);
        }
      });

      // Added in v4, and it should have existed earlier.
      //
      // The status four were untested because nothing read them as TEXT: the
      // tab bodies carried 83 hardcoded Tailwind classes instead
      // (text-rose-300, text-emerald-300, text-amber-200 and friends), which
      // are theme-blind by construction. text-rose-300 is #fda4af in every
      // theme, which is roughly 1.9:1 on a white card, so light mode had
      // eighty-three pieces of unreadable status text and no test could see
      // it because none of it went through a token.
      //
      // v4 routed all 83 onto these four. That makes them load-bearing for
      // readability, so they get the same floor the ink does.
      it("every status colour is readable as text on every surface", () => {
        for (const status of ["good", "warn", "serious", "critical"]) {
          for (const surface of ["--adm-bg", "--adm-panel", "--adm-panel-2"]) {
            const ratio = contrast(color(tokens, `--adm-${status}`), color(tokens, surface));
            expect(
              Number(ratio.toFixed(2)),
              `${theme}: --adm-${status} on ${surface}`,
            ).toBeGreaterThanOrEqual(TEXT_MIN);
          }
        }
      });
    });
  }
});
