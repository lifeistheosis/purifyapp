// How stones are laid (Purify Wrapped, N85; docs/plans/update-notes/wrapped/README.md).
//
// A shape (a number, a flame, a book) becomes small stones the way the old masters laid a mosaic: in rows that follow
// the shape's own edge, the first along it, the next inside the first, until the middle is reached, and what is left
// open there is closed with smaller stones. Never a grid: a grid reads as a screen's pixels, and the rows are what
// makes it a mosaic.
//
// Pure: a mask of the shape in, flat arrays out, the same every time. No page, no canvas, no clock, so a test can hold
// it, and the video is laid by the same hand as the screen.

/** Where each stone lies. One number for each stone in each list; places and sizes in the points of the stage. */
export type Laid = {
  n: number;
  /** Its middle. */
  x: Float32Array;
  y: Float32Array;
  /** The way it lies, along its row (radians). */
  a: Float32Array;
  /** Its length along the row, and across it. */
  w: Float32Array;
  h: Float32Array;
  /** How white it is: 1 the whitest stone, 0 the darkest. */
  tone: Float32Array;
  /** Which row it is in, 0 along the edge, and how far along it, 0 to 1: the order in which a hand would lay them. */
  row: Float32Array;
  at: Float32Array;
  /** Which part of the picture it belongs to, where a part moves by itself (a flame over its candle). */
  part: Uint8Array;
  /** Where a picture is not all on the ground: how high a stone stays over it, and how far it stays turned over. */
  z?: Float32Array;
  over?: Float32Array;
  side?: Float32Array;
};

/** A shape's mask: how full each cell is (0 to 255), `q` cells to a point, its first cell at (x0, y0) of the stage. */
export type Mask = { data: Uint8Array | Uint8ClampedArray; cols: number; rows: number; q: number; x0: number; y0: number };

export type LayOptions = {
  /** From the middle of one stone to the next, in points. */
  pitch: number;
  /** The joint between two stones, in points. */
  joint?: number;
  seed?: number;
  part?: number;
  /** How white its stones are, from the darkest to the whitest. */
  tones?: readonly [number, number];
  /** At most this many rows follow the edge; the rest lies level, as a wall is laid. All follow it when not given. */
  edgeRows?: number;
  /** Widen or narrow the stones a little, so that the rows from both sides of a stroke meet in its middle without a gap. */
  fit?: boolean;
};

/** Work that pauses between its steps, for whoever has a screen to keep moving. What comes out is the same either way. */
export type Steps<T> = Generator<void, T, void>;
/** All of its steps in one go. */
export function atOnce<T>(steps: Steps<T>): T {
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
  }
}

/** The same numbers in the same order for the same seed (mulberry32). */
export function dice(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A list of stones that grows while it is laid. */
export class Pile {
  x: number[] = [];
  y: number[] = [];
  a: number[] = [];
  w: number[] = [];
  h: number[] = [];
  tone: number[] = [];
  row: number[] = [];
  at: number[] = [];
  part: number[] = [];

  put(x: number, y: number, a: number, w: number, h: number, tone: number, row: number, at: number, part: number): void {
    this.x.push(x);
    this.y.push(y);
    this.a.push(a);
    this.w.push(w);
    this.h.push(h);
    this.tone.push(tone);
    this.row.push(row);
    this.at.push(at);
    this.part.push(part);
  }

  get n(): number {
    return this.x.length;
  }

  laid(): Laid {
    return {
      n: this.n,
      x: Float32Array.from(this.x),
      y: Float32Array.from(this.y),
      a: Float32Array.from(this.a),
      w: Float32Array.from(this.w),
      h: Float32Array.from(this.h),
      tone: Float32Array.from(this.tone),
      row: Float32Array.from(this.row),
      at: Float32Array.from(this.at),
      part: Uint8Array.from(this.part),
    };
  }
}

/** Several layings as one picture. */
export function together(...all: readonly Laid[]): Laid {
  const n = all.reduce((sum, l) => sum + l.n, 0);
  const one: Laid = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    a: new Float32Array(n),
    w: new Float32Array(n),
    h: new Float32Array(n),
    tone: new Float32Array(n),
    row: new Float32Array(n),
    at: new Float32Array(n),
    part: new Uint8Array(n),
  };
  let from = 0;
  for (const l of all) {
    one.x.set(l.x, from);
    one.y.set(l.y, from);
    one.a.set(l.a, from);
    one.w.set(l.w, from);
    one.h.set(l.h, from);
    one.tone.set(l.tone, from);
    one.row.set(l.row, from);
    one.at.set(l.at, from);
    one.part.set(l.part, from);
    from += l.n;
  }
  return one;
}

