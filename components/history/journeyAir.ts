// The air of a step's moment, and the life of the board (the journey's Plus
// look, 2.0, the website first; docs/plans/v2.0/history-journey.md, "the Plus
// look" and "His word on the effects, 2026-12-04"). Smoke rising off the land
// walls for the bombardment of 12 April and the final assault of 29 May, and
// the candles of the last service in Hagia Sophia on 28 May as a soft warm
// pool on the ground there, only where a step says so (its `air`, from
// data/history/journeys/<slug>.json through lib/history/journey.ts). And, at
// his word of 2026-12-04 ("at the bare minimum for plus add small effects
// (fire, smoke, horses running, and arrows guiding the users experience)"),
// the board's own life while its step is read (lib/history/board.ts): a gun's
// mouth flashing now and then with its puff of smoke, low fires on the walls
// where the guns strike with their embers rising, and the Sultan's horsemen at
// the gallop. Light is a pool or a glow, never beams. The arrows are the
// stage's own (components/history/EventJourney.tsx).
//
// One 2D canvas over the board's pieces, under its marks, names, pictures and
// card. It runs only for a reader with Plus and the app's motion on, only
// while a step has air or life or its air is fading, only while the stage is
// on the screen and the page is in front, and not at all while the device
// saves (Data Saver on, or the battery low and not charging, where the browser
// says so). Between those times nothing runs.
//
// Every move is at a steady speed: a puff rises, drifts with the wind and grows
// at one rate, comes in and goes out along straight lines; a horseman runs at
// one speed and comes and goes along straight lines; the candlelight breathes
// slowly, and a fire on the walls flickers gently about its own brightness.
// Nothing springs or settles. A gun's flash is short and small, up along one
// line and down along one, and never more than three flashes in any second
// anywhere on the board (FIRE.gap), as WCAG 2.3.1 holds the website. None of
// the colours is a gold, a yellow or an amber, as lib/ui/goldTone.ts measures
// them: the fire is a white heat and orange, as a fire is.
//
// The words on the stage (the city's title, the places' names) keep 4.5:1 on
// every palette over the air as over the ground. The ground's pictures keep
// their lightest pixel at 0.100 of white's luminance
// (scripts/maps/build_constantinople_relief.py). The candlelight is no lighter
// than that (CANDLE), and a colour laid over another is never lighter than the
// lighter of the two, so the pool can lie under a name. The smoke, the fire
// and the horsemen are lighter, or may be, so they are cleared from under
// every word on the stage and a little around it (WORD_ROOM), and no word
// stands on them (lib/history/__tests__/journeyPlus.test.ts).

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import pieces from "@/data/history/board/pieces.json";
import { PIECE_HEIGHT, along, lengthOf, pieceHeight, type BoardFire, type BoardRide } from "@/lib/history/board";
import type { AirKind } from "@/lib/history/journey";
import type { Pt } from "@/lib/history/journeyCamera";

/** The smoke's grey: light, as smoke over a dark ground is, and so kept off the words. */
export const SMOKE = [152, 150, 146] as const;
/** The candles' warm light: no lighter than the ground's lightest pixel, so it may lie under a name; orange, as a candle's light is, and never an amber. */
export const CANDLE = [124, 68, 40] as const;
/** The fire's colours: its white heat, its flame, the flame's deep edge, and an ember. */
export const FLAME_HOT = [255, 240, 228] as const;
export const FLAME = [255, 128, 56] as const;
export const FLAME_DEEP = [214, 70, 32] as const;
export const EMBER = [255, 106, 48] as const;
/** The ground's lightest pixel, as a share of white's light (scripts/maps/build_constantinople_relief.py). */
export const GROUND_LIGHTEST = 0.1;
/** How far around a word the air is cleared, in CSS px, before its edge softens over SOFTENS more. */
export const WORD_ROOM = 4;
export const SOFTENS = 12;

/** A step's air, where it rises, in the ground's units. */
export type StepAir = { kind: AirKind; at: Pt[] };

