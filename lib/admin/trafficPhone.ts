/**
 * What Traffic says on a phone, as words and figures alone (components/admin/traffic/TrafficPhone.tsx draws them).
 * Each of these once said something that was not so (docs/plans/v2.1/desktop/traffic/check.md), so each has its test.
 */

import { windowOf } from "./trafficChart";

const n = (v: number) => v.toLocaleString("en-US");

/** Who is here, or null when it could not be read: the route then sends no count and an empty list, and no count is no list. */
export function whoIsHere<T>(stats: { liveCount: number | null; sessions: T[] } | null | undefined): T[] | null {
  return stats && typeof stats.liveCount === "number" ? stats.sessions : null;
}

/** A usual day's figure, by a computer's rule: a whole one as it is, else one decimal. */
export const usualWords = (mid: number | null): string => (mid === null ? "" : mid.toLocaleString("en-US", { maximumFractionDigits: 1, minimumFractionDigits: Number.isInteger(mid) ? 0 : 1 }));

/** The days a chosen length of time holds: every one of them, today's with them. */
export const daysOver = <T>(points: readonly T[], choice: number | "all"): T[] => (choice === "all" ? [...points] : windowOf(points, choice));

export type FromSpan = "1d" | "7d" | "30d" | "all";
/** The countries are counted over the time he chose; all time has no such count, so it shows 30 days and says so. */
export const countriesOver = (span: FromSpan): "1d" | "7d" | "30d" => (span === "all" ? "30d" : span);
export function countriesLine(span: FromSpan, partial: { rows: number } | null | undefined): string {
  if (partial) return `The first ${n(partial.rows)} visits${span === "all" ? " of the last 30 days" : ""} only, the apps too.`;
  return span === "all" ? "The last 30 days, the apps too." : "Every visit, the apps too.";
}

/** How many visits stand behind "More about them". */
export const countedFrom = (total: number, partial: { rows: number } | null | undefined): string =>
  partial ? `The last 30 days, counted from ${n(partial.rows)} visits only, so every figure is short.` : `The last 30 days, counted from ${n(total)} visits.`;

type NamedPlace = { label: string; kind: string; website: { count: number } };
/** How many names stand under a bar before the rest are asked for. */
export const FIRST_NAMES = 4;
const namesOf = <P extends NamedPlace>(kind: string, places: readonly P[]) => places.filter((p) => p.kind === kind && p.website.count > 0).sort((a, b) => b.website.count - a.website.count);
// One name more than the first few is said, for "1 more" would take its room.
const shut = (names: number) => (names > FIRST_NAMES + 1 ? FIRST_NAMES : names);

/**
 * The names behind a way in, under its bar: "Google 280 · Bing 30 · 3 more". They are the website's own visits, as the
 * bar is, so they come to the bar's figure: a visit in an app that kept an email's tag stands in neither.
 */
export function namesUnder(kind: string, places: readonly NamedPlace[], bar: number, all: boolean): string | undefined {
  if (kind === "direct") return "A typed address, a bookmark or an unnamed link";
  const mine = namesOf(kind, places);
  const said = all ? mine : mine.slice(0, shut(mine.length));
  const more = mine.length - said.length;
  // The route names the first two hundred places: what is left of the bar is said as a count, never left out.
  const rest = bar - mine.reduce((s, p) => s + p.website.count, 0);
  return [...said.map((p) => `${p.label} ${n(p.website.count)}`), more ? `${n(more)} more` : "", !more && rest > 0 && mine.length ? `others ${n(rest)}` : ""].filter(Boolean).join(" · ") || undefined;
}

/** How many names there are, when some bar holds back a few; null when every one is said. */
export function namesHeld(kinds: readonly string[], places: readonly NamedPlace[]): number | null {
  const counts = kinds.filter((k) => k !== "direct").map((k) => namesOf(k, places).length);
  return counts.some((c) => shut(c) < c) ? counts.reduce((s, c) => s + c, 0) : null;
}
