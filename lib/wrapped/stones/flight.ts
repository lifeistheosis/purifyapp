// How stones travel from one picture to the next (Purify Wrapped, N85).
//
// A flight is a pure function: the same stones, the same two pictures and the same moment give the same answer, on the
// screen and in the video. Nothing in it knows a clock. Each stone lifts, turns over in the air, and is set; nothing
// bounces.
//
// How they travel is the reader's own. What they came for in the first steps picks the way (wayOf, ../who.ts): prayer
// rises like incense, the Gospels turn like a page, history pours like sand, quiet falls like snow.

import { dice, type Laid } from "./lay";

/** Every stone there is, as it stands at one moment. z is its height over the ground, towards the eye. */
export type Stones = {
  n: number;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  /** The way it lies on the ground, and how far it is turned over, about its two own sides (radians). */
  a: Float32Array;
  over: Float32Array;
  side: Float32Array;
  w: Float32Array;
  h: Float32Array;
  tone: Float32Array;
};

/** Where it all happens, in points, and the middle of the pictures on it. */
export type Stage = { w: number; h: number; cx: number; cy: number };

/** The ways a reader can have (../who.ts). */
export const READERS_WAYS = ["gather", "rise", "turn", "ring", "walk", "pour", "swing", "snow"] as const;
/** And four that belong to a moment, not to a reader: a stone falls, stones are counted out one by one, the room flies past, a wall goes up. */
export const WAYS = [...READERS_WAYS, "fall", "count", "through", "pave"] as const;
export type Way = (typeof WAYS)[number];

/** The parts of a picture that move by themselves once they are laid. */
export const PART = { still: 0, flame: 1, water: 2, ship: 3, bell: 4, snow: 5, ripple: 6, wave: 7 } as const;
/** One of several of a kind, which moves apart from the others: the third flame. */
export const partOf = (kind: number, which: number): number => kind + 8 * which;

/** How deep the dark is, where the stones that are not needed lie. */
export const DEEP = -900;

const TURN = Math.PI * 2;

export function makeStones(n: number): Stones {
  const f = () => new Float32Array(n);
  return { n, x: f(), y: f(), z: f(), a: f(), over: f(), side: f(), w: f(), h: f(), tone: f() };
}

const LISTS = ["x", "y", "z", "a", "over", "side", "w", "h", "tone"] as const;

/** The same stones, as they stand now, in lists of their own. */
export function copyStones(s: Stones): Stones {
  const out = makeStones(s.n);
  for (const k of LISTS) out[k].set(s[k]);
  return out;
}

/** All of them in the dark, spread under the stage. */
export function inTheDark(n: number, stage: Stage, size: number, seed = 11): Stones {
  const s = makeStones(n);
  const roll = dice(seed);
  for (let i = 0; i < n; i++) {
    s.x[i] = (roll() * 1.6 - 0.3) * stage.w;
    s.y[i] = (roll() * 1.4 - 0.2) * stage.h;
    s.z[i] = DEEP - roll() * 300;
    s.a[i] = roll() * TURN;
    s.w[i] = s.h[i] = size;
    s.tone[i] = 0.8 + roll() * 0.2;
  }
  return s;
}

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Out of rest and into rest, with no jerk at either end. */
const smooth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
/** Swift, then long into rest: how a stone is set. */
const setDown = (u: number) => 1 - (1 - u) * (1 - u) * (1 - u);

/** In what order a way takes the stones, as a number from 0 to 1 for a place on the stage. */
function order(way: Way, x: number, y: number, row: number, at: number, stage: Stage): number {
  const cx = (x - stage.cx) / stage.w;
  const cy = (y - stage.cy) / stage.h;
  switch (way) {
    case "turn":
      return clamp(0.5 + cx) * 0.94 + clamp(y / stage.h) * 0.06;
    case "ring":
      return clamp(Math.hypot(cx * stage.w, cy * stage.h) / (stage.w * 0.62));
    case "pour":
      return clamp(0.5 - cy) * 0.92 + at * 0.08;
    case "walk":
      return clamp(0.5 + cy) * 0.7 + clamp(0.5 + cx) * 0.3;
    case "rise":
      return clamp(0.5 - cy) * 0.75 + clamp(Math.abs(cx) * 2) * 0.25;
    case "swing":
      return clamp(0.5 + cx) * 0.5 + clamp(0.5 + cy) * 0.5;
    case "snow":
      return clamp(0.5 - cy);
    case "count":
      return clamp(at);
    case "through":
      return 1 - clamp(Math.hypot(cx * stage.w, cy * stage.h) / (stage.w * 0.62));
    case "fall":
      return at * 0.2;
    case "pave":
      return at;
    default:
      // As a hand lays them: the edge first, all round, then the next row inside it.
      return clamp(row * 0.11 + at * 0.34 + clamp(0.5 + cy) * 0.2);
  }
}

