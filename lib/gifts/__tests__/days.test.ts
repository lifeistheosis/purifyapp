// A gift's day is used only on a day that nobody paid for (audit F-53). The rule by itself: each line of its table, and
// then whole made-up lives, held against a truth that is counted hour by hour (madeUpLives.ts).

import { describe, expect, it } from "vitest";

import { MOVED_AWAY, MOVED_HERE } from "@/lib/billing/plusEvents";
import { sourceForStore } from "@/lib/billing/plusSource";
import { dayOn, lastDayOf } from "@/lib/billing/webhookGrant";

import { columnsFor, olderPlan, passedBy, reckon, takenBefore, type Gift, type HeldRow, type Known, type Tier, type Word } from "../days";
import { computeGiftGrant, giftColumns } from "../grant";
import { at, DAY, hourOf, life, MEMBER, post, truth, type Event, type Life } from "./madeUpLives";

const NOBODY: HeldRow = { plus_until: null, plus_source: null, pro_until: null, updated_at: null, auto_renew: null, billing_issue_at: null };

/** An event, as the kept word it becomes. */
function wordOf(event: Event, came: number): Word {
  const moved = event.type === "TRANSFER";
  const time = (x: unknown) => (typeof x === "number" ? x : null);
  return {
    id: event.id,
    type: event.type,
    shop: sourceForStore(event.store),
    tier: moved ? null : (event.entitlement_ids as string[]).includes("pro") ? "pro" : "plus",
    product: moved ? null : String(event.product_id),
    at: event.event_timestamp_ms,
    start: time(event.purchased_at_ms),
    // A failed card is kept with the last of the store's days of grace (plusEventRow).
    end: time(event.type === "BILLING_ISSUE" ? lastDayOf(event) : event.expiration_at_ms),
    reason: moved ? ((event.transferred_to as string[]).includes(MEMBER) ? MOVED_HERE : MOVED_AWAY) : String(event.cancel_reason ?? event.expiration_reason ?? ""),
    afterTrial: event.is_trial_conversion === true,
    came,
  };
}

