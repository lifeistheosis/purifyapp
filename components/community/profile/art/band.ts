// The band at a profile's top, and the hem that closes it (N41): which cloth a stored color is, in which threads, and how one
// repeat of it is laid over its box. No picture file: the app carries no more for it.

import { clothTile, type ClothId } from "@/components/community/profile/art/cloths";
import { hemTile, type HemId } from "@/components/community/profile/art/hems";
import { n, step, tonesOf, type Tile, type Tones } from "@/components/community/profile/art/ornament";
import { BANNER_COLORS, GREYS, THEMES, normalizeHex, readableThemeColor, type Cosmetics } from "@/lib/profile/cosmetics";
import { themeLook, type ThemeId } from "@/lib/profile/look";
import { oklchOf, rgbOfHex } from "@/lib/ui/goldTone";

/** A cloth, a hem, a light or a scene as it is laid: one repeat, and the ground under it. */
export type Woven = Tile & {
  ground?: string;
  /** The paint its threads are shown in, where they are lit: a gradient named `~p`. */
  paint?: string;
  /** The looks it is drawn for, where one drawing does not serve them all: the stylesheet shows the one and hides the other. */
  looks?: "dark" | "light";
};

/**
 * One repeat laid over its whole box, as the inside of an svg: from the middle of the box's foot, so that a cloth always has
 * a whole row of itself on the hem it hangs from, or from the middle of its top.
 *
 * Drawn in the page itself and never as a picture in the style: each such picture is a page of its own to the browser, and a
 * dressed profile opened nine of them under the tap (N47). `name`: the drawing's own in the page, since two cards can stand
 * there at once, and a pattern in a card that is hidden would paint nothing in the other.
 */
export function laid(t: Woven, name: string, from: "foot" | "top" = "foot"): string {
  const foot = from === "foot";
  const box = `x="-50%" y="${foot ? "-100%" : "0"}" width="100%" height="100%"`;
  const repeat = `<pattern id="~" patternUnits="userSpaceOnUse" x="${n(-t.w / 2)}" y="${foot ? -t.h : 0}" width="${t.w}" height="${t.h}">${t.draw}</pattern>`;
  const shown = t.paint ? `${t.paint}<mask id="~m" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="url(#~)"/></mask><rect ${box} fill="url(#~p)" mask="url(#~m)"/>` : `<rect ${box} fill="url(#~)"/>`;
  return `<svg x="50%" y="${foot ? "100%" : "0"}" overflow="visible">${repeat}${shown}</svg>`.replaceAll("~", name);
}

const GOLD = "#e2c27c";

type Kind = { cloth: ClothId; hem: HemId; own?: Partial<Tones> };
const KINDS: Record<string, Kind> = {
  gold: { cloth: "roundels", hem: "jewels", own: { thread: "#f0d9a0" } },
  paschal: { cloth: "pomegranate", hem: "eggs", own: { thread: GOLD } },
  theotokos: { cloth: "vault", hem: "flowers", own: { thread: GOLD } },
  pentecost: { cloth: "vine", hem: "leaves", own: { thread: GOLD } },
  lenten: { cloth: "lozenge", hem: "flames" },
  holyweek: { cloth: "thorns", hem: "plain" },
  theophany: { cloth: "waves", hem: "running" },
  night: { cloth: "crosses", hem: "crosslets" },
  smoke: { cloth: "curls", hem: "twist" },
  stone: { cloth: "floor", hem: "key" },
  silver: { cloth: "scales", hem: "beads" },
};
const OWN: Kind = { cloth: "tracery", hem: "plain" };
/** Each color Purify offers, as it is stored and as the server deepens a theme's. A theme is woven in its banner's cloth. */
const KIND_OF = new Map<string, Kind>();
const SAME: Partial<Record<ThemeId, string>> = { gilded: "gold", vespers: "lenten" };
for (const c of BANNER_COLORS) KIND_OF.set(c.hex, KINDS[c.id]);
for (const t of [...GREYS, ...THEMES]) for (const hex of [t.primary, readableThemeColor(t.primary)]) if (hex && !KIND_OF.has(hex)) KIND_OF.set(hex, KINDS[SAME[t.id] ?? t.id]);
const kindOf = (hex: string) => KIND_OF.get(hex) ?? OWN;

