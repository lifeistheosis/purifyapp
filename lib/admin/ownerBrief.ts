import type { TestLine } from "@/lib/ab/briefLines";
import { keptCents, type RefundsByOrder } from "@/lib/shop/partialRefunds";

import type { TodayPart } from "./briefToday";
import { landedAt, type MoneyOrder } from "./money";
import type { MoneyColumn } from "./moneyChart";
import { inSentence, needWords, type Need } from "./needWords";
import { afterStoreCents, counts, planOf, utcDay, type PlusFact } from "./plusHistory";
import { usd, type WeekFigures } from "./weekly";

/**
 * The owner's brief: one email a day, made for the owner
 * (docs/plans/owner-desk.md section 3; his word, 2026-11-12 about 21:51 UTC:
 * "I want you to show me performance this week, right? How did today's
 * performance go? I want you to reoccurringly send me those emails. So I
 * don't have to always check the admin panel all the time ... I don't just
 * want the same reoccurring spam email that gets sent to me"; and his yes of
 * 2026-11-13, "and yes ok for the owners brief").
 *
 * It replaces the morning board email (lib/admin/plannerDigest.ts) and the
 * Monday letter (lib/admin/weeklyLetter.ts): one email a day at most. Today
 * comes first, because the Hold is the one thing in it with a clock on it:
 * what needs his hand or his word, and what goes out today. Then yesterday on
 * one screen, or on the weekly day the week against the one before, with a
 * chart for each area, what worked and what did not, and the three things
 * worth his attention. After a release, an EIKON Box drop or a sale, it opens
 * with how that went.
 *
 * THE RULES, from the plan:
 *   - no reader's name or address, ever. Nothing here takes one: the reads
 *     (lib/admin/briefFigures.ts) select counts, paths, and the titles and
 *     search words readers made public, and a line that holds an address, a
 *     phone number, a link or a handle is dropped (scrubLine);
 *   - a figure that could not be read says "not read", and one from before
 *     its table kept anything says "not kept yet": never 0;
 *   - figures are read when the email is made and go only into the email,
 *     never into the repository.
 *
 * Here are the brief's figures and its words: what each shape holds, how a
 * figure stands beside the one before it, what is worth his attention, what
 * the subject says. The letter itself is drawn in lib/admin/briefEmail.ts.
 *
 * Pure: figures in, words out.
 */

// ── Shapes ──────────────────────────────────────────────────────────────

export type Miss = "not read" | "not kept yet";
export type Got<T> = T | Miss;
export const isMiss = (x: unknown): x is Miss => x === "not read" || x === "not kept yet";

/** A figure for the span and for the span it is held against. */
export type Pair = { now: number; before: number };

/** The UTC days the brief reports, as every day in the admin is a UTC day (lib/admin/dayWindow.ts). */
export type BriefSpan = {
  kind: "day" | "week";
  /** First and last day, inclusive, YYYY-MM-DD. */
  start: string;
  end: string;
  /** What it is held against: the same weekday a week before (a day), or the seven days before (a week). */
  priorStart: string;
  priorEnd: string;
  /** Its days, oldest first. */
  days: string[];
  /** "Thursday, November 12"; "November 6 to 12". */
  label: string;
  /** "the same day last week"; "the week before". */
  against: string;
};

const DAY_MS = 86_400_000;
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const longDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
/** "January 3". */
export const monthDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

/** Yesterday (UTC) for the daily brief; the seven days ending yesterday for the weekly one. */
export function spanFor(now: Date, weekly: boolean): BriefSpan {
  const today = now.toISOString().slice(0, 10);
  const end = addDays(today, -1);
  if (!weekly) {
    return {
      kind: "day",
      start: end,
      end,
      priorStart: addDays(end, -7),
      priorEnd: addDays(end, -7),
      days: [end],
      label: longDay(end),
      against: "the same day last week",
    };
  }
  const start = addDays(end, -6);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return {
    kind: "week",
    start,
    end,
    priorStart: addDays(start, -7),
    priorEnd: addDays(start, -1),
    days: Array.from({ length: 7 }, (_, i) => addDays(start, i)),
    label: `${monthDay(start)} to ${sameMonth ? Number(end.slice(8, 10)) : monthDay(end)}`,
    against: "the week before",
  };
}

export type DayReaders = { day: string; visitors: number; views: number; signups: number };
export type Readers = { days: DayReaders[]; visitors: Pair; views: Pair; signups: Pair };

