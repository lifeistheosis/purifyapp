// Plus for life: twenty Founding Members at $249, then $299, and the upgrade
// credit (his words of 2026-11-30; docs/plans/v2.0/founding-lifetime.md). Money,
// so every rule is held here: the price is the server's, the webhook grants
// nothing short of the cent, a founding place is never sold twice, and nothing
// shortens a lifetime grant.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PlansDock } from "@/components/billing/KeptPaywall";
import { LifeOwnedFoot } from "@/components/billing/PlusPaywall";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import type { PlusOffers } from "@/lib/billing/offers";
import { getMessages } from "@/lib/i18n";

import {
  LIFETIME,
  LIFETIME_KIND,
  UPGRADE_CREDIT_CENTS,
  creditFor,
  dollars,
  isLifetimeUntil,
  lifetimeMetadata,
  lifetimeOf,
  paidInFull,
  priceFor,
  quoteFor,
  releaseExpired,
  settleLifetimeSession,
  type LifetimeDb,
  type LifetimeSession,
} from "../lifetime";
import { subscriptionStats } from "@/lib/entitlements/adminStats";
import { cappedApi } from "@/lib/supabase/__tests__/cappedApi";

const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const USER = "8a6f3c1e-2b4d-4e5f-9a1b-3c5d7e9f1a2b";
const NOW = new Date("2026-12-10T12:00:00Z");
const LATER = "2027-01-10T12:00:00Z";
const BEFORE = "2026-12-01T12:00:00Z";

function session(meta: Record<string, string>, over: Partial<LifetimeSession> = {}): LifetimeSession {
  return { id: "cs_test_1", payment_status: "paid", currency: "usd", amount_total: Number(meta.cents), payment_intent: "pi_1", metadata: meta, ...over };
}

describe("the prices, as he set them", () => {
  it("$249 for a founder, $299 after, less the credit of the plan a member pays for", () => {
    expect(LIFETIME.foundingPlaces).toBe(20);
    expect(priceFor({ founding: true, credit: null })).toBe(24900);
    expect(priceFor({ founding: false, credit: null })).toBe(29900);
    expect(priceFor({ founding: false, credit: "plus" })).toBe(28900);
    expect(priceFor({ founding: false, credit: "pro" })).toBe(27900);
    expect(UPGRADE_CREDIT_CENTS).toEqual({ plus: 1000, pro: 2000 });
  });

  it("never stacks the credit on the founders' price", () => {
    expect(priceFor({ founding: true, credit: "pro" })).toBe(24900);
    expect(lifetimeMetadata({ userId: USER, foundingNumber: 3, credit: "pro" })).toMatchObject({ founding_number: "3", credit: "", cents: "24900" });
  });

  it("says the price in whole dollars", () => {
    expect(dollars(24900)).toBe("$249");
    expect(dollars(1000)).toBe("$10");
    expect(dollars(5999)).toBe("$59.99");
  });
});

describe("the upgrade credit: only for a plan that is paid for", () => {
  it("is Pro's for a paying Pro member and Plus's for a paying Plus member", () => {
    expect(creditFor({ plus_source: "google", plus_until: LATER, pro_until: LATER }, "NORMAL", NOW)).toBe("pro");
    expect(creditFor({ plus_source: "apple", plus_until: LATER, pro_until: null }, null, NOW)).toBe("plus");
    expect(creditFor({ plus_source: "stripe", plus_until: LATER }, "NORMAL", NOW)).toBe("plus");
  });

  it("is none for a gift, a comp, a trial, a plan that ended, or Plus already for life", () => {
    expect(creditFor({ plus_source: "gift", plus_until: LATER }, null, NOW)).toBeNull();
    expect(creditFor({ plus_source: "comp", plus_until: LATER, pro_until: LATER }, null, NOW)).toBeNull();
    expect(creditFor({ plus_source: "google", plus_until: LATER }, "TRIAL", NOW)).toBeNull();
    expect(creditFor({ plus_source: "google", plus_until: BEFORE }, "NORMAL", NOW)).toBeNull();
    expect(creditFor({ plus_source: "lifetime", plus_until: LIFETIME.until }, null, NOW)).toBeNull();
    expect(creditFor(null, null, NOW)).toBeNull();
  });
});