/** The threads of a cloth; on a pale ground they are darker than it, not lighter. */
function tonesFor(hex: string, own?: Partial<Tones>): Tones {
  if (oklchOf(rgbOfHex(hex)!).L < 0.76) return tonesOf(hex, own);
  return { ground: hex, shape: step(hex, -0.05), line: step(hex, -0.16), thread: step(hex, -0.42), ...own };
}

const kept = new Map<string, Woven>();
const once = (key: string, make: () => Woven) => {
  let w = kept.get(key);
  if (!w) kept.set(key, (w = make()));
  return w;
};

const clothOf = (hex: string) => once(`c${hex}`, () => ({ ...clothTile(kindOf(hex).cloth, tonesFor(hex, kindOf(hex).own)), ground: hex }));
/** Gold leaf on a hem's threads, for a dark look and for a light one. */
const GILT = { dark: { line: "#c9a25a", thread: "#fbe9bd" }, light: { line: "#b98834", thread: "#8a611c" } } as const;
function hemOf(hex: string, kind: Kind, gilded: boolean): Woven {
  return once(`h${hex}${kind.hem}${gilded}`, () => {
    const pale = oklchOf(rgbOfHex(hex)!).L >= 0.76;
    const ground = step(hex, -0.09, 0.9);
    const tones = pale ? { ...tonesFor(hex), line: step(hex, -0.3) } : { ...tonesOf(ground, kind.own), line: step(hex, 0.12) };
    return { ...hemTile(kind.hem, gilded ? { ...tones, ...GILT.dark } : tones), ground };
  });
}

/**
 * The moving banners are the same cloth in another light: its own threads, lit. Gold leaf turns them gold, Aurora green and
 * violet, Dome light whitens them from above, Candle glow warms them from the hem up. The threads alone, in that paint, lie
 * over the cloth thread on thread; nothing shines past them, so no light is pooled on the band.
 */
type Lit = "shimmer" | "aurora" | "rays" | "glow";
/** The paint of each, for threads on a deep cloth and on a pale one, and the way it runs: across, over so many repeats of the
    cloth and then again, or up from the hem, or down to it. */
