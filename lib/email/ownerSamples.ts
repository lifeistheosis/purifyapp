import type { TodayPart } from "@/lib/admin/briefToday";
import { spanFor, type BriefFigures, type Ranked } from "@/lib/admin/ownerBrief";

import { saintCardOf } from "./saintCard";

/**
 * Three made-up days for Ven's own morning brief, and a made-up message, store and goal: what his emails are drawn
 * with to be looked at (lib/email/samples.ts, the pictures of docs/plans/update-notes/admin/emails/, the tests).
 *
 * EVERY FIGURE, NAME AND WORD HERE IS INVENTED. The repository is public: no count, sum, reader, order or store of
 * Purify's stands in this file, and none may be put here. The saints' names are the library's own.
 */

const col = (shop: number, plus: number, box: number, refunds = 0) => ({ shop, plus, box, unnamed: 0, refunds });

/** A Sunday with a release on its way, three things in the panel, and the Sunday email at noon. */
export const SUNDAY = "2027-01-03";
/** The Monday after it: the week against the one before, and the board message due. */
export const MONDAY = "2027-01-04";
/** A day on which nothing happened. */
export const QUIET = "2027-01-08";

const morning = (day: string) => new Date(`${day}T12:30:00Z`);
const saint = (label: string, slug: string, count: number): Ranked => ({ label, count, picture: saintCardOf(slug).picture });

export function sundayFigures(): BriefFigures {
  const span = spanFor(morning(SUNDAY), false);
  return {
    span,
    readers: {
      days: [{ day: span.end, visitors: 140, views: 900, signups: 5 }],
      visitors: { now: 140, before: 150 },
      views: { now: 900, before: 800 },
      signups: { now: 5, before: 3 },
    },
    plus: { joined: { now: 3, before: 2 }, trials: 1, renewalOff: 1, left: 0, cardFailed: 0, priorKept: true },
    money: {
      days: [{ day: span.end, ...col(4500, 998, 2900, 500) }],
      total: col(4500, 998, 2900, 500),
      prior: col(3000, 499, 0),
      orders: { now: 2, before: 1 },
      subs: "kept",
      subsFrom: "2026-11-01",
      priorKept: true,
    },
    opened: {
      saints: [
        saint("St. Seraphim of Sarov", "seraphim-of-sarov", 31),
        saint("St. Basil the Great", "basil-the-great", 22),
        saint("St. Nicholas the Wonderworker", "nicholas-the-wonderworker", 17),
      ],
      prayers: [
        { label: "Morning prayers", count: 38 },
        { label: "Evening prayers", count: 19 },
      ],
      chapters: [{ label: "John 1", count: 14 }],
    },
    community: {
      replies: 12,
      answered: [
        { label: "How do you keep a prayer rule with small children?", count: 5 },
        { label: "Reading Scripture in the evening", count: 3 },
      ],
      questions: { count: 2, unanswered: 1, top: [] },
    },
    misses: {
      total: 6,
      top: [
        { label: "saint phanourios", count: 4 },
        { label: "prayer for a job", count: 2 },
      ],
    },
    errors: { total: 0, top: [] },
    context: [],
    waiting: { messages: 1, refunds: 1, toPost: 2 },
    week: null,
    tests: null,
  };
}

export function sundayToday(): TodayPart {
  return {
    day: SUNDAY,
    needs: [
      { text: "2.1 drop: with the store submissions", when: "today", rule: "drop:2.1:m:submit" },
      { text: "Open this month's EIKON Box drop", when: "since Jan 1", rule: "eikon-open:2027-01" },
      { text: "Order the boxes for February", when: "today", rule: null },
    ],
    pieces: [
      {
        ruleKey: "email-weekly:2026-W53",
        name: "The Sunday email",
        kind: "weekly",
        periodKey: "2026-W53",
        subject: "The week ahead: Synaxis of the Seventy Apostles",
        state: "goes",
        at: "12 noon",
        why: null,
      },
    ],
    board: null,
    boardError: null,
    tomorrow: [{ text: "Call the printer about the flags", when: null, rule: null }],
  };
}