/** Plus as members moved: joined (a paid start, or a trial that turned paid), trials begun, renewals turned off, plans that ended. */
export type PlusMoves = {
  joined: Pair;
  trials: number;
  renewalOff: number;
  left: number;
  cardFailed: number;
  /** Whether events were kept through the span it is held against; if not, no comparison is said. */
  priorKept: boolean;
};

export type MoneyDay = MoneyColumn & { day: string };
export type Money = {
  days: MoneyDay[];
  total: MoneyColumn;
  prior: MoneyColumn;
  /** Paid shop orders in the span and before it. */
  orders: Pair;
  /** Whether subscription money is in it: kept events from `subsFrom` on, or none kept yet, or not readable. */
  subs: "kept" | Miss;
  subsFrom: string | null;
  /** Whether subscriptions were kept through the span it is held against; if not, the money is not compared. */
  priorKept: boolean;
};

export type Ranked = {
  label: string;
  count: number;
  /** A saint's own picture, where it may be shown in an email (lib/email/saintCard.ts). */
  picture?: string | null;
  /** Said under the name: where an error was seen. */
  under?: string;
};
export type Opened = { saints: Ranked[]; prayers: Ranked[]; chapters: Ranked[] };
export type Community = {
  replies: number;
  answered: Ranked[];
  /** Ask a Priest: how many were asked, how many have no answer yet, and the most answered. */
  questions: { count: number; unanswered: number; top: Ranked[] };
};
export type Misses = { total: number; top: Ranked[] };
export type Errors = { total: number; top: Ranked[] };

/** Something that happened in the span the brief opens with: a release, an EIKON Box drop, a sale. */
export type ContextEvent = { kind: "release" | "eikon" | "sale"; day: string; line: string };

export type Waiting = { messages: number | null; refunds: number | null; toPost: number | null };

export type BriefFigures = {
  span: BriefSpan;
  readers: Got<Readers>;
  plus: Got<PlusMoves>;
  money: Got<Money>;
  opened: Got<Opened>;
  community: Got<Community>;
  misses: Got<Misses>;
  errors: Got<Errors>;
  context: ContextEvent[];
  waiting: Waiting;
  /** On the weekly brief, the Monday letter's own reads (lib/admin/weeklyLetter.ts): Plus from RevenueCat, the locks. */
  week: WeekFigures | null;
  /** On the weekly brief, each test's answer for the week (lib/ab/briefLines.ts); null on a day's brief. */
  tests: Got<TestLine[]> | null;
};

// ── Money, by the chart's own rules ────────────────────────────────────

const emptyColumn = (): MoneyColumn => ({ shop: 0, plus: 0, box: 0, unnamed: 0, refunds: 0 });

/**
 * Each day's money by source, by Money's chart's own rules
 * (lib/admin/moneyChart.ts): the shop as paid on the day it landed, its
 * refunds on the order's own day; a subscription after the store's cut, Plus
 * or the EIKON Box membership by product, a plan neither names apart, and
 * a subscription refund on the day it was sent. Days not in `days` are left out.
 */
export function moneyDays(opts: {
  orders: readonly MoneyOrder[];
  refunds: RefundsByOrder | null;
  plus: readonly PlusFact[];
  days: readonly string[];
}): MoneyDay[] {
  const at = new Map(opts.days.map((d) => [d, emptyColumn()]));
  for (const o of opts.orders) {
    if (o.payment_status !== "paid" && o.payment_status !== "refunded") continue;
    const col = at.get(utcDay(landedAt(o)));
    if (!col) continue;
    const paid = Math.max(0, o.total_cents ?? 0);
    col.shop += paid;
    col.refunds += paid - keptCents(o, opts.refunds);
  }
  for (const f of opts.plus) {
    if (!counts(f)) continue;
    const cents = afterStoreCents(f);
    if (cents === 0) continue;
    const col = at.get(utcDay(f.event_at));
    if (!col) continue;
    if (cents < 0) col.refunds += -cents;
    else col[planOf(f.product_id) ?? "unnamed"] += cents;
  }
  return opts.days.map((day) => ({ day, ...(at.get(day) as MoneyColumn) }));
}

export function sumColumns(cols: readonly MoneyColumn[]): MoneyColumn {
  return cols.reduce(
    (t, c) => ({ shop: t.shop + c.shop, plus: t.plus + c.plus, box: t.box + c.box, unnamed: t.unnamed + c.unnamed, refunds: t.refunds + c.refunds }),
    emptyColumn(),
  );
}

/** All that came in, before anything was given back. */
export const cameIn = (c: MoneyColumn) => c.shop + c.plus + c.box + c.unnamed;

// ── Words ──────────────────────────────────────────────────────────────

const n = (v: number) => v.toLocaleString("en-US");

