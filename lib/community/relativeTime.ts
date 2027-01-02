// When something was written, in the reader's own language, from what the
// device knows of it (Intl): "3 hours ago" for sentences that put a time inside
// words ("asked 3 hours ago"), and "3h" for the line under a name. Pure: the
// clock is a parameter.

import { dateLocale } from "@/lib/i18n/deviceDates";

import { timeAgo } from "./types";

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

export function relativeTime(iso: string, locale: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const seconds = Math.round((then - now) / 1000);
  let fmt: Intl.RelativeTimeFormat;
  try {
    fmt = new Intl.RelativeTimeFormat(dateLocale(locale), { numeric: "auto" });
  } catch {
    fmt = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  }
  for (const [unit, size] of STEPS) {
    if (Math.abs(seconds) >= size) return fmt.format(Math.round(seconds / size), unit);
  }
  return fmt.format(0, "second");
}

/** What a time is counted in, the largest first: how many seconds it is, and how short its name can be and still be told apart. */
const SHORT: [unit: string, seconds: number, display: "narrow" | "short"][] = [
  ["year", 360 * 24 * 3600, "short"],
  ["month", 30 * 24 * 3600, "short"],
  ["day", 24 * 3600, "narrow"],
  ["hour", 3600, "narrow"],
  ["minute", 60, "narrow"],
];

// A feed says fifty of these at once, and making one of them costs more than all its uses.
const kept = new Map<string, Intl.NumberFormat>();
function inUnit(lang: string, unit: string, unitDisplay: "narrow" | "short"): Intl.NumberFormat {
  const key = `${lang} ${unit}`;
  let fmt = kept.get(key);
  if (!fmt) kept.set(key, (fmt = new Intl.NumberFormat(lang, { style: "unit", unit, unitDisplay })));
  return fmt;
}

/** As short as it can be said: "3h" and "2d" as the feed always wrote them in English, "3 ч" in Russian, "2j" in French. */
export function shortTime(iso: string, locale: string, now: number = Date.now()): string {
  const lang = dateLocale(locale);
  if (lang === "en") return timeAgo(iso, now);
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const seconds = Math.max(0, Math.floor((now - then) / 1000));
  try {
    for (const [unit, size, display] of SHORT) {
      if (seconds >= size) return inUnit(lang, unit, display).format(Math.floor(seconds / size));
    }
    return new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(0, "second");
  } catch {
    // An engine from before it could write units.
    return timeAgo(iso, now);
  }
}
