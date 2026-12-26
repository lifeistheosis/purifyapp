// The tour's state, shared by the host that offers it (components/whats-new/
// tour/TourHost.tsx), the layer that runs it (TourLayer.tsx) and What's New's
// Take the tour row, read through useSyncExternalStore. The moves are
// ./tour.ts reduceTour; what the device keeps follows from each move, here
// and only here (markFor).

import { useSyncExternalStore } from "react";

import { endTurn } from "@/lib/ui/windowTurns";

import { IDLE, reduceTour, tourFor, type TourAction, type TourOrigin, type TourState } from "./tour";
import { markWhatsNewSeen } from "./seenStore";
import { writeTourMark, type TourMark } from "./tourState";
import { toldVersion } from "./opens";

let state: TourState = IDLE;
const listeners = new Set<() => void>();

/**
 * Where the tour is, kept for a minute across a load of the page (2.0, his
 * word of 2026-11-29: "mid showcase it hits a wall and then refreshes and
 * fixes itself"). A silent drop of the website can load the page whole
 * between two stops (next.config.ts deploymentId, lib/errors/staleBuild.ts);
 * the tour then takes up the stop it was going to rather than ending without
 * a word. Kept for the tab only, and for a minute after its last move: a
 * reader who comes back later starts afresh.
 */
export const KEPT_PLACE_KEY = "purify:tour.place";
export const KEPT_PLACE_MS = 60_000;

/** The tour's place as the tab keeps it, or null when there is no stop to keep. */
export function keptPlace(s: TourState, now: number): string | null {
  if (s.phase !== "step") return null;
  return JSON.stringify({ at: now, version: s.version, index: s.index, dir: s.dir, missing: s.missing, origin: s.origin });
}

/** A kept place taken up again: the stop it was going to, looked for afresh. Null when there is none, or it is too old. */
export function placeFrom(raw: string | null, now: number): TourState | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Record<string, unknown>;
    if (typeof p.at !== "number" || now < p.at || now - p.at > KEPT_PLACE_MS) return null;
    const version = typeof p.version === "string" ? p.version : "";
    const tour = tourFor(version);
    const index = typeof p.index === "number" ? p.index : -1;
    if (!tour || !Number.isInteger(index) || index < 0 || index >= tour.steps.length) return null;
    const origin = p.origin as { route?: unknown; via?: unknown } | null;
    if (!origin || typeof origin.route !== "string") return null;
    const missing = Array.isArray(p.missing) ? p.missing.filter((n): n is number => Number.isInteger(n)) : [];
    return {
      phase: "step",
      version: tour.version,
      index,
      dir: p.dir === -1 ? -1 : 1,
      found: false,
      missing,
      origin: { route: origin.route, via: origin.via === "offer" ? "offer" : "replay" },
    };
  } catch {
    return null;
  }
}

let takenUp = false;
/** Once a page load, in the browser: the place the tab kept, if the tour was under way. */
function takeUpKeptPlace(): void {
  if (takenUp || typeof window === "undefined") return;
  takenUp = true;
  try {
    const kept = placeFrom(window.sessionStorage.getItem(KEPT_PLACE_KEY), Date.now());
    if (kept && state.phase === "idle") state = kept;
  } catch {
    /* storage refused: the tour starts from the pop-up, as before */
  }
}

function keepPlace(s: TourState): void {
  if (typeof window === "undefined") return;
  try {
    const kept = keptPlace(s, Date.now());
    if (kept) window.sessionStorage.setItem(KEPT_PLACE_KEY, kept);
    else window.sessionStorage.removeItem(KEPT_PLACE_KEY);
  } catch {
    /* storage refused */
  }
}

export function getTourState(): TourState {
  takeUpKeptPlace();
  return state;
}

export function subscribeTour(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/**
 * The mark a move leaves on the device, or null: the pop-up shown is "seen",
 * the end card reached is "finished", a tour cut short (Skip, Escape,
 * Android's back, leaving the page) is "skipped". Closing the end card leaves
 * nothing more: the tour was finished.
 */
export function markFor(before: TourState, after: TourState, action: TourAction): { version: string; mark: TourMark } | null {
  if (after.phase === "offer" && before.phase !== "offer") return { version: after.version, mark: "seen" };
  if (after.phase === "end" && before.phase !== "end") return { version: after.version, mark: "finished" };
  if (action.type === "skip" && (before.phase === "offer" || before.phase === "step")) {
    return { version: before.version, mark: "skipped" };
  }
  return null;
}

export function dispatchTour(action: TourAction): void {
  const before = state;
  const after = reduceTour(before, action);
  if (after === before) return;
  state = after;
  keepPlace(after);
  const mark = markFor(before, after, action);
  if (mark) writeTourMark(mark.version, mark.mark);
  // The pop-up is the update's one screen: the bell does not light for the
  // same release once it has been shown (lib/whatsNew/tourState.ts). The
  // build's own version, as the bell reads it: a patch's, not its release's.
  if (after.phase === "offer" && before.phase !== "offer") markWhatsNewSeen(toldVersion());
  // Put away, in any way: no other window comes up behind it for a minute.
  if (after.phase === "idle") endTurn("tour");
  listeners.forEach((cb) => cb());
}

/** The pop-up, for the release `version` belongs to. */
export function offerTour(version: string): void {
  const tour = tourFor(version);
  if (tour) dispatchTour({ type: "offer", version: tour.version });
}

/** See what's new, or Take the tour: the first step. */
export function startTour(version: string, origin: TourOrigin): void {
  const tour = tourFor(version);
  if (tour) dispatchTour({ type: "start", version: tour.version, origin, at: Date.now() });
}

/** Take the tour, whose own script the page is being loaded again for: it begins in the page that comes, as one under way goes on. */
export function keepStart(version: string, origin: TourOrigin): void {
  const tour = tourFor(version);
  if (tour) keepPlace(reduceTour(IDLE, { type: "start", version: tour.version, origin, at: Date.now() }));
}

export function skipTour(): void {
  dispatchTour({ type: "skip" });
}

export function useTour(): TourState {
  return useSyncExternalStore(subscribeTour, getTourState, () => IDLE);
}

/** Test seam. */
export function resetTourForTests(): void {
  state = IDLE;
  listeners.clear();
}
