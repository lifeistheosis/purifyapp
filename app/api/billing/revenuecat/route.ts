import { after, NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { chargesForPlus, proAhead, storeOfSource } from "@/lib/premium/lifetimeBilling";
import { plusBesidePro, refundDoubleCharge, settleOnPro } from "@/lib/premium/lifetimeBilling.server";
import { ownLifetime } from "@/lib/premium/lifetimeServer";
import { resolveWebhookGrant } from "@/lib/billing/webhookGrant";
import { effectsFor } from "@/lib/billing/lifecycleEvents";
import { sendLifecycleEmail, writeLifecycleState } from "@/lib/billing/applyLifecycle";
import { sourceForStore } from "@/lib/billing/plusSource";
import { keepPlusEvent, type RcWebhookEvent } from "@/lib/billing/plusEvents";
import { planKind } from "@/lib/eikonBox/contents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * RevenueCat → Purify entitlement webhook.
 *
 * RevenueCat is the source of truth for purchase state across stores
 * (Google Play now, the App Store when iOS unparks). On every subscription
 * lifecycle event it POSTs here; we translate the event into the one fact
 * Purify cares about — `plus_until` — and write it to public.entitlements
 * via the service-role `upsert_entitlement` RPC. The derive logic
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

  // Every event is kept for the admin's Plus over time (admin item A2,
  // lib/billing/plusEvents.ts), whoever it is for: after the answer, best
  // effort, once however often it is delivered. Nothing about keeping it can
  // change what RevenueCat is told below.
  const keep = () => keepPlusEvent(createAdminClient, event).then(() => undefined);
  try {
    after(keep);
  } catch {
    // Outside a request scope (a script, a test): keep it inline.
    await keep();
  }

  const appUserId = event.app_user_id ?? "";
  // Skip anonymous (pre-login) ids and anything that is not a UUID — those
  // do not map to a Supabase account.
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      appUserId,
    );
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
  // the account free automatically. One timestamp, every case.
  const plusUntil = new Date(event.expiration_at_ms).toISOString();
  const source = sourceForStore(event.store, event.environment);

  // The `pro` RevenueCat entitlement is the members' tier (purify_pro on Play,
  // Pro on Web Billing). When the event carries it, record pro_until as well,
  // so admins can identify Pro members for the monthly mailed icon and shop
  // codes. Pro is a superset of Plus, so plusUntil above already grants Plus
  // for a Pro purchase; pro_until is the extra bit that marks the tier.
  const isPro = (event.entitlement_ids ?? []).includes("pro");

  const admin = createAdminClient();

  // upsert_entitlement overwrites every column it is handed, so read the row
  // first and carry forward the parts this event does not speak for:
  //   * is_supporter, the pre-launch lifetime-sync promise.
  //   * pro_until, when the event carries no `pro` entitlement. Writing null
  //     there used to revoke a Pro membership that nothing had cancelled, so a
  //     comped Pro member lost the tier the moment an ordinary Plus renewal
  //     arrived. Pro now ends only on Pro's own expiry, which reaches this
  //     same path carrying `pro`.
  // A row that could not be read is not an empty one: writing over it would take
  // both away, so RevenueCat is asked to send the event again, as below.
  const { data: existing, error: unread } = await admin
    .from("entitlements")
    .select("is_supporter, pro_until")
    .eq("user_id", appUserId)
    .maybeSingle();
  if (unread) {
    console.error("[revenuecat] entitlements could not be read", unread.message);
    return NextResponse.json({ error: "Read failed" }, { status: 500 });
  }
  const isSupporter = existing?.is_supporter === true;

  const grant = resolveWebhookGrant({ isPro, plusUntil, existing });

  const { error } = await admin.rpc("upsert_entitlement", {
    p_user_id: appUserId,
    p_is_supporter: isSupporter,
    p_plus_until: grant.plusUntil,
    p_plus_source: source,
    p_pro_until: grant.proUntil,
  });

  if (error) {
    console.error("[revenuecat] upsert_entitlement failed", error.message);
    // 500 → RevenueCat retries with backoff, which is what we want on a
    // transient DB error.
    return NextResponse.json({ error: "Write failed" }, { status: 500 });
  }

  // Access is written. Now what the event means beyond access.
  const effects = effectsFor(event);
  await writeLifecycleState(admin, appUserId, effects);

  // Nobody pays twice (2.0, his words of 2026-11-30; lib/premium/lifetimeBilling.ts),
  // and nobody's own payment is taken for a second one (audit F-58).
  //   A member who holds Plus for life: a Plus charge is refunded and that
  //     subscription ended, and a store's email about their Plus subscription
  //     ("payment failed", "membership active"), which would read as a reason to
  //     pay again, does not go.
  //   A member with Pro, a day ahead or more: the same, but only when RevenueCat
  //     says that they pay for that Pro. The row cannot: it may have been given to
  //     them, and then Plus is their own, and its emails are theirs to read.
  //   Pro, paid for by them (not a trial, not given by us or shared by their
  //     family, not test money), turns off the Plus it replaces.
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
  const forLife = Boolean(await ownLifetime(admin, appUserId));
  const charge = chargesForPlus(type, isPro) ? { store: event.store ?? "", productId: extra.product_id ?? "", key: String(event.expiration_at_ms) } : null;
  if (forLife && charge) {
    later(() => refundDoubleCharge(admin, appUserId, charge.store, charge.productId, charge.key));
    return NextResponse.json({ ok: true, user: appUserId, plus_until: plusUntil, doubleCharge: true });
  }
  const paidIn = storeOfSource(source);
  if (isPro && paidIn && !extra.is_family_share && (type === "INITIAL_PURCHASE" || type === "RENEWAL") && (extra.period_type ?? "").toUpperCase() !== "TRIAL") {
    later(() => settleOnPro(admin, appUserId, paidIn, String(event.purchased_at_ms ?? event.event_timestamp_ms ?? event.expiration_at_ms)));
  }
  // The Pro plan's length, from the purchase's own start and end (the EIKON Box's twelve a year:
  // docs/plans/shop/eikon-box-packing.md, part 3). Its own write, after the entitlement's: a database without the
  // columns (20261218061053_eikon_box_packing.sql) answers an error that is let go, and nothing else changes.
  if (isPro && (type === "INITIAL_PURCHASE" || type === "RENEWAL" || type === "PRODUCT_CHANGE") && (extra.period_type ?? "").toUpperCase() !== "TRIAL") {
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
  if (!isPro && paidIn && (charge || effects.email) && proAhead(existing, new Date())) {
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
