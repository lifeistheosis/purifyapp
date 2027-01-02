// A gift's days are never lost to a store (audit F-53).
//
//   A gift's day is used only on a day that nobody paid for.
//
// A gift and a plan land in one day on the member's row, and a store's next word used to write the gift away: a
// renewal, the renewal turned off, one failed card. Here the row is worked out anew each time from what is kept, and
// never from what it said before. That is the opened gifts (how long, and when opened), every word of the stores (the
// period it speaks of, and whether the plan goes on), and the time that is theirs without either: a free week, Plus for
// life. So a word that comes twice, late or out of order ends the same.
//
//   the plan goes on                  the store's own day and name; the gift waits, whole
//   renewal is off, the card failed   the store's day, and what is left of the gift after it. Of a failed card that is the
//                                     last of the days that the store gives them to mend it (audit F-75)
//   it ended, or was given back       what is left of the gift, from that moment
//
// A given Pro runs at once beside a paid Plus, and waits behind a paid Pro. A given Plus waits behind either, and
// behind a given Pro.
//
// Pure. What it is asked with, who meets it, and what is written: lib/gifts/days.server.ts. The plan, and the made-up
// lives it was tried on: docs/plans/v2.1/desktop/gift-days/.

import { effectsFor } from "@/lib/billing/lifecycleEvents";
import { MOVED_AWAY } from "@/lib/billing/plusEvents";
import { forGood, lastDayOf, ownPlus, type GrantColumns, type HeldPlans } from "@/lib/billing/webhookGrant";
import { storeOfSource } from "@/lib/premium/lifetimeBilling";
import { PLUS_TRIAL_DAYS } from "@/lib/premium/plans";

export type Tier = "plus" | "pro";

/** An opened gift. Every time in this file is in milliseconds. */
export type Gift = { tier: Tier; days: number; at: number };

export type Span = { start: number; end: number };

/** A word of a store about one of a member's plans, as it was kept (public.plus_events). */
export type Word = {
  id: string;
  type: string;
  /** Purify's name for the store (lib/billing/plusSource.ts). A move between two accounts may name none. */
  shop: string | null;
  /** Null for a move, which names no plan. */
  tier: Tier | null;
  product: string | null;
  /** When it happened. */
  at: number;
  /** The period it speaks of. That of a failed card runs to the end of the store's days of grace (plusEventRow). */
  start: number | null;
  end: number | null;
  reason: string | null;
  /** A renewal that is the first payment after a free trial. */
  afterTrial: boolean;
  /** When it reached us. */
  came: number;
};

/** What a store last said of a plan. */
type State = "goes on" | "failed" | "over";

/** One plan in one store, as its newest period stands. */
export type Plan = Span & {
  shop: string;
  tier: Tier;
  state: State;
  /** When a charge for it failed, until one goes through. */
  failedAt: number | null;
  /** The words that speak of it. None for a plan that the row alone knows of. */
  words: ReadonlySet<string>;
};

/** A plan from before the words were kept: `alone` when no word of a store can speak for it. */
export type OlderPlan = Plan & { alone: boolean };

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** How long a renewal may be late before what is left of the gift begins. It is given back if that time was paid for. */
const LATE = 10 * MINUTE;

/** The App Store holds our plans in one group: whoever begins another gives up the one before, and Apple returns the rest. Elsewhere two run side by side (audit F-61). */
const oneAtATime = (shop: string) => shop === "apple";

/** What a word says of its plan. Null leaves what was said: a day moved, or a word that RevenueCat adds later. */
function says(w: Word): State | null {
  switch (w.type) {
    case "INITIAL_PURCHASE":
    case "RENEWAL":
    case "UNCANCELLATION":
    case "PRODUCT_CHANGE":
      // Granted in RevenueCat's own dashboard: it has a last day and never renews.
      return w.shop === "comp" ? "over" : "goes on";
    case "CANCELLATION":
      return w.reason === "BILLING_ERROR" ? "failed" : "over";
    case "BILLING_ISSUE":
      return "failed";
    case "EXPIRATION":
    case "SUBSCRIPTION_PAUSED":
    case "NON_RENEWING_PURCHASE":
    case "TEMPORARY_ENTITLEMENT_GRANT":
      return "over";
    default:
      return null;
  }
}

/**
 * The day that a word gives its plan, or null when it gives none: the cancellation that comes beside a failed card, and
 * what is said in the days of grace about what comes next. They name a day that was over already (audit F-75).
 */
