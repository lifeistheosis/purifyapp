import { HOUSE } from "@/lib/councils/atlas";

import type { Pt } from "./journeyCamera";

/**
 * The journey's board (2.0, the website first; docs/plans/v2.0/history-journey.md,
 * "His word on the Plus look, and the board"). His word, 2026-12-04: "the whole
 * thing must be a full impressive not just a small screen above that moves. it
 * should feel like on of those board games that feel alive", then "at the bare
 * minimum for plus add small effects (fire, smoke, horses running, and arrows
 * guiding the users experience)", and the same day, on the carved pieces: "I
 * still want it to be minimalist and clean. Like, I don't want you to draw like
 * figures like that. I still want it to be black and white. There can be fire."
 *
 * The board fills the screen, and the steps are read on it: each step's words in
 * a small card at its foot, its picture first, then the board itself, where the
 * pieces stand as the step's moment has them, each a board game's piece seen
 * from above (MARK). For a reader with Plus (and the app's motion on) the board
 * is alive: the pieces make their moves with the reader's scroll and go back
 * when the reader scrolls back, the arrows draw ahead of what moves, and fire
 * and smoke rise where there is fighting. For every other reader the pieces
 * stand still where each step leaves them.
 *
 * This file is the board's sums, the same on the server and in the page: where
 * each piece stands at a step and at a point of it, how far an arrow is drawn,
 * and how large each mark is. What stands where is the journey's file
 * (data/history/journeys/<slug>.json, "board"), read by lib/history/journey.ts.
 */

/** The pieces there are: the city's towers, and the Sultan's guns, camps, pavilion and ranks. */
export type PieceKind = "tower" | "gun" | "tent" | "pavilion" | "ranks";

/** Whose a piece or an arrow is: solid white for the city, a white line round the night for the Sultan. */
export type Side = "city" | "sultan";

export type BoardPiece = {
  id: string;
  kind: PieceKind;
  /** The step it comes onto the board, and the last it stands there (to the end if none). */
  from: number;
  until?: number;
  /** Where it stands, in the ground's units. */
  at: Pt;
  /** Where it was before its move, and the step it moves in. */
  move?: { step: number; from: Pt };
};

/** An arrow drawn on the board with the reader's scroll, ahead of what moves. */
export type BoardArrow = { side: Side; path: Pt[] };

/**
 * Fire: a gun that fires now and then, or a stretch of the walls that burns
 * where the guns strike it (`span`, the walls' own line either side of the
 * fire, BURNS metres each way).
 */
export type BoardFire = { kind: "gun" | "burn"; at: Pt; span?: Pt[] };

/** What a step adds to the board while it is read: its arrows and its fire. */
export type BoardStep = { arrows: BoardArrow[]; fire: BoardFire[] };

export type BoardData = { pieces: BoardPiece[]; steps: BoardStep[] };

export const NO_STEP: BoardStep = { arrows: [], fire: [] };

/** How far the walls burn either side of a fire, in metres along them: the guns struck a gate or a tower and the walls about it. */
export const BURNS = 160;

/** The part of a step its picture holds the screen, before the board takes it back. */
export const ART_HOLDS = 0.34;

/** The part of the board's turn in which the pieces move: they start a little in, and are home before its end. */
export const MOVES = { from: 0.08, to: 0.72 } as const;

/** The part of the board's turn in which an arrow is drawn, ahead of the pieces. */
export const ARROWS = { from: 0.02, to: 0.6 } as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** How far through its board the reader is in a step (0 to 1), from how far through the step: the picture's part first, where it has one. */
export function boardTurn(at: number, hasPicture: boolean): number {
  if (!hasPicture) return clamp01(at);
  return clamp01((at - ART_HOLDS) / (1 - ART_HOLDS));
}

/** Whether the step's picture holds the screen at this point of it. */
export function artHolds(at: number, hasPicture: boolean): boolean {
  return hasPicture && at < ART_HOLDS;
}

/** A part of the turn mapped onto the span it happens in, 0 before it and 1 after it. */
export function within(u: number, span: { from: number; to: number }): number {
  return clamp01((u - span.from) / (span.to - span.from));
}

/**
 * Where each piece stands at step `step`, `u` through its board, and how much of
 * it shows (it comes onto the board as its step begins). `alive` is the Plus
 * board with the motion on: without it a piece is simply where its step leaves
 * it, and shows whole.
 */
