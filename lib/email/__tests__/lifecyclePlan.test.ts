import { describe, expect, it } from "vitest";

import { planLifecycle, type LifecycleRow } from "../lifecyclePlan";

const NOW = new Date("2026-09-14T12:00:00Z");
const DAY = 86_400_000;
const at = (days: number) => new Date(NOW.getTime() + days * DAY).toISOString();

function member(id: string, patch: Partial<LifecycleRow> = {}): LifecycleRow {
  return {
    user_id: id,
    plus_until: null,
    pro_until: null,
    auto_renew: null,
    billing_issue_at: null,
    plus_source: "google",
    ...patch,
  };
}

const plan = (rows: LifecycleRow[], extra: Partial<Parameters<typeof planLifecycle>[0]> = {}) =>
  planLifecycle({ rows, openDrops: [], claimedBy: new Map(), now: NOW, ...extra });

const kinds = (rows: LifecycleRow[], extra = {}) => plan(rows, extra).map((p) => `${p.kind}:${p.userId}`);

describe("plus_ending", () => {
  it("warns a member who turned renewal off, three days out", () => {
    expect(kinds([member("a", { plus_until: at(2.5), auto_renew: false })])).toEqual(["plus_ending:a"]);
  });

  it("never warns a renewing member, whose date is always about a period ahead", () => {
    expect(kinds([member("a", { plus_until: at(2), auto_renew: true })])).toEqual([]);
    expect(kinds([member("a", { plus_until: at(2), auto_renew: null })])).toEqual([]);
  });

  it("stays quiet when renewal state could not be read at all", () => {
    expect(kinds([member("a", { plus_until: at(2), auto_renew: false })], { renewalStateKnown: false })).toEqual([]);
  });

  it("does not pile on a member who already had the payment email this month", () => {
    expect(kinds([member("a", { plus_until: at(2), auto_renew: false, billing_issue_at: at(-5) })])).toEqual([]);
    expect(kinds([member("a", { plus_until: at(2), auto_renew: false, billing_issue_at: at(-40) })])).toEqual([
      "plus_ending:a",
    ]);
  });

  it("is not due a week out, and keys on the end date so a daily rerun is one email", () => {
    expect(kinds([member("a", { plus_until: at(7), auto_renew: false })])).toEqual([]);
    const today = plan([member("a", { plus_until: at(2), auto_renew: false })])[0];
    const tomorrow = planLifecycle({
      rows: [member("a", { plus_until: at(2), auto_renew: false })],
      openDrops: [],
      claimedBy: new Map(),
      now: new Date(NOW.getTime() + DAY),
    })[0];
    expect(tomorrow.dedupeKey).toBe(today.dedupeKey);
  });
});

