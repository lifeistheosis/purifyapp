import { useSyncExternalStore } from "react";

import type { ReadingRef } from "@/lib/calendar/orthodox";
import { localDay } from "@/lib/player/chantAsk";
import { leavePlanSession } from "@/lib/plans/session";
import { markRuleCompletedToday } from "@/lib/prayers/storage";

import { hrefOfPlace, placesOf, type ReadingPlace } from "./places";

/**
 * Today's readings in one go (1.7, the owner's "Do all of these" of
 * 2026-10-15): from the Church today list, the day's Epistle opens at its
 * passage, a bar at the foot offers the Gospel next, and "Done" after the
 * last one keeps the day, as a prayer rule does (lib/prayers/storage.ts,
 * the "readings" rule). Each reading opens in its own chapter, so it reads
 * offline and with everything a chapter has.
 *
 * The walk is kept for the session and for its day only: tomorrow's
 * readings are tomorrow's. One walk at a time: starting this one leaves a
 * reading plan's day under way (lib/plans/session.ts), and the reverse.
 */
export type FlowItem = {
  /** Where it is read, in order: one chapter for most, more for a reading that runs on (./places.ts). Never empty. */
  places: ReadingPlace[];
  label: string;
  kind: "epistle" | "gospel" | "ot";
};

export type ReadingsFlow = {
  day: string;
  items: FlowItem[];
  /** The reading under way. */
  at: number;
  /** Which of its places. */
  part: number;
};

/** The rule id the day is kept under. */
export const READINGS_RULE = "readings";
// Its own name since a reading has places (2026-12-24): a walk kept by a page from before then, or by one after a
// release is taken back, is not read as one of these.
const KEY = "purify:readings.walk";
const listeners = new Set<() => void>();
let cache: { raw: string | null; val: ReadingsFlow | null } | null = null;

/** Where a reading opens: its first place. */
export function hrefOf(item: FlowItem): string {
  return hrefOfPlace(item.places[0]);
}

/** A reading of the calendar's as a step of the walk. */
export function flowItemOf(r: ReadingRef): FlowItem {
  return { places: placesOf(r.label, r), label: r.label, kind: r.kind };
}

/**
 * Every reading of the day in the order Today lists them (lib/calendar/
 * useChurchDay.ts): the day's own, or a great feast's; under a great feast,
 * the day's own pair; then the readings for the day's saints. Today's Read
 * all walks them all (1.8, round 3 r3-21, the owner's pick A), as Read them
 * in one go did, and Listen plays the same list.
 */
export function dayWalk(day: { readings: ReadingRef[]; ordinaryReadings: ReadingRef[]; commemorationReadings: ReadingRef[] }): FlowItem[] {
  return [...day.readings, ...day.ordinaryReadings, ...day.commemorationReadings].map(flowItemOf);
}

/** Whether there is more than one place to go through, so the walk has somewhere to lead. */
export function leadsOn(items: readonly FlowItem[]): boolean {
  return items.length > 1 || (items[0]?.places.length ?? 0) > 1;
}

/**
 * Which of the reading's places a page shows, or -1: the one under way, else
 * the next of them in that chapter, else an earlier one (a reader who turned
 * the page by hand). A chapter can be more than one of them: the Gospel of
 * Holy Thursday leaves Matthew 26 and comes back to it twice.
 */
export function placeHere(flow: ReadingsFlow | null, book: string, chapter: number): number {
  const places = flow?.items[flow.at]?.places ?? [];
  const shown = (p: ReadingPlace | undefined) => p?.book === book && p.chapter === chapter;
  if (!flow || shown(places[flow.part])) return flow ? flow.part : -1;
  const later = places.findIndex((p, i) => i > flow.part && shown(p));
  return later >= 0 ? later : places.findIndex(shown);
}

function read(): ReadingsFlow | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
  if (cache && cache.raw === raw) return cache.val;
  let val: ReadingsFlow | null = null;
  try {
    const parsed = raw ? (JSON.parse(raw) as ReadingsFlow) : null;
    val = parsed && Array.isArray(parsed.items) && parsed.items.length && parsed.items.every((it) => it?.places?.length) ? { ...parsed, part: parsed.part ?? 0 } : null;
  } catch {
    val = null;
  }
  cache = { raw, val };
  return val;
}

function write(flow: ReadingsFlow | null): void {
  try {
    if (flow) window.sessionStorage.setItem(KEY, JSON.stringify(flow));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    /* no session storage: the walk is just not remembered */
  }
  cache = null;
  listeners.forEach((l) => l());
}

export function startReadingsFlow(items: FlowItem[], now: Date = new Date()): void {
  if (!items.length) return;
  leavePlanSession();
  write({ day: localDay(now), items, at: 0, part: 0 });
}

/** To a reading, at its first place or another of them. */
export function goToReading(at: number, part = 0): void {
  const flow = read();
  if (!flow) return;
  const to = Math.max(0, Math.min(flow.items.length - 1, at));
  write({ ...flow, at: to, part: Math.max(0, Math.min(flow.items[to].places.length - 1, part)) });
}

/** The last one read: the day is kept, and the walk ends. */
export function finishReadingsFlow(): void {
  markRuleCompletedToday(READINGS_RULE);
  write(null);
}

export function leaveReadingsFlow(): void {
  write(null);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The walk under way today, or null. */
export function useReadingsFlow(now?: Date): ReadingsFlow | null {
  const flow = useSyncExternalStore(subscribe, read, () => null);
  if (!flow) return null;
  return flow.day === localDay(now ?? new Date()) ? flow : null;
}
