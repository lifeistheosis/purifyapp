// Pictures made of figures (Purify Wrapped, N85): a church is its walls, its roofs and its door, each an outline in the box
// of 360 by 440 points, laid in a marble of its own. What lies behind a figure is cut away round it, so its rows follow
// the figure's own line, as the ground of an old floor does.

import { PART, partOf } from "./flight";
import { BOX, lineLayers, MARBLE, sheet, type Ink, type Layer } from "./shapes";

/** A place in the box: what stands over the stones stands there. */
export type Rect = { x: number; y: number; w: number; h: number };

export type Figure = {
  /** An outline, as an SVG path. Filled, or with `line` drawn as a line that broad. */
  d?: string;
  line?: number;
  /** Or letters, which stand on `base` with their middle at `cx`. */
  letters?: { text: string; cx: number; base: number; size: number; weight?: number };
  tones?: readonly [number, number];
  grain?: number;
  part?: number;
  /** The joint kept open round it in what lies behind it. */
  gap?: number;
  /** A line that ends where it ends, not half its breadth further. */
  blunt?: boolean;
  /** Nothing is laid here: an icon or a cross stands in this place, whole, and the stones keep round it. */
  hole?: boolean;
  edgeRows?: number;
};

function ink(c: Ink, f: Figure, family: string, grow: number): void {
  c.lineJoin = "round";
  if (f.letters) {
    const { text, cx, base, size, weight = 850 } = f.letters;
    c.font = `${weight} ${size}px ${family}`;
    c.textAlign = "center";
    c.fillText(text, cx, base);
    if (!grow) return;
    c.lineWidth = grow * 2;
    c.strokeText(text, cx, base);
    return;
  }
  const path = new Path2D(f.d);
  c.lineCap = f.blunt ? "butt" : "round";
  if (f.line) {
    c.lineWidth = f.line + grow * 2;
    c.stroke(path);
    return;
  }
  c.fill(path);
  if (!grow) return;
  c.lineWidth = grow * 2;
  c.stroke(path);
}

/** Where a figure lies in the box, found by drawing it small. */
function areaOf(f: Figure, family: string): readonly [number, number, number, number] {
  const q = 0.25;
  const cols = BOX.w * q + 2;
  const rows = BOX.h * q + 2;
  const c = sheet(cols, rows);
  c.scale(q, q);
  c.fillStyle = c.strokeStyle = "#fff";
  ink(c, f, family, 0);
  const pixels = c.getImageData(0, 0, cols, rows).data;
  let x0 = cols;
  let x1 = 0;
  let y0 = rows;
  let y1 = 0;
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < cols; i++)
      if (pixels[(r * cols + i) * 4 + 3] > 8) {
        if (i < x0) x0 = i;
        if (i > x1) x1 = i;
        if (r < y0) y0 = r;
        if (r > y1) y1 = r;
      }
  if (x1 < x0) return [0, 0, 4, 4];
  return [x0 / q - 5, y0 / q - 5, (x1 - x0 + 1) / q + 10, (y1 - y0 + 1) / q + 10];
}

/** The figures from the back to the front, each cut away where another stands before it. */
export function composed(figures: readonly Figure[], family: string): Layer[] {
  return figures.flatMap((f, i): Layer[] => {
    if (f.hole) return [];
    const own = { tones: f.tones, grain: f.grain, part: f.part, edgeRows: f.edgeRows };
    // Letters are laid one by one: that is quicker, and nothing ever stands before them.
    if (f.letters) return lineLayers(f.letters.text, { ...f.letters, family }).map((l) => ({ ...l, ...own, tones: f.tones ?? MARBLE.white }));
    return [
      {
        ...own,
        area: areaOf(f, family),
        draw: (c) => {
          ink(c, f, family, 0);
          c.globalCompositeOperation = "destination-out";
          for (const over of figures.slice(i + 1)) ink(c, over, family, over.gap ?? 2.2);
        },
      },
    ];
  });
}

/** The cross of Purify's own mark, 177 wide and 311 high. It is never laid in stones: it stands over them, in one piece. */
export const CROSS = { w: 177, h: 311, d: "M73 0H104V32H136V64H104V96H177V128H104V228.200L136 244V279L104 263.200V311H73V247.800L41 232V197L73 212.800V128H0V96H73V64H41V32H73Z" } as const;

/** The place of a cross `high` points high, its middle at `cx` and its head at `top`. */
export const crossAt = (cx: number, top: number, high: number): Rect => ({ x: cx - (high * CROSS.w) / CROSS.h / 2, y: top, w: (high * CROSS.w) / CROSS.h, h: high });

/** Its outline there, for the stones to keep away from. */
export function crossHole(at: Rect, gap: number): Figure {
  const k = at.h / CROSS.h;
  const d = CROSS.d.replace(/([MLHV])([\d.]+)(?: ([\d.]+))?/g, (_, letter: string, a: string, b?: string) => {
    const x = (v: string) => r2(at.x + Number(v) * k);
    const y = (v: string) => r2(at.y + Number(v) * k);
    return letter + (letter === "H" ? x(a) : letter === "V" ? y(a) : `${x(a)} ${y(b!)}`);
  });
  return { d, hole: true, gap };
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Outlines that come back in many pictures. */
export const round = (x: number, y: number, r: number): string => `M${r2(x - r)} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
export const box = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h${-w}Z`;
/** A box that is turned about its middle. */
export function turned(x: number, y: number, w: number, h: number, a: number): string {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (dx: number, dy: number) => `${r2(x + dx * c - dy * s)} ${r2(y + dx * s + dy * c)}`;
  return `M${at(-w / 2, -h / 2)}L${at(w / 2, -h / 2)}L${at(w / 2, h / 2)}L${at(-w / 2, h / 2)}Z`;
}
/** An arch: a door, a window, a niche. `x` is its middle, `y` its foot. */
export const arch = (x: number, y: number, w: number, h: number): string => `M${x - w / 2} ${y}V${y - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z`;
/** A flame: its foot at (x, y), `h` high. */
export function flame(x: number, y: number, h: number): string {
  const w = h * 0.3;
  const at = (dx: number, dy: number) => `${r2(x + dx * w)} ${r2(y - dy * h)}`;
  return `M${at(0.12, 1)}C${at(0.5, 0.72)} ${at(1, 0.55)} ${at(1, 0.3)}C${at(1, 0.1)} ${at(0.55, 0)} ${at(0, 0)}C${at(-0.55, 0)} ${at(-1, 0.1)} ${at(-1, 0.3)}C${at(-1, 0.55)} ${at(-0.2, 0.66)} ${at(0.12, 1)}Z`;
}

/** A flame is white with a paler heart, and it lives. It stands a little before its ground, since it moves over it. */
export const lit = (x: number, y: number, h: number, which = 0): Figure[] => [
  { d: flame(x, y, h), part: partOf(PART.flame, which), gap: 3, grain: h < 90 ? 0.84 : 1 },
  ...(h > 60 ? [{ d: flame(x, y - h * 0.06, h * 0.5), tones: MARBLE.pale, part: partOf(PART.flame, which), gap: 1 }] : []),
];
