"use client";

import { useSyncExternalStore } from "react";

import manifest from "@/data/library/new.json";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { isTold } from "@/lib/whatsNew/opens";
import { parseMarks } from "@/lib/whatsNew/tourState";
import { compareVersions } from "@/lib/whatsNew/version";

import { NOTHING_SEEN, has, joinSeen, nameOf, readSeen, sameSeen, storeSeen, tidySeen, withSeen, type SeenRecord, type StoredSeen } from "./seenRecord";

/**
 * What an update adds, shown where it stands: the Herald outline round a new thing, and the Herald notifier, a red
 * number on the door that leads to it (build 102 note 5, his word of 2026-12-04; the names, his of 2026-12-24).
 *
 * What is new is data/library/new.json, written from the two trees and the version's own note by
 * scripts/new-in-release.mjs. Who sees it is a reader who knew Purify before this version (knewTheLibrary): a new
 * reader finds all of it new, and is shown no marks. Nothing here asks anything of the reader.
 *
 * ONE LOOK AND IT IS DONE, EVERYWHERE (his word, 2026-12-25: "whenever you view one of the highlighted red new items,
 * it goes away forever until you see it again in the next update in a different area ... whenever I switch to my PC or
 * whenever I refresh my PC, whenever I download the app again, it re-pops up ... I want it to be one time, one done"):
 *
 *   - A thing is seen when it has stood on the screen, or been opened. Its outline stays while the list that shows it
 *     is open, so the reader sees what came, and is gone the next time.
 *   - A number is seen when the reader goes through its door. What they have not come to inside is still outlined.
 *   - What is seen is kept on the device and with the account (./seenSync.ts), so no other device shows it again. A
 *     signed-in device shows no marks until the account has answered, sooner than show one a second time.
 *
 * Until 2.1 it was kept on each device alone, a list counted as seen the moment it was drawn (all thirty of Saints'
 * new rows, for a reader who saw four), and a door kept its number until everything behind it had been.
 */

export type LibrarySection = keyof typeof manifest.sections;

export const NEW_RELEASE: string = manifest.release;

/** A reader's own, so it is put away with their other things when another account signs in here (lib/accounts/ownership.ts). */
const KEY = "purify:seen";

const SECTIONS = manifest.sections as Record<LibrarySection, string[]>;
const THINGS: ReadonlySet<string> = new Set(Object.values(SECTIONS).flat());
/** What this build knows, for the record's tidying. */
const KNOWN: Readonly<Record<string, readonly string[]>> = { [NEW_RELEASE]: [...THINGS].map(nameOf) };

/** The pages a number leads to: the section's own, and each of Theology's four ways. */
const DOORS: Readonly<Record<string, { section: LibrarySection; under?: string }>> = {
  "/saints": { section: "saints" },
  "/reading": { section: "reading" },
  "/history": { section: "history" },
  "/councils": { section: "councils" },
  "/theology": { section: "theology" },
  "/theology/doctrine": { section: "theology", under: "/theology/" },
  "/topics": { section: "theology", under: "/topics/" },
  "/heresies": { section: "theology", under: "/heresies/" },
  "/apologetics": { section: "theology", under: "/apologetics/" },
  "/chants": { section: "chants" },
};
const doorName = (section: LibrarySection, under = ""): string => nameOf(`door ${section} ${under}`);