/** The distance from each cell to the nearest cell where `open` is false (Felzenszwalb and Huttenlocher), in cells. */
function* distances(open: Uint8Array, cols: number, rows: number): Steps<Float32Array> {
  const FAR = 1e12;
  const out = new Float32Array(cols * rows);
  const most = Math.max(cols, rows);
  const f = new Float64Array(most);
  const v = new Int32Array(most);
  const z = new Float64Array(most + 1);
  const pass = (n: number, get: (i: number) => number, set: (i: number, d: number) => void) => {
    for (let i = 0; i < n; i++) f[i] = get(i);
    let k = 0;
    v[0] = 0;
    z[0] = -FAR;
    z[1] = FAR;
    for (let i = 1; i < n; i++) {
      let s = (f[i] + i * i - (f[v[k]] + v[k] * v[k])) / (2 * i - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (f[i] + i * i - (f[v[k]] + v[k] * v[k])) / (2 * i - 2 * v[k]);
      }
      k++;
      v[k] = i;
      z[k] = s;
      z[k + 1] = FAR;
    }
    k = 0;
    for (let i = 0; i < n; i++) {
      while (z[k + 1] < i) k++;
      set(i, (i - v[k]) * (i - v[k]) + f[v[k]]);
    }
  };
  const square = new Float64Array(cols * rows);
  for (let i = 0; i < square.length; i++) square[i] = open[i] ? FAR : 0;
  for (let c = 0; c < cols; c++) pass(rows, (r) => square[r * cols + c], (r, d) => (square[r * cols + c] = d));
  yield;
  for (let r = 0; r < rows; r++) pass(cols, (c) => square[r * cols + c], (c, d) => (square[r * cols + c] = d));
  for (let i = 0; i < square.length; i++) out[i] = Math.sqrt(Math.min(square[i], FAR));
  return out;
}

type Line = { x: Float32Array; y: Float32Array; n: number };

/** The closed lines along which the field is `level`, each a run of points about one cell apart. */
function contours(field: Float32Array, cols: number, rows: number, level: number): Line[] {
  // Each crossing of a cell's side by the line is one point, known by that side: 2i along the top of cell i, 2i+1 down its left.
  const next = new Map<number, number>();
  const join = (from: number, to: number) => next.set(from, to);
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i = r * cols + c;
      const a = field[i] >= level ? 1 : 0;
      const b = field[i + 1] >= level ? 2 : 0;
      const d = field[i + cols + 1] >= level ? 4 : 0;
      const e = field[i + cols] >= level ? 8 : 0;
      const kind = a | b | d | e;
      if (kind === 0 || kind === 15) continue;
      const top = 2 * i;
      const left = 2 * i + 1;
      const right = 2 * (i + 1) + 1;
      const bottom = 2 * (i + cols);
      // The full side is always on the same hand, so the pieces join head to tail.
      switch (kind) {
        case 1: join(left, top); break;
        case 2: join(top, right); break;
        case 3: join(left, right); break;
        case 4: join(right, bottom); break;
        case 5: join(left, top); join(right, bottom); break;
        case 6: join(top, bottom); break;
        case 7: join(left, bottom); break;
        case 8: join(bottom, left); break;
        case 9: join(bottom, top); break;
        case 10: join(top, right); join(bottom, left); break;
        case 11: join(bottom, right); break;
        case 12: join(right, left); break;
        case 13: join(right, top); break;
        case 14: join(top, left); break;
      }
    }
  }
  const lines: Line[] = [];
  const px = (side: number): [number, number] => {
    const i = side >> 1;
    const c = i % cols;
    const r = (i / cols) | 0;
    if (side & 1) {
      const u = field[i];
      const w = field[i + cols];
      return [c, r + (level - u) / (w - u || 1)];
    }
    const u = field[i];
    const w = field[i + 1];
    return [c + (level - u) / (w - u || 1), r];
  };
  while (next.size) {
    const first = next.keys().next().value as number;
    const xs: number[] = [];
    const ys: number[] = [];
    let at: number | undefined = first;
    while (at !== undefined && next.has(at)) {
      const [x, y] = px(at);
      xs.push(x);
      ys.push(y);
      const to: number = next.get(at) as number;
      next.delete(at);
      at = to;
    }
    if (at === first && xs.length > 5) lines.push({ x: Float32Array.from(xs), y: Float32Array.from(ys), n: xs.length });
  }
  return lines;
}

