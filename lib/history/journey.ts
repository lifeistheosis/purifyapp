import outline from "@/data/maps/church-history.json";
import constantinople from "@/data/maps/constantinople.json";
import fallOfConstantinople from "@/data/history/journeys/fall-of-constantinople.json";
import { projectorFor } from "@/lib/councils/map";

import { BURNS, NO_STEP, type BoardData, type BoardPiece, type BoardStep, type PieceKind, type Side } from "./board";
import { frameAround, unionOf, type Box, type Pt } from "./journeyCamera";
import type { ChronologyEntry } from "./load";

/**
 * An event's Step by step as a journey (2.0, the website first; the plan is
 * docs/plans/v2.0/history-journey.md). His word, 2026-12-02: "while they
 * scroll the user is taken through the different areas and the art pops up
 * and shows the user thats dedicated to that specific time in history".
 *
 * The map is the stage the steps are read on, for every reader: as each step
 * comes to the reading place, the stage travels to the places its own words
 * name, and the step's picture is set on the stage beside them. The pilot is
 * the Fall of Constantinople, on the city's own ground
 * (data/maps/constantinople.json); its places are by hand, each with the
 * words of the step that name it (data/history/journeys/<slug>.json).
 *
 * Server only: it reads the ground's file for its corner, and hands the stage
 * (components/history/EventJourney.tsx) only what it draws, in the ground's
 * own units. The shore itself is fetched (app/history-grounds.json).
 */

type Edges = { west: number; south: number; east: number; north: number };
type FilePlace = {
  name: string;
  kind: "point" | "water" | "line";
  lat: number;
  lon: number;
  side?: "left" | "right";
  frame?: Edges;
};
export type JourneyFile = {
  slug: string;
  ground: keyof typeof GROUNDS;
  title: string;
  home: Edges;
  places: Record<string, FilePlace>;
  steps: { places: [id: string, words: string][]; frame?: "home" | Edges; air?: { kind: AirKind; at: string } }[];
  /** The board's pieces and what each step adds to it (lib/history/board.ts), in degrees. */
  board?: BoardFile;
};

type LatLon = [lat: number, lon: number];
type BoardFile = {
  pieces: {
    kind: PieceKind;
    from: number;
    until?: number;
    /**
     * Where each of them stands; or `count` of them spread along a line place;
     * or, with `along` and `at`, each stood on that line where it is nearest
     * (a gate's own point, on the walls as they are drawn).
     */
    at?: LatLon[];
    along?: string;
    count?: number;
    /** What each place in `at` is, and its source, for the repository and its tests; never read for the page. */
    where?: string[];
    /** They came onto their places in this step, from this far off (degrees of latitude and longitude). */
    came?: { step: number; by: LatLon };
  }[];
  steps: Record<string, { arrows?: { side: Side; path: LatLon[] }[]; fire?: { kind: "gun" | "burn"; at: LatLon }[] }>;
};

/** The air of a step's moment, for the Plus look: smoke over a place, or the candles in one. */
export type AirKind = "smoke" | "candles";

const GROUNDS = { constantinople } as const;

/** The journeys there are, by event. */
export const JOURNEYS: Record<string, JourneyFile> = {
  "fall-of-constantinople": fallOfConstantinople as unknown as JourneyFile,
};

export type JourneyPlace = {
  id: string;
  name: string;
  kind: "point" | "water" | "line";
  /** The point, or where a water's or a line's name stands. */
  at: Pt;
  /** Which side of its point a name stands on: the map's own left or right, in any language. */
  side: "left" | "right" | "over";
  /** The line itself, for a line. */
  line?: Pt[];
};

export type JourneyStep = ChronologyEntry & {
  /** The places its words name. */
  places: string[];
  /** What the stage shows for it, in the ground's units. */
  frame: Box;
  /** The air of its moment in the Plus look (components/history/journeyAir.ts), where it has one: where it rises, in the ground's units. */
  air?: { kind: AirKind; at: Pt[] };
};

