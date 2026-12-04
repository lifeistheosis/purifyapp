// The air of a step's moment, and the life of the board (the journey's Plus
// look, 2.0, the website first; docs/plans/v2.0/history-journey.md, "the Plus
// look", "His word on the effects, 2026-12-04" and "His word on the board's
// look, 2026-12-04"). Smoke off the land walls for the bombardment of 12 April
// and the final assault of 29 May, and the candles of the last service in
// Hagia Sophia on 28 May as a soft warm pool on the ground there, only where a
// step says so (its `air`, from data/history/journeys/<slug>.json through
// lib/history/journey.ts). And the board's own life while its step is read
// (lib/history/board.ts): its guns firing now and then, each shot a short dash
// of fire from the gun to the wall it strikes, and the stretches of the walls
// they strike burning, with their smoke. The arrows are the stage's own
// (components/history/EventJourney.tsx).
//
// In black and white, with fire the one colour, and drawn as a map draws (his
// word, 2026-12-04: "The fire looks vibe coded, and so does the smoke. Both of
// them don't look that good. Find a new alternative."). The smoke is its own
// outline: two fine grey lines, round where it lies thick and round where it
// Everything on it is a flat shape or a fine line, as on a printed map: no
// blur, no glow made of soft spots, no particles. The smoke is two flat veils,
// a faint one where it thins and a stronger one where it lies thick, lying
// east into the city on the wind from where it rises, their edges rippling
// along as it goes; never soft grey puffs. The fire is the wall itself
// burning: the stretch the guns strike drawn in a fire's orange on the walls'
// white line, in a band of its own light, flickering gently about its own
// brightness and flaring white when a shot strikes; never tongues of flame,
// never embers. Light is a band or a pool, never beams.
//
// One 2D canvas over the board's pieces, under its marks, names, pictures and
// card. It runs only for a reader with Plus and the app's motion on, only
// while a step has air or life or its air is fading, only while the stage is
// on the screen and the page is in front, and not at all while the device
// saves (Data Saver on, or the battery low and not charging, where the browser
// says so). Between those times nothing runs.
//
// Every move is at a steady speed: the smoke's ripples run down it at one pace,
// a shot flies at one pace, the candlelight breathes slowly, and a fire
// flickers gently about its own brightness. Nothing springs or settles. A
// strike's flare is short and small, up along one line and down along one, and
// every shot flies the same time (FIRE.flight), so the strikes keep the shots'
// gaps: never more than three flares in any second anywhere on the board
// (FIRE.gap), as WCAG 2.3.1 holds the website. None of the colours is a gold, a
// yellow or an amber, as lib/ui/goldTone.ts measures them: the fire is orange,
// and white at its heat.
//
// The words on the stage (the city's title, the places' names) keep 4.5:1 on
// every palette over the air as over the ground. The ground's pictures keep
// their lightest pixel at 0.100 of white's luminance
// (scripts/maps/build_constantinople_relief.py). The candlelight is no lighter
// than that (CANDLE), and a colour laid over another is never lighter than the
// lighter of the two, so the pool can lie under a name. The smoke and the fire
// are lighter, so they are cleared from under every word on the stage and a
// little around it (WORD_ROOM), and no word stands on them
// (lib/history/__tests__/journeyPlus.test.ts).

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import type { BoardFire } from "@/lib/history/board";
import type { AirKind } from "@/lib/history/journey";
import type { Pt } from "@/lib/history/journeyCamera";

/** The smoke's veils: a pale grey laid thinly, as smoke over a dark ground is, and so kept off the words. */
export const SMOKE = [232, 232, 236] as const;
/** The candles' warm light: no lighter than the ground's lightest pixel, so it may lie under a name; orange, as a candle's light is, and never an amber. */
export const CANDLE = [124, 68, 40] as const;
/** The fire's colours: its white heat as a shot strikes, its flame, and the glow it throws on the ground. */
export const FLAME_HOT = [255, 240, 228] as const;
export const FLAME = [255, 128, 56] as const;
export const FLAME_DEEP = [214, 70, 32] as const;
/** The ground's lightest pixel, as a share of white's light (scripts/maps/build_constantinople_relief.py). */
export const GROUND_LIGHTEST = 0.1;
/** How far around a word the air is cleared, in CSS px, before its edge softens over SOFTENS more. */
export const WORD_ROOM = 4;
export const SOFTENS = 12;