describe("plus_ended and winback", () => {
  it("tells a member their access ended, within two days of it ending", () => {
    expect(kinds([member("a", { plus_until: at(-1) })])).toEqual(["plus_ended:a"]);
    expect(kinds([member("a", { plus_until: at(-3) })])).toEqual([]);
  });

  // A renewal is told after it is charged, and Google Play can tell it hours after the day it was due. The job that runs
  // in between used to write to somebody who had just paid that their Plus had ended.
  it("gives a plan that renews a day for the store's word of it, and then tells them, once, as it tells anybody", () => {
    const row = (days: number, patch: Partial<LifecycleRow> = {}) => [member("a", { plus_until: at(days), auto_renew: true, ...patch })];
    for (const days of [-0.01, -0.5, -0.99]) {
      expect(kinds(row(days)), `${days} days`).toEqual([]);
      expect(kinds(row(days, { pro_until: at(days) })), `Pro, ${days} days`).toEqual([]);
      // Turned off by them, or not known: it is over, and there is nothing to wait for.
      for (const auto_renew of [false, null]) expect(kinds(row(days, { auto_renew }))).toEqual(["plus_ended:a"]);
      expect(kinds(row(days), { renewalStateKnown: false })).toEqual(["plus_ended:a"]);
    }
    // No word came: it did end, whatever the row says. A run that was missed is still caught, as for anybody.
    for (const days of [-1, -2, -3]) expect(kinds(row(days))).toEqual(["plus_ended:a"]);
    expect(kinds(row(-3.1))).toEqual([]);
  });

  it("sends winback thirty days on, once in a life, and knows who had Pro", () => {
    const [p] = plan([member("a", { plus_until: at(-31), pro_until: at(-31) })]);
    expect(p).toMatchObject({ kind: "winback", dedupeKey: "winback:a", wasPro: true });
    expect(plan([member("b", { plus_until: at(-31) })])[0]).toMatchObject({ wasPro: false });
    expect(kinds([member("a", { plus_until: at(-20) })])).toEqual([]);
    expect(kinds([member("a", { plus_until: at(-40) })])).toEqual([]);
  });

  it("does not treat an active Pro member with an old Plus date as lapsed", () => {
    expect(kinds([member("a", { plus_until: at(-31), pro_until: at(20) })])).toEqual([]);
  });

  // The ending and ended emails say the reader's own plan (1.8, note 71,
  // refinement 3): Pro to a Pro member, where they said Plus to everyone.
  it("knows whether the plan that ends, or ended, is Pro", () => {
    expect(plan([member("a", { plus_until: at(2), auto_renew: false })])[0]).toMatchObject({ kind: "plus_ending", pro: false });
    expect(plan([member("a", { plus_until: at(2), pro_until: at(2), auto_renew: false })])[0]).toMatchObject({ kind: "plus_ending", pro: true });
    expect(plan([member("a", { plus_until: at(-1) })])[0]).toMatchObject({ kind: "plus_ended", pro: false });
    expect(plan([member("a", { plus_until: at(-1), pro_until: at(-1) })])[0]).toMatchObject({ kind: "plus_ended", pro: true });
    // A Pro that ran out before a Plus bought after it: the Plus is what ended.
    expect(plan([member("a", { plus_until: at(-1), pro_until: at(-60) })])[0]).toMatchObject({ kind: "plus_ended", pro: false });
  });
});

describe("welcome catch-up", () => {
  it("welcomes an account under seven days old, keyed like the immediate send", () => {
    const [p] = plan([], { accounts: [{ id: "new", joined_at: at(-2) }] });
    expect(p).toEqual({ kind: "welcome", userId: "new", dedupeKey: "welcome:new" });
  });

  it("leaves established accounts alone, and an account with no date", () => {
    expect(
      kinds([], {
        accounts: [
          { id: "old", joined_at: at(-40) },
          { id: "undated", joined_at: null },
        ],
      }),
    ).toEqual([]);
  });

  it("uses the same key as the sign-in welcome, so an account that had it is a duplicate, not a second email", () => {
    // lib/email/accountEvents.ts sends welcome:<user>; the ledger lets one through.
    const [p] = plan([], { accounts: [{ id: "u1", joined_at: at(-1) }] });
    expect(p.dedupeKey).toBe("welcome:u1");
  });

  it("plans welcomes after all other mail, newest account first, because the job caps them", () => {
    const out = kinds([member("ending", { plus_until: at(2), auto_renew: false })], {
      accounts: [
        { id: "six-days", joined_at: at(-6) },
        { id: "an-hour", joined_at: at(-1 / 24) },
        { id: "three-days", joined_at: at(-3) },
      ],
      deliveredOrders: [{ id: "o9", email: "buyer@example.com", user_id: "u9", updated_at: at(-6) }],
    });
    expect(out).toEqual([
      "care_guide:u9",
      "plus_ending:ending",
      "welcome:an-hour",
      "welcome:three-days",
      "welcome:six-days",
    ]);
  });
});

