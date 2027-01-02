// The band at a profile's top, and the hem that closes it, as the stylesheet takes them (N41): which cloth a stored color is,
// in which threads, and both as small pictures in text, drawn once and kept. No picture file: the app carries no more for it.

import { clothTile, type ClothId } from "@/components/community/profile/art/cloths";
import { HEM, hemTile, type HemId } from "@/components/community/profile/art/hems";
import { step, tonesOf, type Tile, type Tones } from "@/components/community/profile/art/ornament";
import { BANNER_COLORS, GREYS, THEMES, normalizeHex, readableThemeColor, type Cosmetics } from "@/lib/profile/cosmetics";
import { themeLook, type ThemeId } from "@/lib/profile/look";
import { oklchOf, rgbOfHex } from "@/lib/ui/goldTone";

/** A cloth, a hem or a scene as a style: its ground, its drawing, and how large one repeat is. */
export type Woven = { backgroundColor?: string; backgroundImage: string; backgroundSize: string };

const GOLD = "#e2c27c";
const SVG = "xmlns='http://www.w3.org/2000/svg'";
export const pictureOf = (t: Tile) => `url("data:image/svg+xml,${encodeURIComponent(`<svg ${SVG} width='${t.w}' height='${t.h}' viewBox='0 0 ${t.w} ${t.h}'>${t.draw}</svg>`)}")`;
export const wovenOf = (t: Tile, ground?: string): Woven => ({ ...(ground ? { backgroundColor: ground } : {}), backgroundImage: pictureOf(t), backgroundSize: `${t.w}px ${t.h}px` });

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

const clothOf = (hex: string) => once(`c${hex}`, () => wovenOf(clothTile(kindOf(hex).cloth, tonesFor(hex, kindOf(hex).own)), hex));
function hemOf(hex: string, kind: Kind, gilded: boolean): Woven {
  return once(`h${hex}${kind.hem}${gilded}`, () => {
    const pale = oklchOf(rgbOfHex(hex)!).L >= 0.76;
    const ground = step(hex, -0.09, 0.9);
    const tones = pale ? { ...tonesFor(hex), line: step(hex, -0.3) } : { ...tonesOf(ground, kind.own), line: step(hex, 0.12) };
    return wovenOf(hemTile(kind.hem, gilded ? { ...tones, line: "#c9a25a", thread: "#fbe9bd" } : tones), ground);
  });
}

/**
 * The moving banners are the same cloth in another light: its own threads, lit. Gold leaf turns them gold, Aurora green and
 * violet, Dome light whitens them from above, Candle glow warms them from the hem up. One picture of the threads alone, laid
 * over the cloth thread on thread; nothing shines past them, so no light is pooled on the band.
 */
type Lit = "shimmer" | "aurora" | "rays" | "glow";
/** The paint of each, for threads on a deep cloth and on a pale one, the way it runs, and over how many repeats: an odd
    number across, so that the middle of the picture is the middle of one repeat, as the cloth's own is. */
