// The prayer rope, back (2.1; his yes of 2026-12-19 to the 3D rope, docs/plans/v2.1/suggestions/rope-3d-2.md:
// "beautiful. add haptic feedback every time the person clicks also"). The plan and its choices:
// docs/plans/v2.1/rope-build.md.
//
// What a reader chose on the rope before it came down in 1.6 is still on the device, untouched
// (lib/prayers/storage.ts, "Sessions from the retired prayer rope"): `purify.rope.settings` (how many knots, which
// prayer) and `purify.rope.sessions` (each rope prayed). The rope reads the settings back as they were kept, writes
// them in the same shape, and adds each rope prayed to the same sessions, which the prayer sync already carries.
//
// Nothing here adds them up. The old rope's own header records why: a number that only goes up is a score. The rope
// shows where the hand is on this rope, nothing more.

import { useSyncExternalStore } from "react";

import ropeArc from "@/data/prayers/rope-arc.json";
import ropeUpClose from "@/data/prayers/rope-up-close.json";
import ropeSkins from "@/data/prayers/rope-skins.json";

/** A rope's knots, as ropes are tied. */
export const KNOT_COUNTS = [33, 50, 100] as const;
export type KnotCount = (typeof KNOT_COUNTS)[number];

/**
 * The prayers a rope is prayed with. The English line is the id, as the old rope kept it in its settings
 * (`RopeSettings.line`), so a reader's old choice is read back as it was; the words shown are the catalog's.
 */
export const ROPE_LINES = [
  { id: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.", name: "prayers.jesusPrayer", words: "prayers.today.jesusPrayerText" },
  { id: "Lord Jesus Christ, have mercy on me.", name: "prayers.rope.nameJesusShort", words: "prayers.rope.lineJesusShort" },
  { id: "Most Holy Theotokos, save us.", name: "prayers.rope.nameTheotokos", words: "prayers.rope.lineTheotokos" },
  { id: "Holy God, Holy Mighty, Holy Immortal, have mercy on us.", name: "prayers.rope.nameTrisagion", words: "prayers.rope.lineTrisagion" },
] as const;
export type RopeLine = (typeof ROPE_LINES)[number];

/**
 * How the rope is seen (2.1): down the side, as every reader has it, or Up close, the rope seen from the hand, for Plus
 * (his pick of 2026-12-19, "use this design": docs/plans/v2.1/suggestions/rope-up-close.md).
 */
export const ROPE_LOOKS = ["side", "up-close"] as const;
export type RopeLook = (typeof ROPE_LOOKS)[number];

export type RopeChoice = { knotCount: KnotCount; line: RopeLine["id"]; look: RopeLook };

/** A rope that has not been set: thirty-three knots, the Jesus Prayer, down the side. */
export const DEFAULT_ROPE: RopeChoice = { knotCount: 33, line: ROPE_LINES[0].id, look: "side" };

const SETTINGS_KEY = "purify.rope.settings";
const SESSIONS_KEY = "purify.rope.sessions";
export const ROPE_EVENT = "purify:rope";

/** What the old rope kept, every field optional: a device may hold any part of it, or none. `look` is 2.1's. */
type KeptSettings = { knotCount?: unknown; line?: unknown; haptics?: unknown; bell?: unknown; look?: unknown };

/** A kept choice read back: a knot count and a prayer the rope still offers, else the default for that part. */
export function choiceFrom(kept: KeptSettings | null | undefined): RopeChoice {
  const knotCount = KNOT_COUNTS.find((n) => n === kept?.knotCount) ?? DEFAULT_ROPE.knotCount;
  const line = ROPE_LINES.find((l) => l.id === kept?.line)?.id ?? DEFAULT_ROPE.line;
  const look = ROPE_LOOKS.find((l) => l === kept?.look) ?? DEFAULT_ROPE.look;
  return { knotCount, line, look };
}

export function lineOf(id: string): RopeLine {
  return ROPE_LINES.find((l) => l.id === id) ?? ROPE_LINES[0];
}

function readKept(): KeptSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as KeptSettings) : null;
  } catch {
    return null;
  }
}

export function readRopeChoice(): RopeChoice {
  return choiceFrom(readKept());
}

/** The choice, kept where the old rope kept it, its other fields left as they were. */
export function writeRopeChoice(choice: RopeChoice): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...(readKept() ?? {}), ...choice }));
    window.dispatchEvent(new CustomEvent(ROPE_EVENT));
  } catch {
    /* private mode or full: the choice holds for this visit */
  }
}

