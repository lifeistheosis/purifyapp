import "server-only";

// A gift's days, read and written (the rule is lib/gifts/days.ts; audit F-53).
//
// The store's webhook asks it at each word about a member's plan (afterWord), and the heartbeat once an hour
// (lookAtGifts). Only three kinds of member meet the rule:
//
//   a gift that they opened has days left, or was the last thing they had
//   two plans of one kind run at once, in two stores (audit F-69)
//   a word came after a newer one of the same plan, and names a later day: a purchase told after its refund (F-62)
//
// Everybody else's row is written by the lines that always wrote it (lib/billing/webhookGrant.ts). Nor does it stand in
// the way of those: what cannot be read or worked out leaves the word to them, and the hourly look puts the gift back.
//
// The word is kept before anything is worked out, and what is kept is read again after the row is written. So of two
// words that come in one instant, one at least has seen both; and whoever gave too much before it had, takes that back.
// A gift is marked as opened before its days are written, so the same holds for one that is opened in that instant: the
// word looks for it once more (openedSince), and the gift box asks whether the word has counted it (holdsGift).

import type { SupabaseClient } from "@supabase/supabase-js";

import { logActivity } from "@/lib/admin/activityLog";
import { planOf } from "@/lib/admin/plusHistory";
import { isTableAbsent } from "@/lib/admin/tableAbsent";
import { plusEventRow, type KeepOutcome, type PlusEventRow, type RcWebhookEvent } from "@/lib/billing/plusEvents";
import { sourceForStore } from "@/lib/billing/plusSource";
import { forGood, writeGrant, type GrantColumns, type Written } from "@/lib/billing/webhookGrant";
import { pageAll, pageAllIn } from "@/lib/supabase/pageAll";

import { columnsFor, NOT_PASSED, olderPlan, passedBy, reckon, takenBefore, type Gift, type HeldDays, type HeldRow, type Known, type Passed, type Reckoning, type Span, type Tier, type Word } from "./days";

/**
 * From when a gift counts. One that a store's word took before this stays as it is, until the owner has seen who lost
 * one: docs/plans/v2.1/desktop/gift-days/who-lost-one.sql has the same moment. Never later than the day this goes live,
 * or a gift that is being kept would be taken for one that was lost.
 */
export const COUNTS_FROM = Date.UTC(2026, 11, 27, 15);

/**
 * The switch, GIFT_DAYS on the website's server. Null when it is off.
 *
 *   not set   on
 *   off       every row is written as before, and a store's word takes a gift's days with it
 *   a day     on, and gifts count from that day (2026-12-01): those lost since come back by themselves
 */
export function countsFrom(says: string | undefined = process.env.GIFT_DAYS): number | null {
  const is = says?.trim().toLowerCase();
  if (!is) return COUNTS_FROM;
  if (["off", "0", "no", "false"].includes(is)) return null;
  const day = /^\d{4}-\d\d-\d\d/.test(is) ? Date.parse(is) : NaN;
  if (Number.isFinite(day)) return Math.min(day, COUNTS_FROM);
  console.warn("[gifts] GIFT_DAYS is neither off nor a day, so it is taken as not set: gifts keep their days");
  return COUNTS_FROM;
}

/** Products whose name says neither Plus nor Pro, or both: which it is. None is known. */
const NAMED: Record<string, Tier> = {};

const planNamed = (product: string): Tier | null => {
  const plan = planOf(product);
  return plan ? (plan === "box" ? "pro" : "plus") : (NAMED[product] ?? null);
};

type GiftRow = { id: string; tier: Tier; days: number; claimed_at: string | null };
type EventRow = Pick<PlusEventRow, "event_id" | "type" | "store" | "environment" | "product_id" | "trial_conversion" | "reason" | "event_at" | "purchased_at" | "expires_at"> & { created_at: string };
type WeekRow = { kind: "running" | "kept" | "added"; days: number; starts_at: string | null; ends_at: string | null; settled_at: string | null };
type LifeRow = { paid_at: string; refunded_at: string | null };

/** All that is kept of one member. */
type Member = { row: HeldRow | null; gifts: GiftRow[]; events: EventRow[]; weeks: WeekRow[]; life: LifeRow[] };