const dayOf = (w: Word) => lastDayOf({ type: w.type, cancel_reason: w.reason, expiration_at_ms: w.end, event_timestamp_ms: w.at });

/** Words that begin something new, so that nobody paid for the time just before it. */
const NEW = new Set(["INITIAL_PURCHASE", "NON_RENEWING_PURCHASE", "TEMPORARY_ENTITLEMENT_GRANT"]);

/** Of words told in one instant, the end is the last. */
const rank = (w: Word) => (w.type === "EXPIRATION" ? 3 : w.type === "CANCELLATION" ? 2 : w.type === "BILLING_ISSUE" ? 1 : 0);
const inTime = (a: Word, b: Word) => a.at - b.at || rank(a) - rank(b);

type Period = Omit<Plan, "tier" | "words"> & {
  /** Null for the moment a plan came here from another account. */
  tier: Tier | null;
  product: string | null;
  /** When it was first told of. */
  told: number;
  fresh: boolean;
  /** A renewal: when the period before it began. */
  renews: number | null;
  /** When the store was told to make another plan of it. */
  changes: number | null;
  /** The word of an older period that ended this one with it. */
  cutBy: string | null;
  words: Set<string>;
};

const period = (shop: string, is: Partial<Period> & Span): Period => ({ shop, tier: null, product: null, told: -Infinity, state: "goes on", failedAt: null, fresh: false, renews: null, changes: null, cutBy: null, words: new Set(), ...is });

/** When the period before a renewal began, at the earliest: a month has 31 days, a year 366. Before a first payment it was the free trial. */
const before = (start: number, end: number, afterTrial: boolean) => {
  const days = afterTrial ? PLUS_TRIAL_DAYS : (end - start) / DAY;
  return start - (days > 27 && days < 31 ? 31 : days > 364 && days < 366 ? 366 : days) * DAY;
};

const inOrder = (a: Span, b: Span) => a.start - b.start || a.end - b.end;

/**
 * The plan that a store was told to make of this one: at once, and then its payment comes just ahead of that word, or from
 * the next payment on, which can be late by the store's days of grace. In the App Store nobody has to be told.
 */
function changedFor(p: Period, real: readonly Period[]): Period | undefined {
  const { changes } = p;
  if (changes === null) return undefined;
  const others = real.filter((q) => q.product !== p.product && q.start > p.start);
  const began = (q: Period, from: number, to: number) => q.start >= from - HOUR && q.start <= to;
  return others.find((q) => began(q, changes, changes + MINUTE)) ?? others.find((q) => q.tier === p.tier && began(q, p.failedAt ?? p.end, p.end + HOUR));
}

/** What began after this period and stands in its place: in the App Store whatever is next, elsewhere the plan it was changed for, or else its own next one. `real`: in order. */
const nextOf = (p: Period, real: readonly Period[]) => (oneAtATime(p.shop) ? real[real.indexOf(p) + 1] : (changedFor(p, real) ?? real.find((q) => q.product === p.product && q.start > p.start)));