export type JourneyData = {
  slug: string;
  /** Which ground's shore the stage fetches. */
  ground: string;
  /** The ground's size, in its units: the stage never shows past it. */
  size: { w: number; h: number };
  /** The map's title in its corner: the city it is of. */
  title: string;
  places: JourneyPlace[];
  steps: JourneyStep[];
  /** The board, where the journey has one. */
  board?: BoardData;
};

const project = projectorFor(outline as Parameters<typeof projectorFor>[0]);

/** How much of the city a single place is shown in: about 2.7 km across. */
export const POINT_FRAME_DEG = 0.032;

/** `n` points along a line at even steps, each in the middle of its own share of it. */
function spread(line: readonly Pt[], n: number): Pt[] {
  const seg = line.slice(1).map((p, i) => Math.hypot(p.x - line[i].x, p.y - line[i].y));
  const total = seg.reduce((a, b) => a + b, 0);
  const at: Pt[] = [];
  for (let k = 0; k < n; k += 1) {
    let d = ((k + 0.5) / n) * total;
    let i = 0;
    while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
    const t = seg[i] > 0 ? d / seg[i] : 0;
    at.push({ x: line[i].x + (line[i + 1].x - line[i].x) * t, y: line[i].y + (line[i + 1].y - line[i].y) * t });
  }
  return at;
}

/** The point of a line nearest to `p`. */
function onLine(line: readonly Pt[], p: Pt): Pt {
  let best = line[0];
  let least = Infinity;
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1];
    const b = line[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const q = { x: a.x + t * dx, y: a.y + t * dy };
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d < least) {
      least = d;
      best = q;
    }
  }
  return best;
}

/**
 * The stretch of a line either side of its point nearest to `p`, `reach` of the
 * ground's units each way along it: the line's own bends kept.
 */
function stretchOf(line: readonly Pt[], p: Pt, reach: number): Pt[] {
  let seg = 1;
  let at = 0;
  let least = Infinity;
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1];
    const b = line[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
    if (d < least) {
      least = d;
      seg = i;
      at = t;
    }
  }
  const mid = { x: line[seg - 1].x + (line[seg].x - line[seg - 1].x) * at, y: line[seg - 1].y + (line[seg].y - line[seg - 1].y) * at };
  // Walk out from the point each way, through the line's corners, until `reach` is spent.
  const walk = (step: -1 | 1): Pt[] => {
    const out: Pt[] = [];
    let from = mid;
    let left = reach;
    for (let i = step > 0 ? seg : seg - 1; i >= 0 && i < line.length; i += step) {
      const to = line[i];
      const d = Math.hypot(to.x - from.x, to.y - from.y);
      if (d >= left) {
        out.push({ x: from.x + ((to.x - from.x) * left) / (d || 1), y: from.y + ((to.y - from.y) * left) / (d || 1) });
        return out;
      }
      out.push(to);
      left -= d;
      from = to;
    }
    return out;
  };
  return [...walk(-1).reverse(), mid, ...walk(1)];
}

/** Where a step's air rises: along a line at even steps (smoke over the walls), or at a point. */
function airAt(kind: AirKind, place: JourneyPlace | undefined): JourneyStep["air"] {
  if (!place) return undefined;
  if (!place.line) return { kind, at: [place.at] };
  return { kind, at: spread(place.line, 10) };
}

