// A source-reading guard, in the idiom of lib/admin/__tests__/adminTheme.test.ts.
//
// The liturgical-surface tokens in app/globals.css (the `.lit-surface` blocks)
// were solved against WCAG once per app palette, because AppThemeController
// applies the reader's palette to every screen and Parchment, the light one,
// is free. The stylesheet's comment claims every pair clears 1.4.3 or 1.4.11
// in every palette. This parses the stylesheet and does the arithmetic,
// so the next nudge to a token cannot quietly break that claim: vitest here
// is a node environment with no DOM, and nothing else can check a colour.
//
// Spec: docs/design/family-matrix-and-catechumen-corner.md, section 1.2 and
// Appendix A.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { READING_THEMES } from "@/lib/reader/readingModes";

const CSS = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");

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

function withAlpha(c: Rgb, a: number): Rgb {
  return { ...c, a };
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

// Comments are stripped before any brace matching: this stylesheet explains
// itself at length, and a brace in the prose would end a block early.
const BARE = CSS.replace(/\/\*[\s\S]*?\*\//g, "");

/**
 * The custom properties of every rule whose selector is EXACTLY `selector`,
 * merged in source order. Exact, not a substring: `.lit-surface` must not
 * pick up `html[data-reading-mode="parchment"] .lit-surface`. Merged, because
 * a palette may be declared in more than one block (Candlelight's recessed
 * well is a second block of its own).
 */
function rules(selector: string, opts: { optional?: boolean } = {}): Record<string, string> {
  const out: Record<string, string> = {};
  let found = false;
  for (const m of BARE.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const sel = (m[1].split(";").pop() ?? "").trim();
    if (sel !== selector) continue;
    found = true;
    for (const d of m[2].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      out[d[1]] = d[2].trim();
    }
  }
  if (!found && !opts.optional) throw new Error(`selector not found in app/globals.css: ${selector}`);
  return out;
}

function color(tokens: Record<string, string>, name: string): Rgb {
  const raw = tokens[name];
  if (raw === undefined) throw new Error(`missing token ${name}`);
  const parsed = parseColor(raw);
  // Also the iOS 15 guard: a var() or a color-mix() here fails to parse.
  if (!parsed) throw new Error(`token ${name} is not a plain colour: ${raw}`);
  return parsed;
}

const THEME = rules("@theme");
const BASE_LIT = rules(".lit-surface");

// The five reading palettes (True black joined in 1.6), and the two
// study-collection palettes (councils, cappadocian), which also apply to
// every screen once chosen.
const PALETTES = ["default", "candlelight", "monastery", "parchment", "black", "councils", "cappadocian"] as const;

type Palette = { page: Rgb; card: Rgb; paper: Rgb; lit: Record<string, string> };

type PaletteId = (typeof PALETTES)[number];

function palette(id: PaletteId): Palette {
  if (id === "default") {
    return {
      page: color(THEME, "--color-night"),
      card: color(THEME, "--color-night-soft"),
      // Alabaster, remapped for the Default palette only.
      paper: color(rules("html:not([data-reading-mode]) .lit-surface"), "--color-paper"),
      lit: BASE_LIT,
    };
  }
  const mode = rules(`html[data-reading-mode="${id}"]`);
  return {
    page: color(mode, "--color-night"),
    card: color(mode, "--color-night-soft"),
    paper: color(mode, "--color-paper"),
    // The collection palettes carry no override block of their own: the base
    // dark tokens must clear on their grounds unaided, which is what this
    // then checks.
    lit: { ...BASE_LIT, ...rules(`html[data-reading-mode="${id}"] .lit-surface`, { optional: true }) },
  };
}


// WCAG 1.4.3 for text (and 1.4.6 for the headline pairs), 1.4.11 for
// graphical objects.
const TEXT_MIN = 4.5;
const AAA_MIN = 7;
const GRAPHIC_MIN = 3;

// Both banners set their span on the container at this alpha (spec 1.2).
const SPAN_ALPHA = 0.8;

type Pair = [label: string, fg: Rgb, bg: Rgb, min: number];

function pairs(p: Palette): Pair[] {
  const t = (name: string) => color(p.lit, name);
  return [
    // In a neutral scheme the feast banner is told from an ordinary card
    // only by its fill, so the slab itself must stand off both surfaces.
    ["feast container against a card", t("--lit-feast"), p.card, GRAPHIC_MIN],
    ["feast container against the page", t("--lit-feast"), p.page, GRAPHIC_MIN],
    ["title on the feast container", t("--lit-on-feast"), t("--lit-feast"), AAA_MIN],
    ["span on the feast container", withAlpha(t("--lit-on-feast"), SPAN_ALPHA), t("--lit-feast"), TEXT_MIN],
    ["fast accent text on a card", t("--lit-fast-accent"), p.card, TEXT_MIN],
    ["fast accent text on the page", t("--lit-fast-accent"), p.page, TEXT_MIN],
    ["fast hairline on a card", t("--lit-fast-border"), p.card, GRAPHIC_MIN],
    ["title on the fast container", t("--lit-on-fast"), t("--lit-fast"), AAA_MIN],
    ["span on the fast container", withAlpha(t("--lit-on-fast"), SPAN_ALPHA), t("--lit-fast"), TEXT_MIN],
    ["primary text on a card", p.paper, p.card, AAA_MIN],
    ["primary text on the page", p.paper, p.page, AAA_MIN],
    ["muted text on a card", t("--lit-muted"), p.card, TEXT_MIN],
    ["muted text on the page", t("--lit-muted"), p.page, TEXT_MIN],
    ["neutral line on a card", t("--lit-line"), p.card, GRAPHIC_MIN],
    ["neutral line on the page", t("--lit-line"), p.page, GRAPHIC_MIN],
    ["check glyph and toggle thumb on the completed disc", t("--lit-on-feast"), t("--lit-feast"), TEXT_MIN],
    ["completed disc against a card", t("--lit-feast"), p.card, GRAPHIC_MIN],
    ["primary button label on its fill", p.page, p.paper, AAA_MIN],
  ];
}

describe("liturgical surface palette", () => {
  it("defines every token on the base block", () => {
    for (const name of [
      "--lit-feast",
      "--lit-on-feast",
      "--lit-fast",
      "--lit-on-fast",
      "--lit-fast-accent",
      "--lit-fast-border",
      "--lit-muted",
      "--lit-line",
    ]) {
      expect(() => color(BASE_LIT, name), name).not.toThrow();
    }
  });

  it("resolves the mode accent to the intended token for each mode", () => {
    // The one variable that changes with the mode (spec 1.2). Ordinary is the
    // base block's default; feast and fast override it.
    expect(BASE_LIT["--mode-accent"]).toBe("var(--lit-line)");
    expect(rules('.lit-surface[data-mode="feast"]')["--mode-accent"]).toBe("var(--lit-feast)");
    expect(rules('.lit-surface[data-mode="fast"]')["--mode-accent"]).toBe("var(--lit-fast-accent)");
  });

  it("remaps paper to Alabaster on the Default palette only", () => {
    expect(rules("html:not([data-reading-mode]) .lit-surface")["--color-paper"]).toBe("#f9f6f0");
    for (const id of ["candlelight", "monastery", "parchment", "black"] as const) {
      expect(
        rules(`html[data-reading-mode="${id}"] .lit-surface`)["--color-paper"],
        `${id} keeps its own ink`,
      ).toBeUndefined();
    }
  });

  for (const id of PALETTES) {
    describe(id, () => {
      it("clears its WCAG threshold on every pair", () => {
        for (const [label, fg, bg, min] of pairs(palette(id))) {
          expect(Number(contrast(fg, bg).toFixed(2)), `${id}: ${label}`).toBeGreaterThanOrEqual(min);
        }
      });
    });
  }
});

// The looks (1.9). A look is worn as data-look on the html element, over Dark
// (no data-reading-mode) or over Light (data-reading-mode="parchment" beside
// it), so its liturgical surfaces start from Dark's tokens or from Light's and
// its own block says what it changes. The list is the registry's, so a look
// added there is held here the day it is added.
describe("liturgical surface palette on the looks", () => {
  const LOOKS = READING_THEMES.filter((theme) => theme.look);
  const LIGHT_LIT = rules('html[data-reading-mode="parchment"] .lit-surface');

  function look(id: string, kind: "dark" | "light"): Palette {
    const own = rules(`html[data-look="${id}"]`);
    const lit = rules(`html[data-look="${id}"] .lit-surface`);
    return {
      page: color(own, "--color-night"),
      card: color(own, "--color-night-soft"),
      // Dark remaps the surfaces' ink to Alabaster; a dark look sets it back
      // to its own, in its own block, which stands later in the file.
      paper: color(kind === "dark" ? lit : own, "--color-paper"),
      lit: kind === "dark" ? { ...BASE_LIT, ...lit } : { ...BASE_LIT, ...LIGHT_LIT, ...lit },
    };
  }

  it("are the registry's fifteen, seven on Dark and eight on Light", () => {
    // The fourteen of the families, and the season's look, 2026 Christmas (2.0), over Light.
    expect(LOOKS.length).toBe(15);
    expect(LOOKS.filter((theme) => theme.look === "dark").length).toBe(7);
    expect(LOOKS.filter((theme) => theme.look === "light").length).toBe(8);
  });

  it("a dark look's surfaces wear its own ink, and a light look leaves the ink to its token", () => {
    for (const theme of LOOKS) {
      const own = rules(`html[data-look="${theme.id}"]`);
      const lit = rules(`html[data-look="${theme.id}"] .lit-surface`);
      if (theme.look === "dark") expect(lit["--color-paper"], theme.id).toBe(own["--color-paper"]);
      else expect(lit["--color-paper"], theme.id).toBeUndefined();
    }
  });

  it("a look's block stands after Dark's and Light's, so it wins where they meet", () => {
    const last = Math.max(BARE.lastIndexOf("html:not([data-reading-mode]) .lit-surface"), BARE.lastIndexOf('html[data-reading-mode="parchment"] .lit-surface'));
    for (const theme of LOOKS) {
      expect(BARE.indexOf(`html[data-look="${theme.id}"] .lit-surface`), theme.id).toBeGreaterThan(last);
    }
  });

  for (const theme of LOOKS) {
    describe(theme.id, () => {
      it("clears its WCAG threshold on every pair", () => {
        for (const [label, fg, bg, min] of pairs(look(theme.id, theme.look ?? "dark"))) {
          expect(Number(contrast(fg, bg).toFixed(2)), `${theme.id}: ${label}`).toBeGreaterThanOrEqual(min);
        }
      });
    });
  }
});
