// A profile's theme as a whole look of its own (N41): the same eleven colors every look of the app has (app/looks.css), so
// that a themed profile is drawn by the same pieces as the rest. What a reader has chosen is kept as it always was, two
// colors in the database (lib/profile/cosmetics.ts): the ten that Purify offers are known by those two and wear a look set
// by hand; a pair of the reader's own gives the hue, and the steps of light are worked out. Every look holds the measures of
// docs/plans/update-notes/system/system.md: lib/profile/__tests__/look.test.ts.

import { GREYS, THEMES, normalizeHex, readableThemeAccent, readableThemeColor, type Cosmetics } from "@/lib/profile/cosmetics";
import { oklchOf, rgbOfHex, rgbOfOklch } from "@/lib/ui/goldTone";

export type LookColors = { page: string; card: string; fill: string; line: string; ink: string; quiet: string; accent: string; on: string; red: string; green: string };
export type ThemeId = (typeof GREYS)[number]["id"] | (typeof THEMES)[number]["id"];

const hexOf = (L: number, C: number, h: number) => `#${rgbOfOklch({ L, C, h }).map((v) => v.toString(16).padStart(2, "0")).join("")}`;

/** One hue as a look: a deep page, the card, the fill and the line each a step lighter, and words that keep a breath of it. */
function lookOf(h: number, C: number, L: number, accent: string): LookColors {
  const light = L > 0.3;
  return {
    page: hexOf(L, C, h),
    card: hexOf(L + (L < 0.19 ? 0.06 : 0.05), C * 1.06, h),
    fill: hexOf(L + 0.1, C * 1.08, h),
    line: hexOf(L + 0.155, C * 1.08, h),
    ink: hexOf(0.975, Math.min(C * 0.16, 0.012), h),
    quiet: hexOf(light ? 0.84 : 0.8, Math.min(C * 0.55, 0.035), h),
    accent,
    on: hexOf(L - 0.03, C * 0.8, h),
    red: light ? "#ffb1a8" : "#ff9a8f",
    green: light ? "#9be8bf" : "#86dcae",
  };
}

/** The ten, by the name a reader picks. The greys have no hue; the Church's six are deep, and gold is their bright thread. */
export const THEME_LOOKS: Record<ThemeId, LookColors> = {
  night: lookOf(286, 0.004, 0.15, "#ffffff"),
  smoke: lookOf(286, 0.006, 0.205, "#f2f2f4"),
  stone: lookOf(286, 0.006, 0.262, "#e8e8ec"),
  silver: lookOf(286, 0.007, 0.325, "#e3e3e9"),
  gilded: lookOf(80, 0.038, 0.235, "#ecd08f"),
  paschal: lookOf(18, 0.082, 0.245, "#f0cf96"),
  theotokos: lookOf(262, 0.075, 0.235, "#ecd39a"),
  vespers: lookOf(312, 0.06, 0.232, "#e3cdf2"),
  pentecost: lookOf(150, 0.045, 0.235, "#e6d595"),
  theophany: lookOf(232, 0.028, 0.275, "#cfe8f4"),
};

/** The two stored colors of each, as they were saved and as the server deepens them for older apps. */
const KNOWN = new Map<string, ThemeId>();
for (const t of [...GREYS, ...THEMES]) {
  for (const a of [t.primary, readableThemeColor(t.primary)]) for (const b of [t.accent, readableThemeColor(t.accent), readableThemeAccent(t.accent)]) KNOWN.set(`${a} ${b}`, t.id);
}

/** Which of the ten a saved pair is, or null for a pair of the reader's own. */
export function themeIdOf(primary: unknown, accent: unknown): ThemeId | null {
  return KNOWN.get(`${normalizeHex(primary)} ${normalizeHex(accent)}`) ?? null;
}

const OWN = new Map<string, LookColors>();

/** The look a profile wears, or null where none is chosen: it then wears the reader's own, like every other page. */
export function themeLook(c: Pick<Cosmetics, "themePrimary" | "themeAccent">): { id: ThemeId | "own"; colors: LookColors } | null {
  const a = normalizeHex(c.themePrimary);
  const b = normalizeHex(c.themeAccent);
  if (!a || !b) return null;
  const id = themeIdOf(a, b);
  if (id) return { id, colors: THEME_LOOKS[id] };
  const key = `${a} ${b}`;
  let own = OWN.get(key);
  if (!own) {
    const top = oklchOf(rgbOfHex(a)!);
    const foot = oklchOf(rgbOfHex(b)!);
    // The foot is the page where it has a color of its own; a black or a white one takes the top's hue.
    const base = foot.C >= 0.02 ? foot : top;
    const C = Math.min(0.07, Math.max(base.C * 0.55, base.C < 0.012 ? 0 : 0.02));
    const L = Math.min(0.285, Math.max(0.17, foot.L));
    const accent = top.C < 0.012 ? "#f2f2f4" : hexOf(0.88, Math.min(0.075, top.C * 0.7), top.h);
    own = lookOf(base.h, C, L, accent);
    OWN.set(key, own);
  }
  return { id: "own", colors: own };
}

/** A look's colors as the names the pieces read. */
export const lookVars = (l: LookColors): Record<string, string> => Object.fromEntries(Object.entries(l).map(([k, v]) => [`--${k}`, v]));