describe("the checkout's metadata, read back by the webhook", () => {
  it("round-trips a founder and a member with a credit", () => {
    expect(lifetimeOf(session(lifetimeMetadata({ userId: USER, foundingNumber: 7, credit: null })))).toEqual({ userId: USER, foundingNumber: 7, credit: null, cents: 24900 });
    expect(lifetimeOf(session(lifetimeMetadata({ userId: USER, foundingNumber: null, credit: "plus" })))).toEqual({ userId: USER, foundingNumber: null, credit: "plus", cents: 28900 });
  });

  it("refuses metadata it did not write: a price that is not the rules', a number past twenty, a founder with a credit, no account", () => {
    const meta = lifetimeMetadata({ userId: USER, foundingNumber: null, credit: null });
    expect(lifetimeOf(session({ ...meta, cents: "100" }))).toBeNull();
    expect(lifetimeOf(session({ ...meta, founding_number: "21", cents: "24900" }))).toBeNull();
    expect(lifetimeOf(session({ ...meta, founding_number: "2", credit: "pro", cents: "24900" }))).toBeNull();
    expect(lifetimeOf(session({ ...meta, user_id: "nobody" }))).toBeNull();
    expect(lifetimeOf(session({ ...meta, kind: "gift_card" }))).toBeNull();
    expect(meta.kind).toBe(LIFETIME_KIND);
  });

  it("is paid in full only when the money is there, in dollars, to the cent", () => {
    const meta = lifetimeMetadata({ userId: USER, foundingNumber: 1, credit: null });
    expect(paidInFull(session(meta))).toBe(true);
    expect(paidInFull(session(meta, { amount_total: 24899 }))).toBe(false);
    expect(paidInFull(session(meta, { currency: "eur" }))).toBe(false);
    expect(paidInFull(session(meta, { payment_status: "unpaid" }))).toBe(false);
  });
});

function fakeDb(answer: { data: unknown; error: { message: string } | null }) {
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const db: LifetimeDb = {
    rpc: (fn, args) => {
      calls.push({ fn, args });
      return Promise.resolve(answer);
    },
  };
  return { db, calls };
}

describe("settling a paid checkout", () => {
  const founder = session(lifetimeMetadata({ userId: USER, foundingNumber: 4, credit: null }));

  it("grants Plus for life with the founder's number, in one call to the database", async () => {
    const { db, calls } = fakeDb({ data: [{ result: "granted", founding_number: 4 }], error: null });
    expect(await settleLifetimeSession(db, founder)).toMatchObject({ result: "granted", foundingNumber: 4, placeLost: false });
    expect(calls).toEqual([
      { fn: "grant_plus_lifetime", args: { p_user: USER, p_session: "cs_test_1", p_payment_intent: "pi_1", p_cents: 24900, p_credit: null, p_number: 4 } },
    ]);
  });

  it("says when a founder's place was lost, for the owner to settle", async () => {
    const { db } = fakeDb({ data: [{ result: "granted", founding_number: null }], error: null });
    expect(await settleLifetimeSession(db, founder)).toMatchObject({ result: "granted", foundingNumber: null, placeLost: true });
  });

  it("does nothing twice, tells of a second purchase, and retries a failed write", async () => {
    expect(await settleLifetimeSession(fakeDb({ data: [{ result: "duplicate", founding_number: 4 }], error: null }).db, founder)).toEqual({ result: "duplicate" });
    expect((await settleLifetimeSession(fakeDb({ data: [{ result: "owned", founding_number: null }], error: null }).db, founder)).result).toBe("owned");
    expect(await settleLifetimeSession(fakeDb({ data: null, error: { message: "down" } }).db, founder)).toEqual({ result: "failed" });
  });

  it("never calls the database for a session short of the money or not ours", async () => {
    const short = fakeDb({ data: [{ result: "granted" }], error: null });
    expect(await settleLifetimeSession(short.db, { ...founder, amount_total: 100 })).toEqual({ result: "unpaid" });
    expect(await settleLifetimeSession(short.db, { ...founder, metadata: { kind: "gift_card" } })).toEqual({ result: "invalid" });
    expect(short.calls).toHaveLength(0);
  });

  it("gives back the place of a checkout Stripe says expired", async () => {
    const { db, calls } = fakeDb({ data: true, error: null });
    expect(await releaseExpired(db, founder)).toBe("released");
    expect(calls[0]).toEqual({ fn: "release_founding_place", args: { p_number: 4, p_user: USER, p_session: "cs_test_1" } });
    const none = fakeDb({ data: true, error: null });
    expect(await releaseExpired(none.db, session(lifetimeMetadata({ userId: USER, foundingNumber: null, credit: null })))).toBe("none");
    expect(none.calls).toHaveLength(0);
  });
});

