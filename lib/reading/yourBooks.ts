// Your books (2.0): every book of the Fathers a reader has begun on this device, each where it was left,
// newest first, and under them the books read to their end. A reader's review, relayed by the owner on
// 2026-12-03: "There must be a 'library' section where I can read from where I left off." Drawn for his
// yes the same day (docs/plans/v2.0/your-books/), and his word on the drawing: "looks all good".
//
// Reading's Continue row shows the ten opened last (components/reading/ReadingRoom.tsx); this is where
// its See all leads, and the You tab's row. What it reads is the device's own, as Continue reads it: the
// reading history (lib/reading/history.ts, the forty opened last), each work's progress
// (lib/reading/progress.ts, the sixty read last) and the works read to their end
// (lib/reading/readToEnd.ts, never let go). Each book's title, cover and saint come from the shelf, a
// static file fetched once (app/reading-data/books.json, lib/reading/shelf.ts): the page carries none of
// them, as a page carries what it shows and fetches the rest (AGENTS.md). Pure, for its test.

import type { ReadEntry } from "./history";
import { shareRead, type Progress, type Store } from "./progress";
import type { Card } from "./select";

/** One book on the shelf: what its row draws. */
export type ShelfBook = Pick<Card, "title" | "author" | "minutes" | "selections" | "cover"> & {
  /** The saint whose page holds it, as his page heads it: "St. Athanasius the Great". */
  saint: string;
};

/** Every book of the Fathers, by "<saint>/<work>". */
export type Shelf = Record<string, ShelfBook>;

/** The shelf file: its version, and the books. */
export type ShelfFile = { v: 1; books: Shelf };

/** A work registered under two saints is read under either address; the shelf knows it by one. */
export const SAME_BOOK: Readonly<Record<string, string>> = {
  "anthony-the-great/life-of-antony": "athanasius-the-great/life-of-antony",
};

/** "<saint>/<work>" from a work's address. */
export const keyOfHref = (href: string): string =>
  href
    .replace(/^\/saints\//, "")
    .replace(/[#?].*$/, "")
    .replace(/\/$/, "");

/** A book begun: where it picks up (its progress, as Continue reads it) and when it was last read. */
export type BegunBook = {
  key: string;
  book: ShelfBook;
  at: number;
  /** The chapter's own number, for the address: #s<n>. */
  n?: number;
  /** Its place among the chapters, from 0, and how many there are. */
  i?: number;
  of?: number;
  pill?: Progress["pill"];
  /** How far in, 0 to 1 (shareRead), or none where it is not known. */
  share?: number;
};

export type FinishedBook = { key: string; book: ShelfBook };

/**
 * The page's two lists. Begun: every work opened or read in and not read to its end, the one read last
 * first. Finished: the works read to their end, the one finished last first, then any a reading kept
 * before 2.0 counts as finished (lib/reading/progress.ts, readToItsEnd). A book the shelf does not know
 * (a work since renamed) is left out, and no book stands in both.
 */
export function yourBooks({
  shelf,
  history,
  progress,
  ended,
  finished,
}: {
  shelf: Shelf;
  history: readonly Pick<ReadEntry, "kind" | "href" | "at">[];
  progress: Store;
  /** The works read to their end, in the order they were (lib/reading/readToEnd.ts). */
  ended: readonly string[];
  /** Whether a work was read to its end (lib/reading/finished.ts, useReadToItsEnd). */
  finished: (key: string) => boolean;
}): { begun: BegunBook[]; finished: FinishedBook[] } {
  const known = (raw: string): string | null => {
    if (shelf[raw]) return raw;
    const same = SAME_BOOK[raw];
    return same && shelf[same] ? same : null;
  };
  const isDone = (key: string): boolean =>
    finished(key) || Object.entries(SAME_BOOK).some(([other, same]) => same === key && finished(other));

  const done: FinishedBook[] = [];
  const addDone = (raw: string) => {
    const key = known(raw);
    if (key && !done.some((d) => d.key === key) && isDone(key)) done.push({ key, book: shelf[key] });
  };
  for (const raw of [...ended].reverse()) addDone(raw);
  for (const [raw] of Object.entries(progress).sort((a, b) => b[1].at - a[1].at)) addDone(raw);

  const seen = new Map<string, { at: number; p?: Progress }>();
  const consider = (raw: string, at: number, p: Progress | undefined) => {
    const key = known(raw);
    if (!key || done.some((d) => d.key === key)) return;
    const prev = seen.get(key);
    const newest = p && (!prev?.p || p.at >= prev.p.at) ? p : prev?.p;
    seen.set(key, { at: Math.max(at, prev?.at ?? 0), ...(newest ? { p: newest } : {}) });
  };
  for (const e of history) if (e.kind === "work") consider(keyOfHref(e.href), e.at, progress[keyOfHref(e.href)]);
  for (const [raw, p] of Object.entries(progress)) consider(raw, p.at, p);

  const begun: BegunBook[] = [...seen.entries()]
    .map(([key, { at, p }]) => {
      const share = shareRead(p);
      return {
        key,
        book: shelf[key],
        at,
        ...(p ? { n: p.n, i: p.i, of: p.of } : {}),
        ...(p?.pill ? { pill: p.pill } : {}),
        ...(share !== undefined ? { share } : {}),
      };
    })
    .sort((a, b) => b.at - a.at);

  return { begun, finished: done };
}

/** The shelf file read back, or null for anything else: a fetch answers what it answers. */
export function parseShelf(value: unknown): Shelf | null {
  if (!value || typeof value !== "object") return null;
  const file = value as Partial<ShelfFile>;
  if (file.v !== 1 || !file.books || typeof file.books !== "object") return null;
  const out: Shelf = {};
  for (const [key, b] of Object.entries(file.books)) {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(key) || !b || typeof b !== "object") continue;
    if (typeof b.title !== "string" || typeof b.saint !== "string" || typeof b.minutes !== "number") continue;
    out[key] = b;
  }
  return out;
}