/** The periods that one store told of, each as its newest word left it. */
function periodsOf(shop: string, words: readonly Word[]): Period[] {
  const told: Period[] = [];
  /** Since when what this store sells is on this account. */
  let here = -Infinity;
  for (const w of [...words].sort((a, b) => inTime(a, b) || a.came - b.came)) {
    if (w.type === "TRANSFER") {
      // Moved to another account: over here, and it stands to the day it was paid to. Moved here: theirs from now.
      const newest = (p: Period) => !told.some((q) => q.start > p.start && (p.tier === null || oneAtATime(shop) || q.product === p.product));
      if (w.reason === MOVED_AWAY) for (const p of told.filter(newest)) p.state = "over";
      else told.push(period(shop, { start: (here = w.at), end: w.at, fresh: true }));
      continue;
    }
    if (w.tier === null) continue;
    const kind = told.filter((p) => p.tier === w.tier);
    const said = says(w);
    const apply = (p: Period) => {
      p.state = said ?? p.state;
      p.words.add(w.id);
      p.fresh ||= NEW.has(w.type);
      if (w.type === "PRODUCT_CHANGE") p.changes = w.at;
      const card = effectsFor({ type: w.type }).billingIssueAt;
      if (card !== undefined) p.failedAt = card === null ? null : w.at;
    };
    if (w.end === null) {
      const now = kind.findLast((p) => p.start <= w.at);
      if (now) apply(now);
      continue;
    }
    // An end is over at the latest when it is told.
    let last = w.type === "EXPIRATION" ? Math.min(w.end, w.at) : w.end;
    const from = w.start === null ? null : Math.max(w.start, here);
    let p =
      from === null
        ? (kind.find((q) => Math.abs(q.end - last) <= HOUR) ?? kind.findLast((q) => q.start <= w.at && w.at < q.end))
        : kind.find((q) => Math.abs(q.start - from) <= MINUTE);
    if (p && dayOf(w) === null) {
      apply(p);
      continue;
    }
    // The end that follows a failed card names the day that was paid to. They had it until the store said so (dayOn).
    if (p && w.type === "EXPIRATION" && (p.failedAt !== null || w.reason === "BILLING_ERROR")) last = Math.min(w.at, Math.max(last, p.end));
    const ends = kind.map((q) => q.end).filter((is) => is <= last);
    const start = p?.start ?? from ?? Math.min(last, Math.max(here, ends.length ? Math.max(...ends) : w.at));
    const end = Math.max(start, last);
    // The newest word names the end of what it speaks of: it cuts what an older one had promised.
    for (const q of kind) {
      if (q === p || q.end <= end || (q.product && w.product && q.product !== w.product)) continue;
      if (q.start > start + MINUTE && q.start >= end - HOUR) continue;
      q.end = Math.max(q.start, end);
      q.state = said ?? q.state;
      q.cutBy = w.id;
    }
    if (p) p.end = end;
    else told.push((p = period(shop, { tier: w.tier, product: w.product, told: w.at, start, end })));
    apply(p);
    if (w.type === "RENEWAL") p.renews = before(start, end, w.afterTrial);
  }
  return told;
}

/**
 * Since when a plan ran that we first hear of in the middle of its life. It came from another account, and has been
 * theirs since then; or it is a renewal, which is never the first: the period it renews was paid for too.
 *
 * But one who was a member in this store before may come back with a "renewal". So nothing is added once another plan
 * was there in that time and is over, or was of the same kind.
 */
function unTold(p: Period, last: Period | null, real: readonly Period[], moves: readonly Period[]): number | null {
  const move = moves.findLast((m) => m.start <= p.start && (!last || m.start > last.start));
  if (!move && (last || p.renews === null)) return null;
  const since = Math.max(move?.start ?? -Infinity, p.renews ?? -Infinity);
  const another = real.some((q) => q.product !== p.product && q.start < p.start && q.start >= (move?.start ?? -Infinity) && (q.state === "over" || (q.tier === p.tier && q.end > since)));
  return another ? null : since;
}

/** The time that was paid for, and each plan as it stands now. */
export function paidFor(words: readonly Word[], older: OlderPlan | null = null): { paid: (Span & { tier: Tier })[]; plans: Plan[] } {
  const paid: (Span & { tier: Tier })[] = [];
  const plans: Plan[] = [];
  const add = (tier: Tier, start: number, end: number) => void (end > start && paid.push({ tier, start, end }));

  if (older?.alone) {
    add(older.tier, older.start, older.end);
    plans.push(older);
  }
  const shops = new Set(words.flatMap((w) => w.shop ?? []));
  if (older && !older.alone) shops.add(older.shop);

  for (const shop of shops) {
    const told = periodsOf(shop, words.filter((w) => w.shop === shop || w.shop === null));
    if (older && !older.alone && older.shop === shop) told.push(period(shop, { ...older, words: new Set() }));
    told.sort(inOrder);
    const real = told.filter((p) => p.tier !== null);
    const moves = told.filter((p) => p.tier === null);

    // Each plan by itself: the whole of the App Store, and elsewhere each product. There a plan takes the place of
    // another only when the store was told to make the one of the other.
    const lines = oneAtATime(shop) ? [real] : [...Map.groupBy(real, (p) => p.product ?? p.tier).values()];
    for (const p of real) {
      const next = oneAtATime(shop) ? nextOf(p, real) : changedFor(p, real);
      if (!next) continue;
      // A charge that went through at last can be dated back to the day it fell due. Until then they had what the store gave them.
      p.end = Math.max(p.start, Math.min(p.end, p.failedAt === null ? next.start : Math.max(next.start, next.told)));
      if (!oneAtATime(shop)) p.state = "over";
    }

    for (const line of lines) {
      const now = line.at(-1);
      if (!now) continue;
      const tier = now.tier as Tier;
      let last: Period | null = null;
      for (const p of line) {
        // What follows is not new, so the time before it was paid for as well: a word was lost, or a failed card was
        // mended in time. Not when the store had said that the plan was over.
        const since = p.fresh ? null : last && last.state !== "over" ? last.end : unTold(p, last, real, moves);
        if (since !== null) add(p.tier as Tier, since, p.start);
        add(p.tier as Tier, p.start, p.end);
        if (!last || p.end >= last.end) last = p;
      }
      plans.push({ shop, tier, start: now.start, end: now.end, state: now.state, failedAt: now.failedAt, words: new Set(line.flatMap((p) => [...p.words])) });
    }
  }
  return { paid, plans };
}