/** What the board adds to the air in a step, while its board is read (not while its picture holds the screen). */
export type BoardLife = { fire: readonly BoardFire[]; rides: readonly BoardRide[] };

/** A word's box on the stage, in CSS px from its top left. */
export type WordBox = { x: number; y: number; w: number; h: number };

/** How the stage shows the ground just now: its size, its lean, where a point of the ground stands on it, and the words on it. */
export type Look = {
  w: number;
  h: number;
  /** The ground's lean, in degrees (lib/history/journeyCamera.ts, TILT). */
  deg: number;
  /** A point of the ground on the stage, with how much nearer the lean brings it (k). */
  at: (p: Pt) => Pt & { k: number };
  /** The words standing on the stage now: the air is kept off them. */
  words: WordBox[];
  /** CSS px to one of the ground's units: the fire and the horsemen are the pieces' size (lib/history/board.ts). */
  zoom: number;
};

// The smoke's sizes are parts of the stage's shorter side, not of the ground:
// the stage shows the walls at a few hundred metres to its width on a phone,
// and smoke drawn to the ground's own scale there would be a speck. So the air
// is drawn as a map's picture of it, the same on every screen. The fire and the
// horsemen are sized as the pieces they stand among.

/** The smoke, in parts of the stage's shorter side, and seconds. */
export const PUFF = {
  /** Each place on the walls sends up a puff every so often. */
  every: [1.1, 1.9],
  /** How long a puff lives. */
  life: [6.5, 8.5],
  /** How far from its place on the wall it leaves. */
  spread: 0.012,
  /** Its size when it leaves the wall, and when it is gone. */
  from: 0.02,
  to: 0.095,
  /** How high it rises in its life. */
  rise: 0.16,
  /** The wind it drifts on, each second: east and a little north, into the city. */
  wind: { x: 0.008, y: -0.002 },
  /** How strong it is at its fullest. */
  strongest: [0.32, 0.5],
  /** The part of its life it takes to come in. */
  comes: 0.12,
} as const;

/** The candlelight's pool, in parts of the stage's shorter side, and seconds. */
export const POOL = {
  /** Its reach on the ground. */
  reach: 0.1,
  /** How strong it is at its middle. */
  strongest: 0.62,
  /** Its slow breath: two slow waves, so it never beats like a clock. */
  breath: [6, 9.7],
} as const;

/**
 * Fire, small and real: at the guns and on the walls they strike, never on a
 * person. Sizes are parts of a gun's height on the board (a flash) or a
 * tower's (a fire on the walls); times are seconds.
 */
export const FIRE = {
  /** The least time between two flashes anywhere on the board: never more than three in any second (WCAG 2.3.1). */
  gap: 0.42,
  /** Each gun's own wait between its shots: a great gun was slow to load. */
  every: [2.8, 5.6],
  /** A flash: up along one line, then down along one. */
  rises: 0.05,
  falls: 0.26,
  /** Its reach: the white heat at the gun's mouth, and the orange blast round it, longer the way the gun points. */
  core: 0.3,
  glow: 0.9,
  long: 1.7,
  /** A fire on the walls: a few tongues of flame, each this part of a tower's height. */
  tongues: 4,
  tall: 0.62,
  /** How far it flickers about its own brightness, either way: gently, never a flash. */
  flicker: 0.14,
  /** Its embers: one every so often, each living so long and rising so far (in a tower's height) as it goes. */
  embers: [0.3, 0.65],
  emberLife: [1.1, 1.9],
  emberRise: 1.5,
  /** Its smoke: a puff every so often, a little smaller than the walls'. */
  smoke: [1.7, 2.8],
} as const;

