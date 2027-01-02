"use client";

// What the pages of Pray together ask of the server, asked as the finger lands and kept while the app is open (2.1, N46).
//
// Until 2.1 each page asked as it was drawn and stood empty meanwhile: the board on every way back to it, and a prayer's own
// page for a name the list beside it had just shown. Now the tap asks (lib/nav/askAhead.ts), a page that was open a moment ago
// is drawn from what it last heard, and the new answer lands behind it.
//
// It is one reader's. Another reader, or the same one signed out, is given none of it, and nothing of it is written on the phone.

import { askAtTheTap } from "@/lib/nav/askAhead";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

import { fetchBoard, fetchCampaign, fetchCircles, fetchMine, type OneResult } from "./client";
import type { PublicCampaign } from "./model";
import type { NineCount } from "./nine";

export type Board = {
  state: "ok";
  board: readonly PublicCampaign[];
  circles: readonly PublicCampaign[];
  started: readonly PublicCampaign[];
  /** How many prayed at nine, the day the server says it. */
  nine?: NineCount;
};
export type BoardAnswer = Board | { state: "error" };

/** The board's own read, and that with the reader's own beside it. */
export type BoardRead = {
  /** The list as it may be drawn: everything, or what has come by the time nobody should wait longer. */
  first: Promise<BoardAnswer>;
  /** Everything. The same answer as `first` when nothing was late. */
  whole: Promise<BoardAnswer>;
};

/** An opening that never came leaves nothing behind for the next one. */
const HELD_MS = 10_000;
/** How long the list waits for the reader's own once the board itself has come. */
const LATE_MS = 1_200;

/** Who reads on this phone, as far as it holds: what an answer is kept under. */
export const readerHere = (): string | null => readLocalSessionUser()?.id ?? null;

let kept: { who: string | null; board: Board } | null = null;
let asked: { who: string | null; at: number; read: BoardRead } | null = null;
const one = new Map<string, { who: string | null; at: number; answer: Promise<OneResult> }>();
/** Campaigns read by themselves, or changed on their own page, newer than the lists that hold them. */
const pages = new Map<string, { who: string | null; campaign: PublicCampaign }>();
/** How often the board was asked for, and at which ask each that is gone was last there. */
let reads = 0;
const gone = new Map<string, number>();
/** The reader's own, as the board last asked for it. */
let mine: { who: string | null; at: number; answer: ReturnType<typeof fetchMine> } | null = null;

/** What the board last said to this reader. */
export function keptBoard(who: string | null): Board | null {
  return kept && kept.who === who ? kept.board : null;
}

/** A new read of the board. */
export function readBoard(who: string | null): BoardRead {
  const turn = ++reads;
  const board = fetchBoard();
  // Signed out there is nothing of a reader's own to ask for.
  if (who) mine = { who, at: Date.now(), answer: fetchMine() };
  const own = who && mine ? Promise.all([fetchCircles(), mine.answer]) : Promise.resolve(null);
  const answer = async (theirs: Awaited<typeof own>): Promise<BoardAnswer> => {
    const all = await board;
    if (all.state !== "ok") return { state: "error" };
    // Not read, or not yet, is not none: what was last known of them stays, and no row goes and comes back.
    const last = keptBoard(who);
    // Taken down while this was on its way: it does not come back with it.
    const here = (list: readonly PublicCampaign[]) => list.filter((c) => (gone.get(c.id) ?? 0) < turn);
    const circles = theirs?.[0];
    return {
      state: "ok",
      nine: all.nine,
      board: here(all.campaigns),
      circles: here(circles && !circles.failed ? circles.campaigns : (last?.circles ?? [])),
      started: here(theirs?.[1].state === "ok" ? theirs[1].started : (last?.started ?? [])),
    };
  };
  const whole = own.then(answer).then((a) => {
    if (a.state === "ok") {
      kept = { who, board: a };
      pages.clear();
    }
    return a;
  });
  const late = board.then(() => new Promise<null>((done) => setTimeout(done, LATE_MS, null)));
  return { first: Promise.race([whole, late.then(answer)]), whole };
}

/** Ask now, unless it is asked already. */
export function askForBoard(): void {
  const who = readerHere();
  if (asked && asked.who === who && Date.now() - asked.at < HELD_MS) return;
  asked = { who, at: Date.now(), read: readBoard(who) };
}

/** The opening's own read: the tap's, or a new one. Taken once. */
export function takeBoard(who: string | null): BoardRead {
  const held = asked && asked.who === who && Date.now() - asked.at < HELD_MS ? asked.read : null;
  asked = null;
  return held ?? readBoard(who);
}

/** One campaign as this reader last saw it, on its page or in a list. */
export function keptCampaign(id: string, who: string | null): PublicCampaign | null {
  const page = pages.get(id);
  if (page && page.who === who) return page.campaign;
  const lists = keptBoard(who);
  return lists ? ([...lists.started, ...lists.board, ...lists.circles].find((c) => c.id === id) ?? null) : null;
}

/** As its own page now has it. */
export function noteCampaign(campaign: PublicCampaign, who: string | null): void {
  pages.set(campaign.id, { who, campaign });
}

/** It is gone: taken down, or not this reader's to see any more. */
export function dropCampaign(id: string): void {
  gone.set(id, reads);
  pages.delete(id);
  const without = (list: readonly PublicCampaign[]) => list.filter((c) => c.id !== id);
  if (kept) kept = { ...kept, board: { ...kept.board, board: without(kept.board.board), circles: without(kept.board.circles), started: without(kept.board.started) } };
}

/** Ask for one campaign, once for one opening. */
export function askForCampaign(id: string): Promise<OneResult> {
  const who = readerHere();
  const now = Date.now();
  const had = one.get(id);
  if (had && had.who === who && now - had.at < HELD_MS) return had.answer;
  const answer = fetchCampaign(id);
  one.set(id, { who, at: now, answer });
  for (const [key, a] of one) if (now - a.at >= HELD_MS) one.delete(key);
  return answer;
}

/** The page's own read: the tap's, or a new one. Taken once. */
export function takeCampaign(id: string): Promise<OneResult> {
  const answer = askForCampaign(id);
  one.delete(id);
  return answer;
}

/** The reader's own: what the board asked for a moment ago, or asked for now. */
export function readMine(): ReturnType<typeof fetchMine> {
  const who = readerHere();
  return mine && mine.who === who && Date.now() - mine.at < HELD_MS ? mine.answer : fetchMine();
}

/** Nothing is remembered. For a reader who signs out, and for the tests. */
export function forgetAnswers(): void {
  kept = null;
  asked = null;
  mine = null;
  one.clear();
  pages.clear();
  gone.clear();
}

askAtTheTap("/campaigns", askForBoard);
askAtTheTap("/campaigns/mine", askForBoard);
askAtTheTap("/campaigns/detail", (search) => {
  const id = new URLSearchParams(search).get("id");
  if (id) void askForCampaign(id);
});