/** A rope prayed to its end, added to the reader's own record (synced as before, shown nowhere). */
export function recordRopePrayed(choice: RopeChoice, startedAt: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    list.push({ id, startedAt, knots: choice.knotCount, line: choice.line });
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(list.slice(-500)));
    window.dispatchEvent(new CustomEvent(ROPE_EVENT));
  } catch {
    /* nothing is lost from the prayer itself */
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(ROPE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(ROPE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const SERVER_CHOICE = JSON.stringify(DEFAULT_ROPE);

export function useRopeChoice(): RopeChoice {
  const raw = useSyncExternalStore(subscribe, () => JSON.stringify(readRopeChoice()), () => SERVER_CHOICE);
  return JSON.parse(raw) as RopeChoice;
}

// ── Where the rope stands ───────────────────────────────────────────────────
//
// The rope on the screen is one turn of a rendered strip, repeated (public/art/rope, rendered once by
// scripts/rope/render.mjs): ten knots and then a wooden bead, as the shop's rope is tied. A tap moves the rope on
// one knot; after every tenth knot of a rope it moves on past the bead too, so the next knot comes into the hand.

/** Places in one turn of the strip: ten knots, then the bead. */
export const TURN_PLACES = 11;

/**
 * The place on the strip that stands in the hand when `count` knots of this rope have been prayed: one place a knot,
 * and one more for each bead passed, a bead after every ten knots. A rope begins at a turn's first place, so its
 * beads fall where the strip has them; at its end the screen rests, and the next rope begins at a turn's first place
 * again.
 */
export function placeFor(count: number): number {
  const c = Math.max(0, Math.floor(count));
  return c + Math.floor(c / 10);
}

/** The end of a rope: every knot prayed. */
export function ropeDone(count: number, knotCount: KnotCount): boolean {
  return count >= knotCount;
}

// ── The rope's skins ────────────────────────────────────────────────────────
//
// A skin is a set of pictures rendered once (his word, 2026-12-19: "we will be introducing prayer rope skins/designs"):
// an entry in data/prayers/rope-skins.json, its wool, sheen, bead and the hand's light, and the two pictures
// scripts/rope/render.mjs makes from it, public/art/rope/<skin>/dark.webp and lit.webp. The app reads the same list,
// so a new skin is new files, not code. Black wool is the rope until skins are drawn, each at his word.

/** The skins the app carries, by name. */
export const ROPE_SKINS: readonly string[] = Object.keys(ropeSkins.skins);
/** The rope as it comes: black wool. */
export const DEFAULT_SKIN: string = ropeSkins.default;

/** A skin's turn of rope, in its standing light ("dark") or in the hand's light ("lit"); an unknown skin is the default. */
export function ropeArt(skin: string, pass: "dark" | "lit"): string {
  return `/art/rope/${ROPE_SKINS.includes(skin) ? skin : DEFAULT_SKIN}/${pass}.webp`;
}

// ── Up close ────────────────────────────────────────────────────────────────
//
// One short loop of a single knot's travel, rendered once for each skin and each framing (scripts/rope/render.mjs,
// scripts/rope/upclose.html): every knot keeps one twist, so the rope moved on one knot is the picture it began as, and
// one loop serves any count. A tall phone takes the tall framing; a 9:16 phone, or a tablet held upright, the short one,
// tipped up further so the knot in hand stays above the tab bar and under no word. The geometry is the same for every
// skin (data/prayers/rope-up-close.json, written by the render).

export type UpCloseFraming = keyof typeof ropeUpClose.framings;
/** The pictures in one knot's travel. */
export const UP_CLOSE_FRAMES: number = ropeUpClose.frames;
/** Each framing's picture size, in its pixels, and where the knot in hand stands in it. */
export const UP_CLOSE_FRAMINGS = ropeUpClose.framings;

/** The framing for a page this wide and this tall (below the bar): tall phones the tall one, the rest the short one. */
export function upCloseFraming(width: number, height: number): UpCloseFraming {
  return height / Math.max(1, width) >= 1.85 ? "tall" : "short";
}

/** Up close stands only where the page is upright: a phone, or a tablet held so; elsewhere the rope is down the side. */
export function upCloseFits(width: number, height: number): boolean {
  return height / Math.max(1, width) >= 1.3;
}

/** Picture `i` of a skin's loop in a framing; an unknown skin is the default. */
export function upCloseFrame(skin: string, framing: UpCloseFraming, i: number): string {
  const n = ((Math.floor(i) % UP_CLOSE_FRAMES) + UP_CLOSE_FRAMES) % UP_CLOSE_FRAMES;
  return `/art/rope/${ROPE_SKINS.includes(skin) ? skin : DEFAULT_SKIN}/up-close/${framing}/${String(n).padStart(2, "0")}.webp`;
}

// ── The side look as a "(" ──────────────────────────────────────────────────
//
// His word, 2026-12-19, on the side look: "can you make it ( type of design rather than virtical", then "do a bigger
// curve", "move left", "allow the rope to go under the UI it gives the UI more depth", and to the still, "build and push
// live" (docs/plans/v2.1/rope-arc/). The rope bends round an arc whose deepest point is the knot in hand, level with
// the count, and leaves past the screen's edge above and below. Each knot, the bead and a place of the cord are
// rendered once at each resting angle of the arc (scripts/rope/arc.html, by scripts/rope/render.mjs): one picture a
// pass for each skin, public/art/rope/<skin>/arc/, and their map, data/prayers/rope-arc.json.

/** One sprite in a pass's picture: where it stands in it, and the knot's middle within it, in the picture's pixels. */
export type RopeArcSprite = { x: number; y: number; w: number; h: number; ax: number; ay: number };
/** A pass's sprites: for each piece ("0" to "3" the knots, "bead", "cord"), one an angle, `from` to `to` places round. */
export type RopeArcPass = { from: number; to: number; sprites: Record<string, RopeArcSprite[]> };

/**
 * The arc, in CSS pixels: its radius, how far in from the screen's edge the knot in hand's middle stands, a knot's
 * place along it, the pictures' scale, and which of the four knots each knot of a turn is (so no two neighbours match).
 */
export const ROPE_ARC = {
  radius: ropeArc.radius,
  inset: ropeArc.inset,
  place: ropeArc.place,
  scale: ropeArc.scale,
  knots: ropeArc.knots,
} as const;

/**
 * A skin's picture of the arc's sprites, in its standing light or the hand's; an unknown skin is the default. `big` is
 * a computer's set, rendered at three times the CSS size, where the rope is drawn half as large again (ARC_COMPUTER).
 */
export function ropeArcArt(skin: string, pass: "dark" | "lit", big = false): string {
  return `/art/rope/${ROPE_SKINS.includes(skin) ? skin : DEFAULT_SKIN}/arc/${pass}${big ? "@3x" : ""}.webp`;
}

/** A skin's map of its sprites (a computer's set when `big`), with the pixels a CSS pixel it was drawn at. */
export function ropeArcSprites(skin: string, big = false): { dark: RopeArcPass; lit: RopeArcPass; scale: number } {
  const skins = (big ? ropeArc.skins3x : ropeArc.skins) as Record<string, { dark: RopeArcPass; lit: RopeArcPass }>;
  return { ...(skins[skin] ?? skins[DEFAULT_SKIN]), scale: big ? 3 : ropeArc.scale };
}

/**
 * The rope on a computer (his yes of 2026-12-19 to docs/plans/v2.1/rope-arc/desktop.jpg): the words and the rope stand
 * together in the middle of the window, the rope half as large again on a curve half as large again, its knot in hand
 * `gap` CSS pixels past the column of words, never under them; it is drawn only this far round the arc either way, so
 * it never turns back, and its ends fade into the dark over `fade` pixels at the window's top and foot.
 */
export const ARC_COMPUTER = { zoom: 1.5, maxDegrees: 62, gap: 480, fade: 170 } as const;

/** What stands at place `q` of the rope: the bead after every tenth knot, else which of the four knots. */
export function ropeArcPiece(q: number): string {
  const i = ((Math.floor(q) % TURN_PLACES) + TURN_PLACES) % TURN_PLACES;
  return i === TURN_PLACES - 1 ? "bead" : String(ROPE_ARC.knots[i]);
}

/**
 * Where a piece `k` places round the arc from the hand stands (negative above the hand, positive below), in CSS
 * pixels: the knot in hand's middle at `apexX` from the box's left and on the hand's line, `handY` from the top of the
 * rope's section; the whole drawn `zoom` times its phone size. With its angle round the arc in radians, the same at
 * any zoom.
 */
export function ropeArcAt(k: number, apexX: number, handY: number, zoom = 1): { x: number; y: number; f: number } {
  const f = (k * ROPE_ARC.place) / ROPE_ARC.radius;
  const r = ROPE_ARC.radius * zoom;
  return { x: apexX + r * (1 - Math.cos(f)), y: handY + r * Math.sin(f), f };
}