describe("the table of the plan", () => {
  // Days are counted from day 0. Plus in Google Play, paid for from day 0 to day 30; a gift of 90 days, opened on day 10.
  const day = (n: number) => at(n * DAY);
  let n = 0;
  const word = (type: string, on: number, is: Partial<Word> = {}): Word => ({
    id: `w${(n += 1)}`,
    type,
    shop: "google",
    tier: "plus",
    product: `purify_${is.tier ?? "plus"}_month`,
    at: day(on),
    start: day(0),
    end: day(30),
    reason: null,
    afterTrial: false,
    came: day(on),
    ...is,
  });
  const gift = (is: Partial<Gift> = {}): Gift => ({ tier: "plus", days: 90, at: day(10), ...is });
  const bought = word("INITIAL_PURCHASE", 0);
  const says = (now: number, words: Word[], gifts: Gift[] = [gift()], more: Partial<Known> = {}) => {
    const r = reckon({ gifts, words, ...more }, day(now));
    const on = (ms: number | null) => (ms === null ? null : (ms - day(0)) / 86_400_000);
    return { plus: on(r.plusUntil), pro: on(r.proUntil), name: r.source, renews: r.renews, left: { plus: r.left.plus / 86_400_000, pro: r.left.pro / 86_400_000 }, failed: on(r.failedAt) };
  };

  it("while the plan goes on, the store's own day and name, and the gift waits whole", () => {
    const waits = { left: { plus: 90, pro: 0 }, pro: null, name: "google", renews: true };
    expect(says(10, [bought])).toMatchObject({ ...waits, plus: 30 });
    const renewed = word("RENEWAL", 30, { start: day(30), end: day(60) });
    expect(says(30, [bought, renewed])).toMatchObject({ ...waits, plus: 60 });
    const off = word("CANCELLATION", 40, { start: day(30), end: day(60), reason: "UNSUBSCRIBE" });
    const on = word("UNCANCELLATION", 41, { start: day(30), end: day(60) });
    expect(says(41, [bought, renewed, off, on])).toMatchObject({ ...waits, plus: 60 });
    // A free trial is their own time too.
    expect(says(12, [word("INITIAL_PURCHASE", 12, { start: day(12), end: day(19) })])).toMatchObject({ plus: 19, left: { plus: 88 }, renews: true });
  });

  it("once renewal is off, the card failed or the plan is paused, the store's day and what is left after it", () => {
    const after = { plus: 120, name: "gift", renews: false, left: { plus: 90, pro: 0 } };
    expect(says(20, [bought, word("CANCELLATION", 20, { reason: "UNSUBSCRIBE" })])).toMatchObject(after);
    expect(says(20, [bought, word("SUBSCRIPTION_PAUSED", 20)])).toMatchObject(after);
    const failed = word("BILLING_ISSUE", 30);
    expect(says(30, [bought, failed])).toMatchObject({ ...after, failed: 30 });
    // Mended five days later: those five days were paid for, and the gift has them back.
    expect(says(35, [bought, failed, word("RENEWAL", 35, { start: day(30), end: day(60) })])).toMatchObject({ plus: 60, left: { plus: 90 }, name: "google", renews: true, failed: null });
  });

  it("once it is over, what is left from that moment, and a refund gives back no time", () => {
    const off = word("CANCELLATION", 20, { reason: "UNSUBSCRIBE" });
    expect(says(31, [bought, off, word("EXPIRATION", 30)])).toMatchObject({ plus: 120, left: { plus: 89 }, name: "gift" });
    const refunded = word("CANCELLATION", 20, { reason: "CUSTOMER_SUPPORT" });
    expect(says(20, [bought, refunded, word("EXPIRATION", 20, { end: day(20), reason: "CUSTOMER_SUPPORT" })])).toMatchObject({ plus: 110, left: { plus: 90 }, name: "gift" });
    // Whichever of the two is told first, and whatever day the refund names.
    expect(says(20, [bought, word("EXPIRATION", 20, { reason: "CUSTOMER_SUPPORT" }), refunded])).toMatchObject({ plus: 110 });
    // Given back in the second it was bought, or dated ahead of that: not a day of it was paid for, and the Pro is over all the same.
    for (const end of [day(20), day(19.9999)]) {
      const pro = { tier: "pro" as const, start: day(20), shop: "stripe" };
      expect(says(20.1, [word("INITIAL_PURCHASE", 20, { ...pro, end: day(385) }), word("EXPIRATION", 20, { ...pro, end, reason: "CUSTOMER_SUPPORT" })])).toMatchObject({ plus: 100, pro: 20, name: "gift" });
    }
  });

  it("when a renewal was due and nobody told us, the gift runs, and has those days back if they were paid for", () => {
    expect(says(30.001, [bought])).toMatchObject({ plus: 30, name: "google", renews: true });
    expect(says(31, [bought])).toMatchObject({ plus: 120, left: { plus: 89 }, name: "gift", renews: false });
    expect(says(33, [bought, word("RENEWAL", 30, { start: day(30), end: day(60) })])).toMatchObject({ plus: 60, left: { plus: 90 } });
  });

  it("a given Pro runs at once beside a paid Plus, and waits behind a paid Pro", () => {
    const pro = gift({ tier: "pro", days: 20 });
    expect(says(10, [bought], [pro])).toMatchObject({ plus: 30, pro: 30, name: "google", renews: true, left: { pro: 20 } });
    expect(says(25, [bought, word("CANCELLATION", 12, { reason: "UNSUBSCRIBE" })], [gift({ tier: "pro", days: 40 })])).toMatchObject({ plus: 50, pro: 50, name: "gift" });
    const paidPro = word("INITIAL_PURCHASE", 0, { tier: "pro" });
    expect(says(10, [paidPro], [pro])).toMatchObject({ plus: 30, pro: 30, name: "google", left: { pro: 20 } });
    expect(says(40, [paidPro, word("EXPIRATION", 30, { tier: "pro" })], [pro])).toMatchObject({ plus: 50, pro: 50, left: { pro: 10 } });
  });

  it("a given Plus waits behind a given Pro and behind a free week, and days that were added are more of it", () => {
    expect(says(10, [], [gift({ days: 30 }), gift({ tier: "pro", days: 20 })])).toMatchObject({ pro: 30, plus: 60, name: "gift" });
    expect(says(10, [], [gift({ days: 30 })], { covered: [{ start: day(8), end: day(15) }] })).toMatchObject({ plus: 45 });
  });

  it("Google Play and the website sell Plus and Pro side by side: neither cuts the other", () => {
    const year = word("INITIAL_PURCHASE", 0, { end: day(365), product: "purify_plus_year" });
    const pro = word("INITIAL_PURCHASE", 5, { tier: "pro", start: day(5), end: day(35) });
    expect(says(10, [year, pro])).toMatchObject({ plus: 365, pro: 35, name: "google", left: { plus: 90 } });
    // In two stores the row speaks of the Pro they pay for, though the Plus runs longer (F-64).
    const web = { ...year, shop: "stripe" };
    expect(says(10, [web, pro], [])).toMatchObject({ plus: 365, pro: 35, name: "google", renews: true });
    expect(says(12, [web, pro, word("CANCELLATION", 12, { tier: "pro", start: day(5), end: day(35), reason: "UNSUBSCRIBE" })], [])).toMatchObject({ plus: 365, pro: 35, name: "google", renews: false });
    // The App Store has them in one group: Pro takes the place of the Plus, and Apple returns the rest.
    const apple = { shop: "apple" };
    expect(says(40, [{ ...year, ...apple }, { ...pro, ...apple }, word("EXPIRATION", 35, { ...apple, tier: "pro", start: day(5), end: day(35) })])).toMatchObject({ plus: 125, pro: 35, name: "gift" });
    // Where the store itself was told to make one plan of the other, the older one is over.
    const change = word("PRODUCT_CHANGE", 5, { end: day(365), product: "purify_plus_year" });
    expect(says(40, [year, change, pro, word("EXPIRATION", 35, { tier: "pro", start: day(5), end: day(35) })])).toMatchObject({ plus: 125, pro: 35, name: "gift" });
  });

  it("of two plans of one kind in two stores the longer one stands, whichever store speaks last", () => {
    const web = word("INITIAL_PURCHASE", 5, { shop: "stripe", start: day(5), end: day(370) });
    const over = word("EXPIRATION", 30);
    expect(says(31, [bought, web, over], [])).toMatchObject({ plus: 370, name: "stripe", renews: true });
    expect(says(31, [bought, over, web], [])).toMatchObject({ plus: 370, name: "stripe", renews: true });
  });

  it("a plan that went to another account is over here on the day it was paid to, and one that came is theirs from then", () => {
    const moved = (on: number, reason: string) => word("TRANSFER", on, { tier: null, product: null, start: null, end: null, reason });
    expect(says(20, [bought, moved(20, MOVED_AWAY)])).toMatchObject({ plus: 120, name: "gift", renews: false });
    // Its first word here comes a month later. From day 20 on it was theirs, and before that the gift ran.
    const renewed = word("RENEWAL", 30, { start: day(30), end: day(60) });
    expect(says(30, [moved(20, MOVED_HERE), renewed])).toMatchObject({ plus: 60, left: { plus: 80 }, name: "google" });
  });

  it("a renewal is never the first: what it renews was paid for as well, though it was never told", () => {
    expect(says(30, [word("RENEWAL", 30, { start: day(30), end: day(60) })])).toMatchObject({ plus: 60, left: { plus: 90 } });
    // A free trial before it was seven days. The gift ran from day 10 to day 23.
    expect(says(30, [word("RENEWAL", 30, { start: day(30), end: day(60), afterTrial: true })])).toMatchObject({ plus: 60, left: { plus: 77 } });
  });

  it("and that time was a month of 31 days at the most, or a year of 366", () => {
    const first = [gift({ at: day(-1) })];
    expect(says(30, [word("RENEWAL", 30, { start: day(30), end: day(60) })], first)).toMatchObject({ left: { plus: 90 } });
    expect(says(365, [word("RENEWAL", 365, { start: day(365), end: day(730), product: "purify_plus_year" })], first)).toMatchObject({ left: { plus: 90 } });
  });

  it("whoever comes back and buys again paid for nothing in between", () => {
    expect(says(50, [bought, word("INITIAL_PURCHASE", 50, { start: day(50), end: day(80) })])).toMatchObject({ plus: 80, left: { plus: 70 } });
  });

  it("an end that is told once they have come back leaves what they bought since alone", () => {
    const off = word("CANCELLATION", 20, { reason: "UNSUBSCRIBE" });
    const back = word("INITIAL_PURCHASE", 30.5, { start: day(30.5), end: day(60.5) });
    expect(says(31, [bought, off, back, word("EXPIRATION", 30.75)])).toMatchObject({ plus: 60.5, left: { plus: 89.5 }, name: "google", renews: true });
  });

  it("a grant from RevenueCat's own dashboard has a last day and never renews", () => {
    expect(says(10, [word("INITIAL_PURCHASE", 0, { shop: "comp" })])).toMatchObject({ plus: 120, name: "gift", renews: false });
  });

  it("an end that names the first period ends the one after it too", () => {
    const renewed = word("RENEWAL", 30, { start: day(30), end: day(60) });
    expect(says(40, [bought, renewed, word("EXPIRATION", 40, { end: day(40), reason: "CUSTOMER_SUPPORT" })])).toMatchObject({ plus: 130, name: "gift", renews: false });
  });

  it("a plan that was changed for another is over in that very minute", () => {
    const year = word("INITIAL_PURCHASE", 0, { end: day(365), product: "purify_plus_year" });
    const pro = { tier: "pro", start: day(5), end: day(35) } as const;
    const words = [year, word("PRODUCT_CHANGE", 5, { end: day(365), product: "purify_plus_year" }), word("INITIAL_PURCHASE", 5, pro), word("CANCELLATION", 5.001, { ...pro, reason: "UNSUBSCRIBE" })];
    expect(says(5.001, words, [gift({ at: day(1) })])).toMatchObject({ plus: 125, pro: 35, name: "gift" });
  });

  it("a plan changed for another from its next payment on is over there, also when that payment is late", () => {
    const year = (from: number) => ({ product: "purify_plus_year", start: day(from), end: day(from + 365) });
    const change = word("PRODUCT_CHANGE", 20);
    const refunded = (from: number, on: number) => word("EXPIRATION", on, { ...year(from), end: day(on), reason: "CUSTOMER_SUPPORT" });
    // The year was given back, and on day 50 they came back to the month: they had paid for nothing in between.
    const back = word("RENEWAL", 50, { start: day(50), end: day(80) });
    expect(says(50, [bought, change, word("RENEWAL", 30, year(30)), refunded(30, 35), back])).toMatchObject({ plus: 80, left: { plus: 75 }, name: "google", renews: true });
    // Their card had failed first, and the month had days of grace until day 58. The year ends those as well.
    const failed = word("BILLING_ISSUE", 30, { end: day(58) });
    expect(says(41, [bought, change, failed, word("RENEWAL", 40, year(40)), refunded(40, 41)])).toMatchObject({ plus: 131, name: "gift", failed: null });
    // A Pro that they bought meanwhile does not.
    const pro = { tier: "pro", start: day(40), end: day(70) } as const;
    expect(says(41, [bought, change, failed, word("INITIAL_PURCHASE", 40, pro), word("EXPIRATION", 41, { ...pro, end: day(41), reason: "CUSTOMER_SUPPORT" })])).toMatchObject({ plus: 148, pro: 41, name: "gift" });
  });

  it("nor does one that they buy an hour after a change that names the new plan", () => {
    const year = { product: "purify_plus_year", start: day(10), end: day(375) };
    const pro = word("INITIAL_PURCHASE", 10.05, { tier: "pro", start: day(10.05), end: day(40.05) });
    expect(says(11, [bought, word("PRODUCT_CHANGE", 10, year), word("INITIAL_PURCHASE", 10, year), word("EXPIRATION", 10, { end: day(10) }), pro])).toMatchObject({ plus: 375, left: { plus: 90 }, name: "google", renews: true });
  });

  it("a failed card has the store's days of grace, and no word that follows takes them back", () => {
    // It is kept with the last of those days (plusEventRow). The two words that follow name the day that was paid to.
    const failed = word("BILLING_ISSUE", 30, { end: day(46) });
    const after = { plus: 136, name: "gift", renews: false, failed: 30, left: { plus: 90 } };
    expect(says(31, [bought, failed])).toMatchObject(after);
    expect(says(31, [bought, failed, word("CANCELLATION", 30, { reason: "BILLING_ERROR" })])).toMatchObject(after);
    expect(says(46, [bought, failed, word("EXPIRATION", 46, { reason: "BILLING_ERROR" })])).toMatchObject(after);
    // The store can end it sooner.
    expect(says(40, [bought, failed, word("EXPIRATION", 40, { reason: "BILLING_ERROR" })])).toMatchObject({ plus: 130, left: { plus: 90 } });
  });

  it("nor does the payment that mends it, though it is dated back to the day it fell due", () => {
    // In the App Store they stepped down from Pro to Plus on day 33, and a given Pro begins there.
    const pro = { shop: "apple", tier: "pro" } as const;
    const words = [word("INITIAL_PURCHASE", 0, pro), word("BILLING_ISSUE", 30, { ...pro, end: day(46) }), word("RENEWAL", 33, { shop: "apple", start: day(30), end: day(60) })];
    expect(says(33, words, [gift({ tier: "pro", days: 20 })])).toMatchObject({ plus: 60, pro: 53, name: "apple", renews: true, left: { pro: 20 } });
  });

  it("a gift opened a moment after the clock was read is there", () => {
    expect(says(10 - 1e-6, [])).toMatchObject({ plus: 100, left: { plus: 90 } });
  });

  it("a free week that outlasts the gift is on the row, by its own name", () => {
    expect(says(10, [], [gift({ days: 2, at: day(5) })], { covered: [{ start: day(8), end: day(15) }] })).toMatchObject({ plus: 15, name: "comp", left: { plus: 0 } });
  });

  it("a plan that only the row knows of keeps the gift waiting, until its own next word", () => {
    const row = (is: Partial<HeldRow>): HeldRow => ({ ...NOBODY, plus_until: new Date(day(200)).toISOString(), plus_source: "google", auto_renew: true, ...is });
    const older = olderPlan(row({}), []);
    expect(says(10, [], undefined, { older })).toMatchObject({ plus: 200, left: { plus: 90 }, name: "google", renews: true });
    expect(says(10, [], undefined, { older: olderPlan(row({ plus_source: "apple" }), []) })).toMatchObject({ plus: 200, left: { plus: 90 }, name: "apple", renews: true });
    expect(says(10, [], undefined, { older: olderPlan(row({ auto_renew: false }), []) })).toMatchObject({ plus: 290, name: "gift" });
    expect(says(10, [], undefined, { older: olderPlan(row({ billing_issue_at: new Date(day(5)).toISOString() }), []) })).toMatchObject({ plus: 290, name: "gift", failed: 5 });
    // Its word says the rest. Nobody sold a gift, a comp, or Plus that was given for good.
    expect(olderPlan(row({}), [word("RENEWAL", 200, { start: day(200), end: day(565) })])).toBeNull();
    expect(olderPlan(row({ plus_source: "gift" }), [])).toBeNull();
    expect(olderPlan(row({ plus_until: "2099-12-31T00:00:00Z" }), [])).toBeNull();
    // One day in both places is Pro's. Not one that a kept word has named: a given Pro can end with the paid Plus.
    expect(olderPlan(row({ pro_until: row({}).plus_until }), [])).toMatchObject({ tier: "pro" });
    expect(olderPlan(row({ pro_until: row({}).plus_until }), [word("RENEWAL", 0, { start: day(0), end: Date.parse(row({}).plus_until as string) })])).toBeNull();
  });
});

