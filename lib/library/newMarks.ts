"use client";

import { useSyncExternalStore } from "react";

import manifest from "@/data/library/new.json";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { readTourMark } from "@/lib/whatsNew/tourState";

/**
 * New in the library, shown where it is (build 102 note 5, his word of
 * 2026-12-04: "whenever a new update comes out, I want you to add a small
 * notification number to each one of them that signifies that the library has
 * grown ... that specific saint that just got added ... is going to be
 * highlighted in red ... leave the notifications up in each section until they
 * view whichever one").
 *
 * What is new is data/library/new.json: each Discover section's new things
 * since the store build readers had before this one, by the address each
 * opens. Who sees it is a reader who knew the library before: the release's
 * tour has marked this device an updater (lib/whatsNew/tourState.ts: any mark
 * but "new"), or the account signed in here is older than the store build it
 * is counted from. A new reader finds the whole library new, and is shown no
 * marks. What the reader has opened is kept on this device alone, by address;
 * "Mark all as seen" clears a section at once. Nothing here asks anything of
 * the reader.
 *
 * Seen once is enough (his word, 2026-12-18: "the new in 2.0 and like
 * notifications just aren't going away after I already viewed it ... those are
 * actual like notifiers on the topics. Make sure those go away. And for the
 * third photo, where like baptism, chrismation, etc., that can disappear
 * also"). A new thing shown in its list is "noticed": its red "New" and edge
 * stay while that list is on screen, so the reader sees what came, and are gone
 * the next time; each door's number counts only what has not been shown yet.
 * Opening a thing clears it at once, as before, and its own page says "New in
 * 2.0" in grey (components/library/NewMarks.tsx).
 */

export type LibrarySection = keyof typeof manifest.sections;

export const NEW_RELEASE: string = manifest.release;

const KEY = "purify:libraryNew";

/** What this device keeps: the things opened, and the things already shown in a list (noticed). */
type Kept = { release: string; seen: string[]; noticed: string[] };

const SECTION_OF = new Map<string, LibrarySection>();
for (const [section, hrefs] of Object.entries(manifest.sections) as [LibrarySection, string[]][]) {
  for (const href of hrefs) SECTION_OF.set(href, section);
}

/** An address as the router gives it: no trailing slash, no query. */
export function plainPath(href: string): string {
  const path = href.split(/[?#]/)[0];
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);

function readKept(): Kept {
  try {
    const raw = localStorage.getItem(KEY);
    const value = raw ? (JSON.parse(raw) as Partial<Kept>) : null;
    if (value && value.release === NEW_RELEASE && Array.isArray(value.seen)) return { release: NEW_RELEASE, seen: strings(value.seen), noticed: strings(value.noticed) };
  } catch {
    // Storage refused or a broken value: nothing seen yet.
  }
  return { release: NEW_RELEASE, seen: [], noticed: [] };
}

function writeKept(kept: Kept): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // A device that keeps nothing simply shows the marks again next time.
  }
  changed();
}

let version = 0;
const listeners = new Set<() => void>();

function changed(): void {
  version += 1;
  for (const listener of listeners) listener();
}

/**
 * The new things on screen now, in a list, each with how many marks hold it:
 * noticed, they stay new until the last mark showing them leaves the screen.
 */
const held = new Map<string, number>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === "purify:tour") {
      version += 1;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** A reader who knew the library before this release. */
export function knewTheLibrary(): boolean {
  const mark = readTourMark(NEW_RELEASE);
  if (mark && mark !== "new") return true;
  const created = readLocalSessionUser()?.created_at;
  return typeof created === "string" && created < manifest.since.date;
}

/** Whether this address is new to this reader: not opened, and not shown in a list before the one on screen now. */
function unseen(href: string, kept: Kept, holding: ReadonlySet<string>): boolean {
  const path = plainPath(href);
  return SECTION_OF.has(path) && !kept.seen.includes(path) && (!kept.noticed.includes(path) || holding.has(path));
}

export type NewMarks = {
  /** The marks are shown to this reader at all. */
  on: boolean;
  isNew: (href: string) => boolean;
  /** How many of a section's new things are unopened; with `under`, only those whose address starts with it (a way within the section, build 105 note 2). */
  count: (section: LibrarySection, under?: string) => number;
};

const OFF: NewMarks = { on: false, isNew: () => false, count: () => 0 };

/**
 * How many of a section's new things are not in `seen` (opened), nor in `noticed` (shown in a list before) unless
 * `holding` (on screen now); with `under`, only those along that way into it (build 105 note 2).
 */
export function countUnseen(
  section: LibrarySection,
  seen: readonly string[],
  under?: string,
  noticed: readonly string[] = [],
  holding: ReadonlySet<string> = new Set(),
): number {
  return manifest.sections[section].filter(
    (href) => (!under || href.startsWith(under)) && !seen.includes(href) && (!noticed.includes(href) || holding.has(href)),
  ).length;
}

let cached: { version: number; raw: string; marks: NewMarks } | null = null;

/** What the marks are read from on this device, as it stands: a change made outside this file is seen too. */
function rawState(): string {
  try {
    return `${localStorage.getItem(KEY) ?? ""}|${localStorage.getItem("purify:tour") ?? ""}`;
  } catch {
    return "";
  }
}

function snapshot(): NewMarks {
  const raw = rawState();
  if (cached && cached.version === version && cached.raw === raw) return cached.marks;
  let marks = OFF;
  if (knewTheLibrary()) {
    const kept = readKept();
    const holding = new Set(held.keys());
    marks = {
      on: true,
      isNew: (href) => unseen(href, kept, holding),
      count: (section, under) => countUnseen(section, kept.seen, under, kept.noticed, holding),
    };
  }
  cached = { version, raw, marks };
  return marks;
}

/** The marks, as this device keeps them; none on the server's first paint. */
export function useNewMarks(): NewMarks {
  return useSyncExternalStore(subscribe, snapshot, () => OFF);
}

/** The marks of this moment, outside a component (the tests read the store as a component would). */
export function peekNewMarks(): NewMarks {
  return snapshot();
}

/** Opened: the address leaves the marks. */
export function markSeen(href: string): void {
  const path = plainPath(href);
  if (!SECTION_OF.has(path)) return;
  const kept = readKept();
  if (kept.seen.includes(path)) return;
  writeKept({ ...kept, seen: [...kept.seen, path] });
}

/** Every new thing in a section, or in all of them, marked seen at once. */
export function markAllSeen(section?: LibrarySection): void {
  const kept = readKept();
  const all = section ? manifest.sections[section] : [...SECTION_OF.keys()];
  writeKept({ ...kept, seen: [...new Set([...kept.seen, ...all])] });
}

/**
 * A new thing's mark on screen in its list: it is noticed now, and stays new while this mark shows it. Returns the
 * release, for the mark's leaving the screen; after the last one it is no longer new, and its door's number is down.
 */
export function holdNew(href: string): () => void {
  const path = plainPath(href);
  if (!SECTION_OF.has(path)) return () => {};
  const was = held.get(path) ?? 0;
  held.set(path, was + 1);
  const kept = readKept();
  if (!kept.noticed.includes(path)) writeKept({ ...kept, noticed: [...kept.noticed, path] });
  else if (was === 0) changed();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const n = (held.get(path) ?? 1) - 1;
    if (n > 0) {
      held.set(path, n);
      return;
    }
    held.delete(path);
    changed();
  };
}

/** Whether an address is in this release's new things at all, seen or not (an item's own page says so). */
export function inRelease(href: string): boolean {
  return SECTION_OF.has(plainPath(href));
}
