// Made-up readers, for a test build alone (N85): a full year, a first week, somebody who is not Orthodox, and somebody with
// nothing to tell. So Ven sees on his own phone what each of them sees. No reader is behind any of them. They go the same
// way a reader's own year goes (./year.ts), and the verses are word for word the app's own Bible.

import { whoOf, type Who } from "./who";
import { yearOf, type Calendar, type Found, type ReaderYear } from "./year";

export const MADE_UP = ["full", "week", "other", "none"] as const;
export type MadeUp = (typeof MADE_UP)[number];

/** Every day from one to another, without those at the places named. */
function daysBetween(from: string, to: string, without: (i: number) => boolean): string[] {
  const out: string[] = [];
  const end = Date.parse(`${to}T12:00:00Z`);
  for (let at = Date.parse(`${from}T12:00:00Z`), i = 0; at <= end; at += 86_400_000, i++) if (!without(i)) out.push(new Date(at).toISOString().slice(0, 10));
  return out;
}

const NEW: Calendar = { style: "new", pascha: "orthodox" };

const summer = daysBetween("2026-06-09", "2026-10-01", (i) => (i * 7) % 11 > 5);
const long = daysBetween("2026-10-04", "2026-11-12", () => false);
const winter = daysBetween("2026-11-16", "2026-12-31", (i) => i % 7 < 2);
// Nobody who keeps the feasts misses these.
const fullDays = [...new Set([...summer, "2026-08-06", "2026-08-15", "2026-09-08", "2026-09-14", ...long, ...winter])].sort();

const week = ["2026-12-20", "2026-12-22", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-29"];

const autumn = daysBetween("2026-10-06", "2026-10-27", () => false);
const otherDays = [...autumn, ...daysBetween("2026-10-30", "2026-12-28", (i) => i % 3 === 1)];

const FOUND: Record<Exclude<MadeUp, "none">, Found> = {
  full: {
    name: "Catherine",
    joined: "2026-06-09",
    days: fullDays,
    prayers: fullDays.flatMap((d, i) => (i % 3 === 2 ? [d] : [d, d])),
    finished: [
      { plan: "psalter", day: "2026-11-02" },
      { plan: "gospels", day: "2026-12-27" },
    ],
    kept: { verses: 24, marks: 31, notes: 6, saints: 9, verse: { text: "And the light shineth in darkness; and the darkness comprehended it not.", label: "John 1:5" } },
    patron: "catherine-of-alexandria",
    given: { amens: 41, words: 7, greetings: 3 },
    badges: ["psalter", "gospels", "streak_40", "early_reader"],
  },
  week: {
    name: null,
    joined: "2026-12-20",
    days: week,
    prayers: week.slice(1, 6),
    finished: [],
    kept: { verses: 2, marks: 0, notes: 0, saints: 3, verse: { text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", label: "Matthew 11:28" } },
    patron: null,
    given: { amens: 0, words: 0, greetings: 0 },
    badges: [],
  },
  other: {
    name: "Daniel",
    joined: "2026-10-06",
    days: otherDays,
    prayers: otherDays.filter((_, i) => i % 4 === 0),
    finished: [{ plan: "john", day: "2026-10-27" }],
    kept: {
      verses: 18,
      marks: 52,
      notes: 11,
      saints: 2,
      verse: { text: "Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.", label: "Romans 8:39" },
    },
    patron: null,
    given: { amens: 12, words: 4, greetings: 0 },
    badges: ["first_share", "streak_7", "early_reader"],
  },
};

export const madeUp: Record<MadeUp, { year: ReaderYear | null; who: Who }> = {
  full: { year: yearOf(FOUND.full, NEW), who: whoOf({ background: "orthodox", level: "practicing", returning: false, aim: "prayer" }) },
  week: { year: yearOf(FOUND.week, NEW), who: whoOf({ background: "none", level: "inquirer", returning: false, aim: "saints" }) },
  other: { year: yearOf(FOUND.other, NEW), who: whoOf({ background: "protestant", level: "inquirer", returning: false, aim: "gospels" }) },
  none: { year: null, who: whoOf({ background: null, level: null, returning: false, aim: null }) },
};
