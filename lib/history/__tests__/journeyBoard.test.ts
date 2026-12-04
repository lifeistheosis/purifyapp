import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { CANDLE, FIRE, FLAME, FLAME_DEEP, FLAME_HOT, SMOKE, flashStrength, flickerAt, gunCrew } from "@/components/history/journeyAir";
import { HOUSE } from "@/lib/councils/atlas";
import {
  ARROWS,
  ART_HOLDS,
  BURNS,
  MARK,
  MOVES,
  SIDE_OF,
  artHolds,
  boardTurn,
  lengthOf,
  pieceHeight,
  piecesAt,
  wayTo,
  within,
  type PieceKind,
} from "@/lib/history/board";
import { eventJourney, type JourneyData } from "@/lib/history/journey";
import { leaned, leanedViewFor, stageAreas, tiltFor, toScreen, viewFor, type Pt, type Stage } from "@/lib/history/journeyCamera";
import { loadEventBody } from "@/lib/history/load";
import { isGoldTone, oklchOf, type Rgb } from "@/lib/ui/goldTone";

// The journey's board (2.0, the website first; docs/plans/v2.0/history-journey.md,
// "His word on the Plus look, and the board" and "His word on the effects").
// His word, 2026-12-04: "it should feel like on of those board games that feel
// alive", then "at the bare minimum for plus add small effects (fire, smoke,
// horses running, and arrows guiding the users experience)", and the same day:
// "I still want it to be minimalist and clean. Like, I don't want you to draw
// like figures like that. I still want it to be black and white. There can be
// fire." What a reader would notice if these broke: a piece standing in the
// sea or inside the city before the city fell, a move that jumps or
// overshoots, an arrow that lags what it leads, a flashing board, a figure on
// the board, or a colour on it other than its fire.

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, "$1");
const STAGE = code("components/history/EventJourney.tsx");

async function journey(): Promise<JourneyData> {
  const body = await loadEventBody("fall-of-constantinople");
  const j = eventJourney("fall-of-constantinople", body?.chronology);
  expect(j).not.toBeNull();
  return j!;
}

/** How far a point is from a line, in the ground's units. */
function offLine(line: readonly Pt[], p: Pt): number {
  return Math.min(
    ...line.slice(1).map((b, i) => {
      const a = line[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
    }),
  );
}

/** The walls' x at a height on the ground, where they reach it: the land walls run north to south. */
function wallsAt(line: readonly Pt[], y: number): number | null {
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1];
    const b = line[i];
    if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) return a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x);
  }
  return null;
}