describe("what is written on the row", () => {
  const iso = (days: number) => new Date(at(days * DAY)).toISOString();
  const held = (is: Partial<HeldRow>): HeldRow => ({ ...NOBODY, ...is });
  const r = (is: Partial<ReturnType<typeof reckon>>) => ({ left: { plus: 1, pro: 0 }, given: { plus: true, pro: false }, waits: false, plusUntil: at(50 * DAY), proUntil: null, source: "gift", renews: false, failedAt: null, plans: [], ...is });

  it("a store's word says the day of its own plan, an earlier one too, and of Pro nothing that would cut it", () => {
    const row = held({ plus_until: iso(90), pro_until: iso(80), plus_source: "google", auto_renew: true });
    expect(columnsFor(r({ proUntil: at(20 * DAY) }), row, "plus", at(0))).toEqual({ plus_until: iso(50), plus_source: "gift", auto_renew: false, billing_issue_at: null });
    expect(columnsFor(r({ proUntil: at(20 * DAY) }), row, "pro", at(0))).toMatchObject({ plus_until: iso(50), pro_until: iso(20) });
  });

  it("without a word nothing is taken, and nothing is written when all of it is there", () => {
    const row = held({ plus_until: iso(90), plus_source: "google", auto_renew: true });
    expect(columnsFor(r({}), row, null, at(0))).toEqual({});
    expect(columnsFor(r({ plusUntil: at(91 * DAY) }), row, null, at(0))).toMatchObject({ plus_until: iso(91), plus_source: "gift" });
    const there = held({ plus_until: iso(50), plus_source: "gift", auto_renew: false });
    expect(columnsFor(r({}), there, "plus", at(0))).toEqual({});
    // Only Pro has a later day: the row's name belongs to its day of Plus, and stays with it.
    expect(columnsFor(r({ proUntil: at(20 * DAY), source: "google", renews: true }), held({ plus_until: iso(90), plus_source: "gift" }), null, at(0))).toEqual({ pro_until: iso(20) });
  });

  it("what was given too much before is taken back by who gave it: to what is so now, and never below what others left", () => {
    const row = held({ plus_until: iso(90), pro_until: iso(90), plus_source: "gift", auto_renew: false });
    const now = r({ plusUntil: at(50 * DAY), proUntil: at(20 * DAY) });
    const days = (plus: number | null, pro: number | null) => ({ plus_until: plus === null ? null : iso(plus), pro_until: pro === null ? null : iso(pro) });
    expect(columnsFor(now, row, "plus", at(0), days(40, 10))).toMatchObject(days(50, 20));
    expect(columnsFor(now, row, "plus", at(0), days(60, 60))).toMatchObject(days(50, 60));
    expect(columnsFor(now, row, "plus", at(0), days(null, null))).toMatchObject(days(50, 20));
    expect(columnsFor(now, row, null, at(0), days(40, 10))).toMatchObject(days(50, 20));
    expect(columnsFor(now, row, null, at(0), days(60, 60))).toMatchObject(days(60, 60));
    expect(columnsFor(now, row, null, at(0), days(90, 90))).toEqual({});
    // Nobody here has written yet: then all of it is what others left.
    expect(columnsFor(now, row, "plus", at(0))).not.toHaveProperty("pro_until");
    expect(columnsFor(now, row, null, at(0))).toEqual({});
  });

  it("Plus that was given for good keeps its day and its name, and only Pro has one beside it", () => {
    const good = held({ plus_until: "2099-12-31T00:00:00Z", plus_source: "legacy" });
    const pro = r({ proUntil: at(20 * DAY), plusUntil: null, source: "google" });
    expect(columnsFor(pro, good, "pro", at(0))).toMatchObject({ pro_until: iso(20), plus_source: "google" });
    expect(columnsFor(pro, good, "pro", at(0))).not.toHaveProperty("plus_until");
    expect(columnsFor(pro, good, null, at(0))).toMatchObject({ pro_until: iso(20), plus_source: "google" });
    expect(columnsFor(pro, { ...good, plus_source: "google" }, "pro", at(21 * DAY))).toMatchObject({ plus_source: "legacy" });
  });
});