describe("order_address", () => {
  const order = (days: number, patch: Partial<{ email: string | null; user_id: string | null }> = {}) => ({
    id: "o1",
    email: "buyer@example.com",
    user_id: null,
    created_at: at(-days),
    ...patch,
  });

  it("asks a day after a paid order arrives with no address, to the order's own email", () => {
    const [p] = plan([], { ordersMissingAddress: [order(2)] });
    expect(p).toMatchObject({ kind: "order_address", to: "buyer@example.com", reminder: false, dedupeKey: "order_address:o1:first" });
  });

  it("does not ask on the day of the order, reminds from day four, and stops after a month", () => {
    expect(kinds([], { ordersMissingAddress: [order(0.5)] })).toEqual([]);
    expect(plan([], { ordersMissingAddress: [order(5)] })[0]).toMatchObject({ reminder: true, dedupeKey: "order_address:o1:reminder" });
    expect(kinds([], { ordersMissingAddress: [order(31)] })).toEqual([]);
  });

  it("sends one email per run, never the first and the reminder together", () => {
    expect(plan([], { ordersMissingAddress: [order(6)] })).toHaveLength(1);
  });

  it("skips an order with no email to write to", () => {
    expect(kinds([], { ordersMissingAddress: [order(2, { email: null })] })).toEqual([]);
  });
});

describe("care_guide", () => {
  const delivered = (days: number, email: string | null = "buyer@example.com") => ({
    id: "o9",
    email,
    user_id: "u9",
    updated_at: at(-days),
  });

  it("follows a delivered order once, five to thirty days after delivery", () => {
    expect(plan([], { deliveredOrders: [delivered(6)] })[0]).toMatchObject({
      kind: "care_guide",
      to: "buyer@example.com",
      dedupeKey: "care_guide:o9",
    });
    expect(kinds([], { deliveredOrders: [delivered(2)] })).toEqual([]);
    expect(kinds([], { deliveredOrders: [delivered(40)] })).toEqual([]);
    expect(kinds([], { deliveredOrders: [delivered(6, null)] })).toEqual([]);
  });
});

describe("review_ask", () => {
  const order = (days: number, patch: Partial<{ email: string | null; unreviewed: { title: string; slug: string }[] }> = {}) => ({
    id: "o7",
    email: "buyer@example.com",
    user_id: "u7",
    updated_at: at(-days),
    unreviewed: [{ title: "St Nicholas, mounted", slug: "n" }],
    ...patch,
  });

  it("asks once, ten to forty days after delivery, after the care guide", () => {
    expect(plan([], { reviewAsks: [order(12)] })[0]).toMatchObject({
      kind: "review_ask",
      to: "buyer@example.com",
      dedupeKey: "review_ask:o7",
      items: [{ title: "St Nicholas, mounted", slug: "n" }],
    });
    expect(kinds([], { reviewAsks: [order(6)] })).toEqual([]);
    expect(kinds([], { reviewAsks: [order(41)] })).toEqual([]);
  });

  it("does not ask a buyer who has reviewed everything, or has no email", () => {
    expect(kinds([], { reviewAsks: [order(12, { unreviewed: [] })] })).toEqual([]);
    expect(kinds([], { reviewAsks: [order(12, { email: null })] })).toEqual([]);
  });
});

describe("claim_closing", () => {
  const drop = { id: "d1", title: "St Nicholas", claims_close_at: at(1) };

  it("reminds active Pro members who have not claimed, in the last 48 hours", () => {
    const rows = [
      member("pro-unclaimed", { pro_until: at(10), plus_until: at(10) }),
      member("pro-claimed", { pro_until: at(10), plus_until: at(10) }),
      member("plus-only", { plus_until: at(10) }),
    ];
    const out = kinds(rows, { openDrops: [drop], claimedBy: new Map([["d1", new Set(["pro-claimed"])]]) });
    expect(out).toEqual(["claim_closing:pro-unclaimed"]);
  });

  it("says nothing about a drop closing later than 48 hours, or already closed", () => {
    const rows = [member("p", { pro_until: at(10) })];
    expect(kinds(rows, { openDrops: [{ ...drop, claims_close_at: at(3) }] })).toEqual([]);
    expect(kinds(rows, { openDrops: [{ ...drop, claims_close_at: at(-1) }] })).toEqual([]);
    expect(kinds(rows, { openDrops: [{ ...drop, claims_close_at: null }] })).toEqual([]);
  });
});

