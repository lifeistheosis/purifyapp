import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import roles from "@/lib/looks/roles.json";
import { asWorn } from "@/lib/looks/__tests__/asWorn";

/**
 * The house's question before an act that matters (components/ui/ConfirmDialog.tsx)
 * can be read on every palette.
 *
 * Until 2026-11-11 its card's gradient was Dark's two night colours typed
 * out: rgba(29,29,32,0.65) above and rgba(16,16,19,0.95) below. Its words are
 * the palette's (`text-paper`), so on Light, where paper is dark ink, the
 * card stayed near-black under words that had turned dark. Measured on a
 * drawing of a campaign's take-down question (scripts/mock-campaigns.mjs,
 * still 48): the title 2.01:1, the question 1.42:1, Cancel 1.07:1, the act
 * itself 1.82:1. A reader on Light, the free light palette, was asked a
 * question they could not read, with the safe answer invisible beside the
 * red one. Seventeen files ask through this one component: removing a post,
 * a note or a gathering, signing out everywhere, taking a campaign down.
 *
 * No drawing could have said so: the card lets a little of the page through,
 * so the mock checker (scripts/mock-check.mjs) does not measure its words
 * and says "look", and it was looked at on Dark. So this does the
 * arithmetic, in the idiom of litPalette.test.ts: the ground is read from the
 * component, the palettes from app/globals.css, and each of the dialog's
 * words is held to WCAG's 4.5:1 at the top of the card and at its foot, on
 * all five palettes.
 *
 * The card is solid as well, from the same day. Its surface was
 * `bg-night-soft/95`, and on a phone the backdrop's blur stops at the card's
 * top (lib/ui/useDraggableSheet.ts), so the page itself stood under the
 * card, sharp: its largest words showed through the question at about 4
 * levels in 255, on every palette.
 */

const code = readFileSync(join(process.cwd(), "components/ui/ConfirmDialog.tsx"), "utf8");
const css = asWorn();

type Rgb = [number, number, number];
type Paint = { rgb: Rgb; a: number };
type Tokens = Record<string, Rgb>;

function hex(value: string): Rgb {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!m) throw new Error(`not a hex colour: ${value}`);
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}

/** Every `--color-*` a palette sets: all the blocks under its selector, the later over the earlier. */
function tokensUnder(selector: string): Tokens {
  const found: Tokens = {};
  const lines = css.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== `${selector} {`) continue;
    for (let j = i + 1; j < lines.length && lines[j].trim() !== "}"; j++) {
      const m = /^\s*--color-([\w-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/.exec(lines[j]);
      if (m) found[m[1]] = hex(m[2]);
    }
  }
  return found;
}

const DARK = tokensUnder("@theme");
/** The five palettes, as AppThemeController wears them (scripts/mock-check.mjs, PALETTES). */
const PALETTES: [string, Tokens][] = [
  ["Dark", DARK],
  ["Light", { ...DARK, ...tokensUnder('html[data-reading-mode="parchment"]') }],
  ["Black", { ...DARK, ...tokensUnder('html[data-reading-mode="black"]') }],
  ["Candlelight", { ...DARK, ...tokensUnder('html[data-reading-mode="candlelight"]') }],
  ["Monastery", { ...DARK, ...tokensUnder('html[data-reading-mode="monastery"]') }],
];

/** One colour laid over another, as the browser lays it. */
const over = (top: Paint, under: Rgb): Rgb => top.rgb.map((v, i) => top.a * v + (1 - top.a) * under[i]) as Rgb;
const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("the confirm dialog's card follows the reader's look (found on a campaign's take-down question, 2026-11-11)", () => {
  const card = /data-confirm-card=""\s*className="([^"]+)"/.exec(code)?.[1] ?? "";

  it("is the one sheet, with no ground and no color typed into it", () => {
    expect(card.split(/\s+/)).toContain("ui-sheet");
    expect(code).not.toMatch(/linear-gradient|rgba?\(|#[0-9a-f]{3,8}\b/i);
    // Solid: nothing of the page under it shows through the question.
    expect(card).not.toMatch(/\bbg-|\bopacity-|\bbackdrop-/);
    const pieces = readFileSync(join(process.cwd(), "app/pieces.css"), "utf8");
    expect(pieces).toMatch(/\.ui-sheet[^{]*\{[^}]*background: var\(--sheet-on\);/);
  });

  it("the words this arithmetic reads are the words the dialog draws", () => {
    expect(code).toMatch(/id="confirm-dialog-title"\s*className="ui-heading"/);
    expect(code).toMatch(/<p className="ui-text mt-2 text-quiet">\s*\{description\}/);
    expect(code).toMatch(/onClick=\{onCancel\}[\s\S]{0,80}className="ui-quiet"/);
    expect(code).toMatch(/className=\{`ui-quiet \$\{confirmAccent\}`\}/);
    expect(code).toMatch(/\? "text-red"/);
    expect(code).toMatch(/: "ui-on"/);
  });

  for (const [id, look] of Object.entries(roles)) {
    it(`in ${id}, the title, the question and both answers can be read: 4.5 to 1 at the least`, () => {
      // The sheet stands on the page's color in the three grey looks and on the card's in the rest: both are held.
      for (const ground of [look.page, look.card]) {
        expect(contrast(hex(look.ink), hex(ground)), "the title").toBeGreaterThanOrEqual(4.5);
        expect(contrast(hex(look.quiet), hex(ground)), "the question").toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(hex(look.ink), hex(look.fill)), "Cancel").toBeGreaterThanOrEqual(4.5);
      expect(contrast(hex(look.red), hex(look.fill)), "the act, a removal").toBeGreaterThanOrEqual(4.5);
      expect(contrast(hex(look.on), hex(look.accent)), "the act, any other").toBeGreaterThanOrEqual(4.5);
    });
  }
});