/** Every member asked for, in one reading. Throws when anything cannot be read. */
async function read(admin: SupabaseClient, ids: readonly string[]): Promise<Map<string, Member>> {
  type Of<T> = T & { user_id: string };
  const all = <T>(table: string, columns: string, ...order: string[]) =>
    pageAllIn<Of<T>>(ids, (some, from, to) => {
      let query = admin.from(table).select(`user_id, ${columns}`).in("user_id", some);
      for (const by of order) query = query.order(by);
      return query.range(from, to).returns<Of<T>[]>();
    });
  /** Two tables that came later: until one is there, nobody has anything in it. */
  const ifThere = <T>(rows: Promise<T[]>) =>
    rows.catch((e: Error) => {
      if (isTableAbsent(e.cause as { code?: string; message?: string })) return [];
      throw e;
    });
  const [rows, gifts, events, weeks, life] = await Promise.all([
    all<HeldRow>("entitlements", "plus_until, plus_source, pro_until, updated_at, auto_renew, billing_issue_at", "user_id"),
    all<GiftRow>("gifts", "id, tier, days, claimed_at", "id"),
    all<EventRow>("plus_events", "event_id, type, store, environment, product_id, trial_conversion, reason, event_at, purchased_at, expires_at, created_at", "event_at", "id"),
    ifThere(all<WeekRow>("plus_weeks", "kind, days, starts_at, ends_at, settled_at", "offer", "user_id")),
    ifThere(all<LifeRow>("plus_lifetime", "paid_at, refunded_at", "user_id")),
  ]);
  const members = new Map(ids.map((id): [string, Member] => [id, { row: null, gifts: [], events: [], weeks: [], life: [] }]));
  for (const row of rows) (members.get(row.user_id) as Member).row = row;
  for (const x of gifts) members.get(x.user_id)?.gifts.push(x);
  for (const x of events) members.get(x.user_id)?.events.push(x);
  for (const x of weeks) members.get(x.user_id)?.weeks.push(x);
  for (const x of life) members.get(x.user_id)?.life.push(x);
  return members;
}

const ms = (is: string) => Date.parse(is);
const orNull = (is: string | null) => (is ? ms(is) : null);

const wordOf = (e: EventRow, tier: Tier | null): Word => ({
  id: e.event_id,
  type: e.type,
  shop: e.type === "TRANSFER" && !e.store ? null : sourceForStore(e.store ?? undefined, e.environment ?? undefined),
  tier,
  product: e.product_id,
  at: ms(e.event_at),
  start: orNull(e.purchased_at),
  end: orNull(e.expires_at),
  reason: e.reason,
  afterTrial: e.trial_conversion === true,
  came: ms(e.created_at),
});

/** The word at hand, and which plan it is about: the event says so, where a kept word has only the product's name. */
type AtHand = { row: EventRow; tier: Tier };

/** What the stores have said of a member's plans. `unnamed`: of one of them nobody can say which plan it is. */
function wordsOf(events: readonly EventRow[], atHand: AtHand | null): { words: Word[]; unnamed: boolean } {
  let unnamed = false;
  const kept = events.find((e) => e.event_id === atHand?.row.event_id);
  const rows = atHand && !kept ? [...events, atHand.row] : events;
  const words = rows.flatMap((e) => {
    if (e.type === "TRANSFER") return [wordOf(e, null)];
    if (e.event_id !== atHand?.row.event_id && !e.product_id) return [];
    const tier = atHand && e.product_id === atHand.row.product_id ? atHand.tier : planNamed(e.product_id ?? "");
    if (tier) return [wordOf(e, tier)];
    unnamed = true;
    return [];
  });
  return { words, unnamed };
}

/** What the rule is asked with. `first`: their row as it stood before the rule wrote on it. */
function knownOf(m: Member, words: readonly Word[], first: HeldRow | null, since: number): Known {
  const counted = (all: Gift[]) => all.filter((g) => !takenBefore(g, words, first, since));
  const gifts = counted(m.gifts.flatMap((g) => (g.claimed_at ? [{ tier: g.tier, days: g.days, at: ms(g.claimed_at) }] : [])));
  // A free week that was put on the end of a gift is so many days more of it.
  const added = gifts.length ? counted(m.weeks.flatMap((w) => (w.kind === "added" && w.starts_at ? [{ tier: "plus" as const, days: w.days, at: ms(w.starts_at) }] : []))) : [];
  const weeks = m.weeks.flatMap((w): Span[] => (w.kind !== "added" && w.starts_at && w.ends_at ? [{ start: ms(w.starts_at), end: Math.min(ms(w.ends_at), orNull(w.settled_at) ?? Infinity) }] : []));
  const life: Span[] = first && forGood(first) ? [{ start: -Infinity, end: Infinity }] : m.life.map((l) => ({ start: ms(l.paid_at), end: orNull(l.refunded_at) ?? Infinity }));
  return { gifts: [...gifts, ...added], words, covered: [...weeks, ...life], older: olderPlan(first, words) };
}