/** What a member's row should say. */
export type Reckoning = {
  /** What is left of their gifts at this moment, in milliseconds. */
  left: Record<Tier, number>;
  /** Whose last day a gift gave them, rather than a plan. */
  given: Record<Tier, boolean>;
  /** A plan goes on, and what is left waits. */
  waits: boolean;
  plusUntil: number | null;
  proUntil: number | null;
  /** Where the day comes from: a store, "gift", or "comp" for a free week. */
  source: string;
  renews: boolean;
  failedAt: number | null;
  plans: Plan[];
};

export type Known = {
  gifts: readonly Gift[];
  words: readonly Word[];
  /** Time that is theirs without a plan or a gift: a free week, Plus for life. */
  covered?: readonly Span[];
  older?: OlderPlan | null;
};

export function reckon({ gifts, words, covered = [], older = null }: Known, clock: number): Reckoning {
  const { paid, plans } = paidFor(words, older);
  /** A gift can have been opened a moment after `clock` was read. */
  const now = Math.max(clock, ...gifts.map((g) => g.at));
  const pro = paid.filter((p) => p.tier === "pro");
  const any: Span[] = [...paid, ...covered];
  const on = (spans: readonly Span[], t: number) => spans.some((p) => p.start <= t && t < p.end);

  // Walk the days. A given Pro is used where nobody pays for Pro, a given Plus where nothing at all runs.
  const marks = [...new Set([now, ...gifts.map((g) => g.at), ...any.flatMap((p) => [p.start, p.end])])].filter(Number.isFinite).sort((a, b) => a - b);
  const rest = { plus: 0, pro: 0 };
  let left = { ...rest };
  let plusEnds = -Infinity;
  let proEnds = -Infinity;
  marks.forEach((mark, i) => {
    const next = marks[i + 1] ?? Infinity;
    for (const g of gifts) if (g.at === mark) rest[g.tier] += g.days * DAY;
    if (mark === now) left = { ...rest };
    let t = mark;
    if (rest.pro > 0 && !on(pro, t)) {
      const used = Math.min(rest.pro, next - t);
      rest.pro -= used;
      proEnds = t += used;
    }
    if (t < next && rest.plus > 0 && !on(any, t)) {
      const used = Math.min(rest.plus, next - t);
      rest.plus -= used;
      plusEnds = t + used;
    }
  });

  const end = (spans: readonly Span[]) => Math.max(-Infinity, ...spans.map((p) => p.end));
  const runs = (p: Plan) => (p.state === "goes on" ? p.end + LATE : p.end) > now;
  const goesOn = plans.filter((p) => p.state === "goes on" && runs(p));
  const waits = goesOn.length > 0;
  const lastPaid = end(paid);
  const lastGiven = Math.max(plusEnds, proEnds);
  // A Pro that was given back in the second it was bought has no day that was paid for. It is over all the same.
  const endOfPro = end([...pro, ...plans.filter((p) => p.tier === "pro")]);
  const proUntil = goesOn.some((p) => p.tier === "pro") ? endOfPro : Math.max(endOfPro, proEnds);
  const free = covered.filter((p) => p.start <= now);
  const plusUntil = waits ? lastPaid : Math.max(lastPaid, lastGiven, end(free.filter((p) => p.end < Infinity)));

  // One row for all of it: it speaks of the Pro they pay for (audit F-64), or of the plan that runs longest.
  const longest = (some: readonly Plan[]) => some.toSorted((a, b) => b.end - a.end || Number(b.state === "goes on") - Number(a.state === "goes on")).at(0);
  const ahead = plans.filter(runs);
  const top = longest(ahead.filter((p) => p.tier === "pro" && (p.state === "goes on" || p.end > now + DAY))) ?? longest(ahead) ?? longest(plans);
  return {
    left,
    given: { plus: lastGiven > lastPaid, pro: proEnds > end(pro) },
    waits,
    // Plus for good has no last day.
    plusUntil: Number.isFinite(plusUntil) && end(free) < Infinity ? plusUntil : null,
    proUntil: Number.isFinite(proUntil) ? proUntil : null,
    source: top && plusUntil <= lastPaid ? top.shop : plusUntil > lastGiven ? "comp" : "gift",
    renews: !!top && goesOn.includes(top),
    failedAt: top?.failedAt ?? null,
    plans,
  };
}

