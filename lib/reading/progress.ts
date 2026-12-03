"use client";

import { useSyncExternalStore } from "react";

import type { ReadToEnd } from "@/lib/reading/readToEnd";
import type { SectionHead } from "@/lib/saints/parts";

/**
 * How far a reader is in each work (1.7, the reading room's Continue row and
 * a book page's Continue button). The reader writes it as the reader reads
 * (components/saints/useWorkPlace.ts, with the place lib/reader/position.ts
 * keeps to the paragraph, with no expiry, since 1.8's round 6): the section
 * being read, its place among the work's sections, its name as the reader
 * says it, and whether it was read past its last words.
 *
 * Storage, per device, like the reading history (lib/reading/history.ts):
 *   purify:reading-progress = { "<saint>/<work>": { n, i, of, at, f?, done?, pill? } }
 * No expiry: a book half read in March is still half read in May. The
 * oldest are let go past CAP.
 */

export type Progress = {
  /** The section's own number (Section.n): the #s anchor. */
  n: number;
  /** Its place among the work's sections, from 0. */
  i: number;
  /** How many sections the work has. */
  of: number;
  /** Date.now() of the reading. */
  at: number;
  /**
   * How far through the whole work, 0 to 1, by the paragraph at the reading
   * line (2.0): 1 once read past its last words. The Continue row's bar. None
   * for a reading kept before it, whose bar counts the sections reached, which
   * a one-section work fills at its first scroll (the review of 2026-12-03).
   */
  f?: number;
  /**
   * Read past the work's last words (components/saints/useWorkPlace.ts).
   * Until 2.0 it was written for the last section merely reached, which a
   * one-chapter work is at its first scroll, so a reading kept before says it
   * for books not finished: read it through readToItsEnd, never alone.
   */
  done?: true;
  /**
   * The chapter's name as the reader says it (1.8, r3-29 A: one name for the
   * parts everywhere), "Conference 10 · 10", for the Continue rows. None
   * for a reading kept before it, which says "Section 3 of 12".
   */
  pill?: SectionHead["pill"];
};

const STORAGE_KEY = "purify:reading-progress";
const EVENT = "purify:reading-progress";
const CAP = 60;

export type Store = Record<string, Progress>;
const EMPTY: Store = {};

function parse(raw: string | null): Store {
  if (!raw) return EMPTY;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Store) : EMPTY;
  } catch {
    return EMPTY;
  }
}

/**
 * The next store after a reading: pure, so the test can hold it. `finished`
 * when the reader read past the work's last words; the last section reached
 * is not the work finished (a reader's review, relayed by the owner on
 * 2026-12-03: "whenever I click on a Church Father's book, the app assumes
 * that I completed it fully". 51 of the 251 works have one section, On the
 * Incarnation among them, so their first scroll said "You have read this to
 * the end" and took them off Continue).
 */
export function withProgress(
  store: Store,
  key: string,
  at: { n: number; i: number; of: number; pill?: SectionHead["pill"]; f?: number },
  now: number,
  finished = false,
): Store {
  if (!Number.isFinite(at.i) || !Number.isFinite(at.of) || at.of < 1 || at.i < 0) return store;
  const done = finished;
  const prev = store[key];
  const f = done ? 1 : typeof at.f === "number" && Number.isFinite(at.f) ? Math.round(Math.min(Math.max(at.f, 0), 0.999) * 1000) / 1000 : undefined;
  // A book once finished stays finished when its reader looks back into it.
  const next: Progress = { n: at.n, i: Math.min(at.i, at.of - 1), of: at.of, at: now, ...(f !== undefined ? { f } : {}), ...(done || prev?.done ? { done: true as const } : {}), ...(at.pill ? { pill: at.pill } : {}) };
  const entries = Object.entries({ ...store, [key]: next }).sort((a, b) => b[1].at - a[1].at);
  return Object.fromEntries(entries.slice(0, CAP));
}