const daysLeft = (r: Reckoning) => r.left.plus + r.left.pro > 0;

/** Another plan of the kind the word speaks of still runs: another store's, or another product's. */
const twoOfAKind = (r: Reckoning, word: Word, now: Date) => r.plans.some((p) => p.tier === word.tier && p.end > now.getTime() && !p.words.has(word.id));

/** What a newer word has said already of what the word at hand says. `first`: their row as it stood before it. */
const passedAt = (word: Word | undefined, words: readonly Word[], first: HeldRow | null): Passed =>
  word ? passedBy(word, words, orNull((word.tier === "pro" ? first?.pro_until : first?.plus_until) ?? null)) : NOT_PASSED;

const sameRow = (a: HeldRow | null, b: { plus_until: string | null; pro_until: string | null; plus_source: string | null }) =>
  orNull(a?.plus_until ?? null) === orNull(b.plus_until) && orNull(a?.pro_until ?? null) === orNull(b.pro_until) && (a?.plus_source ?? null) === b.plus_source;

type Settled = {
  /** What was read last, or null when it could not be. */
  known: { member: Member; words: Word[]; first: HeldRow | null } | null;
  /** Null when the rule had nothing to say, and wrote nothing. */
  written: Written | null;
};

/** How often what comes in meanwhile is taken in before it is left to the next word, or to the look. */
const TURNS = 5;

/**
 * Work a member's days out, write them, and read once more: as long as another word or a gift came in between, again.
 * Without a word at hand it only ever adds, and only what is left of a gift.
 */
async function settle(admin: SupabaseClient, userId: string, atHand: AtHand | null, since: number, now: Date): Promise<Settled> {
  let known: Settled["known"] = null;
  let written: Settled["written"] = null;
  let seen = "";
  /** What was written here last, and the two days as others had left them then. */
  let wrote: Partial<GrantColumns> = {};
  let was: HeldDays = { plus_until: null, pro_until: null };
  for (let turn = 0; turn < TURNS; turn += 1) {
    let member: Member;
    try {
      member = (await read(admin, [userId])).get(userId) as Member;
    } catch (e) {
      console.warn(`[gifts] what is kept of ${userId} could not be read, so ${written ? "it was not looked at twice" : "a gift of theirs waits for the next look"}: ${(e as Error).message}`);
      return { known, written };
    }
    const first: HeldRow | null = known ? known.first : member.row;
    const leftBy = (day: keyof HeldDays) => {
      const is = member.row?.[day] ?? null;
      return wrote[day] && is && ms(wrote[day]) === ms(is) ? was[day] : is;
    };
    const others: HeldDays = { plus_until: leftBy("plus_until"), pro_until: leftBy("pro_until") };
    const { words, unnamed } = wordsOf(member.events, atHand);
    known = { member, words, first };
    const news = [...member.events.map((e) => e.event_id), ...member.gifts.flatMap((g) => (g.claimed_at ? [g.id] : []))].join();
    if (written && news === seen) break;

    const facts = knownOf(member, words, first, since);
    if (unnamed && facts.gifts.length) {
      console.error(`[gifts] a product of ${userId} is named neither Plus nor Pro, so their gift's days are not kept (NAMED, lib/gifts/days.server.ts)`);
      break;
    }
    const r = reckon(facts, now.getTime());
    const word = words.find((w) => w.id === atHand?.row.event_id);
    const passed = passedAt(word, words, first);
    // Used up or not: a word about Pro writes both days, one about Plus its own.
    const given = daysLeft(r) || (!!word && (r.given.plus || (word.tier === "pro" && r.given.pro)));
    const met = given || (!!word && twoOfAKind(r, word, now)) || passed.asks;
    if (!met && !written) break;

    // Written only over the row that it was worked out from. If a store wrote in between, its word is there to be read.
    let columns: Partial<GrantColumns> = {};
    let moved = false;
    const w = await writeGrant(admin, userId, (row) => {
      moved = !sameRow(member.row, row);
      return (columns = moved ? {} : columnsFor(r, { ...row, auto_renew: member.row?.auto_renew ?? null, billing_issue_at: member.row?.billing_issue_at ?? null }, atHand?.tier ?? null, now.getTime(), others));
    });
    if (w.error !== null) return { known, written: w };
    if (moved) continue;
    seen = news;
    wrote = { ...wrote, ...columns };
    was = others;
    written = { ...w, before: written ? written.before : w.before };
    if (Object.keys(columns).length) {
      const days = (left: number) => Math.round(left / 86_400) / 1000;
      void logActivity({
        actorEmail: "billing",
        action: "gift.days",
        entityType: "entitlements",
        entityId: userId,
        detail: { word: atHand?.row.type ?? null, was: w.before, is: columns, waits: r.waits, left: { plus: days(r.left.plus), pro: days(r.left.pro) } },
      });
    }
  }
  return { known, written };
}