/** An address as the router gives it: no trailing slash, no query. */
export function plainPath(href: string): string {
  const path = href.split(/[?#]/)[0];
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

/** What this device keeps: whether Purify was here before this version, whether the account has ever answered on it, and what has been seen. */
type Kept = { knew: boolean; met: boolean; seen: SeenRecord };

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Whether this device had an earlier version: a mark of an earlier version's tour, an earlier version's notes opened,
 * or the questions answered. Asked once, on the first open of the first version that keeps it, and kept: by the next
 * open a new reader has answered the questions too.
 */
function hadEarlier(): boolean {
  const before = (v: string) => (compareVersions(v, NEW_RELEASE) ?? 0) < 0;
  const notes = read("purify:whatsNewSeen");
  return Object.keys(parseMarks(read("purify:tour"))).some(before) || (notes !== null && before(notes)) || read("purify:onboarded") !== null;
}

function parseKept(raw: string | null): Kept | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { knew?: unknown; met?: unknown; seen?: unknown } | null;
    if (value && typeof value.knew === "boolean") return { knew: value.knew, met: value.met === true, seen: readSeen(value.seen) };
  } catch {
    // A broken value: as a device that has kept nothing.
  }
  return null;
}

const kept = (): Kept => parseKept(read(KEY)) ?? { knew: hadEarlier(), met: false, seen: NOTHING_SEEN };

function keep(next: Kept): void {
  const stored: { knew: boolean; met: boolean; seen: StoredSeen | null } = {
    knew: next.knew,
    met: next.met,
    seen: storeSeen(tidySeen(next.seen, KNOWN, manifest.since.version)),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    // A device that keeps nothing leaves it to the account.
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
 * The new things on screen now, each with how many marks hold it: seen, they stay marked until the last mark showing
 * them leaves the screen.
 */
const held = new Map<string, number>();

export function subscribeMarks(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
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

/** A reader who knew Purify before this version: on this device, or by an account older than the version. */
export function knewTheLibrary(): boolean {
  if (kept().knew) return true;
  const created = readLocalSessionUser()?.created_at;
  return typeof created === "string" && created < manifest.day;
}

export type NewMarks = {
  /** Purify was here before this version, so what is new in it is worth telling (an item's own page says it, in grey). */
  knew: boolean;
  /** The marks are shown to this reader now. */
  on: boolean;
  isNew: (href: string) => boolean;
  /** How many of a section's new things are unseen; with `under`, only those whose address starts with it. */
  count: (section: LibrarySection, under?: string) => number;
  /** The number on a door: `count`, and nothing once the reader has been through it. */
  door: (section: LibrarySection, under?: string) => number;
  /** The number on a part of a page that is shut (a chapter of the prayer book): what inside it has not been looked at. */
  shut: (hrefs: readonly string[]) => number;
};

const OFF: NewMarks = { knew: false, on: false, isNew: () => false, count: () => 0, door: () => 0, shut: () => 0 };

/**
 * Whether the account has answered on this open. "silent" is no answer in time (no signal): the device then shows what
 * it keeps, if the account has ever answered on it.
 */
let account: "waiting" | "heard" | "silent" = "waiting";
/** The same tab loading a page again a few minutes on has its answer still: its numbers stand from the first paint. */
const HEARD_KEY = "purify:seen.heard";
const HEARD_FOR_MS = 10 * 60_000;

function heardInThisTab(user: string): boolean {
  try {
    const last = JSON.parse(sessionStorage.getItem(HEARD_KEY) ?? "null") as { user?: unknown; at?: unknown } | null;
    return last?.user === user && typeof last.at === "number" && Math.abs(Date.now() - last.at) < HEARD_FOR_MS;
  } catch {
    return false;
  }
}

/** Whether what this device would tell a reader is known to be news to them: signed out, or the account has answered. */
export function accountHeard(): boolean {
  const user = readLocalSessionUser();
  return user === null || account === "heard" || (account === "silent" && kept().met) || (account === "waiting" && heardInThisTab(user.id));
}

/** accountHeard, for what else tells of an update: the bell, and the front page's chip. */
export const useAccountHeard = (): boolean => useSyncExternalStore(subscribeMarks, accountHeard, () => false);

let cached: { version: number; raw: string; told: boolean; marks: NewMarks } | null = null;

function snapshot(): NewMarks {
  const raw = read(KEY) ?? "";
  // Nothing is new until the version's day (lib/whatsNew/opens.ts).
  const told = isTold();
  if (cached && cached.version === version && cached.raw === raw && cached.told === told) return cached.marks;
  const knew = told && knewTheLibrary();
  let marks: NewMarks = { ...OFF, knew };
  if (knew && accountHeard()) {
    const { seen } = kept();
    const onScreen = new Set(held.keys());
    const unseen = (path: string) => THINGS.has(path) && !has(seen, NEW_RELEASE, nameOf(path));
    const isNew = (href: string) => {
      const path = plainPath(href);
      return unseen(path) || (onScreen.has(path) && THINGS.has(path));
    };
    const count = (section: LibrarySection, under?: string) => SECTIONS[section].filter((href) => (!under || href.startsWith(under)) && isNew(href)).length;
    marks = {
      knew,
      on: true,
      isNew,
      count,
      door: (section, under) => (has(seen, NEW_RELEASE, doorName(section, under)) ? 0 : count(section, under)),
      shut: (hrefs) => hrefs.filter((href) => unseen(plainPath(href))).length,
    };
  }
  cached = { version, raw, told, marks };
  return marks;
}

/** The marks, as this reader has left them; none on the server's first paint. */
export function useNewMarks(): NewMarks {
  return useSyncExternalStore(subscribeMarks, snapshot, () => OFF);
}

/** The marks of this moment, outside a component (the tests read the store as a component would). */
export const peekNewMarks = (): NewMarks => snapshot();

/**
 * Nothing is seen before the version's day: a reader who opened Saints the evening before had used up its number, and
 * would never have been told of thirty (found by scripts/herald-walk.mjs, 2026-12-25).
 */
function see(names: string[]): void {
  if (!isTold()) return;
  const now = kept();
  const seen = withSeen(now.seen, NEW_RELEASE, names);
  if (seen !== now.seen) keep({ ...now, seen });
}

/** A page opened: the thing it is, is seen, and a door that leads to it has been gone through. */
export function markSeen(href: string): void {
  const path = plainPath(href);
  const door = DOORS[path];
  const names = [...(THINGS.has(path) ? [nameOf(path)] : []), ...(door ? [doorName(door.section, door.under)] : [])];
  if (names.length) see(names);
}

/** Every new thing in a section, or in all of them, seen at once. */
export function markAllSeen(section?: LibrarySection): void {
  see((section ? SECTIONS[section] : [...THINGS]).map(nameOf));
}

let shown: string[] = [];
let writing = 0;

/**
 * A new thing that has stood on the screen: seen now, and still marked while the mark that showed it stays. Returns
 * the mark's leaving. A screenful is kept in one write, a moment after.
 */
export function holdNew(href: string): () => void {
  const path = plainPath(href);
  if (!THINGS.has(path)) return () => {};
  held.set(path, (held.get(path) ?? 0) + 1);
  shown.push(nameOf(path));
  if (!writing) {
    writing = 1;
    setTimeout(() => {
      const names = shown;
      shown = [];
      writing = 0;
      see(names);
    }, 60);
  }
  let left = false;
  return () => {
    if (left) return;
    left = true;
    const n = (held.get(path) ?? 1) - 1;
    if (n > 0) held.set(path, n);
    else {
      held.delete(path);
      changed();
    }
  };
}

/** Whether an address is among this release's new things at all, seen or not (an item's own page says so). */
export const inRelease = (href: string): boolean => THINGS.has(plainPath(href));

// ── With the account (./seenSync.ts) ─────────────────────────────────────

/**
 * This open begins. On the device's first open of a version that keeps it, whether Purify was here before is asked
 * and written down; what 2.0 kept, each device for itself, is let go.
 */
export function openMarks(): void {
  if (parseKept(read(KEY)) === null) keep({ knew: hadEarlier(), met: false, seen: NOTHING_SEEN });
  try {
    localStorage.removeItem("purify:libraryNew");
  } catch {
    /* nothing to let go */
  }
}

/** Whether anything is left to show this reader: with nothing left there is nothing to ask the account. */
export function marksLeft(): boolean {
  if (!isTold() || !knewTheLibrary()) return false;
  const { seen } = kept();
  return KNOWN[NEW_RELEASE].some((name) => !has(seen, NEW_RELEASE, name));
}

/** The account's record, joined to this device's. `fresh` when it was read from the account now, not from a sign-in kept here. */
export function takeAccountSeen(theirs: SeenRecord, user: string, fresh: boolean): void {
  const now = kept();
  const seen = joinSeen(now.seen, theirs);
  const first = fresh && account !== "heard";
  if (fresh) {
    account = "heard";
    try {
      sessionStorage.setItem(HEARD_KEY, JSON.stringify({ user, at: Date.now() }));
    } catch {
      /* the next page asks again */
    }
  }
  if (!sameSeen(seen, now.seen) || (fresh && !now.met)) keep({ ...now, met: now.met || fresh, seen });
  else if (first) changed();
}

/** No answer in time. */
export function accountSilent(): void {
  if (account !== "waiting") return;
  account = "silent";
  changed();
}

/** Another account, or none: it is asked for its own. */
export function forgetAccount(): void {
  if (account === "waiting") return;
  account = "waiting";
  changed();
}

/** What the account should hold: this device's and its own, at its smallest. `told` is the last version whose notes were opened here. */
export const accountCopy = (theirs: SeenRecord, told: string | null): StoredSeen | null =>
  storeSeen(tidySeen(joinSeen({ ...kept().seen, told }, theirs), KNOWN, manifest.since.version));