/**
 * The store after part of a work became a work of its own (1.8,
 * lib/saints/workMoves.ts): a reading in the part that left is the new
 * work's now (the work it left was read through to its end to get there, so
 * that one is finished); a reading in what stayed counts against the
 * shorter work. Pure, for its test; `moveSection` answers a section's new
 * number, or null for one that stayed. Sections run 1, 2, 3 ... in both, so
 * a section's place among them is its number less one.
 */
export function withMovedWork(
  store: Store,
  from: { key: string; of: number },
  to: { key: string; of: number },
  moveSection: (n: number) => number | null,
): Store {
  const prev = store[from.key];
  if (!prev) return store;
  const moved = moveSection(prev.n);
  const next: Store = { ...store };
  if (moved !== null) {
    const done = moved >= to.of || prev.done;
    if (!next[to.key] || next[to.key].at < prev.at) {
      next[to.key] = { n: moved, i: Math.min(moved - 1, to.of - 1), of: to.of, at: prev.at, ...(done ? { done: true as const } : {}) };
    }
    next[from.key] = { n: from.of, i: from.of - 1, of: from.of, at: prev.at, done: true };
    return next;
  }
  if (prev.of === from.of) return store;
  next[from.key] = { ...prev, i: Math.min(prev.i, from.of - 1), of: from.of, ...(prev.i >= from.of - 1 ? { done: true as const } : {}) };
  return next;
}

/** withMovedWork on this device's store; true when it changed. */
export function moveProgress(
  from: { key: string; of: number },
  to: { key: string; of: number },
  moveSection: (n: number) => number | null,
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const before = parse(window.localStorage.getItem(STORAGE_KEY));
    const after = withMovedWork(before, from, to, moveSection);
    if (after === before) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(after));
    window.dispatchEvent(new CustomEvent(EVENT));
    return true;
  } catch {
    return false;
  }
}

/**
 * Whether a work was read to its end on this device: the foot of its last
 * chapter came into view (lib/reading/readToEnd.ts, from 1.9), or, for a
 * reading kept before, `done` with no place kept, since reading past the last
 * words lets the place go (components/saints/useWorkPlace.ts) and the old
 * `done` of a last section merely reached kept it. What the reading room's
 * Continue row, the You tab's Pick up and a work's foot ask. Pure, for its test.
 */
export function readToItsEnd(key: string, p: Progress | undefined, ends: Pick<ReadToEnd, "works">, placeKept: boolean): boolean {
  if (ends.works.includes(key)) return true;
  return Boolean(p?.done) && !placeKept;
}

/**
 * How much of a work its bar fills, 0 to 1: how far the reader is, by the
 * paragraph (f, from 2.0). For a reading kept before, the sections reached,
 * and no bar for a one-section work, which that count fills at its first
 * scroll: the reading room's Continue row drew such a book read a few lines
 * as read through (the review of 2026-12-03). Pure, for its test.
 */
export function shareRead(p: Pick<Progress, "i" | "of" | "f"> | undefined): number | undefined {
  if (!p || !Number.isFinite(p.of) || p.of < 1) return undefined;
  if (typeof p.f === "number" && Number.isFinite(p.f)) return Math.min(Math.max(p.f, 0), 1);
  return p.of > 1 ? Math.min((p.i + 1) / p.of, 1) : undefined;
}

export function recordProgress(key: string, at: { n: number; i: number; of: number; pill?: SectionHead["pill"]; f?: number }, finished = false) {
  if (typeof window === "undefined") return;
  try {
    const next = withProgress(parse(window.localStorage.getItem(STORAGE_KEY)), key, at, Date.now(), finished);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENT));
  } catch {
    /* storage may be unavailable */
  }
}

let snapRaw: string | null | undefined;
let snapVal: Store = EMPTY;

function snapshot(): Store {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw === snapRaw) return snapVal;
  snapRaw = raw;
  snapVal = parse(raw);
  return snapVal;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Every work's progress on this device. The server's answer is none. */
export function useReadingProgress(): Store {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}
