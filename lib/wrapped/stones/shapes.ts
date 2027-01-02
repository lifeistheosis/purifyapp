// From a drawing to stones (Purify Wrapped, N85).
//
// A picture is drawn in a box of 360 by 440 points, in one or more layers: the walls of a church in white stones, its
// roof in grey ones. Each layer is drawn on a small canvas nobody sees, and laid by ./lay.ts. So no picture is a file:
// the apps carry the few lines that draw it, and nothing else (they have no room to spare).

import { lay, together, type Laid, type Mask } from "./lay";

export type Ink = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** The box every picture is drawn in. */
export const BOX = { w: 360, h: 440 } as const;

/** The marbles: how white the stones of a layer are, from the darkest to the whitest. */
export const MARBLE = {
  white: [0.76, 1],
  pale: [0.5, 0.66],
  grey: [0.3, 0.44],
  dark: [0.15, 0.24],
} as const;

export type Layer = {
  /** The part of the box it is drawn in: left, top, width, height. No more than it needs, since the laying goes by it. */
  area: readonly [number, number, number, number];
  draw: (c: Ink) => void;
  tones?: readonly [number, number];
  /** Its stones against the picture's own: 1.3 is larger, 0.8 smaller. */
  grain?: number;
  /** A part that moves by itself once it is laid: 1 is a flame. */
  part?: number;
  edgeRows?: number;
};

/** A small canvas to draw a mask on. */
export function sheet(width: number, height: number): Ink {
  const canvas = typeof OffscreenCanvas === "undefined" ? Object.assign(document.createElement("canvas"), { width, height }) : new OffscreenCanvas(width, height);
  return canvas.getContext("2d", { willReadFrequently: true }) as Ink;
}

function maskOf({ area: [x0, y0, w, h], draw }: Layer, q: number): Mask {
  const cols = Math.max(3, Math.ceil(w * q));
  const rows = Math.max(3, Math.ceil(h * q));
  const c = sheet(cols, rows);
  c.scale(q, q);
  c.translate(-x0, -y0);
  c.fillStyle = c.strokeStyle = "#fff";
  c.lineCap = c.lineJoin = "round";
  draw(c);
  const pixels = c.getImageData(0, 0, cols, rows).data;
  const data = new Uint8Array(cols * rows);
  for (let i = 0; i < data.length; i++) data[i] = pixels[i * 4 + 3];
  return { data, cols, rows, q, x0, y0 };
}

/** Lay one layer with stones about `pitch` points apart. */
export function layLayer(layer: Layer, pitch: number, seed: number): Laid {
  const own = pitch * (layer.grain ?? 1);
  // About seven cells to a stone: fine enough for its edge, and few enough for an old phone.
  const q = Math.min(1.4, Math.max(0.6, 6.8 / own));
  return lay(maskOf(layer, q), { pitch: own, seed, part: layer.part, tones: layer.tones ?? MARBLE.white, edgeRows: layer.edgeRows });
}

export type Letters = { family: string; weight?: number };

export type LineOptions = Letters & {
  /** The middle of the line, and where its letters stand. */
  cx: number;
  base: number;
  size: number;
  tones?: readonly [number, number];
  /** Every letter stands in the middle of a place this wide (times the size), so that two lines stand under each other. */
  cell?: number;
};

/** A line of letters, each a layer of its own: a number's digits are laid one by one, and quickly. */
export function lineLayers(text: string, { cx, base, size, family, weight = 850, tones, cell }: LineOptions): Layer[] {
  const font = `${weight} ${size}px ${family}`;
  const c = sheet(4, 4);
  c.font = font;
  c.textAlign = "left";
  const signs = [...text];
  const wide = signs.map((s) => (cell ? cell * size : c.measureText(s).width));
  const all = wide.reduce((sum, w) => sum + w, 0);
  const layers: Layer[] = [];
  let x = cx - all / 2;
  signs.forEach((sign, i) => {
    const m = c.measureText(sign);
    const at = cell ? x + (wide[i] - m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 2 : x;
    const left = at - m.actualBoundingBoxLeft;
    if (sign.trim())
      layers.push({
        area: [left - 3, base - m.actualBoundingBoxAscent - 3, m.actualBoundingBoxLeft + m.actualBoundingBoxRight + 6, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 6],
        draw: (d) => {
          d.font = font;
          d.textAlign = "left";
          d.fillText(sign, at, base);
        },
        tones,
      });
    x += wide[i];
  });
  return layers;
}

/** The largest size at which the line is no wider and no higher than it may be. */
export function sizeFor(text: string, { family, weight = 850 }: Letters, width: number, height: number): number {
  const c = sheet(4, 4);
  c.font = `${weight} 100px ${family}`;
  const m = c.measureText(text);
  return Math.min((width / m.width) * 100, (height / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)) * 100);
}

/** The same picture at another place and size: what is laid in the box, put where the screen or the video has room for it. */
export function placed(l: Laid, k: number, x: number, y: number): Laid {
  const by = (list: Float32Array, add: number) => {
    const out = new Float32Array(list.length);
    for (let i = 0; i < list.length; i++) out[i] = list[i] * k + add;
    return out;
  };
  return { ...l, x: by(l.x, x), y: by(l.y, y), w: by(l.w, 0), h: by(l.h, 0), ...(l.z && { z: by(l.z, 0) }) };
}

/** A picture laid in slices, one layer at a time, so that the screen is never held for long. `most`: no more stones than that. */
export function* laying(layers: readonly Layer[], pitch: number, most: number, seed = 7): Generator<void, Laid, void> {
  let own = pitch;
  for (;;) {
    const parts: Laid[] = [];
    let n = 0;
    for (let i = 0; i < layers.length; i++) {
      const part = layLayer(layers[i], own, seed + i * 13);
      parts.push(part);
      n += part.n;
      yield;
    }
    if (n <= most) return together(...parts);
    own *= Math.sqrt(n / most) * 1.03;
  }
}

/** The same, all at once. */
export function layAll(layers: readonly Layer[], pitch: number, most: number, seed = 7): Laid {
  const steps = laying(layers, pitch, most, seed);
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}