/** The same closed line, walked in even steps of about `step` cells, its small teeth taken off. */
function even(line: Line, step: number): Line & { step: number; long: number } {
  const { n } = line;
  // Each point is the middle of itself and its neighbours, twice: the field is made of cells, and its lines have teeth.
  let sx = line.x;
  let sy = line.y;
  for (let k = 0; k < 2; k++) {
    const nx = new Float32Array(n);
    const ny = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i + n - 1) % n;
      const q = (i + 1) % n;
      nx[i] = (sx[p] + 2 * sx[i] + sx[q]) / 4;
      ny[i] = (sy[p] + 2 * sy[i] + sy[q]) / 4;
    }
    sx = nx;
    sy = ny;
  }
  const walked = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    walked[i + 1] = walked[i] + Math.hypot(sx[j] - sx[i], sy[j] - sy[i]);
  }
  const long = walked[n];
  const count = Math.max(6, Math.round(long / step));
  const s = long / count;
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  let i = 0;
  for (let k = 0; k < count; k++) {
    const want = k * s;
    while (i < n - 1 && walked[i + 1] < want) i++;
    const f = (want - walked[i]) / (walked[i + 1] - walked[i] || 1);
    const j = (i + 1) % n;
    x[k] = sx[i] + (sx[j] - sx[i]) * f;
    y[k] = sy[i] + (sy[j] - sy[i]) * f;
  }
  return { x, y, n: count, step: s, long };
}

/** Which stones are near a place, so that no two lie on each other. */
class Near {
  private cells = new Map<number, number[]>();
  constructor(
    private readonly size: number,
    private readonly pile: Pile,
  ) {}
  private key(c: number, r: number): number {
    return (c + 4096) * 8192 + (r + 4096);
  }
  add(i: number): void {
    const k = this.key(Math.floor(this.pile.x[i] / this.size), Math.floor(this.pile.y[i] / this.size));
    const cell = this.cells.get(k);
    if (cell) cell.push(i);
    else this.cells.set(k, [i]);
  }
  /** The distance to the nearest stone, within one cell's reach, and which it is. */
  nearest(x: number, y: number): { d: number; i: number } {
    const c = Math.floor(x / this.size);
    const r = Math.floor(y / this.size);
    let d = Infinity;
    let at = -1;
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        for (const i of this.cells.get(this.key(c + dc, r + dr)) ?? []) {
          const e = Math.hypot(this.pile.x[i] - x, this.pile.y[i] - y);
          if (e < d) {
            d = e;
            at = i;
          }
        }
      }
    }
    return { d, i: at };
  }
}

/** Half the width of the shape's strokes, in cells: the middle value along their spine. 0 where there is none. */
function halfStroke(field: Float32Array, cols: number, rows: number, least: number): number {
  const spine: number[] = [];
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const i = r * cols + c;
      const d = field[i];
      if (d < least) continue;
      if ((d >= field[i - 1] && d >= field[i + 1]) || (d >= field[i - cols] && d >= field[i + cols])) spine.push(d);
    }
  }
  spine.sort((a, b) => a - b);
  return spine.length ? spine[spine.length >> 1] : 0;
}

