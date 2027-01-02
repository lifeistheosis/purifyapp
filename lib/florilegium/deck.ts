// The lines that open the Florilegium's first page: a few of the reader's own, a card each (update notes, N12).

import type { Florilegium, FlorilegiumItem } from "./florilegium";
import { starterOf } from "./starters";
import { lineForDay } from "./todayLine";

export type DeckLine = { item: FlorilegiumItem; florilegium: Florilegium; today: boolean };

/** At most so many: a first look, not the whole of it. */
export const DECK_MOST = 6;

/** Who a line is from, as the deck tells two voices apart. */
const voice = (item: FlorilegiumItem) => (item.kind === "scripture" ? `book:${item.book}` : `father:${item.saintSlug ?? item.author}`);

/**
 * The line Today shows that day stands first, so the two pages say the same. After it the newest line of each voice, then
 * the newest of the rest. A passage kept whole stays in its own gathering: nineteen verses of one psalm are one thing to
 * read, and not nineteen cards.
 */
export function deckLines(florilegia: readonly Florilegium[], day: string, most = DECK_MOST): DeckLine[] {
  const today = lineForDay(florilegia, day);
  if (!today) return [];
  const own = florilegia
    .filter((f) => !starterOf(f))
    .flatMap((florilegium) => florilegium.items.filter((item) => item.text?.trim()).map((item) => ({ item, florilegium, today: false })))
    .filter((line) => line.item.id !== today.item.id)
    .sort((a, b) => b.item.addedAt - a.item.addedAt || a.item.id.localeCompare(b.item.id));
  const heard = new Set([voice(today.item)]);
  const firsts: DeckLine[] = [];
  const rest: DeckLine[] = [];
  for (const line of own) {
    const who = voice(line.item);
    (heard.has(who) ? rest : firsts).push(line);
    heard.add(who);
  }
  return [{ item: today.item, florilegium: today.florilegium, today: true }, ...firsts, ...rest].slice(0, most);
}
