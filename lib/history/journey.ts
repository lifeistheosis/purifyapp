import outline from "@/data/maps/church-history.json";
import constantinople from "@/data/maps/constantinople.json";
import fallOfConstantinople from "@/data/history/journeys/fall-of-constantinople.json";
import { projectorFor } from "@/lib/councils/map";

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
  steps: { places: [id: string, words: string][]; frame?: "home"; air?: { kind: AirKind; at: string } }[];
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
};

const project = projectorFor(outline as Parameters<typeof projectorFor>[0]);

/** How much of the city a single place is shown in: about 2.7 km across. */
export const POINT_FRAME_DEG = 0.032;

/** Where a step's air rises: along a line at even steps (smoke over the walls), or at a point. */
function airAt(kind: AirKind, place: JourneyPlace | undefined): JourneyStep["air"] {
  if (!place) return undefined;
  if (!place.line) return { kind, at: [place.at] };
  const line = place.line;
  const seg = line.slice(1).map((p, i) => Math.hypot(p.x - line[i].x, p.y - line[i].y));
  const total = seg.reduce((a, b) => a + b, 0);
  const at: Pt[] = [];
  const n = 10;
  for (let k = 0; k < n; k += 1) {
    let d = ((k + 0.5) / n) * total;
    let i = 0;
    while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
    const t = seg[i] > 0 ? d / seg[i] : 0;
    at.push({ x: line[i].x + (line[i + 1].x - line[i].x) * t, y: line[i].y + (line[i + 1].y - line[i].y) * t });
  }
  return { kind, at };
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
    const frame = step.frame === "home" || !ids.length ? home : unionOf(ids.map((id) => frames.get(id)!));
    const air = step.air ? airAt(step.air.kind, places.find((p) => p.id === step.air?.at)) : undefined;
    return { date: entry.date, text: entry.text, pivotal: entry.pivotal, places: ids, frame, ...(air ? { air } : {}) };
  });

  return {
    slug,
    ground: file.ground,
    size: { w: g.size[0], h: g.size[1] },
    title: file.title,
    places,
    steps,
  };
}
