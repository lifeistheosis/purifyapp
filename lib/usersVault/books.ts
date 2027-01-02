// Which books of the Fathers stand in the users' Vault (N86), by their address alone: those read to their end, and those
// begun, the last one read first. It is what Your books says (lib/reading/yourBooks.ts), before a title or a cover is known.
//
// Pure, for its test.

import type { ReadEntry } from "@/lib/reading/history";
import type { Store } from "@/lib/reading/progress";
import { keyOfHref, SAME_BOOK } from "@/lib/reading/yourBooks";

export type BookKeys = {
  /** Read to their end, the last one first, and when each was last open. */
  finished: readonly { book: string; at: number | null }[];
  begun: readonly { book: string; at: number }[];
};

const same = (key: string): string => SAME_BOOK[key] ?? key;

export function bookKeys({ history, progress, ended, finished }: { history: readonly Pick<ReadEntry, "kind" | "href" | "at">[]; progress: Store; ended: readonly string[]; finished: (key: string) => boolean }): BookKeys {
  const read = Object.entries(progress).sort((a, b) => b[1].at - a[1].at);
  const done = new Map<string, number | null>();
  const at = (raw: string): number | null => progress[raw]?.at ?? progress[same(raw)]?.at ?? null;
  for (const raw of [...ended].reverse()) if (finished(raw) && !done.has(same(raw))) done.set(same(raw), at(raw));
  for (const [raw, p] of read) if (finished(raw) && !done.has(same(raw))) done.set(same(raw), p.at);

  const begun = new Map<string, number>();
  const add = (raw: string, when: number) => {
    const book = same(raw);
    if (!done.has(book)) begun.set(book, Math.max(when, begun.get(book) ?? 0));
  };
  for (const e of history) if (e.kind === "work") add(keyOfHref(e.href), e.at);
  for (const [raw, p] of read) add(raw, p.at);
  return {
    finished: [...done].map(([book, when]) => ({ book, at: when })),
    begun: [...begun].map(([book, when]) => ({ book, at: when })).sort((a, b) => b.at - a.at),
  };
}
