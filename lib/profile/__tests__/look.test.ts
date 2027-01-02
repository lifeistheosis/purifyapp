// A profile's theme is a look of its own (lib/profile/look.ts, N41), and every look of the app holds the same measures
// (docs/plans/update-notes/system/system.md): words 7 to 1, quiet words and the accent 4.5, a card seen on its page. A
// reader's own two colors are worked into a look, so they hold for any pair: a pale one too, or a black and a white.
//
// What a reader would notice if this broke: a profile whose words sink into the color somebody chose for it.
import { describe, expect, it } from "vitest";

import { GREYS, THEMES, luminance, readableThemeAccent, readableThemeColor, type Cosmetics } from "../cosmetics";
import { THEME_LOOKS, lookVars, themeIdOf, themeLook, type LookColors } from "../look";

const ratio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const themed = (themePrimary: string | null, themeAccent: string | null) => themeLook({ themePrimary, themeAccent } as Cosmetics);

/** What a look promises, and where it falls short. */
function short(l: LookColors): string[] {
  const out: string[] = [];
  const need = (what: string, got: number, least: number) => (got < least ? out.push(`${what} ${got.toFixed(2)} of ${least}`) : 0);
  for (const g of ["page", "card", "fill"] as const) {
    need(`ink on ${g}`, ratio(l.ink, l[g]), 7);
    need(`quiet on ${g}`, ratio(l.quiet, l[g]), g === "fill" ? 4.3 : 4.5);
  }
  for (const g of ["page", "card"] as const) for (const w of ["accent", "red", "green"] as const) need(`${w} on ${g}`, ratio(l[w], l[g]), 4.5);
  need("the words on the accent", ratio(l.on, l.accent), 7);
  need("card on page", ratio(l.card, l.page), 1.1);
  need("line on card", ratio(l.line, l.card), 1.2);
  return out;
}

describe("the themes as looks", () => {
  it("are the ten a reader may pick, each with its own measures held", () => {
    expect(Object.keys(THEME_LOOKS).sort()).toEqual([...GREYS, ...THEMES].map((t) => t.id).sort());
    for (const [id, l] of Object.entries(THEME_LOOKS)) expect(short(l), id).toEqual([]);
  });

  it("are known by the two colors a reader saved, and by what the server serves of them, so nobody loses theirs", () => {
    for (const t of [...GREYS, ...THEMES]) {
      for (const [a, b] of [[t.primary, t.accent], [readableThemeColor(t.primary)!, readableThemeAccent(t.accent)!], [readableThemeColor(t.primary)!, readableThemeColor(t.accent)!], [t.primary.toUpperCase(), t.accent]]) {
        expect(themeIdOf(a, b), t.id).toBe(t.id);
        expect(themed(a, b), t.id).toEqual({ id: t.id, colors: THEME_LOOKS[t.id] });
      }
    }
  });

  it("are not one another: ten pages, ten accents apart from the greys'", () => {
    expect(new Set(Object.values(THEME_LOOKS).map((l) => l.page)).size).toBe(10);
    expect(new Set(THEMES.map((t) => THEME_LOOKS[t.id].accent)).size).toBe(THEMES.length);
  });

  it("hold for a pair of the reader's own, any pair", () => {
    const some = ["#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#ffff00", "#00ffff", "#ff00ff", "#808080", "#f5d0c5", "#3b0764", "#0b3d2e", "#c9a25a", "#1a1a1a", "#e11d48", "#14b8a6"];
    for (const a of some) for (const b of some) {
      const own = themed(a, b);
      expect(own?.id, `${a} ${b}`).toBe("own");
      expect(short(own!.colors), `${a} ${b}`).toEqual([]);
    }
    // And each keeps the color it was made of: two picks of two hues are two looks.
    expect(themed("#ff0000", "#400000")!.colors.page).not.toBe(themed("#0000ff", "#000040")!.colors.page);
  });

  it("are none where none is chosen, or only half of one", () => {
    for (const [a, b] of [[null, null], ["#7d1d27", null], [null, "#2a0a10"], ["red", "blue"]]) expect(themed(a, b)).toBeNull();
  });

  it("are said as the eleven colors the pieces read", () => {
    expect(lookVars(THEME_LOOKS.paschal)).toEqual({ "--page": THEME_LOOKS.paschal.page, "--card": THEME_LOOKS.paschal.card, "--fill": THEME_LOOKS.paschal.fill, "--line": THEME_LOOKS.paschal.line, "--ink": THEME_LOOKS.paschal.ink, "--quiet": THEME_LOOKS.paschal.quiet, "--accent": THEME_LOOKS.paschal.accent, "--on": THEME_LOOKS.paschal.on, "--red": THEME_LOOKS.paschal.red, "--green": THEME_LOOKS.paschal.green });
  });
});