/** A member's row, with what it says of the renewal. */
export type HeldRow = HeldPlans & { auto_renew: boolean | null; billing_issue_at: string | null };

/** The two days on it. */
export type HeldDays = Pick<HeldRow, "plus_until" | "pro_until">;

const day = (is: string | null | undefined) => (is ? Date.parse(is) : null);

/**
 * What is written on the row that stands there.
 *
 * `word`: the plan that a store's word at hand speaks of. It says that plan's day, an earlier one too. Of the other it
 * says nothing, so a day of Pro that something else gave them is never cut by a word about Plus. Without a word nothing
 * is taken at all: only a later day is written. What the row says beside the days goes with the one of Plus: where that
 * one stays, so does its name, or a gift's day beside a store's name would be taken for an older plan (olderPlan).
 *
 * `others`: the two days as others left them, where this same word has written on the row before. What it gave too much
 * then, knowing less, it takes back.
 *
 * Plus given for good, or for life, stays as it is. Beside it only Pro has a day.
 */
export function columnsFor(r: Reckoning, row: HeldRow, word: Tier | null, clock: number, others: HeldDays = row): Partial<GrantColumns> {
  const good = forGood(row);
  const plusIs = day(row.plus_until);
  const proIs = day(row.pro_until);
  const later = (is: number | null, was: number | null) => (is !== null && (was === null || is > was + MINUTE) ? is : was);
  const plusTo = word ? r.plusUntil : later(r.plusUntil, day(others.plus_until));
  const proTo = word === "pro" ? r.proUntil : later(r.proUntil, day(others.pro_until));
  const plus = !good && plusTo !== null && (word !== null || plusTo !== plusIs);
  const pro = proTo !== null && (word === "pro" || proTo !== proIs);
  if (!word && !plus && !pro) return {};

  const iso = (ms: number) => new Date(ms).toISOString();
  const name = () => {
    if (!good) return r.source;
    // Beside Plus without an end the row names the Pro that runs on top of it, and its own name again after that.
    if (r.proUntil === null || r.proUntil <= clock) return row.plus_source === "lifetime" ? "lifetime" : "legacy";
    return r.source === "gift" || storeOfSource(r.source) ? r.source : row.plus_source;
  };
  const columns: Partial<GrantColumns> = {
    ...(plus ? { plus_until: iso(plusTo) } : {}),
    ...(pro ? { pro_until: iso(proTo) } : {}),
    ...(word || plus || good ? { plus_source: name() ?? "legacy", auto_renew: r.source === "comp" ? null : r.renews, billing_issue_at: r.failedAt === null ? null : iso(r.failedAt) } : {}),
  };
  const same =
    (!plus || plusIs === plusTo) &&
    (!pro || proIs === proTo) &&
    columns.plus_source === row.plus_source &&
    columns.auto_renew === row.auto_renew &&
    day(columns.billing_issue_at) === day(row.billing_issue_at);
  return same ? {} : columns;
}

/**
 * A plan from before the stores' words were kept, or whose name does not say which plan it is: the row alone knows it.
 * It is there while a store is named and no word of that plan was kept, nor of that very day; its first word says the
 * rest.
 *
 * An event about Pro writes one day in both places, so two days that are the same are Pro's (ownPlus). Once they have
 * had a Pro, the store named may be that one's, and the Plus beneath it from somewhere else.
 */
export function olderPlan(row: HeldRow | null, words: readonly Word[]): OlderPlan | null {
  const shop = row?.plus_source ?? "";
  if (!row?.plus_until || forGood(row) || !storeOfSource(shop)) return null;
  const tier: Tier = ownPlus(row) === null ? "pro" : "plus";
  const underPro = tier === "plus" && row.pro_until !== null;
  const end = Date.parse(row.plus_until);
  if (words.some((w) => w.end !== null && ((w.tier === tier && (underPro || w.shop === shop)) || (w.shop === shop && Math.abs(w.end - end) <= MINUTE)))) return null;
  return {
    shop,
    tier,
    start: -Infinity,
    end,
    state: row.auto_renew === false ? "over" : row.billing_issue_at ? "failed" : "goes on",
    failedAt: day(row.billing_issue_at),
    words: new Set(),
    alone: underPro || !oneAtATime(shop),
  };
}

