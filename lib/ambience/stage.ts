import { ruleIdForHour, type HourRuleId } from "@/lib/prayers/ruleForHour";

import type { AmbienceId } from "./ambience";

/**
 * What the sheet's stage shows, and how one picture makes room for the next
 * (N36, N37), as plain rules: components/player/AmbienceStage.tsx moves the
 * pictures by them.
 *
 * The stage holds one painting, or two side by side while two sounds play.
 * Every painting is as wide as the stage and is placed by how far it stands to
 * the side, in hundredths of the stage: 0 is the whole of it; two stand half a
 * stage out on each side, so each shows its inner half's room; 100 is out of
 * sight. So nothing is ever made wider or narrower, and a phone moves a
 * picture it has drawn already.
 */
export type Shown = readonly AmbienceId[];

/** Where a painting stands: hundredths of the stage, before the page's own direction is asked. */
export const WHOLE = 0;
export const BESIDE = 50;
export const AWAY = 100;

export type Move = { id: AmbienceId; from: number; to: number };

export const same = (a: Shown, b: Shown): boolean => a.length === b.length && a.every((id, i) => id === b[i]);

/** Where each of the shown stands. */
export function placesOf(shown: Shown): Map<AmbienceId, number> {
  if (shown.length < 2) return new Map(shown.map((id) => [id, WHOLE]));
  return new Map([
    [shown[0], -BESIDE],
    [shown[1], BESIDE],
  ]);
}

/**
 * From what the stage shows to what it will show. A second sound comes in from
 * the end and the first makes room; a third comes in the same way and the one
 * that began first goes out at the start; one that stops goes out on its own
 * side, and the other takes the whole. Null when the two have nothing in
 * common: then the new painting grows out of its small one instead.
 */
export function movesBetween(before: Shown, after: Shown): Move[] | null {
  const was = placesOf(before);
  const will = placesOf(after);
  if (![...will.keys()].some((id) => was.has(id))) return null;
  const moves: Move[] = [];
  for (const [id, to] of will) moves.push({ id, from: was.get(id) ?? (to < 0 ? -AWAY : AWAY), to });
  for (const [id, from] of was) if (!will.has(id)) moves.push({ id, from, to: from < 0 ? -AWAY : AWAY });
  return moves;
}

/**
 * The stage's pictures: what sounds, and beside it what was asked for and will;
 * the one that could not be played, whose line says so; and while nothing plays
 * what stood there at rest, one or two, for the button to play.
 */
export function shownSounds(
  s: { layers: readonly AmbienceId[]; loading: AmbienceId | null; coming: AmbienceId | null; failed: AmbienceId | null },
  atRest: Shown,
): Shown {
  const on = [...s.layers];
  for (const id of [s.loading, s.coming]) if (id && !on.includes(id)) on.push(id);
  if (on.length > 0) return on.slice(-2);
  return s.failed ? [s.failed] : atRest;
}

/** What each part of the day sounds like, the parts being the prayers' own (lib/prayers/ruleForHour.ts). */
const OF_THE_HOUR: Readonly<Record<HourRuleId, readonly AmbienceId[]>> = { morning: ["birds"], midday: ["rain"], evening: ["night", "bell"] };

/** The first thing a new reader sees here, by the hour of the day: birds in the morning, then rain, and then the night. */
export function firstSound(hour: number, there: readonly AmbienceId[]): AmbienceId {
  return OF_THE_HOUR[ruleIdForHour(hour)].find((id) => there.includes(id)) ?? there[0];
}

/** What stands on the stage while nothing plays: what the reader last had playing, or the hour's own before the first time. */
export function restingSounds(chosen: Shown, hour: number, there: readonly AmbienceId[]): Shown {
  const had = chosen.filter((id) => there.includes(id)).slice(0, 2);
  return had.length > 0 ? had : [firstSound(hour, there)];
}

/** How many letters a word shows: a mark over or under a letter takes no room beside it. */
const lettersOf = (word: string) => [...word.normalize("NFC")].filter((c) => !/\p{M}/u.test(c)).length;

/**
 * Of every sound's name and line, the ones that can stand tallest in the row that says what plays: the longest name with
 * its line, the longest line with its name, and the longest name with the hint that takes a line's place. They hold the
 * row's height in every language, so a tap changes its words and nothing under them moves.
 */
export function tallestWords(words: readonly (readonly [name: string, line: string])[], hint: string): (readonly [string, string])[] {
  const first = words[0];
  if (!first) return [];
  const longest = (of: 0 | 1) => words.reduce((a, b) => (lettersOf(b[of]) > lettersOf(a[of]) ? b : a), first);
  const byName = longest(0);
  const byLine = longest(1);
  return [byName, ...(byLine === byName ? [] : [byLine]), [byName[0], hint] as const];
}