/** A step's air, where it rises, in the ground's units. */
export type StepAir = { kind: AirKind; at: Pt[] };

/** What the board adds to the air in a step, while its board is read (not while its picture holds the screen). */
export type BoardLife = { fire: readonly BoardFire[] };

/** A word's box on the stage, in CSS px from its top left. */
export type WordBox = { x: number; y: number; w: number; h: number };

/** How the stage shows the ground just now: its size, its lean, where a point of the ground stands on it, and the words on it. */
export type Look = {
  /** The stage's size, in CSS px. */
  w: number;
  h: number;
  /** How far the ground leans back, in degrees. */
  deg: number;
  /** Where a point of the ground stands on the stage, and how near it is (k, 1 at the stage's middle). */
  at: (p: Pt) => { x: number; y: number; k: number };
  /** The words on the stage, so no air is drawn under them. */
  words: readonly WordBox[];
  /** The ground's units to CSS px, at the stage's middle. */
  zoom: number;
};

/**
 * The smoke, as a map draws a plume. From each place it rises it lies along the
 * wind, thickest at its place and thinning as it carries, widening as it goes;
 * it is drawn as two flat veils, out to where it is VEILS[0] of its thickest and
 * out to where it is VEILS[1]. Ripples run down its edges at one pace, and it
 * sways a little more the further it has carried. Lengths are in the ground's
 * units (one is about 4.7 km), times in seconds.
 */
export const PLUME = {
  /** The wind it lies on, as a unit's step: east and a little north, into the city (the ground's y runs south). */
  wind: { x: 0.970143, y: -0.242536 },
  /** How far it carries before it has thinned to about a third (some 380 m), how wide it is at its place, and how much wider for each unit it carries. */
  carries: 0.08,
  starts: 0.006,
  widens: 0.2,
  /** Where its two veils reach, as parts of its thickest: the thin one, and the thick one over it. */
  veils: [0.2, 0.5],
  /** How strong each veil is laid. */
  laid: [0.09, 0.1],
  /** Its ripples: their length, the time one takes to pass a place, how much they widen and narrow it, and how far it sways for each unit carried (on a wave three ripples long). */
  ripple: 0.045,
  passes: 3.4,
  thickens: 0.12,
  sways: 0.07,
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
 * Fire, small and real: from the guns, and on the walls they strike, never on a
 * person. Sizes are parts of a tower's height on the board; times are seconds.
 */
export const FIRE = {
  /** The least time between two shots anywhere on the board, and so between two strikes: never more than three flares in any second (WCAG 2.3.1). */
  gap: 0.42,
  /** Each gun's own wait between its shots: a great gun was slow to load. */
  every: [2.8, 5.6],
  /** A shot's flight from its gun to the wall, the same for every gun, so the strikes keep the shots' gaps; and its dash, as a part of the way. */
  flight: 0.45,
  dash: 0.3,
  /** A strike's flare on the wall: up along one line, then down along one. */
  rises: 0.05,
  falls: 0.36,
  /** How far it flickers about its own brightness, either way: gently, never a flash. */
  flicker: 0.14,
  /** The band of light a burning stretch throws about it, in CSS px across, and how strong it is, at rest and as a shot strikes. */
  band: 10,
  warm: 0.26,
  flares: 0.3,
} as const;

/** How long the air takes to come in when its step comes, and to go when the step goes. */
export const COMES = 1;
export const GOES = 1.2;

/** The candlelight's breath at `t` seconds: between 0.82 and 1, never past either. */
export function breathAt(t: number): number {
  const [a, b] = POOL.breath;
  const wave = 0.6 * Math.sin((2 * Math.PI * t) / a) + 0.4 * Math.sin((2 * Math.PI * t) / b + 1.3);
  return 0.91 + 0.09 * wave;
}

/** A strike's flare `age` seconds after it: up along one line, down along one, nothing outside it. */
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
 * A plume's edge where it has thinned to `level` of its thickest, as points in
 * the ground's units round its place `at`: a small round cap at its place,
 * then out along the wind, widening as it carries and closing where it has
 * thinned so far. `strength` (0 to 1) is how much of it there is just now, so
 * as it comes it grows out from its place and as it goes it draws back into
 * it; none while it is no stronger than `level`. Its ripples are those of `t`
 * seconds, and `phase` is its own, so two plumes do not ripple as one.
 */
export function plumeShape(at: Pt, strength: number, level: number, t: number, phase: number): Pt[] {
  if (strength <= level) return [];
  const span = Math.log(strength / level);
  const long = PLUME.carries * span;
  const { x: wx, y: wy } = PLUME.wind;
  // Across the wind, to its left.
  const nx = -wy;
  const ny = wx;
  const steps = 28;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= steps; i += 1) {
    // Closer together toward its far end, where it closes.
    const d = long * Math.sin(((i / steps) * Math.PI) / 2);
    const run = 2 * Math.PI * (d / PLUME.ripple - t / PLUME.passes) + phase;
    const ripple = 1 + PLUME.thickens * Math.sin(run) * Math.min(1, d / PLUME.ripple);
    const half = (PLUME.starts + PLUME.widens * d) * Math.sqrt(Math.max(0, 2 * (span - d / PLUME.carries))) * ripple;
    // It sways on a wave three ripples long, which passes at the ripples' own pace.
    const sway = PLUME.sways * d * Math.sin(run / 3 + 1.7 * phase);
    const cx = at.x + wx * d + nx * sway;
    const cy = at.y + wy * d + ny * sway;
    left.push({ x: cx + nx * half, y: cy + ny * half });
    right.push({ x: cx - nx * half, y: cy - ny * half });
  }
  // The cap, upwind of its place: a half round from its right side, behind it, to its left.
  const r0 = PLUME.starts * Math.sqrt(2 * span);
  const cap: Pt[] = [];
  for (let i = 1; i < 12; i += 1) {
    const a = -Math.PI / 2 - (i / 12) * Math.PI;
    cap.push({ x: at.x + (wx * Math.cos(a) + nx * Math.sin(a)) * r0, y: at.y + (wy * Math.cos(a) + ny * Math.sin(a)) * r0 });
  }
  return [...left, ...right.reverse(), ...cap];
}

