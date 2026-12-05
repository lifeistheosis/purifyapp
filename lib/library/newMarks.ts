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
 */

export type LibrarySection = keyof typeof manifest.sections;

export const NEW_RELEASE: string = manifest.release;

const KEY = "purify:libraryNew";

type Kept = { release: string; seen: string[] };

const SECTION_OF = new Map<string, LibrarySection>();
for (const [section, hrefs] of Object.entries(manifest.sections) as [LibrarySection, string[]][]) {
  for (const href of hrefs) SECTION_OF.set(href, section);
}

/** An address as the router gives it: no trailing slash, no query. */
export function plainPath(href: string): string {
  const path = href.split(/[?#]/)[0];
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

function readKept(): Kept {
  try {
    const raw = localStorage.getItem(KEY);
    const value = raw ? (JSON.parse(raw) as Partial<Kept>) : null;
    if (value && value.release === NEW_RELEASE && Array.isArray(value.seen)) return { release: NEW_RELEASE, seen: value.seen.filter((s) => typeof s === "string") };
  } catch {
    // Storage refused or a broken value: nothing seen yet.
  }
  return { release: NEW_RELEASE, seen: [] };
}

function writeKept(kept: Kept): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // A device that keeps nothing simply shows the marks again next time.
  }
  version += 1;
  for (const listener of listeners) listener();
}

let version = 0;
const listeners = new Set<() => void>();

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

/** Whether this address is new to this reader and not yet opened. */
function unseen(href: string, kept: Kept): boolean {
  const path = plainPath(href);
  return SECTION_OF.has(path) && !kept.seen.includes(path);
}

export type NewMarks = {
  /** The marks are shown to this reader at all. */
  on: boolean;
  isNew: (href: string) => boolean;
  /** How many of a section's new things are unopened; with `under`, only those whose address starts with it (a way within the section, build 105 note 2). */
  count: (section: LibrarySection, under?: string) => number;
};

const OFF: NewMarks = { on: false, isNew: () => false, count: () => 0 };

/** How many of a section's new things are not in `seen`; with `under`, only those along that way into it (build 105 note 2). */
export function countUnseen(section: LibrarySection, seen: readonly string[], under?: string): number {
  return manifest.sections[section].filter((href) => (!under || href.startsWith(under)) && !seen.includes(href)).length;
}

let cached: { version: number; marks: NewMarks } | null = null;

function snapshot(): NewMarks {
  if (cached && cached.version === version) return cached.marks;
  let marks = OFF;
  if (knewTheLibrary()) {
    const kept = readKept();
    marks = {
      on: true,
      isNew: (href) => unseen(href, kept),
      count: (section, under) => countUnseen(section, kept.seen, under),
    };
  }
  cached = { version, marks };
  return marks;
}

/** The marks, as this device keeps them; none on the server's first paint. */
export function useNewMarks(): NewMarks {
  return useSyncExternalStore(subscribe, snapshot, () => OFF);
}

/** Opened: the address leaves the marks. */
export function markSeen(href: string): void {
  const path = plainPath(href);
  if (!SECTION_OF.has(path)) return;
  const kept = readKept();
  if (kept.seen.includes(path)) return;
  writeKept({ release: NEW_RELEASE, seen: [...kept.seen, path] });
}

/** Every new thing in a section, or in all of them, marked seen at once. */
export function markAllSeen(section?: LibrarySection): void {
  const kept = readKept();
  const all = section ? manifest.sections[section] : [...SECTION_OF.keys()];
  writeKept({ release: NEW_RELEASE, seen: [...new Set([...kept.seen, ...all])] });
}

/** Whether an address is in this release's new things at all, seen or not (an item's own page says so). */
export function inRelease(href: string): boolean {
  return SECTION_OF.has(plainPath(href));
}