export type AfterWord = {
  /** Their row, written by the rule. Null: it is written as ever. */
  written: Written | null;
  /** What a newer word of that plan has said already. */
  passed: Passed;
  /** The word was not kept, and a gift's days depend on it: the store has to send it again. */
  again: boolean;
  /** For a row that the rule wrote: the stores whose Plus is among the kept words. */
  plusIn: ReadonlySet<string> | null;
  /** The opened gifts that it was worked out with. Null: nothing was. */
  opened: ReadonlySet<string> | null;
};

/** A store's word about a member's plan has come, and `kept` says whether it was kept. */
export async function afterWord(admin: SupabaseClient, userId: string, event: RcWebhookEvent & { entitlement_ids?: string[] | null }, kept: KeepOutcome, since: number, now: Date = new Date()): Promise<AfterWord> {
  const asEver: AfterWord = { written: null, passed: NOT_PASSED, again: false, plusIn: null, opened: null };
  const row = kept === "kept" || kept === "failed" ? plusEventRow(event, now.getTime()) : null;
  if (!row) return asEver;
  const tier: Tier = (event.entitlement_ids ?? []).includes("pro") ? "pro" : "plus";
  const { known, written } = await settle(admin, userId, { row: { ...row, created_at: now.toISOString() }, tier }, since, now);
  if (!known) return asEver;

  const { member, words, first } = known;
  const held = member.row;
  const passed = passedAt(words.find((w) => w.id === row.event_id), words, first);
  const opened = new Set(member.gifts.flatMap((g) => (g.claimed_at ? [g.id] : [])));
  if (written) {
    return { written, passed, again: kept === "failed" && opened.size > 0, plusIn: new Set(words.flatMap((w) => (w.tier === "plus" && w.shop ? [w.shop] : []))), opened };
  }
  // Plus that was given for good has no last day, and a store's word about Plus names none.
  if (tier === "plus" && held && forGood(held)) return { ...asEver, passed, opened, written: { row: held, before: held, error: null } };
  return { ...asEver, passed, opened };
}

/**
 * Their row was written as ever. Was a gift opened meanwhile, one that is not in `opened`? What was written may have
 * taken its days, and the word is worked out once more.
 */
export async function openedSince(admin: SupabaseClient, userId: string, opened: ReadonlySet<string>): Promise<boolean> {
  const { data, error } = await admin.from("gifts").select("id").eq("user_id", userId).not("claimed_at", "is", null).returns<{ id: string }[]>();
  if (error) console.warn(`[gifts] whether ${userId} opened a gift in that moment could not be read, so it waits for the next look: ${error.message}`);
  return !error && data.some((g) => !opened.has(g.id));
}

/**
 * Whether the row of somebody who opens a gift holds its days already. Whoever works a row out counts every gift that is
 * marked, and this one was, a moment ago. `before`: their row ahead of that. `row`: as it stands now, and it has changed.
 *
 * It does, where it says what is theirs with this gift, and without it they would have less. Anything else was written
 * by somebody who did not count it, or the gift waits for a plan to end: then its days go on top, as ever. So they do
 * where nothing can be read, and a gift is never less than all of its days.
 */