/** The horsemen at the gallop: Muybridge's eleven frames of one stride (scripts/history/board_pieces.py). */
export const GALLOP = {
  /** The stride's frames a second: Muybridge's camera took them about a twenty-fifth of a second apart; a small piece reads them slower. */
  fps: 14,
  /** How fast they run, in their own heights a second. */
  speed: 2.4,
  /** After each run the file rests this part of a run, then rides again. */
  rest: 0.75,
  /** The part of the way they take to come in, and to go. */
  fade: 0.14,
  /** Between two riders of a file, a part of the way. */
  file: 0.12,
  /** How far a rider rides beside the line, in its own height. */
  aside: 0.3,
} as const;

/** How long the air takes to come in when its step comes, and to go when the step goes. */
export const COMES = 1;
export const GOES = 1.2;

/** A puff's strength through its life, `u` from 0 at its start to 1 at its end: in along a line, then out along one. */
export function puffStrength(u: number): number {
  if (u <= 0 || u >= 1) return 0;
  return u < PUFF.comes ? u / PUFF.comes : (1 - u) / (1 - PUFF.comes);
}

/** The candlelight's breath at `t` seconds: between 0.82 and 1, never past either. */
export function breathAt(t: number): number {
  const [a, b] = POOL.breath;
  const wave = 0.6 * Math.sin((2 * Math.PI * t) / a) + 0.4 * Math.sin((2 * Math.PI * t) / b + 1.3);
  return 0.91 + 0.09 * wave;
}

/** A gun's flash `age` seconds after the shot: up along one line, down along one, nothing outside it. */
export function flashStrength(age: number): number {
  if (age <= 0 || age >= FIRE.rises + FIRE.falls) return 0;
  return age < FIRE.rises ? age / FIRE.rises : 1 - (age - FIRE.rises) / FIRE.falls;
}

/** A fire's brightness at `t` seconds about its own, within FIRE.flicker either way: three slow waves, so it never beats. */
export function flickerAt(t: number, seed: number): number {
  const w =
    0.5 * Math.sin(2 * Math.PI * 1.3 * t + seed) +
    0.3 * Math.sin(2 * Math.PI * 2.1 * t + 2.1 * seed) +
    0.2 * Math.sin(2 * Math.PI * 3.4 * t + 3.7 * seed);
  return 1 + FIRE.flicker * w;
}

/**
 * A step's guns, each firing in its own time, and never two flashes nearer
 * than FIRE.gap anywhere on the board: so never more than three in a second.
 */
export function gunCrew(count: number, r: () => number): { fire: (now: number) => number | null } {
  let last = -Infinity;
  // The first shots come soon after the board is read, one after another.
  const next = Array.from({ length: count }, (_, i) => 0.25 + i * FIRE.gap * 1.6 + r() * 0.6);
  return {
    fire(now) {
      if (now - last < FIRE.gap) return null;
      let pick = -1;
      for (let i = 0; i < count; i += 1) if (now >= next[i] && (pick < 0 || next[i] < next[pick])) pick = i;
      if (pick < 0) return null;
      last = now;
      next[pick] = now + between(r, FIRE.every);
      return pick;
    },
  };
}

/**
 * Where the `i`th rider of a file is at `t` seconds, on a way that takes `run`
 * seconds at the gallop: how far along it (0 to 1) and how much of the rider
 * shows, or null while the rider is not on it (before the file sets off, after
 * the rider is home, and while the file rests). `phase` sets the file's own
 * time, so two files do not ride as one.
 */
export function riderAt(t: number, run: number, i: number, phase: number): { f: number; shows: number } | null {
  const cycle = run * (1 + GALLOP.rest);
  const local = ((((t + phase * cycle) % cycle) + cycle) % cycle) - i * GALLOP.file * run;
  if (local <= 0 || local >= run) return null;
  const f = local / run;
  return { f, shows: Math.min(1, f / GALLOP.fade, (1 - f) / GALLOP.fade) };
}