describe("a gift that was lost before the mend", () => {
  const since = Date.UTC(2026, 11, 27);
  const on = (month: number, date: number) => Date.UTC(2026, month - 1, date);
  const word = (type: string, start: number, end: number, came = start, is: Partial<Word> = {}): Word => ({ id: `${type}-${start}`, type, shop: "google", tier: "plus", product: "purify_plus_month", at: came, start, end, reason: null, afterTrial: false, came, ...is });
  const gift = (at: number, tier: "plus" | "pro" = "plus"): Gift => ({ tier, days: 90, at });
  const row = (is: Partial<HeldRow>): HeldRow => ({ ...NOBODY, plus_until: "2027-01-20T00:00:00Z", plus_source: "google", updated_at: "2026-12-20T00:00:01Z", ...is });

  it("stays lost: a kept word that followed its opening took it", () => {
    const renewed = word("RENEWAL", on(12, 20), on(12, 20) + 31 * 86_400_000);
    expect(takenBefore(gift(on(12, 1)), [renewed], row({}), since)).toBe(true);
    // Not one that was opened after it, nor one that no word followed, nor one since the mend.
    expect(takenBefore(gift(on(12, 21)), [renewed], row({ plus_source: "gift" }), since)).toBe(false);
    expect(takenBefore(gift(on(12, 28)), [{ ...renewed, came: on(12, 29) }], row({}), since)).toBe(false);
    expect(takenBefore(gift(on(12, 21)), [{ ...renewed, came: on(12, 28) }], row({}), since)).toBe(false);
    // A word of Plus never took a given Pro.
    expect(takenBefore(gift(on(12, 1), "pro"), [renewed], row({}), since)).toBe(false);
    expect(takenBefore(gift(on(12, 1), "pro"), [{ ...renewed, tier: "pro" }], row({}), since)).toBe(true);
  });

  it("and so does one from before the words were kept, when a period began after it was opened", () => {
    const year = word("CANCELLATION", on(10, 1), on(10, 1) + 365 * 86_400_000, Date.UTC(2027, 1, 1));
    expect(takenBefore(gift(on(9, 1)), [year], row({}), since)).toBe(true);
    expect(takenBefore(gift(on(10, 20)), [year], row({ plus_source: "gift" }), since)).toBe(false);
    // A year that is renewed says when the one before it began.
    const renewed = word("RENEWAL", Date.UTC(2027, 9, 1), Date.UTC(2028, 9, 1));
    expect(takenBefore(gift(on(9, 1)), [renewed], row({ plus_source: "gift" }), since)).toBe(true);
    expect(takenBefore(gift(on(10, 20)), [renewed], row({ plus_source: "gift" }), since)).toBe(false);
    // A store is named on the row, and no word of it was ever kept: it came after the gift, which had its own name.
    expect(takenBefore(gift(on(9, 1)), [], row({ updated_at: "2026-10-01T00:00:00Z" }), since)).toBe(true);
    expect(takenBefore(gift(on(9, 1)), [], row({ updated_at: "2026-10-01T00:00:00Z", plus_source: "gift" }), since)).toBe(false);
  });

  it("with the switch at an earlier day, every gift opened since counts", () => {
    const year = word("INITIAL_PURCHASE", on(10, 20), Date.UTC(2027, 9, 20));
    expect(takenBefore(gift(on(10, 1)), [year], row({}), since)).toBe(true);
    expect(takenBefore(gift(on(10, 1)), [year], row({}), on(9, 1))).toBe(false);
  });
});

