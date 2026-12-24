// How the prayer rope moves under a tap (2.1). His note of 2026-12-23, "the movement isn't really that smooth", and his
// word of 2026-12-24, on build 115: "ensure that the prayer rope section for the actual animation is optimized". Watched
// frame by frame, two things were wrong:
//
//   - the rope set off at full speed and stopped dead at every knot. It now sets off softly and comes to rest softly on
//     the knot, never past it and never back (his "No bounce"); quick taps run into one another, so a rope prayed fast
//     is one movement;
//   - Up close is sixteen pictures of one knot's travel, and near the hand each is 13 pixels on from the last: about
//     thirty steps a second, unevenly, on a screen that draws sixty or more. Between two pictures the rope is now both of
//     them, each slid along the rope's own line on the screen to where the rope is, so it moves on every frame. (Laid one
//     over the other where they stood, they showed as two ropes parting and meeting, his report of 2026-12-19; slid to
//     the same place, they are one.)

import ropeUpClose from "@/data/prayers/rope-up-close.json";

// ── The move ───────────────────────────────────────────────────────────

/** How briskly the rope answers a tap: half of a knot's travel in a tenth of a second, all but the last of it in a third. */
export const GLIDE_A_SECOND = 15;

/**
 * Where the rope stands and how fast it goes, `ms` on: a movement that starts and ends at rest (a critically damped one,
 * solved exactly, so a slow phone's long frame ends where a quick one's many do). `at` and `to` in knots' places, `speed`
 * in places a second.
 */
export function glide(at: number, speed: number, to: number, ms: number): { at: number; speed: number } {
  const t = Math.max(0, ms) / 1000;
  const left = at - to;
  if (left >= 0) return { at: to, speed: 0 };
  const c = speed + GLIDE_A_SECOND * left;
  const fade = Math.exp(-GLIDE_A_SECOND * t);
  const next = to + (left + c * t) * fade;
  // Nearer its knot than the eye can tell: there.
  if (next > to - 0.001) return { at: to, speed: 0 };
  return { at: Math.max(at, next), speed: Math.max(0, (speed - GLIDE_A_SECOND * c * t) * fade) };
}

// ── Up close, between two pictures ─────────────────────────────────────

/** A framing's line of the rope on the screen, written by its render (scripts/rope/upclose.html): a point every `step` knots from `from`. */
export type RopeScreenLine = { from: number; step: number; x: readonly number[]; y: readonly number[]; d: readonly number[] };
type Framing = { w: number; h: number; path: RopeScreenLine };
/** A piece of a picture and where it goes: drawImage's own nine, without the picture. */
export type Strip = readonly [sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number];

/** The line `k` knots up the rope from the hand; past either end, the end. */
function lineAt(line: RopeScreenLine, k: number): { x: number; y: number; d: number } {
  const at = Math.min(Math.max((k - line.from) / line.step, 0), line.x.length - 1);
  const i = Math.min(Math.floor(at), line.x.length - 2);
  const share = at - i;
  const mix = (list: readonly number[]) => list[i] + (list[i + 1] - list[i]) * share;
  return { x: mix(line.x), y: mix(line.y), d: mix(line.d) };
}

/** Which place of the rope stands at a row of the screen, between two places whose rows it lies between (the lower first). */
function placeAt(line: RopeScreenLine, row: number, low: number, high: number): number {
  for (let i = 0; i < 40; i++) {
    const k = (low + high) / 2;
    if (lineAt(line, k).y > row) low = k;
    else high = k;
  }
  return (low + high) / 2;
}

/** A level band of the picture, the rope in it going from `kTop` at its upper edge to `kFoot` at its lower, between two columns. */
type Band = { top: number; foot: number; kTop: number; kFoot: number; left: number; right: number };

/**
 * The picture in level bands, narrow where the rope is near and moves far. The rope climbs from the hand to its crest and
 * falls away beyond it, down the picture's right: two parts at the same height, so each has its own bands, parted at the
 * crest's column. Above the crest the rope only slides sideways.
 */
function bandsOf({ w, h, path }: Framing): Band[] {
  let c = 0;
  for (let i = 1; i < path.y.length; i++) if (path.y[i] < path.y[c]) c = i;
  const crest = path.from + c * path.step;
  const split = path.x[c];
  const end = path.from + (path.x.length - 1) * path.step;
  const bands: Band[] = [{ top: 0, foot: path.y[c], kTop: crest, kFoot: crest, left: 0, right: w }];
  // Beyond the crest, down to where the rope has left by the right edge.
  let far = path.y[c];
  for (let k = crest; k < end; k += 0.25) {
    const top = lineAt(path, k).y;
    const foot = Math.min(h, lineAt(path, Math.min(end, k + 0.25)).y);
    bands.push({ top, foot, kTop: k, kFoot: Math.min(end, k + 0.25), left: split, right: w });
    far = foot;
    if (lineAt(path, k).x > w * 1.12) break;
  }
  // From the crest down to the hand and past the picture's foot.
  for (let k = crest; ; ) {
    const step = k > 5 ? 0.5 : k > 2 ? 0.25 : 0.125;
    const next = k - step;
    const top = lineAt(path, k).y;
    const foot = lineAt(path, next).y;
    if (top < far) bands.push({ top, foot: Math.min(foot, h), kTop: k, kFoot: next, left: 0, right: split });
    else bands.push({ top, foot: Math.min(foot, h), kTop: k, kFoot: next, left: 0, right: w });
    if (top < far && foot > far) {
      // The band the far part ends in: its right side is the near part's from there down.
      const kFar = placeAt(path, far, next, k);
      bands.push({ top: far, foot: Math.min(foot, h), kTop: kFar, kFoot: next, left: split, right: w });
    }
    if (foot >= h || next <= path.from + 0.1) break;
    k = next;
  }
  return bands;
}

const BANDS = new Map<string, Band[]>();

/**
 * How a picture of the loop is laid down once the rope has moved on `by` of a knot since it was taken (back, when `by` is
 * negative): each band filled from the part of the rope that has come into it, moved and grown as the eye would see it.
 */
export function upCloseStrips(framing: keyof typeof ropeUpClose.framings, by: number): Strip[] {
  const f = ropeUpClose.framings[framing] as Framing;
  let bands = BANDS.get(framing);
  if (!bands) BANDS.set(framing, (bands = bandsOf(f)));
  return bands.map((b) => {
    const flat = b.kTop === b.kFoot;
    const sTop = flat ? b.top : lineAt(f.path, b.kTop + by).y;
    const sFoot = flat ? b.foot : lineAt(f.path, b.kFoot + by).y;
    const middle = (b.kTop + b.kFoot) / 2;
    const to = lineAt(f.path, middle);
    const from = lineAt(f.path, middle + by);
    // Nearer the eye is larger: how much this part of the rope has grown on its way here.
    const grown = from.d / to.d;
    const sx = from.x + (b.left - to.x) / grown;
    const sw = (b.right - b.left) / grown;
    // Each band runs a little into the next, so no line of the ground shows between them. The foot's cut row scales with it.
    const tall = b.foot - b.top;
    const whole = flat ? 1 : (lineAt(f.path, b.kFoot).y - b.top) / Math.max(1e-6, tall);
    const sh = (sFoot - sTop) / whole;
    const over = 0.75;
    return [sx, sTop, sw, sh * (1 + over / tall), b.left, b.top, b.right - b.left, tall + over] as const;
  });
}