describe("the quote the pricing card shows", () => {
  it("is the founders' price while a place is left, then $299 less the reader's credit", () => {
    expect(quoteFor({ open: true, foundingLeft: 12, credit: "plus", owned: false, foundingNumber: null })).toMatchObject({ foundingLeft: 12, youPay: 24900, credit: null });
    expect(quoteFor({ open: true, foundingLeft: 0, credit: "plus", owned: false, foundingNumber: null })).toMatchObject({ foundingLeft: 0, youPay: 28900, credit: "plus" });
    expect(quoteFor({ open: true, foundingLeft: 99, credit: null, owned: false, foundingNumber: null }).foundingLeft).toBe(20);
  });

  it("knows a lifetime date from any other", () => {
    expect(isLifetimeUntil(LIFETIME.until)).toBe(true);
    expect(isLifetimeUntil("2999-12-31 00:00:00+00")).toBe(true);
    expect(isLifetimeUntil(LATER)).toBe(false);
    expect(isLifetimeUntil(null)).toBe(false);
    // Every reader parses it as a date: 'infinity' would not be one.
    expect(Number.isNaN(new Date(LIFETIME.until).getTime())).toBe(false);
  });
});

describe("the database change, for his sign-off", () => {
  const SQL = src("supabase/migrations/20261130041430_plus_for_life.sql");

  it("holds twenty numbered places and settles a purchase in one transaction", () => {
    expect(SQL).toContain("number smallint primary key check (number between 1 and 20)");
    expect(SQL).toContain("select n from generate_series(1, 20) as n");
    expect(SQL).toContain("for update skip locked");
    expect(SQL).toContain("create or replace function public.grant_plus_lifetime(");
    expect(SQL).toContain("where founding_number is not null and refunded_at is null");
  });

  it("never lets a write shorten Plus for life, while a refund of it can end it", () => {
    expect(SQL).toContain("before insert or update on public.entitlements");
    expect(SQL).toContain("new.plus_until := timestamptz '2999-12-31 00:00:00+00';");
    expect(SQL).toMatch(/update public\.plus_lifetime set refunded_at = now\(\)[\s\S]*update public\.entitlements/);
  });

  it("can run twice, and only the server calls it", () => {
    expect(SQL).not.toMatch(/create function/);
    expect(SQL).not.toMatch(/create table (?!if not exists)/);
    expect(SQL).toContain('drop policy if exists "plus_lifetime own row" on public.plus_lifetime;');
    expect(SQL).toContain("drop trigger if exists entitlements_keep_plus_for_life on public.entitlements;");
    expect(SQL).toContain("on conflict (number) do nothing;");
    for (const fn of [
      "founding_places_left()",
      "hold_founding_place(uuid, timestamptz)",
      "attach_founding_session(smallint, uuid, text)",
      "release_founding_place(smallint, uuid, text)",
      "grant_plus_lifetime(uuid, text, text, integer, text, smallint)",
      "refund_plus_lifetime(text)",
    ]) {
      expect(SQL, fn).toContain(`revoke execute on function public.${fn} from anon;`);
      expect(SQL, fn).toContain(`revoke execute on function public.${fn} from authenticated;`);
      expect(SQL, fn).toContain(`grant execute on function public.${fn} to service_role;`);
    }
  });
});

