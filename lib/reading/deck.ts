import type { SeasonId } from "./catalog";
import { pictureOf, varied, type Card, type Room } from "./select";

/**
 * What the Library's front page lays out (N24), worked out from the room's cards (lib/reading/select.ts). Pure, for its
 * test (lib/reading/__tests__/library.test.ts).
 */

/** Why a book lies on the table: the reader is in it, it is the day's, or it is one more to open. */
export type Lying = { card: Card; why: "hand" | "day" | "more" };

/** As many as stand in one row under the open book on a phone 360 wide. */
export const ON_THE_TABLE = 6;
/** Of them, the books the reader is in the middle of. */
export const IN_HAND = 5;

/**
 * The books on the table, the open one first: what the reader is in the middle of, the one opened last before the others;
 * then the day's book (lib/reading/select.ts, featuredFor); then others that may stand there, the season's before the
 * rest and another few each day, so there is always a next page to turn. Never a book finished, and after the reader's own
 * never one without a picture.
 */
export function onTheTable(
  room: Room,
  { inHand, day, season, finished, today }: { inHand: readonly Card[]; day: Card | null; season: SeasonId | null; finished: (key: string) => boolean; today: Date },
): Lying[] {
  const out: Lying[] = inHand.slice(0, IN_HAND).map((card) => ({ card, why: "hand" as const }));
  const has = (key: string) => out.some((o) => o.card.key === key);
  if (day && !has(day.key) && !finished(day.key)) out.push({ card: day, why: "day" });
  const byKey = new Map(room.cards.map((c) => [c.key, c]));
  const may = room.featured
    .filter((f) => !has(f.key) && !finished(f.key) && (!f.seasons?.length || (season !== null && f.seasons.includes(season))))
    .map((f) => ({ card: byKey.get(f.key), now: Boolean(f.seasons?.length) }))
    .filter((f): f is { card: Card; now: boolean } => Boolean(f.card?.cover));
  const seasonal = may.filter((f) => f.now).map((f) => f.card);
  const rest = may.filter((f) => !f.now).map((f) => f.card);
  const from = rest.length ? (Math.floor(today.getTime() / 86_400_000) * 3) % rest.length : 0;
  const more = [...seasonal, ...rest.slice(from), ...rest.slice(0, from)];
  // Another picture each time, as long as there is one: a writer with two books here would look like one book twice.
  for (const again of [false, true]) {
    for (const card of more) {
      if (out.length >= ON_THE_TABLE) break;
      if (has(card.key) || (!again && out.some((o) => pictureOf(o.card) === pictureOf(card)))) continue;
      out.push({ card, why: "more" });
    }
  }
  return out;
}

/** A season's readings as its card shows them: what lies on the table above comes last. */
export function besideTheTable<T extends { key: string }>(picks: readonly T[], onTable: ReadonlySet<string>): T[] {
  return [...picks.filter((p) => !onTable.has(p.key)), ...picks.filter((p) => onTable.has(p.key))];
}

/** How long a reader says they have, in minutes, and the filter its See all opens (lib/reading/catalog.ts, LENGTH_IDS). */
export const TIMES = [
  { minutes: 5, from: 0, seeAll: "under20" },
  { minutes: 10, from: 5, seeAll: "under20" },
  { minutes: 20, from: 10, seeAll: "under20" },
  { minutes: 60, from: 20, seeAll: "under60" },
] as const;

/**
 * Whole works that fill the time and no more, in the writers' own words, one of each writer before anyone's second: what
 * takes a quarter of an hour is not on the shelf for an hour.
 */
export function forTime(room: Room, time: (typeof TIMES)[number]): Card[] {
  return varied(
    room.cards.filter((c) => c.minutes > time.from && c.minutes <= time.minutes && !c.selections && !c.retelling),
    1,
    14,
  );
}