/** The same numbers every time. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe("the pieces stand where the histories put them", () => {
  it("stands the city's towers on its land walls from the first step, and the Sultan's camp and army before them from 5 April", async () => {
    const j = await journey();
    const board = j.board!;
    const walls = j.places.find((p) => p.id === "land-walls")!.line!;
    const towers = board.pieces.filter((p) => p.kind === "tower");
    expect(towers.length).toBeGreaterThanOrEqual(8);
    for (const t of towers) {
      expect(t.from).toBe(0);
      expect(offLine(walls, t.at)).toBeLessThan(1e-9);
    }
    // Pears, The Destruction of the Greek Empire (1903), chapter XI: the camp, the army and the guns outside the walls, to the west.
    const outside = board.pieces.filter((p) => p.kind !== "tower");
    expect(new Set(outside.map((p) => p.kind))).toEqual(new Set(["pavilion", "tent", "ranks", "gun"]));
    for (const p of outside) {
      expect(p.from, `${p.id} comes before the army does`).toBeGreaterThanOrEqual(4);
      const x = wallsAt(walls, p.at.y);
      expect(x, `${p.id} stands where the walls reach`).not.toBeNull();
      expect(p.at.x, `${p.id} stands outside the walls`).toBeLessThan(x!);
    }
    // The guns stand nearest the walls; the camp behind the army.
    const near = (kind: string) => board.pieces.filter((p) => p.kind === kind).map((p) => offLine(walls, p.at));
    expect(Math.max(...near("gun"))).toBeLessThan(Math.min(...near("tent"), ...near("pavilion")));
    expect(Math.max(...near("ranks"))).toBeLessThan(Math.min(...near("tent"), ...near("pavilion")));
  });

  it("names its sources for the camp and the guns", () => {
    const file = read("data/history/journeys/fall-of-constantinople.json");
    expect(file).toMatch(/Edwin Pears, The Destruction of the Greek Empire \(1903, public domain\), chapter XI/);
    expect(file).toMatch(/Gate of St Romanus/);
  });
});

// His word, 2026-12-04, on the carved pieces and the horsemen: "I still want it
// to be minimalist and clean. Like, I don't want you to draw like figures like
// that. I still want it to be black and white."
describe("marks, never figures, in black and white", () => {
  it("draws every piece as a mark lying on its place: the city's solid, the Sultan's a line round the night", () => {
    const kinds: PieceKind[] = ["tower", "ranks", "gun", "tent", "pavilion"];
    expect(Object.keys(MARK).sort()).toEqual([...kinds].sort());
    for (const k of kinds) {
      // A mark is smaller than the piece's height each way: a token on the board, not a figure standing on it.
      expect(MARK[k].w, k).toBeLessThanOrEqual(0.7);
      expect(MARK[k].h, k).toBeLessThanOrEqual(0.75);
    }
    expect(kinds.filter((k) => SIDE_OF[k] === "city")).toEqual(["tower"]);
    // His word, 2026-12-04: "I don't like the triangle and the rectangle". The
    // Sultan's pieces are stones, round, and the towers alone are square: no
    // triangle and no bar anywhere on the board.
    const sultan = kinds.filter((k) => SIDE_OF[k] === "sultan");
    for (const k of sultan) expect(MARK[k].w, k).toBe(MARK[k].h);
    const piece = STAGE.slice(STAGE.indexOf("function PieceMark"), STAGE.indexOf("function placeMark"));
    expect(piece).not.toMatch(/<path|<polygon|<polyline/);
    expect(piece.match(/<rect/g)).toHaveLength(1);
    expect(piece).toMatch(/case "tower":\s*return <rect/);
    // Told apart by size: the pavilion the largest of his, a camp the smallest, and a division well above a camp.
    expect(Math.max(...sultan.map((k) => MARK[k].w))).toBe(MARK.pavilion.w);
    expect(Math.min(...sultan.map((k) => MARK[k].w))).toBe(MARK.tent.w);
    expect(MARK.ranks.w).toBeGreaterThan(1.5 * MARK.tent.w);
    // The stage draws them in its own lines, and lays them back with the ground.
    expect(STAGE).toMatch(/<svg aria-hidden data-journey-pieces=""/);
    expect(STAGE).toMatch(/const flat = Math\.cos\(\(deg \* Math\.PI\) \/ 180\);/);
    expect(STAGE).toMatch(/scale\(\$\{tall\.toFixed\(3\)\} \$\{\(tall \* flat\)\.toFixed\(3\)\}\)/);
    expect(STAGE).toContain('vectorEffect: "non-scaling-stroke"');
  });

  it("has no figure on it anywhere: no carved piece, no horseman", () => {
    const air = code("components/history/journeyAir.ts");
    for (const [name, src] of Object.entries({ stage: STAGE, air })) {
      expect(src, name).not.toContain("board/pieces.json");
      expect(src, name).not.toMatch(/horseman|Muybridge|drawImage/);
    }
    expect(STAGE).not.toMatch(/data-journey-piece=\{p\.kind\}[\s\S]{0,80}<img/);
    expect(read("data/history/journeys/fall-of-constantinople.json")).not.toMatch(/"rides"|"riders"/);
  });

  it("is black and white: every ink is a grey, and the fire is the only colour", () => {
    const inks = [...STAGE.matchAll(/(city|sultan): \{ fill: "rgb\((\d+) (\d+) (\d+)\)", stroke: "rgb\((\d+) (\d+) (\d+)(?: \/ [\d.]+)?\)" \}/g)];
    expect(inks.map((m) => m[1])).toEqual(["city", "sultan"]);
    for (const m of inks) {
      for (const at of [2, 5]) {
        const [r, g, b] = [+m[at], +m[at + 1], +m[at + 2]];
        expect(Math.max(r, g, b) - Math.min(r, g, b), `${m[1]}: ${r} ${g} ${b}`).toBeLessThanOrEqual(4);
      }
    }
    // The city white, the Sultan the night with a white line: one is the other turned over.
    expect(+inks[0][2]).toBe(255);
    expect(+inks[1][5]).toBe(255);
    // The smoke is a grey as well; the fire alone has a hue.
    expect(Math.max(...SMOKE) - Math.min(...SMOKE)).toBeLessThanOrEqual(4);
    for (const c of [FLAME, FLAME_DEEP]) expect(Math.max(...c) - Math.min(...c)).toBeGreaterThan(100);
    // The ground's pictures are greys (scripts/maps/build_constantinople_relief.py).
    const script = read("scripts/maps/build_constantinople_relief.py");
    for (const m of script.matchAll(/\(\d+, "#([0-9a-f]{6})"\)/g)) {
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
      expect(Math.max(r, g, b) - Math.min(r, g, b), m[1]).toBeLessThanOrEqual(4);
    }
  });
});

// His word, 2026-12-04: "also try and make it a 1:1 with its actual history and
// area". The towers at their gates' own points in Wikidata (CC0); the camp, the
// army and the guns where Edwin Pears, The Destruction of the Greek Empire
// (1903), chapter XI and Appendix I, puts them; each place named in the file's
// `where`, which the page never reads. Read in degrees from the files, with the
// walls' own line (data/maps/constantinople-walls.json), in metres.
type LL = [lat: number, lon: number];
type RawBoard = {
  pieces: { kind: string; at?: LL[]; where?: string[] }[];
  steps: Record<string, { arrows?: { path: LL[] }[]; fire?: { kind: string; at: LL }[] }>;
};
const RAW = (JSON.parse(read("data/history/journeys/fall-of-constantinople.json")) as { board: RawBoard }).board;
const WALLS = JSON.parse(read("data/maps/constantinople-walls.json")) as { line: { lat: number; lon: number }[]; toShore: { lat: number; lon: number } };

/** Metres east and north about the city: flat at its size, to well under a metre. */
const EAST = 111320 * Math.cos((41.015 * Math.PI) / 180);
const NORTH = 110574;
const inMetres = ([lat, lon]: LL): Pt => ({ x: lon * EAST, y: lat * NORTH });
const WALL_LINE = [...WALLS.line, WALLS.toShore].map((p) => inMetres([p.lat, p.lon]));