export function eventJourney(slug: string, chronology: readonly ChronologyEntry[] | undefined): JourneyData | null {
  const file = JOURNEYS[slug];
  if (!file || !chronology || file.steps.length !== chronology.length) return null;
  const g = GROUNDS[file.ground];
  const local = (lat: number, lon: number): Pt => {
    const p = project(lat, lon);
    return { x: p.x - g.origin[0], y: p.y - g.origin[1] };
  };
  const box = (e: Edges): Box => {
    const a = local(e.north, e.west);
    const b = local(e.south, e.east);
    return [a.x, a.y, b.x, b.y];
  };
  const least = local(41, 28 + POINT_FRAME_DEG).x - local(41, 28).x;

  const frames = new Map<string, Box>();
  const places: JourneyPlace[] = Object.entries(file.places).map(([id, p]) => {
    const at = local(p.lat, p.lon);
    if (p.kind === "line") {
      const line = g.walls.map(([x, y]) => ({ x, y }));
      frames.set(id, frameAround(line, least, 0.1));
      return { id, name: p.name, kind: p.kind, at, side: p.side ?? "left", line };
    }
    if (p.kind === "water") {
      frames.set(id, p.frame ? box(p.frame) : frameAround([at], least));
      return { id, name: p.name, kind: p.kind, at, side: "over" };
    }
    frames.set(id, frameAround([at], least));
    return { id, name: p.name, kind: p.kind, at, side: p.side ?? "right" };
  });

  const home = box(file.home);
  const steps = chronology.map((entry, i) => {
    const step = file.steps[i];
    const ids = step.places.map(([id]) => id);
    const frame =
      typeof step.frame === "object" ? box(step.frame) : step.frame === "home" || !ids.length ? home : unionOf(ids.map((id) => frames.get(id)!));
    const air = step.air ? airAt(step.air.kind, places.find((p) => p.id === step.air?.at)) : undefined;
    return { date: entry.date, text: entry.text, pivotal: entry.pivotal, places: ids, frame, ...(air ? { air } : {}) };
  });

  const board = file.board ? boardOf(file.board, chronology.length, local, places) : undefined;

  return {
    slug,
    ground: file.ground,
    size: { w: g.size[0], h: g.size[1] },
    title: file.title,
    places,
    steps,
    ...(board ? { board } : {}),
  };
}

/** The board in the ground's units: each piece where it stands, and each step's arrows and fire. */
function boardOf(file: BoardFile, count: number, local: (lat: number, lon: number) => Pt, places: JourneyPlace[]): BoardData {
  const pt = ([lat, lon]: LatLon) => local(lat, lon);
  const pieces: BoardPiece[] = [];
  for (const p of file.pieces) {
    const line = p.along ? places.find((q) => q.id === p.along)?.line : undefined;
    const spots = line && p.count ? spread(line, p.count) : (p.at ?? []).map((ll) => (line ? onLine(line, pt(ll)) : pt(ll)));
    // Where they came from: as far off as `by` says, which at the city's size is the same shift everywhere on its ground.
    const shift = p.came ? { x: local(41 + p.came.by[0], 29 + p.came.by[1]).x - local(41, 29).x, y: local(41 + p.came.by[0], 29 + p.came.by[1]).y - local(41, 29).y } : null;
    for (const at of spots) {
      pieces.push({
        id: `${p.kind}-${p.from}-${pieces.length}`,
        kind: p.kind,
        from: p.from,
        ...(p.until !== undefined ? { until: p.until } : {}),
        at,
        ...(p.came && shift ? { move: { step: p.came.step, from: { x: at.x + shift.x, y: at.y + shift.y } } } : {}),
      });
    }
  }
  // The walls a fire burns on, and how far BURNS metres is along them (the walls run north and south, so a metre north).
  const walls = places.find((q) => q.kind === "line" && q.line)?.line;
  const metre = Math.abs(local(41.001, 28.93).y - local(41, 28.93).y) / 111.32;
  const steps: BoardStep[] = Array.from({ length: count }, (_, i) => {
    const s = file.steps[String(i)];
    if (!s) return NO_STEP;
    return {
      arrows: (s.arrows ?? []).map((a) => ({ side: a.side, path: a.path.map(pt) })),
      fire: (s.fire ?? []).map((f) => {
        const at = pt(f.at);
        return f.kind === "burn" && walls ? { kind: f.kind, at, span: stretchOf(walls, at, BURNS * metre) } : { kind: f.kind, at };
      }),
    };
  });
  return { pieces, steps };
}
