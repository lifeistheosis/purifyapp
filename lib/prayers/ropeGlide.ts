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

// ── A phone that cannot keep up ───────────────────────────────────────

/**
 * Whether this phone keeps up with the rope, told by the gaps between the frames of its moves: once a third of the last
 * two dozen have come late, the rope is drawn the plain way for the rest of the visit (one picture, one angle a piece),
 * which costs half as much and still glides. A phone with the strength for it never notices.
 */
export function pace(): { frame: (ms: number) => void; behind: () => boolean } {
  let gaps: number[] = [];
  let behind = false;
  return {
    frame(ms) {
      if (behind) return;
      gaps = [...gaps.slice(-23), ms];
      if (gaps.length === 24 && gaps.filter((g) => g > 26).length >= 8) behind = true;
    },
    behind: () => behind,
  };
}

/** How far between two pictures, as a share of the way, the first is shown alone and the second is; between, one hands over to the other. */
const HAND_OVER = [0.3, 0.7] as const;

/** How much of the second of two pictures is laid over the first, `share` of the way between them; on a phone behind, one or the other. */
export function handOver(share: number, behind: boolean): number {
  if (behind) return share < 0.5 ? 0 : 1;
  return Math.min(1, Math.max(0, (share - HAND_OVER[0]) / (HAND_OVER[1] - HAND_OVER[0])));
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

/** How far the rope reaches either side of its line, in the picture's pixels at a distance of one (measured in the pictures: 589 and 553), and a little over. */
const REACH = { left: 660, right: 620 };

/**
 * The picture in level bands, narrow where the rope is near and moves far. The rope climbs from the hand to its crest and
 * falls away beyond it, down the picture's right: two parts at the same height, so each has its own bands, parted at the
 * crest's column. Above the crest the rope only slides sideways.
 */
function bandsOf({ w, h, path }: Framing): Band[] {
  let c = 0;
  for (let i = 1; i < path.y.length; i++) if (path.y[i] < path.y[c]) c = i;
  const crest = path.from + c * path.step;
  // A whole column, so the two sides meet without a seam.
  const split = Math.round(path.x[c]);
  const end = path.from + (path.x.length - 1) * path.step;
  const bands: Band[] = [{ top: 0, foot: path.y[c], kTop: crest, kFoot: crest, left: 0, right: w }];
  // Beyond the crest, down to where the rope has left by the right edge.
  let far = path.y[c];
  for (let k = crest; k < end; k += 0.5) {
    const top = lineAt(path, k).y;
    const foot = Math.min(h, lineAt(path, Math.min(end, k + 0.5)).y);
    bands.push({ top, foot, kTop: k, kFoot: Math.min(end, k + 0.5), left: split, right: w });
    far = foot;
    if (lineAt(path, k).x > w * 1.12) break;
  }
  // From the crest down to the hand and past the picture's foot.
  for (let k = crest; ; ) {
    const step = k > 4 ? 0.5 : k > 0.5 ? 0.25 : 0.125;
    const next = k - step;
    const top = lineAt(path, k).y;
    const foot = lineAt(path, next).y;
    // The rope fills only so much of the width at each height, less the farther it is: the rest is empty and not laid.
    const at = lineAt(path, next);
    const left = k > 4.75 ? 0 : Math.max(0, Math.floor(at.x - REACH.left / at.d));
    const right = Math.min(top < far ? split : w, k > 4.75 ? w : Math.ceil(at.x + REACH.right / at.d));
    bands.push({ top, foot: Math.min(foot, h), kTop: k, kFoot: next, left, right });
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
    return within(f, [sx, sTop, sw, sh * (1 + over / tall), b.left, b.top, b.right - b.left, tall + over]);
  }).filter(([, , sw, sh]) => sw > 0 && sh > 0);
}

/**
 * A piece cut back to what the picture holds, and what it is laid on cut back in the same measure. Half the pieces reach a
 * little past the picture's edge as the rope moves. Android's engine lays the part that is there; the iPhone's lays none
 * of it (WebKit's drawImage of an ImageBitmap), so straight-edged blocks of the rope went out at each tap and came back
 * (2.1, N8). That engine counts in single precision: the near edge is rounded to it here, so a piece that ends at the
 * picture's edge never ends a hair past it there.
 */
function within({ w, h }: { w: number; h: number }, [sx, sy, sw, sh, dx, dy, dw, dh]: Strip): Strip {
  const left = Math.fround(Math.max(0, sx));
  const top = Math.fround(Math.max(0, sy));
  const wide = Math.max(0, Math.min(w, sx + sw) - left);
  const tall = Math.max(0, Math.min(h, sy + sh) - top);
  const across = dw / sw;
  const down = dh / sh;
  return [left, top, wide, tall, dx + (left - sx) * across, dy + (top - sy) * down, wide * across, tall * down];
}
