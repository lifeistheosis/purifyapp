/**
 * The journey's camera (2.0, the website first; docs/plans/v2.0/history-journey.md):
 * where the stage looks for each step, and how it travels between two of them.
 *
 * Pure, so the sums are tested (lib/history/__tests__/journey.test.ts); the
 * stage is components/history/EventJourney.tsx.
 *
 * A view is the ground's point at the middle of the stage and how much of the
 * ground the stage shows across, in the ground's units (the history map's,
 * counted from the ground's own corner: lib/history/journey.ts). The travel
 * between two views is the smooth one of van Wijk and Nuij ("Smooth and
 * efficient zooming and panning", 2003): it widens as far as the distance
 * asks and comes down again at one even pace, so a short move is a glide and
 * a long one lifts away, with no overshoot at its end.
 */

export type Pt = { x: number; y: number };
/** A part of the ground: west, north, east, south edges, in its units. */
export type Box = [x0: number, y0: number, x1: number, y1: number];
/** The stage's size, in CSS px. */
export type Stage = { w: number; h: number };
/** A part of the stage where a frame is to stand, in CSS px from its top left. */
export type Area = { x0: number; y0: number; x1: number; y1: number };
/** The ground's point at the stage's middle, and how many of its units the stage shows across. */
export type View = { cx: number; cy: number; w: number };

/** How many CSS px to one of the ground's units. */
export const zoomOf = (stage: Stage, v: View) => stage.w / v.w;

export function toScreen(stage: Stage, v: View, p: Pt): Pt {
  const z = zoomOf(stage, v);
  return { x: (p.x - v.cx) * z + stage.w / 2, y: (p.y - v.cy) * z + stage.h / 2 };
}

/** The transform that sets the ground's units on the stage, for SVG's matrix(). */
export function groundMatrix(stage: Stage, v: View): [number, number, number, number, number, number] {
  const z = zoomOf(stage, v);
  return [z, 0, 0, z, stage.w / 2 - v.cx * z, stage.h / 2 - v.cy * z];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * The view that stands a frame in an area of the stage, as large as the area
 * holds, never showing past the ground's edge (where the drawn shore stops).
 */
export function viewFor(frame: Box, stage: Stage, area: Area, ground: { w: number; h: number }): View {
  const [x0, y0, x1, y1] = frame;
  const fw = Math.max(1e-6, x1 - x0);
  const fh = Math.max(1e-6, y1 - y0);
  const aw = Math.max(1, area.x1 - area.x0);
  const ah = Math.max(1, area.y1 - area.y0);
  // Never wider than the ground: the stage must be covered by it.
  const zFloor = Math.max(stage.w / ground.w, stage.h / ground.h);
  const z = Math.max(zFloor, Math.min(aw / fw, ah / fh));
  const ax = (area.x0 + area.x1) / 2;
  const ay = (area.y0 + area.y1) / 2;
  const halfW = stage.w / (2 * z);
  const halfH = stage.h / (2 * z);
  const cx = clamp((x0 + x1) / 2 - (ax - stage.w / 2) / z, halfW, ground.w - halfW);
  const cy = clamp((y0 + y1) / 2 - (ay - stage.h / 2) / z, halfH, ground.h - halfH);
  return { cx, cy, w: stage.w / z };
}

/** The frame round a set of points, widened to at least `least` across and down. */
export function frameAround(points: readonly Pt[], least: number, pad = 0.12): Box {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  const padX = (x1 - x0) * pad;
  const padY = (y1 - y0) * pad;
  [x0, x1] = widen(x0 - padX, x1 + padX, least);
  [y0, y1] = widen(y0 - padY, y1 + padY, least);
  return [x0, y0, x1, y1];
}

function widen(a: number, b: number, least: number): [number, number] {
  if (b - a >= least) return [a, b];
  const mid = (a + b) / 2;
  return [mid - least / 2, mid + least / 2];
}

/** One frame round several. */
export function unionOf(frames: readonly Box[]): Box {
  return [
    Math.min(...frames.map((f) => f[0])),
    Math.min(...frames.map((f) => f[1])),
    Math.max(...frames.map((f) => f[2])),
    Math.max(...frames.map((f) => f[3])),
  ];
}

/** A travel from one view to another: where it is at t (0 to 1), and how long it should take. */
export type Flight = { at: (t: number) => View; ms: number };

const RHO = Math.SQRT2;
/** How long a travel takes: by its length on the smooth path, held between a glide and a lift. */
export const FLIGHT_MS = { least: 700, most: 1600, perUnit: 520 } as const;

export function flightBetween(a: View, b: View): Flight {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const d2 = dx * dx + dy * dy;
  let at: (t: number) => View;
  let S: number;
  if (d2 < 1e-12) {
    // Only nearer or farther: the zoom alone, on its log scale.
    S = Math.log(b.w / a.w) / RHO;
    at = (t) => ({ cx: a.cx + t * dx, cy: a.cy + t * dy, w: a.w * Math.exp(RHO * t * S) });
  } else {
    const d = Math.sqrt(d2);
    const b0 = (b.w * b.w - a.w * a.w + RHO ** 4 * d2) / (2 * a.w * RHO ** 2 * d);
    const b1 = (b.w * b.w - a.w * a.w - RHO ** 4 * d2) / (2 * b.w * RHO ** 2 * d);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / RHO;
    const coshR0 = Math.cosh(r0);
    at = (t) => {
      const s = t * S;
      const u = (a.w / (RHO ** 2 * d)) * (coshR0 * Math.tanh(RHO * s + r0) - Math.sinh(r0));
      return { cx: a.cx + u * dx, cy: a.cy + u * dy, w: (a.w * coshR0) / Math.cosh(RHO * s + r0) };
    };
  }
  const ms = Math.round(clamp(Math.abs(S) * FLIGHT_MS.perUnit + FLIGHT_MS.least, FLIGHT_MS.least, FLIGHT_MS.most));
  // The ends exactly: the sums carry a little rounding.
  return { at: (t) => (t <= 0 ? a : t >= 1 ? b : at(t)), ms };
}

/** The share of a travel after which a step's picture comes onto the stage. */
export const PICTURE_ARRIVES = 0.45;

/** Where a step's picture stands, and where its place stands with it, on a stage of this shape. */
export function stageAreas(stage: Stage, wide: boolean): { plate: Area; withPlate: Area; alone: Area } {
  const m = wide ? 28 : 20;
  // Under the map's title in its top corner.
  const top = wide ? 56 : 44;
  const split = stage.h * 0.58;
  return {
    plate: { x0: m, y0: top, x1: stage.w - m, y1: split },
    withPlate: { x0: m, y0: split + 16, x1: stage.w - m, y1: stage.h - m },
    alone: { x0: m, y0: top, x1: stage.w - m, y1: stage.h - m },
  };
}

/** A picture's size inside an area, whole and at its own proportions. */
export function fitPicture(width: number, height: number, area: Area): { w: number; h: number } {
  const aw = area.x1 - area.x0;
  const ah = area.y1 - area.y0;
  const k = Math.min(aw / width, ah / height, 1.4);
  return { w: Math.round(width * k), h: Math.round(height * k) };
}