/** The stores' words have been kept since November 10, 2026 (supabase/migrations/20261110002920_plus_events.sql). From here on none is missing. */
const KEPT_SINCE = Date.UTC(2026, 10, 12);

/**
 * Whether a store's word took this gift before the mend counted (`since`). Those stay as they are until the owner has
 * seen who lost one (docs/plans/v2.1/desktop/gift-days/who-lost-one.sql).
 *
 * A word of Pro wrote over a given Plus and a given Pro, a word of Plus over a given Plus alone.
 */
export function takenBefore(gift: Gift, words: readonly Word[], row: HeldPlans | null, since: number): boolean {
  if (gift.at >= since) return false;
  const takes = words.filter((w) => w.end !== null && (gift.tier === "plus" || w.tier === "pro"));
  if (takes.some((w) => w.came > gift.at && w.came < since)) return true;
  // Before the words were kept: every period began with a word of its own, and so did the one before a renewal.
  if (gift.at >= KEPT_SINCE) return false;
  const began = (w: Word) => (w.start === null ? [] : [w.start, ...(w.type === "RENEWAL" && w.end !== null ? [before(w.start, w.end, w.afterTrial)] : [])]);
  if (takes.some((w) => began(w).some((start) => start > gift.at && start < KEPT_SINCE))) return true;
  // And a store named on the row, though no word of that store was kept by then, was named by one that came after.
  const shop = row?.plus_source ?? "";
  const written = day(row?.updated_at) ?? 0;
  if (!row || !storeOfSource(shop) || words.some((w) => w.shop === shop && w.came <= written)) return false;
  return gift.tier === "plus" || (day(row.pro_until) ?? 0) < gift.at + gift.days * DAY - MINUTE;
}

/**
 * What a newer word of the same plan has said already, so that an older one, come late, does not say it again (audit F-62,
 * F-63). The plan that has taken its place since is the same plan here: the word of a change can come behind the payment
 * for the new one, and names the old one's last day, an earlier one or a later (F-79, F-73).
 */
export type Passed = {
  /** A newer word of that plan is there, or a later period. */
  late: boolean;
  /** Its day was said since, and the one that stands is not an earlier one: it is not written again. */
  day: boolean;
  /** Its day was said since, and it names a later one than the one that stands: all of the words are asked. */
  asks: boolean;
  /** Whether the plan renews. */
  renewal: boolean;
  /** Whether a card failed. */
  card: boolean;
  /** Its period: a later one has begun. */
  period: boolean;
};

export const NOT_PASSED: Passed = { late: false, day: false, asks: false, renewal: false, card: false, period: false };

/** `stands`: the last day on their row of the plan it speaks of. */
export function passedBy(word: Word, words: readonly Word[], stands: number | null): Passed {
  const real = periodsOf(word.shop ?? "", words.filter((w) => w.shop === word.shop || w.shop === null)).filter((p) => p.tier !== null).sort(inOrder);
  /** What began since, and stands in the place of the period it speaks of. Not one that it ends as well. */
  const since: Period[] = [];
  const its = real.find((p) => p.words.has(word.id));
  for (let p = its && nextOf(its, real); p; p = nextOf(p, real)) if (p.cutBy !== word.id) since.push(p);
  const ofThose = new Set(since.flatMap((p) => [...p.words]));
  const newer = words.filter((w) => w.id !== word.id && w.shop === word.shop && inTime(w, word) > 0 && (ofThose.has(w.id) || (w.product !== null && w.product === word.product)));
  if (!newer.length && !since.length) return NOT_PASSED;
  const said = newer.map((w) => effectsFor({ type: w.type }));
  const daySaid = since.length > 0 || newer.some((w) => dayOf(w) !== null);
  const earlier = word.end !== null && stands !== null && word.end <= stands;
  return {
    late: true,
    day: daySaid && earlier,
    asks: daySaid && !earlier,
    renewal: said.some((x) => x.autoRenew !== undefined),
    card: said.some((x) => x.billingIssueAt !== undefined),
    period: since.length > 0 || newer.some((w) => w.start !== null && word.start !== null && w.start > word.start + MINUTE),
  };
}
