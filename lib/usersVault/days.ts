// The days a reader was here, as the users' Vault keeps them on the phone (N86): each is one stone of its arch. The last
// weeks are known one by one, since a day can still come in from another phone; those before them by their number alone, so
// that the account is never asked for a whole year twice.
//
// Which prayer, and how many, is not in it and is never asked for: a day is a day.
//
// Pure, for its test.

/** `before`: how many days there were up to `from`; `days`: every one since, in order. */
export type KeptDays = { before: number; from: string; days: readonly string[] };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** So many of the last days are known one by one. A phone keeps about thirty of its own (lib/prayers/storage.ts). */
export const BY_NAME = 45;
export const NO_DAYS: KeptDays = { before: 0, from: "", days: [] };

const clean = (days: Iterable<string>, from: string, today: string): string[] =>
  [...new Set([...days].map((d) => String(d).slice(0, 10)).filter((d) => DAY.test(d) && d >= from && d <= today))].sort();

/** The same days, with the older ones let go into their number. */
function folded(before: number, from: string, days: string[]): KeptDays {
  const over = days.length - BY_NAME;
  return over > 0 ? { before: before + over, from: days[over], days: days.slice(over) } : { before, from, days };
}

/** What was known, and days this phone has seen since. */
export const withDays = (kept: KeptDays, seen: Iterable<string>, today: string): KeptDays => folded(kept.before, kept.from, clean([...kept.days, ...seen], kept.from, today));

/** The account's own answer for every day since `kept.from`: it takes the place of what was known of them. */
export const answered = (kept: KeptDays, answer: Iterable<string>, today: string): KeptDays => folded(kept.before, kept.from, clean(answer, kept.from, today));

export const daysIn = (kept: KeptDays): number => kept.before + kept.days.length;
export const isIn = (kept: KeptDays, day: string): boolean => kept.days.includes(day);

/** What a phone wrote down, read strictly: anything else is no days at all. */
export function parseDays(value: unknown): KeptDays {
  const v = value as Partial<KeptDays> | null;
  if (!v || typeof v !== "object" || typeof v.before !== "number" || !(v.before >= 0) || typeof v.from !== "string" || (v.from && !DAY.test(v.from)) || !Array.isArray(v.days)) return NO_DAYS;
  return { before: Math.floor(v.before), from: v.from, days: clean(v.days.filter((d): d is string => typeof d === "string"), v.from, "9999-12-31") };
}
