// The air of a step's moment (the journey's Plus look, 2.0, the website first;
// docs/plans/v2.0/history-journey.md, "the Plus look"): smoke rising off the
// land walls for the bombardment of 12 April and the final assault of 29 May,
// and the candles of the last service in Hagia Sophia on 28 May as a soft warm
// pool on the ground there. Only where a step says so (its `air`, from
// data/history/journeys/<slug>.json through lib/history/journey.ts), nothing
// else, and no fire: the smoke is soft and grey, the light a pool, never beams.
//
// One 2D canvas over the stage's ground, under its marks, names and pictures
// (components/history/EventJourney.tsx). It runs only for a reader with Plus
// and the app's motion on, only while a step has air or its air is fading, only
// while the stage is on the screen and the page is in front, and not at all
// while the device saves (Data Saver on, or the battery low and not charging,
// where the browser says so). Between those times nothing runs.
//
// Every move is at a steady speed: a puff rises, drifts with the wind and grows
// at one rate, comes in and goes out along straight lines, and the candlelight
// breathes slowly. Nothing springs, settles or flashes.
//
// The words on the stage (the city's title, the places' names) keep 4.5:1 on
// every palette over the air as over the ground. The ground's pictures keep
// their lightest pixel at 0.100 of white's luminance
// (scripts/maps/build_constantinople_relief.py). The candlelight is no lighter
// than that (CANDLE), and a colour laid over another is never lighter than the
// lighter of the two, so the pool can lie under a name. The smoke is lighter,
// as smoke is, so it is cleared from under every word on the stage and a
// little around it (WORD_ROOM), and no word stands on it
// (components/history/__tests__/journeyAir.test.ts).

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { AirKind } from "@/lib/history/journey";
import type { Pt } from "@/lib/history/journeyCamera";

/** The smoke's grey: light, as smoke over a dark ground is, and so kept off the words. */
export const SMOKE = [152, 150, 146] as const;
/** The candles' warm light: no lighter than the ground's lightest pixel, so it may lie under a name. */
export const CANDLE = [112, 80, 38] as const;
/** The ground's lightest pixel, as a share of white's light (scripts/maps/build_constantinople_relief.py). */
export const GROUND_LIGHTEST = 0.1;
/** How far around a word the smoke is cleared, in CSS px, before its edge softens over SOFTENS more. */
export const WORD_ROOM = 4;
export const SOFTENS = 12;

/** A step's air, where it rises, in the ground's units. */
export type StepAir = { kind: AirKind; at: Pt[] };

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
  /** The words standing on the stage now: the smoke is kept off them. */
  words: WordBox[];
};

// Sizes are parts of the stage's shorter side, not of the ground: the stage
// shows the walls at a few hundred metres to its width on a phone, and smoke
// drawn to the ground's own scale there would be a speck. So the air is drawn
// as a map's picture of it, the same on every screen.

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

const between = (r: () => number, [a, b]: readonly [number, number]) => a + (b - a) * r();

/** Takes the smoke away from under a word and its room, wholly, then less and less over SOFTENS px. */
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

export type AirScene = {
  /** What the step says now: its air, or none. */
  set: (air: StepAir | null) => void;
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

  let now = 0;
  let air: StepAir | null = null;
  let smoke = 0;
  let candles = 0;
  let wells: Pt[] = [];
  let pool: Pt | null = null;
  let puffs: Puff[] = [];
  let next: number[] = [];

  /** A puff from a place on the walls, `grown` the part of its life already behind it. */
  const puff = (from: Pt, grown: number): Puff => {
    const life = between(r, PUFF.life);
    const a = r() * 2 * Math.PI;
    const d = r() * PUFF.spread;
    return {
      from,
      dx: Math.cos(a) * d,
      dy: Math.sin(a) * d * 0.6,
      born: now - grown * life,
      life,
      size: 0.8 + r() * 0.45,
      strongest: between(r, PUFF.strongest),
      look: Math.floor(r() * pictures.length),
      turn: r() * 2 * Math.PI,
    };
  };

  const clear = () => g.clearRect(0, 0, canvas.width, canvas.height);
  const busy = () => Boolean(air) || smoke > 0 || candles > 0;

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
    busy,
    frame(dt, look) {
      now += dt;
      const wantSmoke = air?.kind === "smoke";
      const wantCandles = air?.kind === "candles";
      smoke = wantSmoke ? Math.min(1, smoke + dt / COMES) : Math.max(0, smoke - dt / GOES);
      candles = wantCandles ? Math.min(1, candles + dt / COMES) : Math.max(0, candles - dt / GOES);

      if (wantSmoke) {
        wells.forEach((w, i) => {
          if (now >= next[i]) {
            puffs.push(puff(w, 0));
            next[i] = now + between(r, PUFF.every);
          }
        });
      }
      puffs = smoke > 0 || wantSmoke ? puffs.filter((p) => now - p.born < p.life) : [];
      if (!smoke && !wantSmoke) wells = [];
      if (!candles && !wantCandles) pool = null;

      if (canvas.width !== look.w || canvas.height !== look.h) {
        canvas.width = look.w;
        canvas.height = look.h;
      } else {
        clear();
      }

      const lean = (look.deg * Math.PI) / 180;
      const side = Math.min(look.w, look.h);
      if (puffs.length && smoke > 0) {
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
          g.globalAlpha = p.strongest * puffStrength(u) * smoke;
          g.translate(x, y);
          g.rotate(p.turn + u * 0.6);
          g.drawImage(pictures[p.look], -reach, -reach, reach * 2, reach * 2);
          g.restore();
        }
        // No word stands on the smoke.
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

/** Runs a stage's air: `on` for a reader with Plus and the app's motion on, once the stage (and so the canvas) is there; `air` the step's; `look` how the stage shows the ground. */
export function useStageAir({
  canvas,
  box,
  on,
  air,
  look,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  box: RefObject<HTMLElement | null>;
  on: boolean;
  air: StepAir | null;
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
}
