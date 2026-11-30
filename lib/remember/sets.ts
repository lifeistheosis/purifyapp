/**
 * Sets to learn by heart (2.0; his word of 2026-11-29: "it can realistically be universal, but I
 * still think there should be presets so the system's more clear on what it shows", and "sure
 * plus"; docs/plans/v2.0/learn-sets.md). The Creed, the Seven Councils, the Essence and the
 * Energies, and the Theotokos, each a run of lines a reader takes up one at a time.
 *
 * Every line is the words of a text the app carries, cut from it by scripts/remember-sets.mjs with
 * the place it stands at, and held to that text word for word by lib/remember/__tests__/sets.test.ts.
 * No line is a sentence of ours.
 *
 * A line is kept as a quote, the kind every phone already reads (lib/remember/items.ts), under a key
 * that names its set (q:screed03). A 1.9 phone rebuilds each item from the fields it knows, so
 * nothing else is stored on it: a reader follows a set because they hold a line of it.
 *
 * On since his word of 2026-11-30 ("yes"): released marked for a priest's later reading, as the chants
 * and November's Lives were (docs/editorial-standards.md, the clergy queue's item 33). Building with
 * NEXT_PUBLIC_LEARN_SETS=0 turns the sets off again with no change to the code.
 */

import data from "@/data/remember/sets.json";

import { isGone, type KeptItem, type LearnQuote, type QuotePlace } from "./items";
import { dayOf, INTERVALS, keepItem, rememberStore, type Entry } from "./schedule";

export const SETS_LIVE = process.env.NEXT_PUBLIC_LEARN_SETS !== "0";

export type SetLine = { key: string; text: string; by: string; cite: QuotePlace; blanks: string[] };
export type LearnSet = { id: string; title: string; line: string; page?: string; lines: SetLine[] };

type Stored = { review: { status: string; packet: string }; sets: (Omit<LearnSet, "lines"> & { lines: (SetLine & { from: string })[] })[] };

export const LEARN_SETS: readonly LearnSet[] = (data as Stored).sets.map((s) => ({
  id: s.id,
  title: s.title,
  line: s.line,
  ...(s.page ? { page: s.page } : {}),
  lines: s.lines.map(({ key, text, by, cite, blanks }) => ({ key, text, by, cite, blanks })),
}));

const BY_KEY = new Map<string, { set: LearnSet; index: number }>();
for (const set of LEARN_SETS) set.lines.forEach((_, index) => BY_KEY.set(set.lines[index].key, { set, index }));

/** The set a kept item's key belongs to, and its place in it; null for any other item. */
export function setOfKey(key: string): { set: LearnSet; index: number; line: SetLine } | null {
  const hit = BY_KEY.get(key);
  return hit ? { ...hit, line: hit.set.lines[hit.index] } : null;
}

export function setById(id: string): LearnSet | null {
  return LEARN_SETS.find((s) => s.id === id) ?? null;
}

/** A line as Remember keeps it: a quote. */
export function setLineItem(line: SetLine, addedAt: number = Date.now()): LearnQuote {
  return { kind: "quote", key: line.key, text: line.text, by: line.by, cite: line.cite, addedAt };
}

/** The lines of a set a reader holds (kept, and not taken off), in the set's order. */
export function heldLines(set: LearnSet, items: Readonly<Record<string, KeptItem>>): SetLine[] {
  return set.lines.filter((l) => {
    const item = items[l.key];
    return item !== undefined && !isGone(item);
  });
}

/** How many of a set's lines a reader holds. */
export function heldIn(set: LearnSet, items: Readonly<Record<string, KeptItem>>): number {
  return heldLines(set, items).length;
}

/** The set's next line to take up: the first a reader does not hold, or null when they hold them all. */
export function nextLine(set: LearnSet, items: Readonly<Record<string, KeptItem>>): SetLine | null {
  // A line taken off is not offered again: the reader put it down.
  return set.lines.find((l) => items[l.key] === undefined) ?? null;
}

/** Whether a council's document gives the Seven Councils' set a line: its page then offers the set. */
export function councilGivesLine(council: string, document: string): boolean {
  return setById("councils")?.lines.some((l) => l.cite.href.startsWith(`/councils/${council}/${document}#`) || l.cite.href === `/councils/${council}/${document}`) ?? false;
}

/** The box past the last: a line there is known (lib/remember/schedule.ts, answer). */
const KNOWN_BOX = INTERVALS.length + 1;

/** Whether every line of a set is known by heart: each taken up, and past the fifth box. */
export function setKnown(set: LearnSet, entries: Readonly<Record<string, Entry>>): boolean {
  return set.lines.every((l) => (entries[l.key]?.box ?? 0) >= KNOWN_BOX);
}

/**
 * The set's next line, on a day it has room (his yes of 2026-11-30): while a reader is learning a
 * line of a set, its next line is taken up on a day when nothing of the set is due, the newest line
 * has been answered, and today's card has not been answered yet. The card asks one thing a day, so
 * a line due again comes first and a new one waits for a free day: early on a new line comes every
 * other day or so, later as the reviews allow. Taken up, it is chosen, so it is asked first.
 * Nothing new is stored: the day a line was taken up is its addedAt. Returns the line taken up.
 */
export function nextLineDue(
  store: { items: Readonly<Record<string, KeptItem>>; entries: Readonly<Record<string, Entry>>; chosen?: { key: string }; answeredOn?: string },
  today: string,
): SetLine | null {
  if (store.answeredOn === today) return null;
  const hit = store.chosen?.key ? setOfKey(store.chosen.key) : null;
  if (!hit) return null;
  const held = heldLines(hit.set, store.items);
  if (!held.length) return null;
  // A line not answered yet, or due again, has the day.
  if (held.some((l) => !store.entries[l.key] || store.entries[l.key].due <= today)) return null;
  const newest = held.reduce((a, b) => ((store.items[b.key] as LearnQuote).addedAt > (store.items[a.key] as LearnQuote).addedAt ? b : a));
  if (dayOf(new Date((store.items[newest.key] as LearnQuote).addedAt)) >= today) return null;
  return nextLine(hit.set, store.items);
}

/** Takes up the set's next line when today has room for it (nextLineDue). */
export function advanceSet(today: string): SetLine | null {
  const line = nextLineDue(rememberStore(), today);
  if (line) keepItem(setLineItem(line));
  return line;
}