/** A colour's share of white's light (WCAG). */
export function luminance([r, g, b]: readonly number[]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** The same numbers every time, so a still of the stage is the same still. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function between(r: () => number, [a, b]: readonly [number, number]): number {
  return a + (b - a) * r();
}

/** Takes the air away from under a word and its room, wholly, then less and less over SOFTENS px. */
function clearAround(g: CanvasRenderingContext2D, b: WordBox): void {
  const steps = 4;
  const shape = (pad: number) => {
    g.beginPath();
    if (g.roundRect) g.roundRect(b.x - pad, b.y - pad, b.w + 2 * pad, b.h + 2 * pad, pad);
    else g.rect(b.x - pad, b.y - pad, b.w + 2 * pad, b.h + 2 * pad);
    g.fill();
  };
  g.fillStyle = "#000";
  g.globalAlpha = 0.3;
  for (let i = steps; i >= 1; i -= 1) shape(WORD_ROOM + (SOFTENS * i) / steps);
  g.globalAlpha = 1;
  g.fillRect(b.x - WORD_ROOM, b.y - WORD_ROOM, b.w + 2 * WORD_ROOM, b.h + 2 * WORD_ROOM);
}
const rgba = ([r, g, b]: readonly number[], a: number) => `rgba(${r},${g},${b},${a})`;

type Puff = { from: Pt; dx: number; dy: number; born: number; life: number; size: number; strongest: number; look: number; turn: number };
type Ember = { from: Pt; dx: number; born: number; life: number; size: number; sway: number };
type Shot = { at: Pt; born: number };

/** A soft, uneven puff of smoke, drawn once and laid down many times. */
function puffPicture(r: () => number): HTMLCanvasElement {
  const side = 96;
  const c = document.createElement("canvas");
  c.width = side;
  c.height = side;
  const g = c.getContext("2d");
  if (!g) return c;
  for (let i = 0; i < 7; i += 1) {
    const a = r() * 2 * Math.PI;
    const d = r() * 13;
    const x = side / 2 + Math.cos(a) * d;
    const y = side / 2 + Math.sin(a) * d;
    const reach = 17 + r() * 14;
    const soft = g.createRadialGradient(x, y, 0, x, y, reach);
    soft.addColorStop(0, rgba(SMOKE, 0.5));
    soft.addColorStop(0.55, rgba(SMOKE, 0.22));
    soft.addColorStop(1, rgba(SMOKE, 0));
    g.fillStyle = soft;
    g.fillRect(0, 0, side, side);
  }
  return c;
}

/** The horseman's strip of frames (data/history/board/pieces.json). */
const HORSE = pieces.pieces.horseman;
/** A great gun's shape, and its mouth from where it stands, in its own width and height (scripts/history/board_pieces.py's picture). */
const GUN_SHAPE = pieces.pieces.gun.w / pieces.pieces.gun.h;
export const MOUTH = { x: 0.43, y: -0.34 } as const;

export type AirScene = {
  /** What the step says now: its air, or none. */
  set: (air: StepAir | null) => void;
  /** What the board adds now: its fire and horsemen while its board is read, or none. */
  life: (life: BoardLife | null) => void;
  /** Moves the air on by `dt` seconds and draws it as the stage shows the ground; false once there is nothing left to draw. */
  frame: (dt: number, look: Look) => boolean;
  /** Whether there is air to draw, or coming or going. */
  busy: () => boolean;
  dispose: () => void;
};

/** The air for a canvas; null where the canvas cannot draw. */
export function airScene(canvas: HTMLCanvasElement, seed = 1453): AirScene | null {
  const g = canvas.getContext("2d");
  if (!g) return null;
  const r = seeded(seed);
  const pictures = [puffPicture(r), puffPicture(r), puffPicture(r)];
  // The canvas is drawn at the screen's own sharpness (to twice a CSS pixel), so the horsemen stay crisp.
  const sharp = Math.min(2, window.devicePixelRatio || 1);
  const strip = new Image();
  strip.decoding = "async";
  strip.src = HORSE.src;

  let now = 0;
  let air: StepAir | null = null;
  let smoke = 0;
  let candles = 0;
  let wells: Pt[] = [];
  let pool: Pt | null = null;
  let puffs: Puff[] = [];
  let next: number[] = [];

  let board: BoardLife | null = null;
  let lively = 0;
  let guns: Pt[] = [];
  let burns: Pt[] = [];
  let rides: { path: readonly Pt[]; riders: number; run: number; phase: number }[] = [];
  let crew: ReturnType<typeof gunCrew> | null = null;
  let shots: Shot[] = [];
  let embers: Ember[] = [];
  let emberNext: number[] = [];
  let burnSmoke: number[] = [];

  /** A puff from a place, `grown` the part of its life already behind it, `size` its size among the walls'. */
  const puff = (from: Pt, grown: number, size = 1): Puff => {
    const life = between(r, PUFF.life) * (size < 1 ? 0.7 : 1);
    const a = r() * 2 * Math.PI;
    const d = r() * PUFF.spread;
    return {
      from,
      dx: Math.cos(a) * d,
      dy: Math.sin(a) * d * 0.6,
      born: now - grown * life,
      life,
      size: (0.8 + r() * 0.45) * size,
      strongest: between(r, PUFF.strongest),
      look: Math.floor(r() * pictures.length),
      turn: r() * 2 * Math.PI,
    };
  };

  const clear = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
  };
  const busy = () => Boolean(air) || smoke > 0 || candles > 0 || Boolean(board) || lively > 0;

  return {
    set(said) {
      air = said;
      if (air?.kind === "smoke") {
        wells = air.at;
        // The smoke is already rising when its step comes, half grown, and comes in as a whole.
        if (!puffs.length) puffs = wells.flatMap((w) => [puff(w, r() * 0.22), puff(w, 0.22 + r() * 0.24)]);
        next = wells.map(() => now + r() * PUFF.every[1]);
      }
      if (air?.kind === "candles") pool = air.at[0] ?? null;
    },
    life(said) {
      board = said && (said.fire.length || said.rides.length) ? said : null;
      if (!board) return;
      guns = board.fire.filter((f) => f.kind === "gun").map((f) => f.at);
      burns = board.fire.filter((f) => f.kind === "burn").map((f) => f.at);
      crew = gunCrew(guns.length, r);
      shots = [];
      embers = [];
      emberNext = burns.map(() => now + r() * FIRE.embers[1]);
      burnSmoke = burns.map(() => now + r() * FIRE.smoke[0]);
      // Each file runs its way in the time its length takes at the gallop, in the ground's units.
      rides = board.rides.map((ride) => ({
        path: ride.path,
        riders: ride.riders,
        run: Math.max(0.8, lengthOf(ride.path) / (GALLOP.speed * PIECE_HEIGHT.horseman)),
        phase: r(),
      }));
    },
    busy,
    frame(dt, look) {
      now += dt;
      const wantSmoke = air?.kind === "smoke";
      const wantCandles = air?.kind === "candles";
      smoke = wantSmoke ? Math.min(1, smoke + dt / COMES) : Math.max(0, smoke - dt / GOES);
      candles = wantCandles ? Math.min(1, candles + dt / COMES) : Math.max(0, candles - dt / GOES);
      lively = board ? Math.min(1, lively + dt / COMES) : Math.max(0, lively - dt / GOES);

      if (wantSmoke) {
        wells.forEach((w, i) => {
          if (now >= next[i]) {
            puffs.push(puff(w, 0));
            next[i] = now + between(r, PUFF.every);
          }
        });
      }
      if (board) {
        const gun = crew?.fire(now);
        if (gun !== null && gun !== undefined && guns[gun]) {
          shots.push({ at: guns[gun], born: now });
          // The shot's own smoke, from the gun's mouth.
          puffs.push(puff({ x: guns[gun].x + MOUTH.x * GUN_SHAPE * PIECE_HEIGHT.gun, y: guns[gun].y }, 0, 0.55));
        }
        burns.forEach((b, i) => {
          if (now >= emberNext[i]) {
            embers.push({ from: b, dx: (r() - 0.5) * 0.5, born: now, life: between(r, FIRE.emberLife), size: 0.9 + r() * 0.8, sway: r() * 6 });
            emberNext[i] = now + between(r, FIRE.embers);
          }
          if (now >= burnSmoke[i]) {
            puffs.push(puff(b, 0, 0.7));
            burnSmoke[i] = now + between(r, FIRE.smoke);
          }
        });
      }
      const anySmoke = smoke > 0 || wantSmoke || lively > 0;
      puffs = anySmoke ? puffs.filter((p) => now - p.born < p.life) : [];
      shots = shots.filter((s) => now - s.born < FIRE.rises + FIRE.falls);
      embers = embers.filter((e) => now - e.born < e.life);
      if (!smoke && !wantSmoke) wells = [];
      if (!candles && !wantCandles) pool = null;
      if (!board && !lively) {
        guns = [];
        burns = [];
        rides = [];
        embers = [];
      }

      const W = Math.round(look.w * sharp);
      const H = Math.round(look.h * sharp);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      } else {
        clear();
      }
      g.setTransform(sharp, 0, 0, sharp, 0, 0);

      const lean = (look.deg * Math.PI) / 180;
      const side = Math.min(look.w, look.h);

      // The horsemen first: they ride on the ground, under the smoke.
      if (lively > 0 && rides.length && strip.complete && strip.naturalWidth > 0) {
        const fw = strip.naturalWidth / HORSE.frames;
        const fh = strip.naturalHeight;
        const drawn: { y: number; draw: () => void }[] = [];
        for (const ride of rides) {
          for (let i = 0; i < ride.riders; i += 1) {
            const at = riderAt(now, ride.run, i, ride.phase);
            if (!at) continue;
            const here = along(ride.path, at.f);
            const q = look.at(here.at);
            const ahead = look.at(along(ride.path, Math.min(1, at.f + 0.02)).at);
            const tall = pieceHeight("horseman", look.zoom, q.k, look.w, look.h);
            const wide = tall * (HORSE.w / HORSE.h);
            // Beside the line, by turns to one side and the other, across the way it runs.
            const heading = Math.atan2(ahead.y - q.y, ahead.x - q.x);
            const off = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * GALLOP.aside * tall;
            const x = q.x - Math.sin(heading) * off;
            const y = q.y + Math.cos(heading) * off;
            const frame = Math.floor(now * GALLOP.fps + i * 3.7 + ride.phase * 11) % HORSE.frames;
            const left = ahead.x < q.x;
            drawn.push({
              y,
              draw: () => {
                g.save();
                g.globalAlpha = at.shows * lively;
                g.translate(x, y);
                if (left) g.scale(-1, 1);
                g.drawImage(strip, frame * fw, 0, fw, fh, -HORSE.foot[0] * wide, -HORSE.foot[1] * tall, wide, tall);
                g.restore();
              },
            });
          }
        }
        // The farther first, so a nearer rider rides in front.
        drawn.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
      }

      if (puffs.length && (smoke > 0 || lively > 0)) {
        // A height off the ground shows on the stage by the lean, and as a map's
        // picture of rising smoke even when the ground lies flat.
        const up = Math.max(0.6, Math.sin(lean));
        for (const p of puffs) {
          const age = now - p.born;
          const u = age / p.life;
          const q = look.at(p.from);
          const reach = (PUFF.from + (PUFF.to - PUFF.from) * u) * p.size * side * q.k;
          const x = q.x + (p.dx + PUFF.wind.x * age) * side;
          const y = q.y + (p.dy + PUFF.wind.y * age - PUFF.rise * u * up) * side * q.k;
          if (reach < 0.5 || x + reach < 0 || x - reach > look.w || y + reach < 0 || y - reach > look.h) continue;
          g.save();
          g.globalAlpha = p.strongest * puffStrength(u) * Math.max(smoke, lively);
          g.translate(x, y);
          g.rotate(p.turn + u * 0.6);
          g.drawImage(pictures[p.look], -reach, -reach, reach * 2, reach * 2);
          g.restore();
        }
      }

      if (lively > 0 && (burns.length || shots.length || embers.length)) {
        g.save();
        g.globalCompositeOperation = "lighter";
        // The fires on the walls: a few tongues of flame, each swaying a little and flickering about its own brightness.
        burns.forEach((b, i) => {
          const q = look.at(b);
          const tower = pieceHeight("tower", look.zoom, q.k, look.w, look.h);
          for (let k = 0; k < FIRE.tongues; k += 1) {
            const s = i * 7.1 + k * 2.3;
            const tall = FIRE.tall * tower * (0.62 + 0.38 * ((k * 0.37) % 1)) * flickerAt(now, s);
            const x = q.x + (k - (FIRE.tongues - 1) / 2) * tower * 0.14 + Math.sin(now * 1.1 + s) * tower * 0.03;
            const reach = tall * 0.5;
            const flame = g.createRadialGradient(0, -reach * 0.35, 0, 0, -reach * 0.35, reach);
            flame.addColorStop(0, rgba(FLAME_HOT, 0.55 * lively));
            flame.addColorStop(0.3, rgba(FLAME, 0.5 * lively));
            flame.addColorStop(0.7, rgba(FLAME_DEEP, 0.22 * lively));
            flame.addColorStop(1, rgba(FLAME_DEEP, 0));
            g.save();
            g.translate(x, q.y - tall * 0.1);
            g.scale(0.62, 1.4);
            g.fillStyle = flame;
            g.fillRect(-reach, -reach * 1.4, reach * 2, reach * 2.4);
            g.restore();
          }
        });
        // Their embers, rising on the wind and going out as they go.
        for (const e of embers) {
          const age = now - e.born;
          const u = age / e.life;
          const q = look.at(e.from);
          const tower = pieceHeight("tower", look.zoom, q.k, look.w, look.h);
          const x = q.x + (e.dx + Math.sin(age * 2.2 + e.sway) * 0.12) * tower + PUFF.wind.x * age * side * 2;
          const y = q.y - FIRE.emberRise * tower * u;
          const dot = Math.max(0.8, e.size * (1 - u * 0.5));
          g.fillStyle = rgba(EMBER, (1 - u) * 0.9 * lively);
          g.beginPath();
          g.arc(x, y, dot, 0, 2 * Math.PI);
          g.fill();
        }
        // A gun's flash at its mouth: its white heat and the glow round it, brief and small.
        for (const s of shots) {
          const strength = flashStrength(now - s.born) * lively;
          if (strength <= 0) continue;
          // The gun stands where its piece does; the flash is at its mouth.
          const q = look.at(s.at);
          const gun = pieceHeight("gun", look.zoom, q.k, look.w, look.h);
          const x = q.x + MOUTH.x * GUN_SHAPE * gun;
          const y = q.y + MOUTH.y * gun;
          // A short blast out of the mouth, the way the gun points (east, at the walls), its white heat at the mouth.
          const reach = FIRE.glow * gun;
          const blast = g.createRadialGradient(0, 0, 0, 0, 0, reach);
          blast.addColorStop(0, rgba(FLAME_HOT, 0.95 * strength));
          blast.addColorStop(FIRE.core / FIRE.glow, rgba(FLAME, 0.75 * strength));
          blast.addColorStop(1, rgba(FLAME_DEEP, 0));
          g.save();
          g.translate(x + reach * 0.32, y);
          g.scale(FIRE.long, 1 / FIRE.long);
          g.fillStyle = blast;
          g.fillRect(-reach, -reach, 2 * reach, 2 * reach);
          g.restore();
        }
        g.restore();
      }

      if (puffs.length || lively > 0) {
        // No word stands on the air.
        g.save();
        g.globalCompositeOperation = "destination-out";
        for (const b of look.words) clearAround(g, b);
        g.restore();
      }

      if (pool && candles > 0) {
        // A pool of warm light lying on the ground at the church, as wide as its reach.
        const q = look.at(pool);
        const reach = POOL.reach * side * q.k;
        const strength = POOL.strongest * candles * breathAt(now);
        const light = g.createRadialGradient(0, 0, 0, 0, 0, reach);
        light.addColorStop(0, rgba(CANDLE, strength));
        light.addColorStop(0.45, rgba(CANDLE, strength * 0.55));
        light.addColorStop(1, rgba(CANDLE, 0));
        g.save();
        g.translate(q.x, q.y);
        g.scale(1, Math.max(0.55, Math.cos(lean)));
        g.fillStyle = light;
        g.fillRect(-reach, -reach, reach * 2, reach * 2);
        g.restore();
      }
      return busy();
    },
    dispose() {
      clear();
      puffs = [];
      shots = [];
      embers = [];
    },
  };
}