/**
 * What a figure did beside the one before it: "Up 12%", "Down 7%", "The same", "Up from none". What it is held
 * against is said once, under the figures.
 */
export function moved(p: Pair): string {
  if (p.now === p.before) return "The same";
  if (p.before === 0) return "Up from none";
  const pct = Math.round(((p.now - p.before) / p.before) * 100);
  if (pct === 0) return p.now > p.before ? "A little up" : "A little down";
  return `${pct > 0 ? "Up" : "Down"} ${Math.abs(pct)}%`;
}

/** "1 order", "2 orders". */
export const plural = (count: number, one: string, many: string) => `${n(count)} ${count === 1 ? one : many}`;

/** "$1,204.50": always with its cents, so that a column of amounts reads as one. */
export const cents = (c: number) => `${c < 0 ? "-" : ""}$${(Math.abs(c) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * A line a reader wrote (a thread's title, a search), as the brief may show
 * it: one line, cut to `max`, or null when it holds an address, a phone
 * number, a link or a handle, so that no reader's name or address reaches it.
 */
export function scrubLine(s: string | null | undefined, max = 80): string | null {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(t)) return null;
  if (/\+?\d[\d\s().-]{6,}\d/.test(t)) return null;
  if (/https?:\/\/|www\.|\.(com|net|org|io)\b/i.test(t)) return null;
  if (/(^|\s)@[\w.]+/.test(t)) return null;
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

// ── What it says on its own ────────────────────────────────────────────

/** A figure of the span, and what it did beside the one before it. */
export type Figure = { name: string; value: string; moved: string; pair: Pair };

/** The figures that can be held against the span before: readers, the shop, money, and Plus where its events were kept. */
function figuresHeld(f: BriefFigures): Figure[] {
  const out: Figure[] = [];
  const add = (name: string, pair: Pair, money = false) => out.push({ name, value: money ? cents(pair.now) : n(pair.now), moved: moved(pair), pair });
  if (!isMiss(f.readers)) {
    add("Visitors", f.readers.visitors);
    add("New accounts", f.readers.signups);
  }
  if (!isMiss(f.money)) {
    add("Shop orders", f.money.orders);
    // Before subscriptions were kept, the money is not compared whole: only the shop's.
    if (f.money.priorKept) add("Money in", { now: cameIn(f.money.total), before: cameIn(f.money.prior) }, true);
    else add("Shop money", { now: f.money.total.shop, before: f.money.prior.shop }, true);
  }
  if (!isMiss(f.plus) && f.plus.priorKept) add("Plus members joined", f.plus.joined);
  return out;
}

/** What went up, what went down and what stood, the largest move first. */
export function workedAndNot(f: BriefFigures): { worked: Figure[]; not: Figure[]; same: Figure[] } {
  const size = ({ pair: p }: Figure) => (p.before === 0 ? Infinity : Math.abs(p.now - p.before) / p.before);
  const held = figuresHeld(f).sort((x, y) => size(y) - size(x));
  return {
    worked: held.filter((x) => x.pair.now > x.pair.before),
    not: held.filter((x) => x.pair.now < x.pair.before),
    same: held.filter((x) => x.pair.now === x.pair.before),
  };
}

/** Something worth his attention: what it is, what is so, and the page of his panel it belongs to. */
export type Notice = { name: string; line: string; tab: "onboarding" | "community" | "content" | "health" | "subscriptions" };

/**
 * The three things worth his attention on the weekly brief, the most pressing
 * first. What waits on him in the panel is not repeated here: it is in "Needs
 * you" on every brief. What rose and what fell is not either: the letter says
 * it in the two groups that follow. Only what no figure asks by itself: a test
 * that has its answer, a question nobody has answered, what readers could not
 * find, what broke, members leaving faster than they join.
 */
export function attention(f: BriefFigures): Notice[] {
  const out: Notice[] = [];
  if (f.tests && !isMiss(f.tests)) {
    for (const t of f.tests.filter((x) => x.needsHim)) {
      out.push({
        name: `The test “${t.id}”`,
        line: t.word === "Stop" ? "Ended on its last day with no answer" : `Its answer: ${t.word}. Making it permanent is your word`,
        tab: "onboarding",
      });
    }
  }
  if (!isMiss(f.community) && f.community.questions.unanswered > 0) {
    const u = f.community.questions.unanswered;
    out.push({ name: "Ask a Priest", line: u === 1 ? "A question has no answer yet" : `${n(u)} questions have no answer yet`, tab: "community" });
  }
  if (!isMiss(f.misses) && f.misses.top[0] && f.misses.top[0].count >= 3) {
    out.push({ name: `“${f.misses.top[0].label}”`, line: `Searched for ${n(f.misses.top[0].count)} times and not found`, tab: "content" });
  }
  if (!isMiss(f.errors) && f.errors.total > 0 && f.errors.top[0]) {
    const top = f.errors.top[0];
    out.push({
      name: f.errors.total === 1 ? "An error" : `${n(f.errors.total)} errors`,
      line: `${top.under ? `${top.under}: ` : ""}${top.label}${top.count < f.errors.total ? ` (${n(top.count)} times)` : ""}`,
      tab: "health",
    });
  }
  if (!isMiss(f.plus) && f.plus.renewalOff > f.plus.joined.now) {
    out.push({ name: "Purify Plus", line: `More turned renewal off (${n(f.plus.renewalOff)}) than joined (${n(f.plus.joined.now)})`, tab: "subscriptions" });
  }
  return out.slice(0, 3);
}

/**
 * All that needs him, each with its words and its page: the board's own lines
 * first (a run said once), then what waits in the panel.
 */
export function needsHim(f: Pick<BriefFigures, "waiting">, today: Pick<TodayPart, "needs">): Need[] {
  const out = today.needs.map(needWords);
  const { refunds, messages, toPost } = f.waiting;
  if (refunds) out.push({ name: refunds === 1 ? "A refund request" : `${n(refunds)} refund requests`, line: `${refunds === 1 ? "Waits" : "Wait"} for your decision`, tab: "orders" });
  if (messages) out.push({ name: messages === 1 ? "A message" : `${n(messages)} messages`, line: `${messages === 1 ? "Waits" : "Wait"} for your answer`, tab: "messages" });
  if (toPost) out.push({ name: toPost === 1 ? "A paid order" : `${n(toPost)} paid orders`, line: "Not yet sent", tab: "orders" });
  return out;
}

/** Whether all that could need him was read: his board, and what waits in the panel. If not, "nothing needs you" is not known. */
export const allWaitingRead = (f: Pick<BriefFigures, "waiting">, today: Pick<TodayPart, "boardError">): boolean =>
  !today.boardError && f.waiting.messages !== null && f.waiting.refunds !== null && f.waiting.toPost !== null;

/** A day with nothing to tell: nothing needs him, nothing goes out, and every figure was read and came back empty. */
export function isQuiet(f: BriefFigures, today: TodayPart): boolean {
  if (f.span.kind !== "day") return false;
  if (today.needs.length || today.pieces.length || today.board || today.tomorrow?.length || f.context.length) return false;
  if (!allWaitingRead(f, today) || f.waiting.messages || f.waiting.refunds || f.waiting.toPost) return false;
  if (isMiss(f.money) || cameIn(f.money.total) > 0 || f.money.total.refunds > 0 || f.money.orders.now > 0) return false;
  if (isMiss(f.plus) || f.plus.joined.now || f.plus.trials || f.plus.renewalOff || f.plus.left || f.plus.cardFailed) return false;
  if (isMiss(f.errors) || f.errors.total > 0) return false;
  if (isMiss(f.community) || f.community.replies > 0 || f.community.questions.count > 0) return false;
  return !isMiss(f.readers);
}

// ── The subject ────────────────────────────────────────────────────────

/** The subject: what needs him first, by name, else the day's headline. Never a count of what is late. */
export function briefSubject(f: BriefFigures, today: TodayPart): string {
  const lead = f.span.kind === "week" ? `Your week, ${f.span.label}` : f.span.label.split(",")[0];
  const facts: string[] = [];
  if (!isMiss(f.readers)) {
    facts.push(plural(f.readers.visitors.now, "visitor", "visitors"));
    facts.push(plural(f.readers.signups.now, "new account", "new accounts"));
  }
  if (!isMiss(f.money) && cameIn(f.money.total) > 0) facts.push(`${usd(cameIn(f.money.total))} in`);
  const figures = isQuiet(f, today) ? `${lead}: a quiet day` : facts.length ? `${lead}: ${facts.join(", ")}` : lead;
  const needs = needsHim(f, today);
  if (needs.length) return `Needs you: ${inSentence(needs[0].name)}${needs.length > 1 ? ` and ${needs.length - 1} more` : ""} · ${figures}`;
  const goes = today.pieces.find((p) => p.state === "goes");
  if (goes) return `${goes.name} goes out at ${goes.at} · ${figures}`;
  const first = today.pieces.find((p) => p.state === "first look");
  if (first) return `${first.name} comes to you first at ${first.at} · ${figures}`;
  return figures;
}