describe("the free trial's reminder (Level 1, 2026-11-25)", () => {
  const DAY = 86_400_000;
  const row = (over: Partial<LifecycleRow>): LifecycleRow => ({
    user_id: "t1",
    plus_until: new Date(NOW.getTime() + DAY).toISOString(),
    pro_until: null,
    plus_source: "google",
    auto_renew: true,
    billing_issue_at: null,
    ...over,
  });
  const plan = (trials: { userId: string; endsAt: string }[], rows: LifecycleRow[] = [row({})]) =>
    planLifecycle({ rows, openDrops: [], claimedBy: new Map(), now: NOW, trials }).filter((p) => p.kind === "trial_ending");

  it("reminds within two days of the trial turning paid, once per trial end", () => {
    const due = plan([{ userId: "t1", endsAt: new Date(NOW.getTime() + 1.5 * DAY).toISOString() }]);
    expect(due).toHaveLength(1);
    expect(due[0]).toMatchObject({ userId: "t1", store: "google" });
    expect(due[0].dedupeKey).toMatch(/^trial_ending:t1:\d{4}-\d{2}-\d{2}$/);
  });
  it("waits while the end is more than two days off, and stops once it has passed", () => {
    expect(plan([{ userId: "t1", endsAt: new Date(NOW.getTime() + 3 * DAY).toISOString() }])).toHaveLength(0);
    expect(plan([{ userId: "t1", endsAt: new Date(NOW.getTime() - DAY).toISOString() }])).toHaveLength(0);
  });
  it("sends none to a reader who turned renewal off (they get ends in three days)", () => {
    expect(plan([{ userId: "t1", endsAt: new Date(NOW.getTime() + DAY).toISOString() }], [row({ auto_renew: false })])).toHaveLength(0);
  });
});

describe("one question after a member turns renewal off (keep-members step 3)", () => {
  const DAY = 86_400_000;
  const row = (over: Partial<LifecycleRow>): LifecycleRow => ({
    user_id: "c1",
    plus_until: new Date(NOW.getTime() + 10 * DAY).toISOString(),
    pro_until: null,
    plus_source: "apple",
    auto_renew: false,
    billing_issue_at: null,
    ...over,
  });
  const plan = (cancels: { userId: string; eventId: string; at: string }[], rows: LifecycleRow[] = [row({})]) =>
    planLifecycle({ rows, openDrops: [], claimedBy: new Map(), now: NOW, cancels }).filter((p) => p.kind === "cancel_question");

  it("asks within three days of the cancellation, once per cancellation, naming the end day", () => {
    const due = plan([{ userId: "c1", eventId: "evt-1", at: new Date(NOW.getTime() - DAY).toISOString() }]);
    expect(due).toHaveLength(1);
    expect(due[0].dedupeKey).toBe("cancel_question:evt-1");
    expect(due[0].kind === "cancel_question" && due[0].endsOn?.getTime()).toBe(NOW.getTime() + 10 * DAY);
  });
  it("does not ask late, nor a member who turned renewal back on", () => {
    expect(plan([{ userId: "c1", eventId: "e", at: new Date(NOW.getTime() - 4 * DAY).toISOString() }])).toHaveLength(0);
    expect(plan([{ userId: "c1", eventId: "e", at: new Date(NOW.getTime() - DAY).toISOString() }], [row({ auto_renew: true })])).toHaveLength(0);
  });
  it("does not ask whoever has Plus for life why they turned off the plan it replaced (audit F-64)", () => {
    const cancel = [{ userId: "c1", eventId: "e", at: new Date(NOW.getTime() - DAY).toISOString() }];
    for (const auto_renew of [false, null]) expect(plan(cancel, [row({ plus_until: "2999-12-31T00:00:00+00:00", plus_source: "lifetime", auto_renew })])).toEqual([]);
  });
});