export async function holdsGift(admin: SupabaseClient, userId: string, giftId: string, before: HeldRow | null, row: HeldDays): Promise<boolean> {
  const since = countsFrom();
  if (since === null) return false;
  try {
    const member = (await read(admin, [userId])).get(userId) as Member;
    const { words, unnamed } = wordsOf(member.events, null);
    const gift = member.gifts.find((g) => g.id === giftId);
    if (!gift || unnamed) return false;
    const lastDay = (gifts: GiftRow[]) => reckon(knownOf({ ...member, gifts }, words, before, since), Date.now())[gift.tier === "pro" ? "proUntil" : "plusUntil"];
    const held = lastDay(member.gifts);
    const is = orNull(row[gift.tier === "pro" ? "pro_until" : "plus_until"]);
    return held !== null && is !== null && Math.abs(is - held) < 60_000 && held !== lastDay(member.gifts.filter((g) => g !== gift));
  } catch (e) {
    console.warn(`[gifts] whether gift ${giftId} of ${userId} is counted already could not be read, so its days are added: ${(e as Error).message}`);
    return false;
  }
}

/** A Plus that he gave by hand still runs. No store knows of it, so the look leaves it alone. A free week has the same name, and its own last day. */
const givenByHand = (m: Member, now: Date) =>
  m.row?.plus_source === "comp" && !!m.row.plus_until && ms(m.row.plus_until) > now.getTime() && !m.weeks.some((w) => w.ends_at && ms(w.ends_at) === ms(m.row?.plus_until as string));

const PLAN_IS_OVER = 3 * 86_400_000;

/** A gift that is being opened at this moment: its own claim writes the days (app/api/gifts/claim), and both would be twice. */
const isBeingOpened = (m: Member, now: Date) => m.gifts.some((g) => g.claimed_at && ms(g.claimed_at) > now.getTime() - 120_000);

export type GiftsLook = { ran: boolean; looked?: number; added?: number; woken?: number; failed?: number };

/**
 * Once an hour, and before the day's emails: members with an opened gift whose row holds less than is theirs. A plan
 * that ended without a word, a gift that was opened and never written (audit F-54), one that a word took while nothing
 * could be read. And the free week of a member whose plan ended first waits for a write to begin (keep_plus_week), and
 * once their gift is used up nobody else writes.
 */
export async function lookAtGifts(admin: SupabaseClient, now: Date = new Date()): Promise<GiftsLook> {
  const since = countsFrom();
  if (since === null) return { ran: false };
  const opened = await openedBy(admin);
  const members = await read(admin, opened);
  const report = { ran: true, looked: members.size, added: 0, woken: 0, failed: 0 };
  for (const [userId, member] of members) {
    if (givenByHand(member, now) || isBeingOpened(member, now)) continue;
    const { words, unnamed } = wordsOf(member.events, null);
    const facts = knownOf(member, words, member.row, since);
    if (unnamed || !facts.gifts.length) continue;
    const r = reckon(facts, now.getTime());
    const row = member.row ?? { plus_until: null, plus_source: null, pro_until: null, updated_at: null, auto_renew: null, billing_issue_at: null };
    try {
      if (daysLeft(r)) {
        if (!Object.keys(columnsFor(r, row, null, now.getTime())).length) continue;
        const { written } = await settle(admin, userId, null, since, now);
        if (written?.error) throw new Error(written.error);
        if (written) report.added += 1;
      } else if (row.plus_until && isOver(member, r, now)) {
        const w = await writeGrant(admin, userId, (is) => (sameRow(member.row, is) ? { plus_until: is.plus_until as string } : {}));
        if (w.error !== null) throw new Error(w.error);
        report.woken += 1;
      }
    } catch (e) {
      report.failed += 1;
      console.warn(`[gifts] the days of ${userId} could not be put right in this look: ${(e as Error).message}`);
    }
  }
  return report;
}

/** A free week of theirs waits, their gift is used up, and no plan of theirs may still go on. */
const isOver = (m: Member, r: Reckoning, now: Date) =>
  m.weeks.some((w) => w.kind === "kept" && !w.starts_at && !w.settled_at) &&
  [m.row?.plus_until, m.row?.pro_until].every((day) => !day || ms(day) <= now.getTime()) &&
  r.plans.every((p) => p.state === "over" || p.end < now.getTime() - PLAN_IS_OVER);

/** Everybody who has opened a gift. */
async function openedBy(admin: SupabaseClient): Promise<string[]> {
  const rows = await pageAll<{ user_id: string }>((from, to) => admin.from("gifts").select("user_id").not("claimed_at", "is", null).order("id").range(from, to));
  return [...new Set(rows.map((g) => g.user_id))];
}
