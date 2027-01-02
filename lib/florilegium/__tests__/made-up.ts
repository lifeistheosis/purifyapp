// Gatherings of a made-up reader, for the tests: the words are the library's own.
import type { Florilegium, FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { starterItems, STARTERS } from "@/lib/florilegium/starters";

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 30);

type Verse = Extract<FlorilegiumItem, { kind: "scripture" }>;
type Said = Extract<FlorilegiumItem, { kind: "father" }>;

/** John 1, as data/bible has it. */
const JOHN = [
  "In the beginning was the Word, and the Word was with God, and the Word was God.",
  "The same was in the beginning with God.",
  "All things were made by him; and without him was not any thing made that was made.",
  "In him was life; and the life was the light of men.",
  "And the light shineth in darkness; and the darkness comprehended it not.",
];

export const verse = (n: number, days = n, note?: string): Verse => ({
  id: `john-${n}`,
  addedAt: NOW - days * DAY,
  kind: "scripture",
  text: JOHN[n - 1],
  reference: `John 1:${n}`,
  book: "john",
  chapter: 1,
  verse: n,
  ...(note ? { note } : {}),
});

export const father = (slug: string, author: string, text: string, days: number, more: Partial<Said> = {}): Said => ({
  id: `${slug}-${days}`,
  addedAt: NOW - days * DAY,
  kind: "father",
  text,
  author,
  saintSlug: slug,
  work: "A work of his",
  href: `/saints/${slug}/a-work#p-1`,
  ...more,
});

export const gathering = (id: string, title: string, items: FlorilegiumItem[], more: Partial<Florilegium> = {}): Florilegium => ({
  id,
  title,
  createdAt: NOW - 90 * DAY,
  updatedAt: NOW,
  items,
  ...more,
});

/** One gathering of a whole passage, as Keep makes it. */
export const keptPassage = (id = "kept"): Florilegium => {
  const s = STARTERS[2];
  const items = starterItems(s, "Luke").map((item, i) => ({ ...item, id: `m-${i}`, addedAt: NOW - i }) as FlorilegiumItem);
  return gathering(id, "The Song of the Theotokos", items, { description: "Luke 1:46-55" });
};
