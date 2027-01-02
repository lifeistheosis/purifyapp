// What this phone keeps of a reader's 2026 and no account does (N85): what they saved and marked, and which of the Fathers'
// books they read to the end. Pure: it is given the phone's own entries. What a reader wrote is counted, and never read.

import { highlightFrom, inFilter, passageFrom, savedFeed, wordsFrom, type SavedItem } from "@/lib/saved/feed";
import type { Bookmark } from "@/lib/bookmarks";
import { entryFrom } from "@/lib/bible/journal";
import type { Progress } from "@/lib/reading/progress";
import { parseReadToEnd } from "@/lib/reading/readToEnd";
import { todayKey } from "@/lib/rhythm/dayKey";
import { isTold } from "./dates";
import type { Kept } from "./year";

export type VersePlace = { book: string; chapter: number; verse: number };
export type OnPhone = {
  kept: Omit<Kept, "verse">;
  /** The verses they kept, the one that says most first: starred and marked, then starred, then marked; of those the oldest. */
  verses: VersePlace[];
  /** Books read to their end, "<saint>/<work>", each with the day it was last open. */
  works: { key: string; day: string }[];
};

const parsed = (raw: string | undefined): unknown => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object";

/** A thing belongs to the year by the day it was kept. One without a day was kept before Purify wrote it down, in October 2026. */
function inYear(at: unknown): boolean {
  if (at === null || at === undefined) return true;
  const when = new Date(at as string | number);
  return !Number.isNaN(when.getTime()) && isTold(todayKey(when));
}

/** How many notes one paragraph or verse of a book holds: its own, and those on words of it. */
function notesIn(key: string, raw: string): number {
  if (key.startsWith("purify:bible:")) {
    const note = entryFrom(key, raw);
    return note && inYear(note.at) ? 1 : 0;
  }
  const own = parsed(raw);
  const whole = isRecord(own) && typeof own.note === "string" && own.note.trim() && inYear(own.at) ? 1 : 0;
  return whole + wordsFrom(key, raw).filter((w) => w.note && inYear(w.at)).length;
}

const placeOf = ({ bookmark: b, highlight: h }: SavedItem): VersePlace | null =>
  b?.kind === "bible-verse" ? { book: b.book, chapter: b.chapter, verse: b.verse } : h ? { book: h.book, chapter: h.chapter, verse: h.verse } : null;

export function onPhone(entries: Iterable<readonly [string, string]>): OnPhone {
  const all = new Map(entries);
  const marked = [...all].filter(([key]) => /^purify:(bible|saint|text):/.test(key));
  const feed = savedFeed(
    list(parsed(all.get("purify:bookmarks"))).filter(isRecord) as unknown as Bookmark[],
    marked.flatMap(([key, raw]) => highlightFrom(key, raw) ?? []),
    marked.flatMap(([key, raw]) => passageFrom(key, raw) ?? []),
    marked.flatMap(([key, raw]) => wordsFrom(key, raw)),
  ).filter((i) => inYear(i.at));
  const journal = list(parsed(all.get("purify:journal"))).filter((r) => isRecord(r) && typeof r.body === "string" && !r.deletedAt && inYear(r.createdAt));

  const weight = (i: SavedItem) => (i.bookmark ? 2 : 0) + (i.highlight ? 1 : 0);
  const verses = feed.filter((i) => inFilter(i, "verses")).sort((a, b) => weight(b) - weight(a) || (a.at ?? 0) - (b.at ?? 0));

  const progress = parsed(all.get("purify:reading-progress"));
  const at = (key: string) => (isRecord(progress) ? (progress[key] as Progress | undefined)?.at : undefined);
  return {
    kept: {
      verses: verses.length,
      marks: feed.filter((i) => inFilter(i, "writings")).length,
      notes: marked.reduce((n, [key, raw]) => n + notesIn(key, raw), journal.length),
      saints: feed.filter((i) => inFilter(i, "saints")).length,
    },
    verses: verses.flatMap((i) => placeOf(i) ?? []),
    works: parseReadToEnd(all.get("purify:read-to-end") ?? null).works.flatMap((key) => {
      const last = at(key);
      const day = typeof last === "number" ? todayKey(new Date(last)) : "";
      return isTold(day) ? [{ key, day }] : [];
    }),
  };
}
