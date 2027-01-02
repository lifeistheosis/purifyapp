"use client";

// The few books of the Fathers the users' Vault shows, each with its title and its cover (N86), kept on the phone so that the
// Vault stands whole at the tap. They come from the shelf, a file of the build (app/reading-data/books.json, as Your books
// reads it): asked for when a book is not known yet, and once more each time the app is opened, since a cover can change.

import { useEffect, useSyncExternalStore } from "react";

import { parseShelf, SAME_BOOK, type Shelf, type ShelfBook } from "@/lib/reading/yourBooks";

const SHELF_FILE = "/reading-data/books.json";
const KEY = "purify:vault.books";

/** What is known of each book asked for: its row, or null for one the shelf no longer has. */
type Rows = Readonly<Record<string, ShelfBook | null>>;
const NONE: Rows = {};

let rows: Rows | null = null;
let whole: Shelf | null = null;
let asking: Promise<void> | null = null;
/** The file cannot be had now: what is known is all there is. */
let out = false;
const listeners = new Set<() => void>();
const wanted = new Set<string>();

const isRow = (v: unknown): v is ShelfBook => {
  const b = v as Partial<ShelfBook> | null;
  return !!b && typeof b === "object" && typeof b.title === "string" && typeof b.saint === "string";
};

function read(): Rows {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    if (!v || typeof v !== "object") return NONE;
    return Object.fromEntries(Object.entries(v).filter(([, b]) => b === null || isRow(b))) as Rows;
  } catch {
    return NONE;
  }
}

const known = (): Rows => (rows ??= read());

/** The rows of the books asked for, taken off the whole shelf and kept. */
function take(): void {
  if (!whole) return;
  const next: Record<string, ShelfBook | null> = {};
  for (const key of wanted) next[key] = whole[key] ?? whole[SAME_BOOK[key] ?? ""] ?? null;
  const said = JSON.stringify(next);
  if (said === JSON.stringify(known())) return;
  rows = next;
  try {
    window.localStorage.setItem(KEY, said);
  } catch {
    // Storage is blocked or full: the file is asked for again next time.
  }
  for (const l of listeners) l();
}

function ask(): void {
  if (whole) return take();
  if (asking) return;
  asking = fetch(SHELF_FILE)
    .then((r) => (r.ok ? (r.json() as Promise<unknown>) : null))
    .then((raw) => {
      whole = parseShelf(raw);
    })
    .catch(() => {})
    .then(() => {
      asking = null;
      if (whole) return take();
      out = true;
      for (const l of listeners) l();
    });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/**
 * The rows of `keys` ("<saint>/<work>"), and whether all that can be known of them is. `fresh` looks at the file again after
 * the page has opened, for what may have changed since.
 */
export function useBookRows(keys: readonly string[], fresh = false): { rows: Rows; ready: boolean } {
  const now = useSyncExternalStore(subscribe, known, () => NONE);
  const noFile = useSyncExternalStore(subscribe, () => out, () => false);
  const said = keys.join(" ");
  const ready = keys.every((k) => k in now) || noFile;
  useEffect(() => {
    const list = said ? said.split(" ") : [];
    for (const k of list) wanted.add(k);
    if (list.length && (fresh || list.some((k) => !(k in known())))) ask();
  }, [said, fresh]);
  return { rows: now, ready };
}