export function piecesAt(
  board: BoardData,
  step: number,
  u: number,
  alive: boolean,
): { piece: BoardPiece; at: Pt; shows: number }[] {
  const out: { piece: BoardPiece; at: Pt; shows: number }[] = [];
  for (const piece of board.pieces) {
    if (step < piece.from || (piece.until !== undefined && step > piece.until)) continue;
    let at = piece.at;
    const m = piece.move;
    if (m && alive) {
      if (step < m.step) at = m.from;
      else if (step === m.step) {
        const k = HOUSE(within(u, MOVES));
        at = { x: m.from.x + (piece.at.x - m.from.x) * k, y: m.from.y + (piece.at.y - m.from.y) * k };
      }
    }
    const arriving = alive && step === piece.from && !(m && m.step === step);
    out.push({ piece, at, shows: arriving ? within(u, { from: 0, to: 0.18 }) : 1 });
  }
  return out;
}

/** A way's length, in the ground's units. */
export function lengthOf(path: readonly Pt[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i += 1) total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  return total;
}

/** The point `f` of the way along it (0 to 1), and the way's heading there, in radians. */
export function along(path: readonly Pt[], f: number): { at: Pt; heading: number } {
  if (path.length < 2) return { at: path[0] ?? { x: 0, y: 0 }, heading: 0 };
  let d = clamp01(f) * lengthOf(path);
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= seg || i === path.length - 1) {
      const t = seg > 0 ? Math.min(1, d / seg) : 0;
      return { at: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, heading: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    d -= seg;
  }
  return { at: path[path.length - 1], heading: 0 };
}

/** The way drawn so far, `f` of it: its points to there, and the point it has reached. */
export function wayTo(path: readonly Pt[], f: number): Pt[] {
  if (path.length < 2 || f <= 0) return path.slice(0, 1);
  if (f >= 1) return [...path];
  let d = f * lengthOf(path);
  const out: Pt[] = [path[0]];
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (d <= seg) {
      const t = seg > 0 ? d / seg : 0;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      return out;
    }
    out.push(b);
    d -= seg;
  }
  return out;
}

/**
 * How tall a piece stands on the board, in CSS px: its height in the ground's
 * units at the board's zoom, held between a least that still reads and a most
 * that never crowds the screen. The most is a share of the stage's width, and
 * of its height on a short, wide window: on a laptop's 1280 by 720 the pieces
 * of 12 April, each at its true place, stand clear of each other only so
 * (lib/history/__tests__/journeyBoard.test.ts). A board game's scale, not the
 * true one: a tower's mark is larger than a tower would be.
 */
export const PIECE_HEIGHT: Record<PieceKind, number> = {
  tower: 0.072,
  gun: 0.058,
  tent: 0.058,
  pavilion: 0.09,
  ranks: 0.066,
};

export function pieceHeight(kind: PieceKind, zoom: number, k: number, stageW: number, stageH: number): number {
  const most = Math.min(30 + 0.012 * stageW, 0.06 * stageH);
  return Math.max(9, Math.min(most, PIECE_HEIGHT[kind] * zoom)) * k;
}

/**
 * Each piece's mark, a board game's piece seen from above, lying on the ground
 * about the point it stands on: its width and its depth, in parts of the
 * piece's height (pieceHeight). The city's towers are white squares on the
 * walls. The Sultan's pieces are black stones with a white rim, as in Go: a
 * division of the army a stone, a camp a smaller one, a gun a stone with its
 * mouth in it, his pavilion the largest, with a ring in it. No figures, and no
 * triangle and no bar (his words, 2026-12-04: "I don't want you to draw like
 * figures like that", then "I don't like the triangle and the rectangle").
 */
export const MARK: Record<PieceKind, { w: number; h: number }> = {
  tower: { w: 0.36, h: 0.36 },
  ranks: { w: 0.44, h: 0.44 },
  gun: { w: 0.42, h: 0.42 },
  tent: { w: 0.26, h: 0.26 },
  pavilion: { w: 0.54, h: 0.54 },
};

/** Which side a piece is: the towers are the city's, the rest the Sultan's. */
export const SIDE_OF: Record<PieceKind, Side> = { tower: "city", ranks: "sultan", gun: "sultan", tent: "sultan", pavilion: "sultan" };