const PAINT: Record<Lit, { deep: readonly string[]; pale: readonly string[]; way: number | "up" | "down" }> = {
  shimmer: { deep: ["#d9ab55", "#fdeec2", "#d9ab55"], pale: ["#8a611c", "#b98834", "#8a611c"], way: 3 },
  aurora: { deep: ["#6fe6bd", "#74c8f2", "#b596ff", "#f0a6e2", "#6fe6bd"], pale: ["#0f7a5a", "#1c6694", "#5b3fb8", "#8d3a86", "#0f7a5a"], way: 5 },
  rays: { deep: ["#ffffff", "#ffffffb0", "#ffffff00"], pale: ["#3c3f46", "#3c3f46b0", "#3c3f4600"], way: "down" },
  glow: { deep: ["#ffc069", "#ffc069a0", "#ffc06900"], pale: ["#9a4f00", "#9a4f00a0", "#9a4f0000"], way: "up" },
};
/** The height the light from above or below runs over: the band's own on a phone. */
const FALL = 168;
function litTile(cloth: ClothId, light: Lit, pale: boolean, turned: boolean): Woven {
  const t = clothTile(cloth, { ground: "#000", shape: "#ffffff2e", line: "#fff", thread: "#fff" });
  const { deep, pale: dark, way } = PAINT[light];
  const colors = pale ? dark : deep;
  // Turned: the same colors half a length on, so that one fading through the other changes the hue of each thread.
  const stops = (turned ? [...colors.slice(colors.length >> 1, -1), ...colors.slice(0, (colors.length >> 1) + 1)] : colors).map((c, i, all) => {
    const [, hex, a] = /^(#.{6})(..)?$/.exec(c)!;
    return `<stop offset="${i / (all.length - 1)}" stop-color="${hex}"${a ? ` stop-opacity="${(parseInt(a, 16) / 255).toFixed(2)}"` : ""}/>`;
  });
  const half = typeof way === "number" ? (t.w * way) / 2 : 0;
  const run = half ? `x1="${n(-half)}" y1="0" x2="${n(half)}" y2="0" spreadMethod="repeat"` : way === "up" ? `x1="0" y1="0" x2="0" y2="${-FALL}"` : `x1="0" y1="${-FALL}" x2="0" y2="0"`;
  return { ...t, paint: `<linearGradient id="~p" gradientUnits="userSpaceOnUse" ${run}>${stops.join("")}</linearGradient>` };
}
const isLit = (m: string | null | undefined): m is Lit => m === "shimmer" || m === "aurora" || m === "rays" || m === "glow";
function litOf(hex: string | null, light: Lit, turned = false): readonly Woven[] {
  if (hex) return [once(`l${hex}${light}${turned}`, () => litTile(kindOf(hex).cloth, light, oklchOf(rgbOfHex(hex)!).L >= 0.76, turned))];
  return [
    once(`l${light}${turned}`, () => ({ ...litTile(OWN.cloth, light, false, turned), looks: "dark" })),
    once(`d${light}${turned}`, () => ({ ...litTile(OWN.cloth, light, true, turned), looks: "light" })),
  ];
}

/** No color chosen: the plain tracery on the look's own fill, its threads light on a dark look and dark on a light one (profile.css). */
const PLAIN_TONES: Tones = { ground: "none", shape: "var(--w-shape)", line: "var(--w-line)", thread: "var(--w-thread)" };
const PLAIN: { cloth: Woven; hem: readonly Woven[]; gilt: readonly Woven[] } = {
  cloth: clothTile("tracery", PLAIN_TONES),
  hem: [hemTile("plain", PLAIN_TONES)],
  gilt: [{ ...hemTile("plain", { ...PLAIN_TONES, ...GILT.dark }), looks: "dark" }, { ...hemTile("plain", { ...PLAIN_TONES, ...GILT.light }), looks: "light" }],
};

export type Band = {
  /** Null: the plain cloth, which the stylesheet lays on the look's own colors. */
  color: string | null;
  cloth: Woven;
  /** One drawing, or one for the dark looks and one for the light. */
  hem: readonly Woven[];
  /** The cloth's threads in the light of the moving banner, and the same half a length on for the one that changes as it comes. */
  lit: { light: Lit; rest: readonly Woven[]; turn: readonly Woven[] | null } | null;
  /** The ground of a framed face: deep, whatever the look, since the frames are drawn in light. */
  deep: string;
};

/** What a profile's band is made of. A banner has its own cloth; a theme alone wears its own; the hem is the theme's, where there is one. */
export function bandOf(c: Pick<Cosmetics, "bannerColor" | "themePrimary" | "themeAccent" | "bannerMotion">): Band {
  const own = normalizeHex(c.bannerColor);
  const theme = themeLook(c) ? normalizeHex(c.themePrimary) : null;
  const color = own ?? theme;
  const light = isLit(c.bannerMotion) ? c.bannerMotion : null;
  const gilds = light === "shimmer";
  const edge = theme ?? color;
  return {
    color,
    cloth: color ? clothOf(color) : PLAIN.cloth,
    hem: edge ? [hemOf(edge, kindOf(edge), gilds)] : gilds ? PLAIN.gilt : PLAIN.hem,
    lit: light ? { light, rest: litOf(color, light), turn: light === "aurora" ? litOf(color, light, true) : null } : null,
    deep: color ? step(color, Math.min(-0.06, 0.24 - oklchOf(rgbOfHex(color)!).L), 0.9) : "var(--shade)",
  };
}
