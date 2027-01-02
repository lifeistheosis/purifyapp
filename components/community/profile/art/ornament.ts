// What the profile's cloths and hems are drawn with (N41): plain shapes as the text of a small picture, and the threads one
// color gives. Geometry and color only, nothing of the page.

import { oklchOf, rgbOfHex, rgbOfOklch } from "@/lib/ui/goldTone";

/** What one cloth is woven in: its ground, the woven shape, the fine line, and the one bright thread. */
export type Tones = { ground: string; shape: string; line: string; thread: string };

/** One repeat of a drawing. Where a part of it has a name of its own, `~` stands for the drawing's name in the page (band.ts, `laid`). */
export type Tile = { w: number; h: number; draw: string };

export const TAU = Math.PI * 2;
export const n = (v: number): string => {
  const s = (Math.round(v * 10) / 10).toString();
  return s === "-0" ? "0" : s.replace(/^(-?)0\./, "$1.");
};
export const P = (x: number, y: number) => `${n(x)} ${n(y)}`;
/** The point `r` from a centre, `turn` of the way round from straight up. */
export const at = (cx: number, cy: number, r: number, turn: number) => ({ x: cx + r * Math.sin(turn * TAU), y: cy - r * Math.cos(turn * TAU) });

export const ring = (x: number, y: number, r: number, look: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${look}/>`;
export const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
export const stroke = (d: string, color: string, w: number, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}"${more}/>`;
/** A row of pearls along a line: round dots, `gap` from one to the next. */
export const pearls = (gap: number) => ` stroke-linecap="round" stroke-dasharray="0 ${Math.round(gap * 1000) / 1000}"`;
/** A circle as a path, so that pearls can run round it. */
export const round = (x: number, y: number, r: number) => `M${P(x, y - r)}a${n(r)} ${n(r)} 0 1 1-.01 0z`;
/** Pearls round a circle, `count` of them, none cut. */
export const crown = (x: number, y: number, r: number, count: number, size: number, color: string) => stroke(round(x, y, r), color, size, pearls((TAU * r) / count));

/** A cross of equal arms, each wider at its end: the cross of the vestments. */
export const cross = (x: number, y: number, r: number, neck: number, end: number) => {
  const arm = [0, 0.25, 0.5, 0.75].map((t) => {
    const s = Math.sin(t * TAU), c = Math.cos(t * TAU);
    const p = (u: number, v: number) => P(x + u * c + v * s, y + u * s - v * c);
    return `${t === 0 ? "M" : "L"}${p(-neck, neck)}L${p(-end, r)}L${p(end, r)}L${p(neck, neck)}`;
  });
  return `${arm.join("")}z`;
};

/** One petal or leaf from `r0` to `r1`, `w` at its widest, pointing `turn` of the way round. `fat`: how far along it is widest. */
export const petal = (x: number, y: number, r0: number, r1: number, w: number, turn: number, fat = 0.55) => {
  const a = at(x, y, r0, turn), b = at(x, y, r1, turn), m = at(x, y, r0 + (r1 - r0) * fat, turn);
  const ox = Math.cos(turn * TAU) * w, oy = Math.sin(turn * TAU) * w;
  return `M${P(a.x, a.y)}Q${P(m.x + ox, m.y + oy)} ${P(b.x, b.y)}Q${P(m.x - ox, m.y - oy)} ${P(a.x, a.y)}z`;
};
export const petals = (x: number, y: number, r0: number, r1: number, w: number, count: number, from = 0, fat = 0.55) => Array.from({ length: count }, (_, i) => petal(x, y, r0, r1, w, from + i / count, fat)).join("");

/** The same drawing at a tile's four corners, so that it is whole where four tiles meet. */
export const corners = (w: number, h: number, draw: (x: number, y: number) => string) => [[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => draw(x, y)).join("");

const toHex = (rgb: readonly number[]) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
/** The same hue, so much lighter or darker, and with so much of its color. */
export function step(hex: string, dL: number, chroma = 1): string {
  const c = oklchOf(rgbOfHex(hex) ?? [0, 0, 0]);
  return toHex(rgbOfOklch({ L: Math.max(0, Math.min(1, c.L + dL)), C: c.C * chroma, h: c.h }));
}

/** The threads of one color: the shape a step lighter, the line two, and the bright thread the same hue, pale. */
export function tonesOf(ground: string, own: Partial<Tones> = {}): Tones {
  return { ground, shape: step(ground, 0.055), line: step(ground, 0.15), thread: step(ground, 0.42, 0.55), ...own };
}
