import { after, NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { chargesForPlus, proAhead, proRuns, storeOfSource } from "@/lib/premium/lifetimeBilling";
import { boughtPro, plusAfterPro, plusBesidePro, settleOnPro, undoPlus } from "@/lib/premium/lifetimeBilling.server";
import { holdsLifetime } from "@/lib/premium/lifetimeServer";
import { dayOn, grantColumns, lastDayOf, proColumns, writeGrant, type GrantColumns, type HeldPlans } from "@/lib/billing/webhookGrant";
import { effectsFor } from "@/lib/billing/lifecycleEvents";
import { sendLifecycleEmail, writeLifecycleState } from "@/lib/billing/applyLifecycle";
import { sourceForStore } from "@/lib/billing/plusSource";
import { keepPlusEvent, type RcWebhookEvent } from "@/lib/billing/plusEvents";
import { planKind } from "@/lib/eikonBox/contents";
import { NOT_PASSED } from "@/lib/gifts/days";
import { afterWord, countsFrom, openedSince } from "@/lib/gifts/days.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * RevenueCat → Purify entitlement webhook.
 *
 * RevenueCat is the source of truth for purchase state across stores
 * (Google Play now, the App Store when iOS unparks). On every subscription
 * lifecycle event it POSTs here; we translate the event into the one fact
 * Purify cares about — `plus_until` — and write it to public.entitlements
 * with the service role (lib/billing/webhookGrant.ts). The derive logic
 * (lib/entitlements) compares `plus_until` to now, so a single timestamp
 * cleanly expresses purchase, renewal, cancel-but-still-active, and expiry.
 *
 * Identity: the app sets RevenueCat's appUserID to the Supabase user id at
 * sign-in (see lib/billing/revenuecat). So `event.app_user_id` IS the
 * Supabase uid. Anonymous ids ($RCAnonymousID:…) are pre-login and have no
 * account to grant — we skip them.
 *
 * Auth: RevenueCat sends the exact `Authorization` header value configured
 * in its dashboard; we compare it to REVENUECAT_WEBHOOK_SECRET. If the env
 * var is unset we refuse (fail closed) rather than accept unsigned writes.
 *
 * Always answer 2xx for events we understood (even no-ops), so RevenueCat
 * does not retry indefinitely; answer 4xx only for auth/parse failures.
 *
 * Since 2026-09-14 an event also means two more things, after the entitlement
 * write has succeeded (lib/billing/lifecycleEvents.ts): whether renewal is on,
 * and whether a renewal charge failed. A BILLING_ISSUE used to leave no trace
 * at all, so a member whose card failed simply lapsed and nobody told them.
 * The state is written inline and best effort; the email it owes goes out in
 * after(), once RevenueCat has its answer, so a slow mail provider can never
 * turn into a retried purchase. Stripe-billed Plus arrives here too (store
 * STRIPE), which is why the shop's Stripe webhook needs no dunning of its own.
 */

// The store an event names to our plus_source word: lib/billing/plusSource.ts.

type RcEvent = RcWebhookEvent & {
  type?: string;
  app_user_id?: string;
  store?: string;
  /** "SANDBOX" for test money (a license tester, a sandbox account), "PRODUCTION" otherwise. */
  environment?: string;
  expiration_at_ms?: number | null;
  /** On BILLING_ISSUE alone: to when the store still gives them what they pay for, while it tries the charge again. */
  grace_period_expiration_at_ms?: number | null;
  event_timestamp_ms?: number | null;
  purchased_at_ms?: number | null;
  entitlement_ids?: string[] | null;
};

export async function POST(req: NextRequest) {
  // Trim both sides: a shared secret never meaningfully carries leading or
  // trailing whitespace, and a stray space pasted into the Render env or the
  // RevenueCat dashboard is the classic cause of a silent 403.
  const secret = process.env.REVENUECAT_WEBHOOK_SECRET?.trim();
  if (!secret) {
    // Fail closed: never accept entitlement writes without a configured
    // shared secret.
    console.error("[revenuecat] REVENUECAT_WEBHOOK_SECRET not set");
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }
  const provided = req.headers.get("authorization")?.trim() ?? "";
  if (provided !== secret) {
    // Log LENGTHS only, never the values. Unequal lengths point to hidden
    // whitespace or a "Bearer " prefix on one side; equal lengths that still
    // mismatch mean the two secrets are genuinely different strings.
    console.warn(
      `[revenuecat] webhook auth mismatch (provided len ${provided.length}, expected len ${secret.length})`,
    );
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let event: RcEvent;
  try {
    const body = (await req.json()) as { event?: RcEvent };
    event = body.event ?? {};
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  const type = event.type ?? "";

  // RevenueCat's dashboard "Send test event" button posts a TEST event with
  // no real user — acknowledge it so the dashboard shows green.
  if (type === "TEST") {
    return NextResponse.json({ ok: true, test: true });
  }

  const appUserId = event.app_user_id ?? "";
  // Skip anonymous (pre-login) ids and anything that is not a UUID — those
  // do not map to a Supabase account.
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      appUserId,
    );

  // Every event is kept (lib/billing/plusEvents.ts), whoever it is for, and once
  // however often it is delivered: for the admin's Plus over time, and because a
  // gift's days are worked out from what is kept (audit F-53). So an account's
  // word is kept before anything is done with it, a plan that moves between two
  // accounts too. For anybody else, and for all while the switch is off
  // (GIFT_DAYS), it is kept after the answer.
  const giftsCount = countsFrom();
  const keep = () => keepPlusEvent(createAdminClient, event);
  const moves = type === "TRANSFER";
  const kept = giftsCount !== null && (isUuid || moves) ? await keep() : null;
  if (kept === null) {
    try {
      after(() => keep().then(() => undefined));
    } catch {
      // Outside a request scope (a script, a test): keep it inline.
      await keep();
    }
  } else if (moves && kept === "failed") {
    // Nothing but its kept word says that a plan has moved, so it is sent again.
    return NextResponse.json({ error: "Not kept" }, { status: 500 });
  }

  if (!isUuid) {
    return NextResponse.json({ ok: true, skipped: "non-account user" });
  }

  // Events without a subscription period (e.g. TRANSFER, SUBSCRIBER_ALIAS)
  // carry no expiry to act on — acknowledge without writing.
  if (typeof event.expiration_at_ms !== "number") {
    return NextResponse.json({ ok: true, skipped: `no expiry on ${type}` });
  }

  // The single fact we persist. For CANCELLATION the access window still
  // runs to expiration_at_ms (the user keeps Plus until the period ends);
  // for EXPIRATION that timestamp is already in the past, so derive() makes
  // the account free automatically. A failed charge runs to the end of the
  // store's days of grace, and what is said of that plan afterwards does not
  // take them back: some words give no day at all, and then none is written
  // (lastDayOf, dayOn). One timestamp, every case.
  let lastDay = lastDayOf(event);
  let plusUntil = new Date(lastDay ?? event.expiration_at_ms).toISOString();
  const source = sourceForStore(event.store, event.environment);

  // The `pro` RevenueCat entitlement is the members' tier (purify_pro on Play,
  // Pro on Web Billing). When the event carries it, record pro_until as well,
  // so admins can identify Pro members for the monthly mailed icon and shop
  // codes. Pro is a superset of Plus, so plusUntil above already grants Plus
  // for a Pro purchase; pro_until is the extra bit that marks the tier.
  const isPro = (event.entitlement_ids ?? []).includes("pro");

  const admin = createAdminClient();
  const now = new Date();

  // A member with a gift, or with two plans of one kind: their days are worked
  // out from everything that is kept, so no word takes a gift's days, nor the
  // days of the other plan (audit F-53, F-69; lib/gifts/days.ts).
  //
  // For everybody else, only what this event speaks for is written. A payment
  // for Plus reads nothing first, so when it crosses a purchase of Pro it cannot
  // take that back off the row, and the supporter's mark is never touched (audit
  // F-60). A word about Pro looks for a longer Plus of theirs, and leaves it
  // where it stands (F-61). A word that it is over looks for a charge that failed
  // (F-75), and one of a change of plan for what was paid since (F-79). Each
  // writes the columns of its own plan alone all the same. One that gives no day
  // writes none, and one that comes late says only what no newer word of the same
  // plan has said (F-62, F-63).
  const ask = async (at: Date) => (kept !== null && giftsCount !== null ? afterWord(admin, appUserId, event, kept, giftsCount, at) : null);
  let told = await ask(now);
  const passed = told?.passed ?? NOT_PASSED;
  const says = (row: HeldPlans): Partial<GrantColumns> => {
    lastDay = dayOn(row, event, isPro, now);
    if (lastDay === null || passed.day) return {};
    plusUntil = new Date(lastDay).toISOString();
    return isPro ? proColumns({ until: plusUntil, source }, row, now) : grantColumns({ isPro, until: plusUntil, source });
  };
  const looksFirst = isPro || type === "EXPIRATION" || type === "PRODUCT_CHANGE" || lastDay === null || passed.day;
  let written = told?.written ?? (await writeGrant(admin, appUserId, looksFirst ? says : grantColumns({ isPro, until: plusUntil, source })));
  // A gift that they open in this very moment is marked before its days are written, and the last to write has to have
  // seen it. So whoever wrote as ever looks once more, and with a gift there the word is worked out again.
  if (told?.opened && !told.written && written.error === null && (await openedSince(admin, appUserId, told.opened))) {
    told = await ask(new Date());
    // What comes after this goes by their row as the word found it, and not by what was written a moment ago.
    if (told?.written) written = told.written.error === null ? { ...told.written, before: written.before } : told.written;
  }
  if (written.error !== null) {
    console.error("[revenuecat] entitlements not written", written.error);
    // 500 → RevenueCat retries with backoff, which is what we want on a
    // transient DB error.
    return NextResponse.json({ error: "Write failed" }, { status: 500 });
  }
  if (told?.again) return NextResponse.json({ error: "Not kept" }, { status: 500 });

  // Access is written. Now what the event means beyond access. Whether a plan renews and whether a card failed stand
  // on the one row for the highest plan they pay for. When they buy Pro we turn off the Plus it replaces, or ask them
  // to, and the store's word of that is not written there: it would read as Pro that is leaving (audit F-64).
  // A row that is worked out has both with its days.
  const { autoRenew, billingIssueAt, email } = effectsFor(event);
  const nothingRuns = !(Date.parse(written.row.plus_until ?? "") > now.getTime());
  const effects = {
    autoRenew: passed.renewal ? undefined : autoRenew,
    billingIssueAt: passed.card ? undefined : billingIssueAt,
    // Late, "your payment failed" is untrue once a charge went through, and "your Plus is active" once it is over.
    email: (email?.kind === "payment_failed" ? passed.card : passed.late && nothingRuns) ? undefined : email,
  };
  if (!told?.written && (isPro || !(await boughtPro(admin, appUserId, written.row, now)))) await writeLifecycleState(admin, appUserId, effects);

  // Nobody pays twice (2.0, his words of 2026-11-30; lib/premium/lifetimeBilling.ts),
  // and nobody's own payment is taken for a second one (audit F-58).
  //   A member who holds Plus for life: a Plus charge is refunded and that
  //     subscription ended (a free trial is turned off before it charges), and a
  //     store's email about their Plus subscription ("payment failed",
  //     "membership active"), which would read as a reason to pay again, does not
  //     go. When that cannot be read, RevenueCat is asked to send the event again:
  //     taken for a "no", the charge would stand and nobody would hear of it.
  //   A member with Pro, a day ahead or more: the same, but only when RevenueCat
  //     says that they pay for that Pro. The row cannot: it may have been given to
  //     them, and then Plus is their own, and its emails are theirs to read.
  //   Pro, paid for by them (not a trial, not given by us or shared by their
  //     family, not test money), turns off the Plus it replaces.
  //   Pro that is over leaves them what they paid for of that Plus (audit F-61).
  // Each is after the answer: RevenueCat is never kept waiting.
  const later = (job: () => Promise<unknown>) => {
    const run = () => job().then(
      () => undefined,
      (e) => console.warn(`[revenuecat] billing follow-up failed: ${(e as Error).message}`),
    );
    try {
      after(run);
    } catch {
      void run();
    }
  };
  const extra = event as { product_id?: string | null; period_type?: string | null; is_family_share?: boolean | null };
  const trial = (extra.period_type ?? "").toUpperCase() === "TRIAL";
  const charge = chargesForPlus(type, isPro) ? { store: event.store ?? "", productId: extra.product_id ?? "", key: String(event.expiration_at_ms), trial } : null;
  /** A payment for Plus, or an email about it: what a higher plan changes. */
  const aboutPlus = !isPro && Boolean(charge || effects.email);
  const forLife = await holdsLifetime(admin, appUserId);
  if (forLife === null && aboutPlus) {
    console.error("[revenuecat] plus_lifetime could not be read");
    return NextResponse.json({ error: "Read failed" }, { status: 500 });
  }
  if (forLife && charge) {
    later(() => undoPlus(admin, appUserId, charge));
    return NextResponse.json({ ok: true, user: appUserId, plus_until: plusUntil, doubleCharge: true });
  }
  const paidIn = storeOfSource(source);
  /** One period of Pro, whichever event speaks of it. */
  const proKey = String(event.purchased_at_ms ?? event.event_timestamp_ms ?? event.expiration_at_ms);
  if (isPro && paidIn && !extra.is_family_share && (type === "INITIAL_PURCHASE" || type === "RENEWAL") && !trial && !(passed.late && !proRuns(written.row, now))) {
    later(() => settleOnPro(admin, appUserId, paidIn, proKey));
  }
  if (isPro && !forLife && lastDay !== null && !passed.day && (type === "EXPIRATION" || lastDay <= now.getTime())) {
    later(() => plusAfterPro(admin, appUserId, { ...written, plusIn: told?.plusIn }, proKey));
  }
  // The Pro plan's length, from the purchase's own start and end (the EIKON Box's twelve a year:
  // docs/plans/shop/eikon-box-packing.md, part 3). Its own write, after the entitlement's: a database without the
  // columns (20261218061053_eikon_box_packing.sql) answers an error that is let go, and nothing else changes. A change
  // of plan that gives no day, or that is told after a later period began, says nothing of the one they are in.
  if (isPro && lastDay !== null && (type === "INITIAL_PURCHASE" || type === "RENEWAL" || type === "PRODUCT_CHANGE") && !trial && !passed.period) {
    const start = Number(event.purchased_at_ms ?? event.event_timestamp_ms);
    const end = Number(event.expiration_at_ms);
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
      later(async () => {
        const { error } = await admin
          .from("entitlements")
          .update({ pro_period: planKind(start, end), pro_period_started_at: new Date(start).toISOString() })
          .eq("user_id", appUserId);
        if (error) console.warn("[revenuecat] pro period not kept", error.message);
      });
    }
  }
  if (forLife && !isPro) {
    return NextResponse.json({ ok: true, user: appUserId, plus_until: plusUntil, higherPlan: true });
  }
  const sendIt = () =>
    sendLifecycleEmail(admin, appUserId, effects, source).catch((e) =>
      console.warn(`[revenuecat] lifecycle email threw: ${(e as Error).message}`),
    );
  if (aboutPlus && paidIn && proAhead(written.row, now)) {
    later(async () => {
      if ((await plusBesidePro(admin, appUserId, charge)) !== "yes") await sendIt();
    });
    return NextResponse.json({ ok: true, user: appUserId, plus_until: plusUntil, besidePro: true });
  }
  if (effects.email) {
    try {
      after(sendIt);
    } catch {
      // after() throws outside a request scope. A webhook always has one, so
      // this is only reachable from a script; send inline there.
      await sendIt();
    }
  }

  return NextResponse.json({ ok: true, user: appUserId, plus_until: plusUntil });
}