describe("a word that comes late", () => {
  const word = (id: string, type: string, on: number, start: number, end: number, is: Partial<Word> = {}): Word => ({ id, type, shop: "google", tier: "plus", product: "purify_plus_month", at: at(on * DAY), start: at(start * DAY), end: at(end * DAY), reason: null, afterTrial: false, came: at(on * DAY), ...is });
  const failed = word("a", "BILLING_ISSUE", 30, 0, 30);
  const mended = word("b", "RENEWAL", 32, 30, 60);

  it("says only what no newer word of the same plan has said (F-62, F-63)", () => {
    expect(passedBy(failed, [failed, mended], at(60 * DAY))).toEqual({ late: true, day: true, asks: false, renewal: true, card: true, period: true });
    // In time, or beside another plan's, it says all of it.
    const none = { late: false, day: false, asks: false, renewal: false, card: false, period: false };
    expect(passedBy(mended, [failed, mended], at(30 * DAY))).toEqual(none);
    expect(passedBy(failed, [failed, { ...mended, product: "purify_plus_year" }], at(60 * DAY))).toEqual(none);
    expect(passedBy(failed, [failed, { ...mended, shop: "stripe" }], at(60 * DAY))).toEqual(none);
  });

  it("a failed card is still told of, with its day, when the store has turned the renewal off in the same instant: that word names none (F-75)", () => {
    const off = word("c", "CANCELLATION", 30.001, 0, 30, { reason: "BILLING_ERROR" });
    expect(passedBy(failed, [failed, off], at(30 * DAY))).toEqual({ late: true, day: false, asks: false, renewal: true, card: false, period: false });
  });

  it("the word of a change of plan, told after the payment for the new one, says nothing any more (F-79, F-73)", () => {
    const year = { product: "purify_plus_year" };
    const paid = word("e", "INITIAL_PURCHASE", 10.0001, 10, 375, year);
    const change = word("f", "PRODUCT_CHANGE", 10, 0, 30);
    const late = { late: true, day: true, asks: false, renewal: true, card: true, period: true };
    expect(passedBy(change, [word("g", "INITIAL_PURCHASE", 0, 0, 30), paid, change], at(375 * DAY))).toEqual(late);
    // The same where the payment was the first of the two.
    expect(passedBy({ ...change, at: paid.at + 1 }, [word("g", "INITIAL_PURCHASE", 0, 0, 30), paid, { ...change, at: paid.at + 1 }], at(375 * DAY))).toMatchObject({ late: true, day: true, period: true });
    // From a year to a month: the day that it names is the later one.
    const down = word("h", "PRODUCT_CHANGE", 10, 0, 365, year);
    expect(passedBy(down, [word("i", "INITIAL_PURCHASE", 0, 0, 365, year), word("j", "INITIAL_PURCHASE", 10.0001, 10, 40), down], at(40 * DAY))).toEqual({ ...late, day: false, asks: true });
    // While the new one has not been paid for, it is the newest word there is.
    expect(passedBy(change, [word("g", "INITIAL_PURCHASE", 0, 0, 30), change], at(30 * DAY))).toMatchObject({ late: false, day: false });
  });

  it("a refund that names an older period ends the newest one too, and that is no later word", () => {
    const first = word("k", "INITIAL_PURCHASE", 0, 0, 30);
    const refund = word("l", "CANCELLATION", 40, 0, 40, { reason: "CUSTOMER_SUPPORT" });
    expect(passedBy(refund, [first, mended, refund], at(60 * DAY))).toMatchObject({ late: false, day: false });
  });

  it("and where it names a later day than the one that stands, all of the words are asked", () => {
    // Told after its own refund: the refund stands.
    const refunded = word("d", "EXPIRATION", 40, 30, 40);
    expect(passedBy(mended, [mended, refunded], at(40 * DAY))).toMatchObject({ late: true, day: false, asks: true });
    expect(reckon({ gifts: [], words: [refunded, mended] }, at(41 * DAY)).plusUntil).toBe(at(40 * DAY));
  });
});