describe("the routes", () => {
  it("price the checkout on the server: the page sends nothing", () => {
    const route = src("app/api/plus-life/checkout/route.ts");
    expect(route).not.toContain("req.json");
    expect(route).toContain("lifetimeMetadata({ userId: user.id, foundingNumber, credit })");
    expect(route).toContain("unit_amount: cents");
    expect(route).toContain('admin.rpc("hold_founding_place"');
  });

  it("settle Plus for life in the webhook before the shop's path, and hear an expiry and a refund", () => {
    const hook = src("app/api/shop/stripe-webhook/route.ts");
    const life = hook.indexOf("isLifetimeSession(event.data.object");
    expect(life).toBeGreaterThan(0);
    expect(life).toBeLessThan(hook.indexOf("settleCheckoutSession("));
    expect(hook).toContain('event.type === "checkout.session.expired"');
    expect(hook).toContain('rpc("refund_plus_lifetime"');
  });
});

describe("the admin counts", () => {
  it("count Plus for life apart: paid once, not a month's income, while a Pro it pays for still counts", async () => {
    const rows = [
      { user_id: "a", plus_until: LIFETIME.until, pro_until: null, plus_source: "lifetime", is_supporter: false },
      { user_id: "b", plus_until: LIFETIME.until, pro_until: "2099-01-01T00:00:00Z", plus_source: "google", is_supporter: false },
    ];
    const s = await subscriptionStats(cappedApi({ entitlements: rows }).client);
    expect(s.activePlus).toBe(2);
    expect(s.lifetimePlus).toBe(1);
    expect(s.paidCounts).toEqual({ plusOnly: 0, pro: 1 });
    expect(s.paidPlus + s.compedPlus + s.giftedPlus + s.legacyPlus + s.developerPlus + s.testPlus + s.trialPlus + s.lifetimePlus).toBe(s.activePlus);
  });
});

describe("the pricing page's choice, drawn", () => {
  // Rendered from the paywall's own pieces, in English, as the drawing he was sent shows them.
  const render = (node: ReactElement) =>
    renderToString(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], node));
  const OFFERS: PlusOffers = {
    yearly: { price: "$71.99", amount: 71.99, perMonth: "$6.00", trial: null },
    monthly: { price: "$9.99", amount: 9.99, perMonth: null, trial: null },
  };
  const dock = (quote: ReturnType<typeof quoteFor>, on: boolean) =>
    render(
      createElement(PlansDock, {
        offers: OFFERS,
        plan: "yearly",
        onPlan: () => undefined,
        place: "web",
        busy: null,
        onBuy: () => undefined,
        life: { quote, on, onPick: () => undefined, onBuy: () => undefined },
      }),
    );

  it("offers the founders' price and the places left, with no renewal line", () => {
    const html = dock(quoteFor({ open: true, foundingLeft: 12, credit: null, owned: false, foundingNumber: null }), true);
    expect(html).toContain("$249 once");
    expect(html).toContain("12 of 20 left");
    expect(html).toContain("Become a Founding Member");
    expect(html).toContain("One payment, never renewed.");
    expect(html).not.toContain("Renews automatically");
  });

  it("after the twentieth, the price less the member's credit; and Yearly as it was when it is chosen", () => {
    const after = dock(quoteFor({ open: true, foundingLeft: 0, credit: "plus", owned: false, foundingNumber: null }), true);
    expect(after).toContain("$289 once");
    expect(after).toContain("Your $10 plan credit is taken off.");
    expect(after).toContain("Get Plus for life");
    const yearly = dock(quoteFor({ open: true, foundingLeft: 12, credit: null, owned: false, foundingNumber: null }), false);
    expect(yearly).toContain("For life");
    expect(yearly).toContain("$71.99 a year");
    // Each of the three says its own price since the update notes' N72; what is bought is the one chosen, and its words alone
    // stand under the button.
    for (const own of ["$9.99 a month", "$249 once"]) expect(yearly).toContain(own);
    expect(yearly).toMatch(/aria-pressed="true" data-plan="yearly"/);
    expect(yearly).toMatch(/aria-pressed="false" data-plan="life"/);
    expect(yearly).toContain("Join Plus");
    expect(yearly).not.toContain("Become a Founding Member");
    expect(yearly).toContain("Renews automatically");
    expect(yearly).not.toContain("One payment, never renewed.");
  });

  it("thanks a founder by number once it is theirs", () => {
    const html = render(createElement(LifeOwnedFoot, { foundingNumber: 7 }));
    expect(html).toContain("You have Plus for life.");
    expect(html).toContain("Founding Member #7");
  });
});
