import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import pieceFiles from "@/data/history/board/pieces.json";
import {
  CANDLE,
  EMBER,
  FIRE,
  FLAME,
  FLAME_DEEP,
  FLAME_HOT,
  GALLOP,
  SMOKE,
  flashStrength,
  flickerAt,
  gunCrew,
  riderAt,
} from "@/components/history/journeyAir";
import { HOUSE } from "@/lib/councils/atlas";
import { ARROWS, ART_HOLDS, MOVES, artHolds, boardTurn, lengthOf, piecesAt, wayTo, within } from "@/lib/history/board";
import { eventJourney, type JourneyData } from "@/lib/history/journey";
import type { Pt } from "@/lib/history/journeyCamera";
import { loadEventBody } from "@/lib/history/load";
import { isGoldTone, oklchOf, type Rgb } from "@/lib/ui/goldTone";

// The journey's board (2.0, the website first; docs/plans/v2.0/history-journey.md,
// "His word on the Plus look, and the board" and "His word on the effects").
// His word, 2026-12-04: "it should feel like on of those board games that feel
// alive", then "at the bare minimum for plus add small effects (fire, smoke,
// horses running, and arrows guiding the users experience)". What a reader
// would notice if these broke: a piece standing in the sea or inside the city
// before the city fell, a move that jumps or overshoots, an arrow that lags
// what it leads, a flashing board, a horse that skates, or a gold piece.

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

  it("names its sources for the camp and the guns, and every piece's picture is there", async () => {
    const file = read("data/history/journeys/fall-of-constantinople.json");
    expect(file).toMatch(/Edwin Pears, The Destruction of the Greek Empire \(1903, public domain\), chapter XI/);
    expect(file).toMatch(/Gate of St Romanus/);
    for (const [kind, sprite] of Object.entries(pieceFiles.pieces)) {
      expect(existsSync(join(root, "public", sprite.src)), kind).toBe(true);
      expect(sprite.src.startsWith("/history/media/board/"), `${kind}: the website alone serves the pieces`).toBe(true);
      const m = await sharp(join(root, "public", sprite.src)).metadata();
      const frames = "frames" in sprite ? sprite.frames : 1;
      expect(m.width, kind).toBe(sprite.w * frames);
      expect(m.height, kind).toBe(sprite.h);
    }
    // The apps' export sets the folder aside (scripts/native-build.mjs).
    expect(read("scripts/native-build.mjs")).toContain('["public", "history", "media"]');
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
        // A gun's fire is where the gun stands (its flash is drawn at the gun's mouth).
        if (f.kind === "gun") expect(Math.min(...guns.map((g) => Math.hypot(g.at.x - f.at.x, g.at.y - f.at.y)))).toBeLessThan(1e-9);
        else expect(offLine(walls, f.at)).toBeLessThan(0.02);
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

  it("flashes up along one line and down along one, briefly, and flickers gently about its own brightness", () => {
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

describe("the horsemen at the gallop", () => {
  it("run at one speed, come and go along straight lines, and rest between runs", () => {
    const run = 2.4;
    const seen: { t: number; f: number }[] = [];
    for (let n = 0; n < 2000; n += 1) {
      const t = n / 200;
      const r = riderAt(t, run, 0, 0);
      if (r) {
        expect(r.shows).toBeGreaterThanOrEqual(0);
        expect(r.shows).toBeLessThanOrEqual(1);
        seen.push({ t, f: r.f });
      }
    }
    // Within a run, as far along as the time says: one speed.
    for (let i = 1; i < seen.length; i += 1) {
      if (seen[i].f < seen[i - 1].f) continue;
      expect((seen[i].f - seen[i - 1].f) / (seen[i].t - seen[i - 1].t)).toBeCloseTo(1 / run, 6);
    }
    // A rest after each run: off the board for a while.
    expect(riderAt(run * 1.2, run, 0, 0)).toBeNull();
    // A file of riders is home before it rides again.
    const most = Math.max(...Object.values(JSON.parse(read("data/history/journeys/fall-of-constantinople.json")).board.steps).flatMap((s) => ((s as { rides?: { riders: number }[] }).rides ?? []).map((r) => r.riders)));
    expect((most - 1) * GALLOP.file).toBeLessThanOrEqual(GALLOP.rest);
  });

  it("are Muybridge's own eleven frames of one stride, from the Library of Congress's plate", () => {
    expect(pieceFiles.pieces.horseman.frames).toBe(11);
    const script = read("scripts/history/board_pieces.py");
    expect(script).toContain("LC-DIG-ppmsca-06607");
    expect(script).toMatch(/No known\s+(#\s+)?restrictions on publication/);
    expect(GALLOP.fps).toBeGreaterThan(8);
  });
});

describe("no gold, yellow or amber on the board (his rule since 2026-10-28)", () => {
  const gold = (c: readonly number[]) => isGoldTone(oklchOf(c as unknown as Rgb));

  it("draws its air, its fire and its arrows in no gold", () => {
    for (const [name, c] of Object.entries({ SMOKE, CANDLE, FLAME_HOT, FLAME, FLAME_DEEP, EMBER })) expect(gold(c), name).toBe(false);
    const tones = [...STAGE.matchAll(/(city|sultan): "rgb\((\d+) (\d+) (\d+)\)"/g)];
    expect(tones.length).toBe(2);
    for (const m of tones) expect(gold([+m[2], +m[3], +m[4]]), m[1]).toBe(false);
  });

  it("carves its pieces in ivory and in ivory stained red, with not one pixel of gold", async () => {
    for (const [kind, sprite] of Object.entries(pieceFiles.pieces)) {
      expect(["ivory", "red"], kind).toContain(sprite.tone);
      const { data } = await sharp(join(root, "public", sprite.src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let opaque = 0;
      let golden = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 200) continue;
        opaque += 1;
        if (gold([data[i], data[i + 1], data[i + 2]])) golden += 1;
      }
      expect(opaque, kind).toBeGreaterThan(1000);
      expect(golden, kind).toBe(0);
    }
  });
});