/** Lay a shape. */
export const lay = (mask: Mask, options: LayOptions): Laid => atOnce(laySteps(mask, options));

export function* laySteps(mask: Mask, { pitch: wished, joint: given, seed = 1, part = 0, tones = [0.74, 1], edgeRows = Infinity, fit = true }: LayOptions): Steps<Laid> {
  const { cols, rows, q, x0, y0, data } = mask;
  const roll = dice(seed);
  const open = new Uint8Array(cols * rows);
  for (let i = 0; i < open.length; i++) open[i] = data[i] >= 128 ? 1 : 0;
  // A frame of empty cells, so a shape that touches its mask's side is still closed there.
  for (let c = 0; c < cols; c++) open[c] = open[(rows - 1) * cols + c] = 0;
  for (let r = 0; r < rows; r++) open[r * cols] = open[r * cols + cols - 1] = 0;
  const field = yield* distances(open, cols, rows);
  yield;
  // The edge stands between two cells, not in the middle of the first full one.
  for (let i = 0; i < field.length; i++) if (field[i] > 0) field[i] -= 0.5;
  let deepest = 0;
  for (let i = 0; i < field.length; i++) if (field[i] > deepest) deepest = field[i];
  let pitch = wished;
  if (fit && edgeRows === Infinity) {
    const half = halfStroke(field, cols, rows, wished * q * 0.7) / q;
    if (half > 0) pitch = Math.min(wished * 1.16, Math.max(wished * 0.88, half / Math.max(1, Math.round(half / wished))));
  }
  const joint = given ?? pitch * 0.15;

  const pile = new Pile();
  const near = new Near(pitch * 1.1, pile);
  const p = pitch * q; // in cells
  const shade = (row: number) => {
    // The row along the edge is the whitest, so the shape is read at once; inside it the marble varies.
    const u = roll();
    const low = row === 0 ? tones[0] + (tones[1] - tones[0]) * 0.55 : tones[0];
    return low + (tones[1] - low) * (u < 0.12 ? u * 2 : 0.35 + 0.65 * u);
  };
  const put = (cx: number, cy: number, a: number, long: number, across: number, row: number, at: number, room: number): boolean => {
    const x = x0 + cx / q;
    const y = y0 + cy / q;
    if (near.nearest(x, y).d < room) return false;
    const w = long / q - joint;
    const h = across / q - joint;
    pile.put(x, y, a + (roll() - 0.5) * 0.09, w * (0.95 + roll() * 0.07), h * (0.95 + roll() * 0.07), shade(row), row, at, part);
    near.add(pile.n - 1);
    return true;
  };

  const following = Math.min(edgeRows, Math.ceil(deepest / p + 0.5));
  for (let k = 0; k < following; k++) {
    yield;
    const level = (k + 0.5) * p;
    if (level > deepest) break;
    for (const raw of contours(field, cols, rows, level)) {
      const line = even(raw, 1);
      if (line.long < p * 2.2) continue;
      const { n, x, y, step } = line;
      const wrap = (i: number) => ((i % n) + n) % n;
      // A corner takes a stone of its own, so that two rows meet there as two walls do.
      const reach = Math.max(2, Math.round((p * 0.62) / step));
      const bend = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const b = wrap(i - reach);
        const f = wrap(i + reach);
        const t0 = Math.atan2(y[i] - y[b], x[i] - x[b]);
        const t1 = Math.atan2(y[f] - y[i], x[f] - x[i]);
        bend[i] = Math.abs(Math.atan2(Math.sin(t1 - t0), Math.cos(t1 - t0)));
      }
      const corners: number[] = [];
      for (let i = 0; i < n; i++) {
        if (bend[i] < 0.72) continue;
        let top = true;
        for (let j = -reach; j <= reach && top; j++) if (j && (bend[wrap(i + j)] > bend[i] || (bend[wrap(i + j)] === bend[i] && j < 0))) top = false;
        if (top) corners.push(i);
      }
      const way = (i: number): number => {
        const h = Math.max(1, Math.round((p * 0.45) / step));
        return Math.atan2(y[wrap(i + h)] - y[wrap(i - h)], x[wrap(i + h)] - x[wrap(i - h)]);
      };
      const along = (i: number) => wrap(i) / n;
      const turn = Math.floor(roll() * n);
      const starts = corners.length ? corners : [turn];
      for (let s = 0; s < starts.length; s++) {
        const from = starts[s];
        const to = starts[(s + 1) % starts.length];
        const gap = starts.length === 1 ? n : wrap(to - from) || n;
        const length = gap * step;
        const parts = Math.max(1, Math.round(length / p));
        const each = length / parts;
        for (let m = 0; m < parts; m++) {
          if (m === 0 && corners.length) {
            // The corner's own stone lies as the row that comes out of it.
            const out = wrap(from + reach);
            put(x[from], y[from], Math.atan2(y[out] - y[from], x[out] - x[from]), p, p, k, along(from), pitch * 0.74);
            continue;
          }
          const i = wrap(from + Math.round((m * each) / step));
          put(x[i], y[i], way(i), Math.min(each, p * 1.3), p, k, along(i), pitch * 0.76);
        }
      }
    }
  }

  // The wall inside the last row that follows the edge: level courses, each half a stone off the one under it.
  if (following < deepest / p) {
    const inner = following * p;
    const top = Math.floor(roll() * p);
    for (let r = top, course = 0; r < rows; r += p, course++) {
      const shift = course % 2 ? p / 2 : 0;
      for (let c = shift; c < cols; c += p) {
        const i = Math.round(r) * cols + Math.round(c);
        if (i < field.length && field[i] >= inner + p * 0.42) put(c, r, 0, p, p, following + course, c / cols, pitch * 0.8);
      }
    }
  }

  yield;
  // What is still open is closed with smaller stones, the widest gap first.
  const bare = Uint8Array.from(open);
  for (let i = 0; i < pile.n; i++) {
    const cx = (pile.x[i] - x0) * q;
    const cy = (pile.y[i] - y0) * q;
    const hw = ((pile.w[i] + joint) / 2) * q;
    const hh = ((pile.h[i] + joint) / 2) * q;
    const far = Math.ceil(Math.hypot(hw, hh));
    const cos = Math.cos(pile.a[i]);
    const sin = Math.sin(pile.a[i]);
    for (let r = Math.max(0, Math.floor(cy - far)); r <= Math.min(rows - 1, cy + far); r++) {
      for (let c = Math.max(0, Math.floor(cx - far)); c <= Math.min(cols - 1, cx + far); c++) {
        const dx = c - cx;
        const dy = r - cy;
        if (Math.abs(dx * cos + dy * sin) <= hw && Math.abs(dy * cos - dx * sin) <= hh) bare[r * cols + c] = 0;
      }
    }
  }
  yield;
  const gap = yield* distances(bare, cols, rows);
  yield;
  const least = p * 0.2;
  const places: number[] = [];
  for (let i = 0; i < gap.length; i++) if (gap[i] >= least) places.push(i);
  places.sort((a, b) => gap[b] - gap[a] || a - b);
  for (const i of places) {
    const c = i % cols;
    const r = (i / cols) | 0;
    const size = Math.min(gap[i] * 2.1, p);
    const x = x0 + c / q;
    const y = y0 + r / q;
    const close = near.nearest(x, y);
    if (close.i >= 0 && close.d < (size / q + Math.min(pile.w[close.i], pile.h[close.i])) * 0.5) continue;
    const a = close.i >= 0 ? pile.a[close.i] : 0;
    const row = close.i >= 0 ? pile.row[close.i] : 0;
    const at = close.i >= 0 ? pile.at[close.i] : 0;
    put(c, r, a, size + joint * q * 0.5, size + joint * q * 0.5, row + 1, at, 0);
  }
  return pile.laid();
}