/**
 * A step's guns, each firing in its own time, and never two shots nearer than
 * FIRE.gap anywhere on the board: so never more than three in a second, nor
 * strikes, which follow each shot by the same flight.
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

/** A shot in flight: from its gun to the wall it strikes, and when it left. */
type Shot = { from: Pt; to: Pt; burn: number; born: number };
/** Where smoke rises, how strong, and its own phase. */
type Source = { at: Pt; strength: number; phase: number };

export type AirScene = {
  /** What the step says now: its air, or none. */
  set: (air: StepAir | null) => void;
  /** What the board adds now: its fire while its board is read, or none. */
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
  // The canvas is drawn at the screen's own sharpness (to twice a CSS pixel), so its lines stay fine.
  const sharp = Math.min(2, window.devicePixelRatio || 1);

  let now = 0;
  let air: StepAir | null = null;
  let smoke = 0;
  let candles = 0;
  let wells: Source[] = [];
  let pool: Pt | null = null;

  let board: BoardLife | null = null;
  let lively = 0;
  let guns: Pt[] = [];
  let burns: { at: Pt; span: Pt[]; struck: number; phase: number }[] = [];
  let crew: ReturnType<typeof gunCrew> | null = null;
  let shots: Shot[] = [];

  const clear = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
  };
  const busy = () => Boolean(air) || smoke > 0 || candles > 0 || Boolean(board) || lively > 0;

  return {
    set(said) {
      air = said;
      if (air?.kind === "smoke") wells = air.at.map((at) => ({ at, strength: 1, phase: r() * 2 * Math.PI }));
      if (air?.kind === "candles") pool = air.at[0] ?? null;
    },
    life(said) {
      board = said && said.fire.length ? said : null;
      if (!board) return;
      guns = board.fire.filter((f) => f.kind === "gun").map((f) => f.at);
      burns = board.fire
        .filter((f) => f.kind === "burn")
        .map((f) => ({ at: f.at, span: f.span ?? [f.at], struck: -Infinity, phase: r() * 2 * Math.PI }));
      crew = gunCrew(guns.length, r);
      shots = [];
    },
    busy,
    frame(dt, look) {
      now += dt;
      // Where the board burns, its smoke is the burning's own: the step's smoke along the walls gives way to it.
      const burning = Boolean(board) && burns.length > 0;
      const wantSmoke = air?.kind === "smoke" && !burning;
      const wantCandles = air?.kind === "candles";
      smoke = wantSmoke ? Math.min(1, smoke + dt / COMES) : Math.max(0, smoke - dt / GOES);
      candles = wantCandles ? Math.min(1, candles + dt / COMES) : Math.max(0, candles - dt / GOES);
      lively = board ? Math.min(1, lively + dt / COMES) : Math.max(0, lively - dt / GOES);

      if (board && burns.length) {
        const gun = crew?.fire(now);
        if (gun !== null && gun !== undefined && guns[gun]) {
          // Each gun strikes the burning stretch nearest it: the one due east of it, on its own line.
          const from = guns[gun];
          let burn = 0;
          for (let i = 1; i < burns.length; i += 1) {
            if (Math.hypot(burns[i].at.x - from.x, burns[i].at.y - from.y) < Math.hypot(burns[burn].at.x - from.x, burns[burn].at.y - from.y)) burn = i;
          }
          shots.push({ from, to: burns[burn].at, burn, born: now });
        }
      }
      shots = shots.filter((s) => {
        if (now - s.born < FIRE.flight) return true;
        if (burns[s.burn]) burns[s.burn].struck = s.born + FIRE.flight;
        return false;
      });
      if (!smoke && !wantSmoke) wells = air?.kind === "smoke" ? wells : [];
      if (!candles && !wantCandles) pool = null;
      if (!board && !lively) {
        guns = [];
        burns = [];
        shots = [];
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

      // The smoke: its two veils, the thin one and the thick one over it, each
      // laid once over all the plumes together, so where two meet they are one.
      const sources: Source[] = [
        ...wells.map((w) => ({ ...w, strength: smoke })),
        ...burns.map((b) => ({ at: b.at, strength: lively, phase: b.phase })),
      ];
      const strength = Math.max(smoke, lively);
      if (strength > 0 && sources.length) {
        g.save();
        PLUME.veils.forEach((level, n) => {
          g.beginPath();
          for (const src of sources) {
            const edge = plumeShape(src.at, src.strength, level, now, src.phase);
            edge.forEach((p, k) => {
              const q = look.at(p);
              if (k) g.lineTo(q.x, q.y);
              else g.moveTo(q.x, q.y);
            });
            if (edge.length) g.closePath();
          }
          g.fillStyle = rgba(SMOKE, PLUME.laid[n]);
          g.fill("nonzero");
        });
        g.restore();
      }

      if (lively > 0 && (burns.length || shots.length)) {
        // The walls burning where they are struck: the stretch itself in the fire's orange, in a band of its own light, white as a shot strikes.
        g.save();
        g.lineCap = "round";
        g.lineJoin = "round";
        burns.forEach((b, i) => {
          const flick = flickerAt(now, i * 7.1 + 1.3);
          const flare = flashStrength(now - b.struck);
          const stretch = b.span.map((p) => look.at(p));
          const draw = (c: readonly number[], a: number, wide: number) => {
            g.strokeStyle = rgba(c, a);
            g.lineWidth = wide;
            g.beginPath();
            stretch.forEach((p, k) => (k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
            g.stroke();
          };
          draw(FLAME, (FIRE.warm * flick + FIRE.flares * flare) * lively, FIRE.band);
          draw(FLAME, Math.min(1, 0.86 * flick) * lively, 3);
          if (flare > 0) draw(FLAME_HOT, flare * lively, 3);
        });
        // The shots in flight: a short dash of fire from the gun to the wall, at one pace.
        g.lineWidth = 2;
        g.strokeStyle = rgba(FLAME, lively);
        for (const s of shots) {
          const f = (now - s.born) / FIRE.flight;
          const tail = Math.max(0, f - FIRE.dash);
          const at = (u: number) => look.at({ x: s.from.x + (s.to.x - s.from.x) * u, y: s.from.y + (s.to.y - s.from.y) * u });
          const a = at(tail);
          const b = at(Math.min(1, f));
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
        g.restore();
      }

      if (strength > 0 || lively > 0) {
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
      shots = [];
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
