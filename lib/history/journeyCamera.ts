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

/**
 * Where the board frames its step's places, and where the step's picture
 * stands while it holds the screen: under the board's title in its top corner
 * and above the step's card at its foot (`card`, how far up from the board's
 * foot the card reaches, in CSS px). The picture comes first, over the board,
 * then the board takes the room back (lib/history/board.ts, ART_HOLDS).
 */
export function stageAreas(stage: Stage, wide: boolean, card = 0): { plate: Area; board: Area } {
  const m = wide ? 28 : 20;
  // Under the board's title in its top corner.
  const top = wide ? 56 : 44;
  const foot = Math.max(top + 40, stage.h - Math.max(m, card + (wide ? 20 : 14)));
  const board: Area = { x0: m, y0: top, x1: stage.w - m, y1: foot };
  return { plate: board, board };
}

/** A picture's size inside an area, whole and at its own proportions. */
export function fitPicture(width: number, height: number, area: Area): { w: number; h: number } {
  const aw = area.x1 - area.x0;
  const ah = area.y1 - area.y0;
  const k = Math.min(aw / width, ah / height, 1.4);
  return { w: Math.round(width * k), h: Math.round(height * k) };
}

/**
 * The Plus look's lean (docs/plans/v2.0/history-journey.md, "the Plus look"):
 * the ground tilts back from the stage's foot like a table seen from a chair,
 * more as the stage comes nearer and not at all at its widest, and the places'
 * marks stand up off it. The stage shows it with CSS's own perspective and
 * rotateX about the stage's foot (components/history/EventJourney.tsx), and
 * these are the same sums, so the marks and names stand on the points the
 * leaning ground carries.
 */
export const TILT = {
  /** The most it leans, in degrees. */
  most: 32,
  /** Flat until the stage is this many times nearer than its widest view; fully leaned from `to`. */
  from: 1.6,
  to: 3.2,
  /** The eye's distance from the stage, in the stage's heights. */
  eye: 3,
  /** How tall a mark stands at the full lean, at the stage's foot, in the stage's heights (at least 16 px). */
  stand: 0.042,
} as const;

const radians = (deg: number) => (deg * Math.PI) / 180;

/** The eye's distance for a stage, in CSS px: CSS's perspective(). */
export const eyeFor = (stage: Stage) => TILT.eye * stage.h;

/**
 * How far past the stage the leaning ground must reach, at each side and above
 * it, for the stage to stay covered: its far edge rises toward the stage's top
 * and narrows as it goes.
 */
export function tiltRoom(stage: Stage, deg: number): { x: number; y: number } {
  if (deg <= 0) return { x: 0, y: 0 };
  const a = radians(deg);
  const eye = eyeFor(stage);
  const tall = stage.h / (Math.cos(a) - (stage.h * Math.sin(a)) / eye);
  const wide = stage.w * (1 + (tall * Math.sin(a)) / eye);
  return { x: (wide - stage.w) / 2, y: tall - stage.h };
}