const stands = (tier: Tier, row: HeldRow) => (row[`${tier}_until`] ? Date.parse(row[`${tier}_until`] as string) : null);

/** Lives a made-up life: what each word, each gift and each hourly look leaves on the row. */
function lived(made: Life, mail: Life["told"]) {
  const rows: { at: number; row: HeldRow }[] = [];
  let row = NOBODY;
  const write = (h: number, columns: object) => void (Object.keys(columns).length && rows.push({ at: h, row: (row = { ...row, ...columns }) }));
  const words = new Map<string, Word>();
  const gifts: Gift[] = [];
  const covered = made.week ? [{ start: at(made.week.from), end: at(made.week.to) }] : [];
  const now = (h: number) => reckon({ gifts, words: [...words.values()], covered }, at(h));
  /** When a plan that goes on should have told us that it did. */
  let due = Infinity;
  const look = (upTo: number) => {
    while (gifts.length && Number.isFinite(due) && due <= upTo) {
      const h = due;
      const r = now(h);
      write(h, columnsFor(r, row, null, at(h)));
      due = Math.min(...r.plans.filter((p) => p.state === "goes on" && p.end > at(h)).map((p) => hourOf(new Date(p.end).toISOString()) + 1), Infinity);
    }
  };
  const steps = [...mail.map((x) => ({ at: x.at, word: x.event, gift: null })), ...made.gifts.map((g) => ({ at: g.at, word: null, gift: g }))].sort((a, b) => a.at - b.at);
  for (const s of steps) {
    look(s.at);
    if (s.gift) {
      gifts.push({ tier: s.gift.tier, days: s.gift.days, at: at(s.gift.at) });
      write(s.at, giftColumns(computeGiftGrant(row, s.gift.tier, s.gift.days, new Date(at(s.at))), row));
    } else {
      const word = wordOf(s.word, words.get(s.word.id)?.came ?? at(s.at));
      words.set(word.id, word);
      const passed = word.tier ? passedBy(word, [...words.values()], stands(word.tier, row)) : null;
      const day = dayOn(row, s.word, word.tier === "pro", new Date(at(s.at)));
      if (word.tier && (gifts.length || passed?.asks)) write(s.at, columnsFor(now(s.at), row, word.tier, at(s.at)));
      else if (word.tier && day !== null && !passed?.day) write(s.at, { plus_until: new Date(day).toISOString(), plus_source: word.shop, ...(word.tier === "pro" ? { pro_until: new Date(day).toISOString() } : {}) });
    }
    due = s.at;
  }
  look(Infinity);
  return { row, rows };
}