const PAINT: Record<Lit, { deep: readonly string[]; pale: readonly string[]; way: "across" | "up" | "down"; wide: number; tall: number }> = {
  shimmer: { deep: ["#d9ab55", "#fdeec2", "#d9ab55"], pale: ["#8a611c", "#b98834", "#8a611c"], way: "across", wide: 3, tall: 1 },
  aurora: { deep: ["#6fe6bd", "#74c8f2", "#b596ff", "#f0a6e2", "#6fe6bd"], pale: ["#0f7a5a", "#1c6694", "#5b3fb8", "#8d3a86", "#0f7a5a"], way: "across", wide: 5, tall: 1 },
  rays: { deep: ["#ffffff", "#ffffffb0", "#ffffff00"], pale: ["#3c3f46", "#3c3f46b0", "#3c3f4600"], way: "down", wide: 1, tall: 4 },
  glow: { deep: ["#ffc069", "#ffc069a0", "#ffc06900"], pale: ["#9a4f00", "#9a4f00a0", "#9a4f0000"], way: "up", wide: 1, tall: 4 },
};
/** The height the light from above or below runs over: the band's own on a phone. */
const FALL = 168;
function litTile(cloth: ClothId, light: Lit, pale: boolean, turned: boolean): Tile {
  const t = clothTile(cloth, { ground: "#000", shape: "#ffffff2e", line: "#fff", thread: "#fff" });
  const { deep, pale: dark, way, wide, tall } = PAINT[light];
  const down = tall === 1 ? 1 : Math.ceil(216 / t.h);
  const w = t.w * wide, h = t.h * down;
  const colors = pale ? dark : deep;
  // Turned: the same colors half a length on, so that one fading through the other changes the hue of each thread.
  const stops = (turned ? [...colors.slice(colors.length >> 1, -1), ...colors.slice(0, (colors.length >> 1) + 1)] : colors).map((c, i, all) => {
    const [, hex, a] = /^(#.{6})(..)?$/.exec(c)!;
    return `<stop offset='${i / (all.length - 1)}' stop-color='${hex}'${a ? ` stop-opacity='${parseInt(a, 16) / 255}'` : ""}/>`;
  });
  const run = way === "across" ? `x1='0' y1='0' x2='${w}' y2='0'` : way === "up" ? `x1='0' y1='${h}' x2='0' y2='${h - FALL}'` : `x1='0' y1='${h - FALL}' x2='0' y2='${h}'`;
  const laid = Array.from({ length: wide * down }, (_, i) => (i ? `<use href='#t' x='${(i % wide) * t.w}' y='${Math.floor(i / wide) * t.h}'/>` : `<g id='t'>${t.draw}</g>`)).join("");
  return { w, h, draw: `<linearGradient id='p' gradientUnits='userSpaceOnUse' ${run}>${stops.join("")}</linearGradient><mask id='m' maskUnits='userSpaceOnUse' x='0' y='0' width='${w}' height='${h}'>${laid}</mask><rect width='${w}' height='${h}' fill='url(#p)' mask='url(#m)'/>` };
}
const isLit = (m: string | null | undefined): m is Lit => m === "shimmer" || m === "aurora" || m === "rays" || m === "glow";
function litOf(hex: string | null, light: Lit, turned = false): Record<string, string> | Woven {
  if (hex) return once(`l${hex}${light}${turned}`, () => wovenOf(litTile(kindOf(hex).cloth, light, oklchOf(rgbOfHex(hex)!).L >= 0.76, turned)));
  const on = once(`l${light}${turned}`, () => wovenOf(litTile(OWN.cloth, light, false, turned)));
  return { "--w-light": on.backgroundImage, "--w-shade": once(`d${light}${turned}`, () => wovenOf(litTile(OWN.cloth, light, true, turned))).backgroundImage, backgroundSize: on.backgroundSize };
}

/** No color chosen: the plain tracery, drawn in light for the dark looks and in shade for the light ones, on the look's own fill. */
const plain = (rgb: string, a: readonly [number, number, number]): Tones => ({ ground: "none", shape: `rgba(${rgb},${a[0]})`, line: `rgba(${rgb},${a[1]})`, thread: `rgba(${rgb},${a[2]})` });
const LIGHT = plain("255,255,255", [0.05, 0.12, 0.5]);
const SHADE = plain("0,0,0", [0.045, 0.12, 0.42]);
const PLAIN = {
  cloth: { "--w-light": pictureOf(clothTile("tracery", LIGHT)), "--w-shade": pictureOf(clothTile("tracery", SHADE)), backgroundSize: "72px 72px" },
  hem: { "--w-light": pictureOf(hemTile("plain", LIGHT)), "--w-shade": pictureOf(hemTile("plain", SHADE)), backgroundSize: `22px ${HEM}px` },
  gilt: { "--w-light": pictureOf(hemTile("plain", { ...LIGHT, line: "#c9a25a", thread: "#fbe9bd" })), "--w-shade": pictureOf(hemTile("plain", { ...SHADE, line: "#b98834", thread: "#8a611c" })), backgroundSize: `22px ${HEM}px` },
} as const;

export type Band = {
  /** Null: the plain cloth, which the stylesheet lays on the look's own colors. */
  color: string | null;
  cloth: Record<string, string> | Woven;
  hem: Record<string, string> | Woven;
  /** The cloth's threads in the light of the moving banner, and the same half a length on for the one that changes as it comes. */
  lit: { light: Lit; rest: Record<string, string> | Woven; turn: Record<string, string> | Woven | null } | null;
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
    hem: edge ? hemOf(edge, kindOf(edge), gilds) : gilds ? PLAIN.gilt : PLAIN.hem,
    lit: light ? { light, rest: litOf(color, light), turn: light === "aurora" ? litOf(color, light, true) : null } : null,
    deep: color ? step(color, Math.min(-0.06, 0.24 - oklchOf(rgbOfHex(color)!).L), 0.9) : "var(--shade)",
  };
}