type Battery = EventTarget & { charging: boolean; level: number };
type Saving = Navigator & {
  connection?: EventTarget & { saveData?: boolean };
  getBattery?: () => Promise<Battery>;
};

/** Calls `told` with whether the device is saving (Data Saver on, or the battery at a fifth or less and not charging), now and as it changes. */
export function watchSaving(told: (saving: boolean) => void): () => void {
  const nav = navigator as Saving;
  let battery: Battery | null = null;
  let live = true;
  const read = () => told(Boolean(nav.connection?.saveData) || Boolean(battery && !battery.charging && battery.level <= 0.2));
  read();
  nav.connection?.addEventListener?.("change", read);
  try {
    nav
      .getBattery?.()
      .then((b) => {
        if (!live) return;
        battery = b;
        b.addEventListener("levelchange", read);
        b.addEventListener("chargingchange", read);
        read();
      })
      .catch(() => {});
  } catch {
    // A browser that will not say is taken at its word: not saving.
  }
  return () => {
    live = false;
    nav.connection?.removeEventListener?.("change", read);
    battery?.removeEventListener("levelchange", read);
    battery?.removeEventListener("chargingchange", read);
  };
}

/** Runs a stage's air: `on` for a reader with Plus and the app's motion on, once the stage (and so the canvas) is there; `air` the step's; `life` what its board adds while it is read; `look` how the stage shows the ground. */
export function useStageAir({
  canvas,
  box,
  on,
  air,
  life,
  look,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  box: RefObject<HTMLElement | null>;
  on: boolean;
  air: StepAir | null;
  life: BoardLife | null;
  look: () => Look | null;
}) {
  const looking = useRef(look);
  const scene = useRef<AirScene | null>(null);
  const wake = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    looking.current = look;
  });

  useEffect(() => {
    const el = canvas.current;
    const stage = box.current;
    if (!on || !el || !stage) return;
    const made = airScene(el);
    if (!made) return;
    scene.current = made;
    let frame = 0;
    let last = 0;
    let seen = false;
    let saving = false;
    const may = () => seen && !saving && document.visibilityState === "visible";
    const tick = (t: number) => {
      frame = 0;
      if (!may()) return;
      // About thirty times a second: the air moves slowly, and the battery is spared.
      if (last && t - last < 30) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
      last = t;
      const l = looking.current();
      const more = l ? made.frame(dt, l) : made.busy();
      if (more) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || !may() || !made.busy()) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    wake.current = start;

    const watch = new IntersectionObserver(([e]) => {
      seen = Boolean(e?.isIntersecting);
      start();
    });
    watch.observe(stage);
    const shown = () => start();
    document.addEventListener("visibilitychange", shown);
    const unwatch = watchSaving((s) => {
      saving = s;
      if (s) made.dispose();
      start();
    });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", shown);
      unwatch();
      made.dispose();
      scene.current = null;
      wake.current = () => {};
    };
  }, [on, canvas, box]);

  useEffect(() => {
    scene.current?.set(air);
    wake.current();
  }, [air, on]);

  useEffect(() => {
    scene.current?.life(life);
    wake.current();
  }, [life, on]);
}