const LIVES = Number(process.env.LIVES ?? 1500);
const FROM = Number(process.env.SEED ?? 1);
const seeds = Array.from({ length: LIVES }, (_, i) => FROM + i);

describe("made-up lives, against a truth that is counted hour by hour", () => {
  it("every gift is there to the last hour, though words are late, come twice and in any order", () => {
    const wrong = seeds.flatMap((seed) => {
      const made = life(seed);
      const is = truth(made);
      const { row } = lived(made, post(made.told, seed));
      const off = { plus: hourOf(row.plus_until) - is.plusEnds, pro: is.proEnds ? hourOf(row.pro_until) - is.proEnds : 0 };
      // The free week at the very end is not the rule's to write.
      const week = made.week && made.week.to === is.plusEnds && off.plus < 0;
      return (Math.abs(off.plus) > 1 && !week) || Math.abs(off.pro) > 1 ? [`life ${seed}: Plus off by ${off.plus} hours, Pro by ${off.pro}`] : [];
    });
    expect(wrong).toEqual([]);
  });

  it("told in time, they are never without Plus while a gift has days left, for longer than the look takes", () => {
    const wrong = seeds.slice(0, Math.ceil(LIVES / 3)).flatMap((seed) => {
      const made = life(seed);
      const is = truth(made);
      const { rows } = lived(made, post(made.told, seed, { late: 0, twice: 0 }));
      let without = 0;
      let j = -1;
      for (let h = 0; h < is.hours; h += 1) {
        while (rows[j + 1]?.at <= h) j += 1;
        const runs = j >= 0 && Math.max(hourOf(rows[j].row.plus_until), hourOf(rows[j].row.pro_until)) > h;
        if (is.holds[h] && !runs) without += 1;
      }
      // An hour or two at each end of a plan that nobody told us of.
      const ends = made.told.filter((x) => ["EXPIRATION", "RENEWAL", "BILLING_ISSUE", "TRANSFER"].includes(x.event.type)).length;
      return without > 3 * ends + 3 ? [`life ${seed}: ${without} hours of a gift without Plus, over ${ends} ends`] : [];
    });
    expect(wrong).toEqual([]);
  });

  it("the same words in any order end the same", () => {
    for (const seed of seeds.slice(0, 200)) {
      const made = life(seed);
      const gifts = made.gifts.map((g): Gift => ({ tier: g.tier, days: g.days, at: at(g.at) }));
      const words = made.told.map((x) => wordOf(x.event, at(x.at)));
      const say = (list: Word[]) => {
        const { plusUntil, proUntil, source, renews, left } = reckon({ gifts, words: list }, at(made.end + 1));
        return { plusUntil, proUntil, source, renews, left };
      };
      expect(say([...words].reverse()), `life ${seed}`).toEqual(say(words));
      expect(say([...words, ...words.slice(0, 3)].sort((a, b) => a.id.localeCompare(b.id))), `life ${seed}`).toEqual(say(words));
    }
  });
});