/** How long one stone is on its way, as a share of the whole flight. */
const OWN: Record<Way, number> = { gather: 0.52, rise: 0.52, turn: 0.5, ring: 0.52, walk: 0.52, pour: 0.44, swing: 0.6, snow: 0.62, fall: 0.8, count: 0.2, through: 0.58, pave: 0.4 };

type Bounds = { x0: number; x1: number; y0: number; y1: number };

export class Flight {
  readonly n: number;
  /** Something in the picture it lands in goes on moving. */
  readonly lives: boolean;
  private readonly to: Stones;
  private readonly late: Float32Array;
  private readonly sway: Float32Array;
  private readonly lift: Float32Array;
  private readonly spinOver: Float32Array;
  private readonly spinSide: Float32Array;
  private readonly part: Uint8Array;
  private readonly bounds: Partial<Record<number, Bounds>> = {};

  constructor(
    private readonly from: Stones,
    target: Laid,
    readonly way: Way,
    private readonly stage: Stage,
    seed = 5,
  ) {
    const n = from.n;
    if (target.n > n) throw new Error(`a picture of ${target.n} stones, and only ${n} of them`);
    this.n = n;
    const roll = dice(seed);
    const to = makeStones(n);
    this.to = to;
    const late = new Float32Array(n);
    this.part = new Uint8Array(n);

    // Who goes where: both pictures in the same order, so neighbours travel together as a flock does, and few cross.
    const lying: number[] = [];
    const deep: number[] = [];
    for (let i = 0; i < n; i++) (from.z[i] > DEEP * 0.5 ? lying : deep).push(i);
    const ringed = way === "gather" || way === "count" || way === "fall";
    const key = new Float32Array(n);
    for (const i of lying) key[i] = order(ringed ? "ring" : way, from.x[i], from.y[i], 0, 0, stage);
    lying.sort((a, b) => key[a] - key[b] || a - b);
    const places = Array.from({ length: target.n }, (_, k) => k);
    const when = new Float32Array(target.n);
    for (let k = 0; k < target.n; k++) when[k] = order(way, target.x[k], target.y[k], target.row[k], target.at[k], stage);
    const flock = new Float32Array(target.n);
    for (let k = 0; k < target.n; k++) flock[k] = ringed ? order("ring", target.x[k], target.y[k], 0, 0, stage) : when[k];
    places.sort((a, b) => flock[a] - flock[b] || a - b);

    // More places than stones on the ground: every few places a stone comes up out of the dark. Fewer: every few stones
    // one goes back into it.
    const taken = new Int32Array(target.n).fill(-1);
    const staying = Math.min(lying.length, target.n);
    for (let k = 0; k < staying; k++) taken[places[Math.floor((k * target.n) / staying)]] = lying[Math.floor((k * lying.length) / staying)];
    const used = new Uint8Array(n);
    for (let k = 0; k < target.n; k++) if (taken[k] >= 0) used[taken[k]] = 1;
    const spare = [...deep, ...lying].filter((i) => !used[i]);
    for (let k = 0, d = 0; k < target.n; k++) {
      if (taken[k] >= 0) continue;
      taken[k] = spare[d++];
      used[taken[k]] = 1;
    }
    for (let k = 0; k < target.n; k++) {
      const i = taken[k];
      to.x[i] = target.x[k];
      to.y[i] = target.y[k];
      // A stone is the same either way round, so it takes the short way.
      to.a[i] = from.a[i] + halfTurn(target.a[k] - from.a[i]);
      to.w[i] = target.w[k];
      to.h[i] = target.h[k];
      to.tone[i] = target.tone[k];
      if (target.z) to.z[i] = target.z[k];
      if (target.over) to.over[i] = target.over[k];
      if (target.side) to.side[i] = target.side[k];
      late[i] = when[k];
      const p = target.part[k];
      if (!p) continue;
      this.part[i] = p;
      const b = (this.bounds[p] ??= { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
      b.x0 = Math.min(b.x0, to.x[i]);
      b.x1 = Math.max(b.x1, to.x[i]);
      b.y0 = Math.min(b.y0, to.y[i]);
      b.y1 = Math.max(b.y1, to.y[i]);
    }
    this.lives = Object.keys(this.bounds).length > 0;
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      // Back into the dark, from where it is. What lies there already stays there, and is never seen to fly.
      const lay = from.z[i] > DEEP * 0.5;
      to.x[i] = from.x[i] + (lay ? (roll() - 0.5) * stage.w * 0.5 : 0);
      to.y[i] = from.y[i] + (lay ? (roll() - 0.5) * stage.w * 0.5 : 0);
      to.z[i] = lay ? DEEP - roll() * 300 : from.z[i];
      to.a[i] = from.a[i];
      to.w[i] = from.w[i];
      to.h[i] = from.h[i];
      to.tone[i] = from.tone[i];
      late[i] = lay ? roll() * 0.5 : Infinity;
    }
    this.late = late;
    this.sway = Float32Array.from({ length: n }, () => roll() * 2 - 1);
    // Most keep low; a few pass close to the eye, and give the room its depth.
    this.lift = Float32Array.from({ length: n }, () => {
      const u = roll();
      return u > 0.97 ? 0.62 + roll() * 0.18 : 0.1 + u * 0.24;
    });
    this.spinOver = Float32Array.from({ length: n }, () => (roll() < 0.5 ? -1 : 1) * (roll() < 0.3 ? 2 : 1));
    this.spinSide = Float32Array.from({ length: n }, () => (roll() < 0.5 ? 0 : roll() < 0.5 ? -1 : 1));
  }

  /** The stones at `t`, 0 as they stood and 1 as they are laid. `seconds` moves the parts that live, a flame or the sea. */
  at(t: number, out: Stones, seconds = 0): Stones {
    const { from, to, way, stage, late, sway, lift, spinOver, spinSide, n } = this;
    const W = stage.w;
    const H = stage.h;
    const eye = eyeOf(stage);
    const own = OWN[way];
    for (let i = 0; i < n; i++) {
      const u = clamp((t - late[i] * (1 - own)) / own);
      if (u <= 0 || u >= 1) {
        const o = u <= 0 ? from : to;
        for (const k of LISTS) out[k][i] = o[k][i];
        if (u >= 1 && this.part[i]) this.live(i, 1, seconds, out);
        continue;
      }
      const ax = from.x[i];
      const ay = from.y[i];
      const az = from.z[i];
      const bx = to.x[i];
      const by = to.y[i];
      const bz = to.z[i];
      const s = sway[i];
      const e = smooth(u);
      const air = Math.sin(Math.PI * u); // 0 on the ground, 1 halfway
      let x = ax + (bx - ax) * e;
      let y = ay + (by - ay) * e;
      let z = az + (bz - az) * e + lift[i] * eye * air * air;
      let over = spinOver[i] * TURN * e;
      let side = spinSide[i] * TURN * e;
      switch (way) {
        case "rise": {
          // Incense: up and away in a wavering thread, and up into its place from under it.
          x += Math.sin(u * 7 + s * 3) * W * 0.07 * air;
          const far = H * (0.42 + 0.14 * s);
          y = u < 0.5 ? ay - far * smooth(u * 2) * (0.6 + u) : by + far * (1 - setDown(u * 2 - 1));
          // Between the two it is out of sight: it goes up into the dark, and comes up out of it.
          const gone = 1 - clamp(Math.abs(u - 0.5) * 7);
          z += (DEEP - z) * smooth(gone);
          break;
        }
        case "turn": {
          // A page: over the fold in the middle, from one side to the other, and flat again.
          const round = Math.PI * e;
          const reach = (ax - stage.cx) * (1 - e) + (stage.cx - bx) * e;
          x = stage.cx + reach * Math.cos(round);
          z = az + (bz - az) * e + Math.abs(reach) * Math.sin(round) * 0.95;
          // On its edge halfway; from there on it is its other face that is seen.
          side = -Math.sign(reach || 1) * (round < Math.PI / 2 ? round : round - Math.PI);
          over = 0;
          break;
        }
        case "ring": {
          // A ring on water: each is pushed out from the middle as the ring passes, and comes to its own place.
          const far = Math.hypot(x - stage.cx, y - stage.cy) || 1;
          const push = W * 0.16 * air;
          x += ((x - stage.cx) / far) * push;
          y += ((y - stage.cy) / far) * push;
          break;
        }
        case "walk": {
          // In ranks: along the rank first, then up or down into place.
          x = ax + (bx - ax) * smooth(clamp(u * 1.55));
          y = ay + (by - ay) * smooth(clamp((u - 0.35) * 1.54)) - Math.abs(Math.sin(u * 9.42)) * 5 * air;
          break;
        }
        case "pour": {
          // Sand: it runs out under the picture, and comes down from over it.
          const neck = stage.cx + s * W * 0.05;
          if (u < 0.5) {
            x = ax + (neck - ax) * smooth(u * 2) * 0.8;
            y = ay + (H * 1.08 - ay) * u * u * 4;
          } else {
            const land = setDown((u - 0.5) * 2);
            x = neck + (bx - neck) * (0.2 + 0.8 * land);
            y = -H * 0.08 + (by + H * 0.08) * land;
          }
          break;
        }
        case "swing": {
          // A censer on its chains: it swings out, back through the middle, and is still.
          const arc = Math.sin(u * 9.42) * (1 - e) * 0.34;
          const lx = x - stage.cx;
          const ly = y + H * 0.25;
          const cos = Math.cos(arc);
          const sin = Math.sin(arc);
          x = stage.cx + lx * cos - ly * sin;
          y = -H * 0.25 + lx * sin + ly * cos;
          break;
        }
        case "snow": {
          // Snow: it sinks out of the picture, and comes down into the next, slowly and a little to each side.
          const drift = Math.sin(u * 5 + s * 3) * W * 0.05;
          if (u < 0.415) {
            const gone = clamp(u * 2.41);
            x = ax + drift * gone;
            y = ay + gone * gone * H * 0.3;
            z = az + (DEEP - az) * gone * gone;
          } else {
            const here = clamp((u - 0.415) / 0.585);
            const k = setDown(here);
            x = bx + drift * (1 - k);
            y = by - H * 0.46 * (1 - k);
            z = bz + lift[i] * eye * 0.5 * (1 - k) + DEEP * clamp(1 - here * 5);
          }
          break;
        }
        case "fall": {
          // One stone, or a few: out of the height, turning, and it lies.
          const down = Math.pow(u, 2.3);
          x = bx + s * W * 0.06 * (1 - down);
          y = by - H * 0.72 * (1 - down);
          z = bz + eye * 0.5 * (1 - down);
          over = spinOver[i] * TURN * down;
          side = 0;
          break;
        }
        case "count": {
          // Counted out one after another: each comes from outside in to its own place.
          const far = Math.hypot(bx - stage.cx, by - stage.cy) || 1;
          const k = setDown(u);
          const off = W * 0.9 * (1 - k);
          const bow = (1 - k) * 0.7;
          const dx = (bx - stage.cx) / far;
          const dy = (by - stage.cy) / far;
          x = bx + (dx * Math.cos(bow) - dy * Math.sin(bow)) * off;
          y = by + (dx * Math.sin(bow) + dy * Math.cos(bow)) * off;
          z = bz + eye * 0.3 * (1 - k);
          break;
        }
        case "through": {
          // The reader goes on into the dark: what was there flies past them, and what comes rises out of the deep.
          if (u < 0.45) {
            const k = u / 0.45;
            x = ax + (ax - stage.cx) * k * k * 0.5;
            y = ay + (ay - stage.cy) * k * k * 0.5;
            z = az + (eye * 0.96 - az) * k * k * k;
          } else {
            const k = setDown((u - 0.45) / 0.55);
            x = bx + (bx - stage.cx) * (1 - k) * 0.9;
            y = by + (by - stage.cy) * (1 - k) * 0.9;
            z = bz + DEEP * 1.1 * (1 - k);
          }
          break;
        }
        case "pave": {
          // Course upon course: each rises from where it is to just over its place, and is pressed down into it.
          const to1 = smooth(clamp(u * 1.35));
          x = ax + (bx - ax) * to1;
          y = ay + (by - ay) * to1;
          z = az + (bz - az) * setDown(clamp(u * 1.6)) + eye * 0.16 * air * air;
          over *= 0.5;
          side = 0;
          break;
        }
        default: {
          // They gather: out of every side in one wide turn, and each is set where it belongs.
          const bow = 0.62 * air * (1 - e * 0.4) * (0.8 + s * 0.2);
          const cos = Math.cos(bow);
          const sin = Math.sin(bow);
          const wide = 1 + 0.38 * air;
          const lx = x - stage.cx;
          const ly = y - stage.cy;
          x = stage.cx + (lx * cos - ly * sin) * wide;
          y = stage.cy + (lx * sin + ly * cos) * wide;
        }
      }
      out.x[i] = x;
      out.y[i] = y;
      out.z[i] = z;
      out.a[i] = from.a[i] + (to.a[i] - from.a[i]) * e;
      out.over[i] = from.over[i] * (1 - e) + to.over[i] * e + over;
      out.side[i] = from.side[i] * (1 - e) + to.side[i] * e + side;
      out.w[i] = from.w[i] + (to.w[i] - from.w[i]) * e;
      out.h[i] = from.h[i] + (to.h[i] - from.h[i]) * e;
      out.tone[i] = from.tone[i] + (to.tone[i] - from.tone[i]) * e;
      if (this.part[i]) this.live(i, e, seconds, out);
    }
    return out;
  }

  /** What lives in a picture goes on: a flame bends and stands up again, the sea goes by, a ship rides on it. */
  private live(i: number, share: number, seconds: number, out: Stones): void {
    const part = this.part[i] % 8;
    const b = this.bounds[this.part[i]]!;
    const x = this.to.x[i];
    const y = this.to.y[i];
    const wide = b.x1 - b.x0 || 1;
    const high = b.y1 - b.y0 || 1;
    // What moves over its ground stands a little before it.
    out.z[i] += 5 * share;
    if (part === PART.flame) {
      const up = (b.y1 - y) / high;
      const own = this.part[i] * 0.7;
      const bend = (0.085 * Math.sin(seconds * 2.1 + own + up * 1.7) + 0.04 * Math.sin(seconds * 3.7 + own + up * 3.1)) * Math.pow(up, 1.5);
      out.x[i] += bend * high * share;
      out.y[i] += 0.028 * Math.sin(seconds * 2.9) * up * high * share;
      out.a[i] += bend * 0.9 * share;
    } else if (part === PART.water) {
      const phase = ((x - b.x0) / wide) * 9 - seconds * 1.3 + (y - b.y0) * 0.05;
      out.y[i] += Math.sin(phase) * wide * 0.009 * share;
      out.a[i] += Math.cos(phase) * 0.07 * share;
    } else if (part === PART.ship) {
      const lean = Math.sin(seconds * 0.9) * 0.026 * share;
      const mx = (b.x0 + b.x1) / 2;
      out.x[i] += -(y - b.y1) * lean;
      out.y[i] += (x - mx) * lean + Math.sin(seconds * 1.3) * high * 0.007 * share;
      out.a[i] += lean;
    } else if (part === PART.bell) {
      // From its own beam, slowly, as a heavy thing swings.
      const swing = Math.sin(seconds * 1.9) * 0.15 * share;
      const mx = (b.x0 + b.x1) / 2;
      out.x[i] += -(y - b.y0) * swing;
      out.y[i] += (x - mx) * swing;
      out.a[i] += swing;
    } else if (part === PART.ripple) {
      // Ring after ring it lifts each stone and tips it, and the light runs out with it.
      const far = Math.hypot(x - (b.x0 + b.x1) / 2, y - (b.y0 + b.y1) / 2);
      const wave = Math.sin(seconds * 2.2 - far * 0.045);
      out.z[i] += Math.max(0, wave) * 9 * share;
      out.over[i] += Math.cos(seconds * 2.2 - far * 0.045) * 0.42 * share;
    } else if (part === PART.wave) {
      // It stands in the air, and breathes: the farther from the ground, the wider.
      const far = (b.y1 - y) / high;
      const own = this.sway[i] * 3 + (x - b.x0) / wide * 4;
      out.y[i] += Math.sin(seconds * 0.9 + own) * high * 0.018 * far * share;
      out.x[i] += Math.cos(seconds * 0.7 + own) * wide * 0.01 * far * share;
      out.over[i] += Math.sin(seconds * 0.8 + own * 1.7) * 0.5 * far * share;
      out.side[i] += Math.cos(seconds * 0.6 + own * 1.3) * 0.4 * far * share;
    } else if (part === PART.snow) {
      // It sinks, and a flake that has left the picture's foot comes in again at its head.
      const k = ((x * 7.3) % 1) + 0.6;
      const down = ((((y - b.y0) + seconds * high * 0.05 * k) % high) + high) % high;
      out.y[i] += (b.y0 + down - y) * share;
      out.x[i] += Math.sin(seconds * 0.9 * k + x) * wide * 0.012 * share;
      out.a[i] += seconds * 0.5 * (k - 1) * share;
    }
  }
}

/** The same angle, as the shortest turn that leaves a stone lying the same way: a half turn changes nothing. */
function halfTurn(a: number): number {
  let d = a % Math.PI;
  if (d > Math.PI / 2) d -= Math.PI;
  if (d < -Math.PI / 2) d += Math.PI;
  return d;
}

/** How far the eye is from the ground. */
export const eyeOf = (stage: Stage) => Math.max(stage.w, stage.h) * 1.15;