export function mondayFigures(): BriefFigures {
  const span = spanFor(morning(MONDAY), true);
  const visitors = [118, 131, 126, 149, 203, 140, 171];
  const signups = [2, 3, 1, 4, 9, 5, 6];
  const shop = [0, 3200, 0, 5400, 8900, 4500, 2100];
  const plus = [499, 0, 998, 499, 1996, 998, 499];
  const box = [0, 0, 0, 2900, 5800, 2900, 0];
  const refunds = [0, 0, 0, 0, 0, 500, 0];
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  return {
    span,
    readers: {
      days: span.days.map((day, i) => ({ day, visitors: visitors[i], views: visitors[i] * 6, signups: signups[i] })),
      visitors: { now: sum(visitors), before: 905 },
      views: { now: sum(visitors) * 6, before: 5600 },
      signups: { now: sum(signups), before: 34 },
    },
    plus: { joined: { now: 11, before: 7 }, trials: 4, renewalOff: 3, left: 2, cardFailed: 1, priorKept: true },
    money: {
      days: span.days.map((day, i) => ({ day, ...col(shop[i], plus[i], box[i], refunds[i]) })),
      total: col(sum(shop), sum(plus), sum(box), sum(refunds)),
      prior: col(18800, 3493, 5800, 0),
      orders: { now: 9, before: 12 },
      subs: "kept",
      subsFrom: "2026-11-01",
      priorKept: true,
    },
    opened: {
      saints: [
        saint("St. Basil the Great", "basil-the-great", 142),
        saint("St. Seraphim of Sarov", "seraphim-of-sarov", 97),
        saint("St. Nicholas the Wonderworker", "nicholas-the-wonderworker", 88),
      ],
      prayers: [
        { label: "Morning prayers", count: 231 },
        { label: "Evening prayers", count: 126 },
      ],
      chapters: [{ label: "John 1", count: 74 }],
    },
    community: {
      replies: 46,
      answered: [
        { label: "How do you keep a prayer rule with small children?", count: 11 },
        { label: "What does your parish do on Theophany?", count: 9 },
        { label: "Reading Scripture in the evening", count: 6 },
      ],
      questions: { count: 5, unanswered: 2, top: [] },
    },
    misses: {
      total: 19,
      top: [
        { label: "saint phanourios", count: 9 },
        { label: "prayer for a job", count: 6 },
        { label: "psalm 151", count: 4 },
      ],
    },
    errors: { total: 3, top: [{ label: "The player did not start", under: "On a reader's screen, /listen", count: 3 }] },
    context: [{ kind: "release", day: "2027-01-01", line: "Purify 2.1 opened on the website on Friday." }],
    waiting: { messages: 2, refunds: 0, toPost: 1 },
    week: {
      visitors: null,
      views: null,
      signups: null,
      shop: null,
      plus: { paidCents: null, paying: 64, trials: 5, mrrCents: 28900, source: "revenuecat" },
      locks: {
        top: [
          { name: "The Prologue", taps: 41, bought: 3 },
          { name: "Reading plans", taps: 27, bought: 2 },
          { name: "Night sky", taps: 12, bought: 0 },
        ],
        taps: 80,
        bought: 5,
      },
      waiting: { messages: 2, refunds: 0, toPost: 1 },
    },
    tests: [
      {
        id: "first-steps",
        asks: "Which first page keeps more readers a second week?",
        word: "Wait",
        line: "Too early to say.",
        progress: "Its smallest version has 180 of the 400 devices it needs past their second week. Its last day is January 20, 2027.",
        needsHim: false,
      },
    ],
  };
}

export function mondayToday(): TodayPart {
  return {
    day: MONDAY,
    needs: [{ text: "2.1 drop: the day a store has it", when: "today", rule: "drop:2.1:m:stores" }],
    pieces: [],
    board: {
      text: "The week of the Synaxis of the Seventy Apostles. This week: Synaxis of the Seventy Apostles on Monday; Eve of Theophany on Tuesday; Holy Theophany of Our Lord on Wednesday.",
      week: "2027-W01",
      sources: ["calendar"],
      saved: "saved",
    },
    boardError: null,
    tomorrow: [],
  };
}

export function quietFigures(): BriefFigures {
  const span = spanFor(morning(QUIET), false);
  return {
    span,
    readers: {
      days: [{ day: span.end, visitors: 96, views: 510, signups: 2 }],
      visitors: { now: 96, before: 101 },
      views: { now: 510, before: 540 },
      signups: { now: 2, before: 2 },
    },
    plus: { joined: { now: 0, before: 1 }, trials: 0, renewalOff: 0, left: 0, cardFailed: 0, priorKept: true },
    money: {
      days: [{ day: span.end, ...col(0, 0, 0) }],
      total: col(0, 0, 0),
      prior: col(1999, 0, 0),
      orders: { now: 0, before: 1 },
      subs: "kept",
      subsFrom: "2026-11-01",
      priorKept: true,
    },
    opened: {
      saints: [saint("St. Herman of Alaska", "herman-of-alaska", 9)],
      prayers: [{ label: "Morning prayers", count: 24 }],
      chapters: [{ label: "Matthew 3", count: 11 }],
    },
    community: { replies: 0, answered: [], questions: { count: 0, unanswered: 0, top: [] } },
    misses: { total: 0, top: [] },
    errors: { total: 0, top: [] },
    context: [],
    waiting: { messages: 0, refunds: 0, toPost: 0 },
    week: null,
    tests: null,
  };
}

export const quietToday = (): TodayPart => ({ day: QUIET, needs: [], pieces: [], board: null, boardError: null, tomorrow: [] });

/** A message that came to support: no reader's, and an address that can be nobody's (example.com is kept for this). */
export const SAMPLE_TICKET = {
  ticket: { id: "3f0c1a7e-5d2b-4e8a-9c41-7b6d5e4f3a21", email: "maria@example.com", name: "Maria", subject: "My prayer rope has not arrived" },
  body: "Hello, I ordered a prayer rope two weeks ago and it has not come yet. Could you look where it is?\n\nThank you, and a blessed feast.",
} as const;

/** A store that asks to open: invented, as its owner is. */
export const SAMPLE_STORE = {
  storeName: "Holy Cross Candles",
  slug: "holy-cross-candles",
  sellerEmail: "candles@example.com",
  draftListings: 8,
  publishedListings: 0,
  note: "All photographs are ours. We ship on Tuesdays and Fridays.",
} as const;

export const SAMPLE_GOAL = { level: 4, tier: 4, name: "Halfway", amount: "$750 a week", date: "Monday, May 17" } as const;