/** The lean for a view: by how near it is, and never more than the ground has room for past the stage. */
export function tiltFor(stage: Stage, v: View, ground: { w: number; h: number }): number {
  const z = zoomOf(stage, v);
  const floor = Math.max(stage.w / ground.w, stage.h / ground.h);
  const t = clamp((z / floor - TILT.from) / (TILT.to - TILT.from), 0, 1);
  const wanted = TILT.most * t * t * (3 - 2 * t);
  // The ground there is past the stage's top and sides, in CSS px.
  const above = v.cy * z - stage.h / 2;
  const side = Math.min(v.cx, ground.w - v.cx) * z - stage.w / 2;
  const fits = (deg: number) => {
    const r = tiltRoom(stage, deg);
    return r.y <= above && r.x <= side;
  };
  if (wanted <= 0 || fits(wanted)) return wanted;
  let lo = 0;
  let hi = wanted;
  for (let i = 0; i < 20; i += 1) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/**
 * Where a point of the flat stage is seen once the ground leans by `deg`, and
 * `k`, how much nearer (more than 1) or farther (less) it is than the foot.
 */
export function leaned(stage: Stage, deg: number, q: Pt): Pt & { k: number } {
  if (deg <= 0) return { x: q.x, y: q.y, k: 1 };
  const a = radians(deg);
  const eye = eyeFor(stage);
  const ox = stage.w / 2;
  const up = q.y - stage.h;
  const k = eye / (eye - up * Math.sin(a));
  return { x: ox + (q.x - ox) * k, y: stage.h + up * Math.cos(a) * k, k };
}

/** How tall a mark stands at a lean, where the point is `k` near. */
export function standOf(stage: Stage, deg: number, k: number): number {
  if (deg <= 0) return 0;
  return (Math.max(16, TILT.stand * stage.h) * Math.sin(radians(deg)) * k) / Math.sin(radians(TILT.most));
}

/** The flat row of the stage that the lean at `deg` shows at screen row `y`: leaned()'s y, undone. */
function flatRow(stage: Stage, deg: number, y: number): number {
  if (deg <= 0) return y;
  const a = radians(deg);
  const eye = eyeFor(stage);
  const d = y - stage.h;
  return stage.h + (d * eye) / (eye * Math.cos(a) + d * Math.sin(a));
}

/**
 * The view that stands a frame in an area of the stage once the ground leans
 * (the Plus look). The lean turns the ground about the stage's foot, so it
 * pulls the ground down toward the foot and narrows it as it goes back: a
 * frame fit to the flat stage (viewFor) would sit low, with bare ground above
 * it. This fits the frame to the flat rows the lean shows in the area, as wide
 * as the area at the frame's foot (where the lean shows it widest) or as tall
 * as the area, with as much room above it as below once leaned. The lean is
 * the one the view will have (tiltFor), and each depends on the other, so it
 * is found in a few rounds.
 */
export function leanedViewFor(frame: Box, stage: Stage, area: Area, ground: { w: number; h: number }): View {
  let v = viewFor(frame, stage, area, ground);
  for (let round = 0; round < 8; round += 1) {
    const deg = tiltFor(stage, v, ground);
    if (deg <= 0) return v;
    const next = standLeaned(frame, stage, area, ground, deg);
    const settled = Math.abs(next.w - v.w) <= 1e-9 * v.w && Math.abs(next.cx - v.cx) <= 1e-9 && Math.abs(next.cy - v.cy) <= 1e-9;
    v = next;
    if (settled) break;
  }
  return v;
}

/** One round of leanedViewFor: the frame stood in the area at a given lean. */
function standLeaned(frame: Box, stage: Stage, area: Area, ground: { w: number; h: number }, deg: number): View {
  const [x0, y0, x1, y1] = frame;
  const fw = Math.max(1e-6, x1 - x0);
  const fh = Math.max(1e-6, y1 - y0);
  const top = flatRow(stage, deg, area.y0);
  const foot = flatRow(stage, deg, area.y1);
  const ox = stage.w / 2;
  const zFloor = Math.max(stage.w / ground.w, stage.h / ground.h);
  const seen = (y: number) => leaned(stage, deg, { x: ox, y });
  // As much room above it as below, as the leaning ground shows them: the flat row of its top, for a height.
  const rowFor = (tall: number) => {
    const uneven = (t: number) => seen(t).y - area.y0 - (area.y1 - seen(t + tall).y);
    let lo = top;
    let hi = Math.max(top, foot - tall);
    for (let i = 0; i < 48; i += 1) {
      const mid = (lo + hi) / 2;
      if (uneven(mid) < 0) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  // The lean shows the frame widest at its own foot: there it may be as wide as the area. Where that
  // foot falls depends on the size, so the two are found together, from the area's foot (the widest).
  let k = seen(foot).k;
  let z = zFloor;
  let t = top;
  for (let round = 0; round < 24; round += 1) {
    z = Math.max(zFloor, Math.min((area.x1 - area.x0) / k / fw, (foot - top) / fh));
    t = rowFor(fh * z);
    const at = seen(t + fh * z).k;
    if (Math.abs(at - k) <= 1e-12) break;
    k = at;
  }
  // Its middle on the area's middle, which the lean draws toward the stage's own.
  const ax = ox + ((area.x0 + area.x1) / 2 - ox) / k;
  const halfW = stage.w / (2 * z);
  const halfH = stage.h / (2 * z);
  const cx = clamp((x0 + x1) / 2 - (ax - ox) / z, halfW, ground.w - halfW);
  const cy = clamp(y0 - (t - stage.h / 2) / z, halfH, ground.h - halfH);
  return { cx, cy, w: stage.w / z };
}