/** How far a place stands from the land walls, in metres, and the latitude of the walls' point nearest it. */
function fromWalls(at: LL): { m: number; lat: number } {
  const p = inMetres(at);
  let best = { m: Infinity, lat: 0 };
  for (let i = 1; i < WALL_LINE.length; i += 1) {
    const a = WALL_LINE[i - 1];
    const b = WALL_LINE[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const m = Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
    if (m < best.m) best = { m, lat: (a.y + t * dy) / NORTH };
  }
  return best;
}

/** A kind's places, with what each is. */
const placed = (kind: string) => RAW.pieces.filter((p) => p.kind === kind).flatMap((p) => (p.at ?? []).map((at, i) => ({ at, where: p.where?.[i] ?? "" })));

/** The gates the towers stand at, south to north, each at its own point in Wikidata (read 2026-12-04). */
const GATES: { name: string; q: string; at: LL }[] = [
  { name: "Marble Tower", q: "Q116046933", at: [40.988628, 28.920822] },
  { name: "Golden Gate", q: "Q592270", at: [40.9928, 28.9225] },
  { name: "Gate of Xylokerkos", q: "Q135429343", at: [40.999889, 28.920565] },
  { name: "Third Military Gate", q: "Q135035334", at: [41.007969, 28.922209] },
  { name: "Gate of Rhegium", q: "Q135429342", at: [41.014137, 28.921885] },
  { name: "Top Capou", q: "Q134728643", at: [41.021606, 28.926355] },
  { name: "Pempton", q: "Q134728644", at: [41.026878, 28.931862] },
  { name: "Adrianople Gate", q: "Q135479137", at: [41.030178, 28.935419] },
  { name: "Palace of the Porphyrogenitus", q: "Q1472490", at: [41.033889, 28.940278] },
];
const latOf = (name: string) => GATES.find((g) => g.name === name)!.at[0];

describe("one to one with the city's ground and its histories", () => {
  it("stands each tower at its own gate's point in Wikidata, south to north, named, and on the walls", async () => {
    const towers = placed("tower");
    expect(towers.map((t) => t.at)).toEqual(GATES.map((g) => g.at));
    towers.forEach((t, i) => {
      expect(t.where, GATES[i].name).toContain(GATES[i].q);
      // A gate is in the walls' own line (their towers in Wikidata), a few metres off it at most.
      expect(fromWalls(t.at).m, GATES[i].name).toBeLessThan(25);
    });
    // On the board, each stood on the walls' line where it is nearest, in the same order.
    const j = await journey();
    const ys = j.board!.pieces.filter((p) => p.kind === "tower").map((p) => p.at.y);
    expect(ys).toHaveLength(GATES.length);
    for (let i = 1; i < ys.length; i += 1) expect(ys[i], GATES[i].name).toBeLessThan(ys[i - 1]);
  });

  it("names what every place on the board is", () => {
    for (const p of RAW.pieces) {
      expect(p.where?.length ?? 0, p.kind).toBe(p.at?.length ?? 0);
      for (const w of p.where ?? []) expect(w.trim().length, p.kind).toBeGreaterThan(10);
    }
  });

  it("sets the guns at the three places Critobulus names, each due west of the wall it strikes, with its aim and its fire on that line", () => {
    const guns = placed("gun");
    const day = RAW.steps["5"];
    const burns = (day.fire ?? []).filter((f) => f.kind === "burn").map((f) => f.at);
    const flashes = (day.fire ?? []).filter((f) => f.kind === "gun").map((f) => f.at);
    expect(guns).toHaveLength(3);
    const struck = guns
      .map((g) => {
        const burn = burns.find((b) => b[0] === g.at[0]);
        expect(burn, `${g.where}: its fire on the wall due east of it`).toBeDefined();
        expect(fromWalls(burn!).m, g.where).toBeLessThan(5);
        const run = (burn![1] - g.at[1]) * EAST;
        expect(run, g.where).toBeGreaterThan(150);
        expect(run, g.where).toBeLessThan(450);
        expect(flashes, g.where).toContainEqual(g.at);
        const aim = (day.arrows ?? []).find((a) => a.path.every((p) => p[0] === g.at[0]));
        expect(aim, `${g.where}: its arrow on the same line`).toBeDefined();
        const short = (burn![1] - aim!.path.at(-1)![1]) * EAST;
        expect(short, g.where).toBeGreaterThan(20);
        expect(short, g.where).toBeLessThan(120);
        return burn![0];
      })
      .sort((a, b) => a - b);
    // Pears, chapter XI: near the Third Military Gate; at the Pempton, in the valley of the Lycus; between Tekfour Serai and the Adrianople Gate.
    expect(Math.abs(struck[0] - latOf("Third Military Gate")) * NORTH).toBeLessThan(60);
    expect(Math.abs(struck[1] - latOf("Pempton")) * NORTH).toBeLessThan(60);
    expect(struck[2]).toBeGreaterThan(latOf("Adrianople Gate"));
    expect(struck[2]).toBeLessThan(latOf("Palace of the Porphyrogenitus"));
  });

  it("pitches the Sultan's tent opposite the Adrianople Gate and the Pempton, further out than his guns and his army", () => {
    const [tent] = placed("pavilion");
    const near = fromWalls(tent.at);
    expect(near.lat).toBeGreaterThan(latOf("Pempton"));
    expect(near.lat).toBeLessThan(latOf("Adrianople Gate"));
    // A quarter of a mile out in Pears, about 400 metres; further on the board, whose pieces are larger than life.
    expect(near.m).toBeGreaterThan(400);
    expect(near.m).toBeLessThan(650);
    for (const p of [...placed("gun"), ...placed("ranks")]) expect(fromWalls(p.at).m, p.where).toBeLessThan(near.m);
  });

  it("stands each division before its own stretch of the walls, and each camp behind its own", () => {
    // Pears, chapter XI: Isaac Pasha's Asiatic division from Top Capou to the Sea of Marmara; the Sultan's
    // guard and the Janissaries before the Mesoteichion (in Appendix I, to the Palace of the Porphyrogenitus);
    // Caraja's European division from the Adrianople Gate to the Woodgate, on the Golden Horn.
    const stretch = (where: string): [number, number] => {
      if (where.includes("Asiatic division")) return [latOf("Marble Tower"), latOf("Top Capou")];
      if (where.includes("European division")) return [latOf("Adrianople Gate"), Infinity];
      if (where.includes("Janissaries")) return [latOf("Top Capou"), latOf("Palace of the Porphyrogenitus")];
      throw new Error(`no division in: ${where}`);
    };
    // A rank faces and marches east, so it stands before the walls due east of it (and the first test holds that the walls reach there).
    const ranks = placed("ranks");
    expect(ranks.length).toBeGreaterThanOrEqual(5);
    for (const r of ranks) {
      const [south, north] = stretch(r.where);
      expect(r.at[0], r.where).toBeGreaterThan(south);
      expect(r.at[0], r.where).toBeLessThan(north);
    }
    // A camp stands back from the stretch nearest it, further out than any rank.
    const furthest = Math.max(...ranks.map((r) => fromWalls(r.at).m));
    for (const t of placed("tent")) {
      const near = fromWalls(t.at);
      const [south, north] = stretch(t.where);
      expect(near.lat, t.where).toBeGreaterThan(south);
      expect(near.lat, t.where).toBeLessThan(north);
      expect(near.m, t.where).toBeGreaterThan(furthest);
    }
    // The Janissaries' tents about the Sultan's.
    const sultan = inMetres(placed("pavilion")[0].at);
    for (const t of placed("tent").filter((t) => t.where.includes("Janissaries"))) {
      const p = inMetres(t.at);
      expect(Math.hypot(p.x - sultan.x, p.y - sultan.y), t.where).toBeLessThan(800);
    }
  });
});

describe("the board reads clearly at every size", () => {
  // Each size's stage and the room its step card takes, as the website shows them (measured 2026-12-04:
  // a 390 by 844 phone's stage is 793 tall, and a 1280 by 720 window's is 614), and with the card 20 taller.
  const SIZES: { stage: Stage; card: number }[] = [
    { stage: { w: 390, h: 793 }, card: 104 },
    { stage: { w: 360, h: 689 }, card: 126 },
    { stage: { w: 412, h: 864 }, card: 104 },
    { stage: { w: 1280, h: 614 }, card: 159 },
    { stage: { w: 1440, h: 794 }, card: 159 },
  ];

  it("never stands one piece on another, nor draws an arrow under one it is not aimed at, on 5 to 7 April and 12 April, tilted or flat, nor on the whole city", async () => {
    const j = await journey();
    const board = j.board!;
    const step = (date: string) => j.steps.findIndex((s) => s.date === date);
    const fall = step("12 April 1453");
    // The whole city too, tilted and flat: with the marks (2026-12-04) the far view is clear as well, which the carved pieces were not.
    const views: [number, boolean][] = [
      [step("5–7 April 1453"), true],
      [step("5–7 April 1453"), false],
      [fall, true],
      [fall, false],
      [step("28 May 1453"), true],
      [step("28 May 1453"), false],
    ];
    const near = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
    const towers = board.pieces.filter((p) => p.kind === "tower");
    const burns = board.steps[fall].fire.filter((f) => f.kind === "burn").map((f) => f.at);
    const nearest = <T extends { at: Pt }>(list: T[], p: Pt) => list.reduce((a, b) => (near(b.at, p) < near(a.at, p) ? b : a));
    // A gun may come right up to the tower of the wall it strikes; its aim may end under that tower.
    const strikes = new Map(board.pieces.filter((p) => p.kind === "gun").map((g) => [g.id, nearest(towers, nearest(burns.map((at) => ({ at })), g.at).at).id]));
    const bad: string[] = [];
    for (const { stage, card } of SIZES) {
      const wide = stage.w >= 1024;
      for (const room of [card, card + 20]) {
        const area = stageAreas(stage, wide, room).board;
        for (const [n, lean] of views) {
          const view = lean ? leanedViewFor(j.steps[n].frame, stage, area, j.size) : viewFor(j.steps[n].frame, stage, area, j.size);
          const deg = lean ? tiltFor(stage, view, j.size) : 0;
          const zoom = stage.w / view.w;
          const seen = (p: Pt) => leaned(stage, deg, toScreen(stage, view, p));
          // Each mark about its point, laid back with the ground, and its line's outer half round it.
          const flat = Math.cos((deg * Math.PI) / 180);
          const boxes = piecesAt(board, n, 1, true).map((q) => {
            const s = seen(q.at);
            const h = pieceHeight(q.piece.kind, zoom, s.k, stage.w, stage.h);
            const w = MARK[q.piece.kind].w * h + 1.5;
            const d = MARK[q.piece.kind].h * h * flat + 1.5;
            return { id: q.piece.id, kind: q.piece.kind, x0: s.x - w / 2, x1: s.x + w / 2, y0: s.y - d / 2, y1: s.y + d / 2 };
          });
          const where = `${stage.w} by ${stage.h}, card ${room}, ${j.steps[n].date}${lean ? ", tilted" : ""}`;
          for (let a = 0; a < boxes.length; a += 1) {
            for (let b = a + 1; b < boxes.length; b += 1) {
              const [A, B] = [boxes[a], boxes[b]];
              if (A.kind === "tower" && B.kind === "tower") continue;
              const ox = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0);
              const oy = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
              const aimed = strikes.get(A.id) === B.id || strikes.get(B.id) === A.id;
              if (ox > (aimed ? 3 : 1) && oy > 1) bad.push(`${where}: ${A.id} on ${B.id}, ${Math.round(ox)} by ${Math.round(oy)}`);
            }
          }
          board.steps[n].arrows.forEach((arrow, i) => {
            const pts = arrow.path.map(seen);
            const end = arrow.path.at(-1)!;
            const gun = n === fall ? board.pieces.filter((p) => p.kind === "gun").reduce((g, h) => (Math.abs(h.at.y - end.y) < Math.abs(g.at.y - end.y) ? h : g)) : undefined;
            const own = new Set(gun ? [gun.id, strikes.get(gun.id)] : []);
            for (let t = 0; t <= 60; t += 1) {
              const f = (t / 60) * (pts.length - 1);
              const k = Math.min(pts.length - 2, Math.floor(f));
              const x = pts[k].x + (pts[k + 1].x - pts[k].x) * (f - k);
              const y = pts[k].y + (pts[k + 1].y - pts[k].y) * (f - k);
              for (const b of boxes) if (!own.has(b.id) && x > b.x0 + 1 && x < b.x1 - 1 && y > b.y0 + 1 && y < b.y1 - 1) bad.push(`${where}: arrow ${i} under ${b.id}`);
            }
          });
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
});

describe("the moves, with the reader's scroll", () => {
  it("lets the step's picture hold the screen first, then turns the board", () => {
    expect(artHolds(ART_HOLDS - 0.01, true)).toBe(true);
    expect(artHolds(ART_HOLDS, true)).toBe(false);
    expect(artHolds(0, false)).toBe(false);
    expect(boardTurn(ART_HOLDS, true)).toBe(0);
    expect(boardTurn(1, true)).toBe(1);
    expect(boardTurn(0.5, false)).toBe(0.5);
  });

  it("moves the army up to the walls on 5 to 7 April at one smooth pace, never past its place and back, and back again as the reader scrolls back", async () => {
    const j = await journey();
    const board = j.board!;
    const movers = board.pieces.filter((p) => p.move);
    expect(movers.length).toBeGreaterThan(0);
    for (const m of movers) {
      const step = m.move!.step;
      const at = (u: number) => piecesAt(board, step, u, true).find((q) => q.piece.id === m.id)!.at;
      expect(at(0)).toEqual(m.move!.from);
      expect(at(MOVES.from)).toEqual(m.move!.from);
      expect(at(MOVES.to).x).toBeCloseTo(m.at.x, 9);
      expect(at(1)).toEqual(m.at);
      // Along the line between, only ever forward as the scroll goes forward.
      let last = 0;
      for (let i = 0; i <= 100; i += 1) {
        const p = at(i / 100);
        const share = (p.x - m.move!.from.x) / (m.at.x - m.move!.from.x);
        expect(share).toBeGreaterThanOrEqual(last - 1e-9);
        expect(share).toBeLessThanOrEqual(1 + 1e-9);
        last = share;
      }
      // The same point of the scroll is the same place, either way.
      expect(at(0.37)).toEqual(at(0.37));
      // Before its step it waits where it was; after, it stands where it went.
      expect(piecesAt(board, step - 1, 0.5, true).some((q) => q.piece.id === m.id)).toBe(m.from < step);
      expect(piecesAt(board, step + 1, 0, true).find((q) => q.piece.id === m.id)!.at).toEqual(m.at);
    }
    for (let i = 0; i <= 100; i += 1) {
      const y = HOUSE(i / 100);
      expect(y).toBeGreaterThanOrEqual(-1e-9);
      expect(y).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("stands still without Plus or with the motion off: every piece where its step leaves it, whole", async () => {
    const j = await journey();
    const board = j.board!;
    for (let step = 0; step < j.steps.length; step += 1) {
      for (const u of [0, 0.3, 1]) {
        for (const q of piecesAt(board, step, u, false)) {
          expect(q.at).toEqual(q.piece.at);
          expect(q.shows).toBe(1);
        }
      }
    }
    expect(STAGE).toContain("const u = alive ? boardTurn(r.at, framed[r.step] ?? false) : 1;");
    expect(STAGE).toContain("const f = alive ? within(u, ARROWS) : 1;");
    expect(STAGE).toContain("const lean = relief && !reduced;");
  });
});

describe("the arrows, guiding the eye", () => {
  it("are drawn with the scroll ahead of what moves, and whole once drawn", () => {
    expect(ARROWS.from).toBeLessThanOrEqual(MOVES.from);
    expect(ARROWS.to).toBeLessThan(MOVES.to);
    expect(within(0, ARROWS)).toBe(0);
    expect(within(1, ARROWS)).toBe(1);
    let last = 0;
    for (let i = 0; i <= 100; i += 1) {
      const f = within(i / 100, ARROWS);
      expect(f).toBeGreaterThanOrEqual(last);
      last = f;
    }
    const path = [
      { x: 0, y: 0 },
      { x: 3, y: 4 },
      { x: 3, y: 10 },
    ];
    for (const f of [0.25, 0.5, 0.9]) expect(lengthOf(wayTo(path, f))).toBeCloseTo(f * lengthOf(path), 9);
  });

  it("point the Sultan's army toward the walls on 5 to 7 April and 12 April", async () => {
    const j = await journey();
    for (const date of ["5–7 April 1453", "12 April 1453"]) {
      const i = j.steps.findIndex((s) => s.date === date);
      const arrows = j.board!.steps[i].arrows;
      expect(arrows.length, date).toBeGreaterThan(0);
      for (const a of arrows) {
        expect(a.side).toBe("sultan");
        expect(a.path.at(-1)!.x, `${date}: an arrow runs east, toward the walls`).toBeGreaterThan(a.path[0].x);
      }
    }
  });
});

describe("fire, small and real", () => {
  it("is only where the plan sets it (12 April and 29 May), at the guns and on the walls, never on a person", async () => {
    const j = await journey();
    const board = j.board!;
    const walls = j.places.find((p) => p.id === "land-walls")!.line!;
    const guns = board.pieces.filter((p) => p.kind === "gun");
    board.steps.forEach((s, i) => {
      if (!s.fire.length) return;
      expect(["12 April 1453", "29 May 1453"]).toContain(j.steps[i].date);
      for (const f of s.fire) {
        // A gun's fire is where the gun stands (its shots leave from its own ring).
        if (f.kind === "gun") expect(Math.min(...guns.map((g) => Math.hypot(g.at.x - f.at.x, g.at.y - f.at.y)))).toBeLessThan(1e-9);
        else {
          expect(offLine(walls, f.at)).toBeLessThan(0.02);
          // The stretch that burns is the walls' own line, BURNS metres either way of the fire.
          const span = f.span!;
          expect(span.length).toBeGreaterThanOrEqual(3);
          for (const p of span) expect(offLine(walls, p)).toBeLessThan(1e-9);
          // The ground's units to metres north, from two guns' own places (the walls run north and south).
          const raw = RAW.pieces.find((q) => q.kind === "gun")!.at!;
          const north = Math.abs(guns[2].at.y - guns[0].at.y) / (Math.abs(raw[2][0] - raw[0][0]) * NORTH);
          const metres = lengthOf(span) / north;
          expect(metres).toBeGreaterThan(1.6 * BURNS);
          expect(metres).toBeLessThan(2.4 * BURNS);
        }
      }
    });
  });

  it("never flashes more than three times in any second anywhere on the board (WCAG 2.3.1), and every gun fires", () => {
    const crew = gunCrew(6, seeded(1453));
    const shots: number[] = [];
    const fired = new Set<number>();
    for (let n = 0; n < 60 * 120; n += 1) {
      const t = n / 60;
      const gun = crew.fire(t);
      if (gun !== null) {
        shots.push(t);
        fired.add(gun);
      }
    }
    expect(fired.size).toBe(6);
    for (let i = 1; i < shots.length; i += 1) expect(shots[i] - shots[i - 1]).toBeGreaterThanOrEqual(FIRE.gap - 1e-9);
    for (const t of shots) expect(shots.filter((s) => s >= t && s < t + 1).length).toBeLessThanOrEqual(3);
    expect(FIRE.gap).toBeGreaterThan(1 / 3);
  });

  it("flies every shot in the same time at one pace, so its strikes keep the shots' gaps", () => {
    const air = code("components/history/journeyAir.ts");
    // A shot's dash is as far along as its time in flight says: one pace, from the gun to the wall.
    expect(air).toMatch(/const f = \(now - s\.born\) \/ FIRE\.flight;/);
    // Its strike is its shot's time and the one flight after it, for every gun alike.
    expect(air).toMatch(/burns\[s\.burn\]\.struck = s\.born \+ FIRE\.flight;/);
    expect(FIRE.flight).toBeGreaterThan(0.2);
    expect(FIRE.flight).toBeLessThan(1);
    expect(FIRE.dash).toBeGreaterThan(0);
    expect(FIRE.dash).toBeLessThan(0.5);
  });

  it("flares up along one line and down along one, briefly, and flickers gently about its own brightness", () => {
    expect(flashStrength(0)).toBe(0);
    expect(flashStrength(FIRE.rises)).toBeCloseTo(1, 9);
    expect(flashStrength(FIRE.rises + FIRE.falls)).toBe(0);
    expect(FIRE.rises + FIRE.falls).toBeLessThan(0.5);
    for (let n = 1; n < 300; n += 1) {
      const v = flashStrength(n / 1000);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    for (let t = 0; t < 30; t += 0.01) {
      const v = flickerAt(t, 2.3);
      expect(v).toBeGreaterThanOrEqual(1 - FIRE.flicker - 1e-9);
      expect(v).toBeLessThanOrEqual(1 + FIRE.flicker + 1e-9);
    }
  });
});

describe("no gold, yellow or amber on the board (his rule since 2026-10-28)", () => {
  const gold = (c: readonly number[]) => isGoldTone(oklchOf(c as unknown as Rgb));

  it("draws its air, its fire, its marks and its arrows in no gold", () => {
    for (const [name, c] of Object.entries({ SMOKE, CANDLE, FLAME_HOT, FLAME, FLAME_DEEP })) expect(gold(c), name).toBe(false);
    const inks = [...STAGE.matchAll(/(city|sultan): \{ fill: "rgb\((\d+) (\d+) (\d+)\)", stroke: "rgb\((\d+) (\d+) (\d+)/g)];
    expect(inks.length).toBe(2);
    for (const m of inks) {
      expect(gold([+m[2], +m[3], +m[4]]), `${m[1]} fill`).toBe(false);
      expect(gold([+m[5], +m[6], +m[7]]), `${m[1]} line`).toBe(false);
    }
  });
});
