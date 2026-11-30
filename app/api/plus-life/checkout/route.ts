import { NextResponse } from "next/server";

import { signedInUser } from "@/lib/community/social";
import {
  CHECKOUT_MINUTES,
  HOLD_PAST_CHECKOUT_MINUTES,
  LIFETIME,
  LIFETIME_KIND,
  UPGRADE_CREDIT_CENTS,
  dollars,
  lifetimeMetadata,
} from "@/lib/premium/lifetime";
import { lifetimeOpen, memberCredit, ownLifetime } from "@/lib/premium/lifetimeServer";
import { rateLimited } from "@/lib/security/ratelimit";
import { checkoutReturnOrigin } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Buy Plus for life: a Stripe Checkout, the website only (2.0; his words of
 * 2026-11-30, docs/plans/v2.0/founding-lifetime.md).
 *
 * WEBSITE ONLY, as the gifts are: Plus is a digital good, which the app stores
 * bill themselves, so the choice is never shown inside the apps and this route
 * is stashed out of the native export with all of app/api.
 *
 * The page sends nothing. The server holds a founding place when one is left
 * (hold_founding_place: the first twenty pay $249 and are numbered), else
 * prices it at $299 less the member's upgrade credit, and writes all of it into
 * the session's metadata, which the webhook checks to the cent
 * (lib/premium/lifetime.ts, paidInFull). A checkout that never opens gives its
 * place back at once; one left unpaid gives it back when Stripe says it expired,
 * or an hour after.
 *
 * OFF until the owner turns it on (PLUS_LIFETIME_OPEN=1, after the SQL).
 */
export async function POST(req: Request) {
  if (!lifetimeOpen()) return NextResponse.json({ error: "Plus for life is not open yet.", code: "unavailable" }, { status: 404 });
  const user = await signedInUser(req);
  if (!user) return NextResponse.json({ error: "Sign in to buy Plus for life.", code: "signin" }, { status: 401 });
  if (await rateLimited(`lifetime-checkout:${user.id}`, 3600, 10)) {
    return NextResponse.json({ error: "Too many tries just now. Please wait a little." }, { status: 429 });
  }
  const admin = createAdminClient();
  if (await ownLifetime(admin, user.id)) return NextResponse.json({ error: "You already have Plus for life.", code: "owned" }, { status: 409 });

  // Stripe wants at least 30 minutes; one more so the clock between us never makes it 29.
  const expiresAt = Date.now() + (CHECKOUT_MINUTES + 1) * 60_000;
  const holdUntil = new Date(expiresAt + HOLD_PAST_CHECKOUT_MINUTES * 60_000).toISOString();
  const { data: held, error: holdError } = await admin.rpc("hold_founding_place", { p_user: user.id, p_until: holdUntil });
  if (holdError) {
    console.warn("[lifetime] hold failed", holdError.message);
    return NextResponse.json({ error: "We could not open the checkout. Please try again." }, { status: 502 });
  }
  const foundingNumber = typeof held === "number" && held >= 1 && held <= LIFETIME.foundingPlaces ? held : null;
  const credit = foundingNumber === null ? await memberCredit(admin, user.id) : null;
  const metadata = lifetimeMetadata({ userId: user.id, foundingNumber, credit });
  const cents = Number(metadata.cents);
  const giveBack = async () => {
    if (foundingNumber !== null) await admin.rpc("release_founding_place", { p_number: foundingNumber, p_user: user.id, p_session: null });
  };

  const origin = checkoutReturnOrigin(new URL(req.url).origin);
  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: LIFETIME.currency,
            unit_amount: cents,
            product_data: { name: foundingNumber !== null ? "Purify Plus for life, Founding Member" : "Purify Plus for life" },
          },
        },
      ],
      customer_email: user.email ?? undefined,
      client_reference_id: user.id,
      expires_at: Math.floor(expiresAt / 1000),
      success_url: `${origin}/pricing?life=thanks`,
      cancel_url: `${origin}/pricing`,
      metadata,
      payment_intent_data: { metadata: { kind: LIFETIME_KIND, user_id: user.id } },
      custom_text: {
        submit: {
          message:
            foundingNumber !== null
              ? `Founding Member #${foundingNumber}: your place is kept for you while this page is open.`
              : credit
                ? `Your ${dollars(UPGRADE_CREDIT_CENTS[credit])} credit for the plan you pay for is taken off.`
                : "One payment. Purify Plus for as long as Purify offers it.",
        },
      },
    });
    if (!session.url) throw new Error("no url");
    if (foundingNumber !== null) {
      await admin.rpc("attach_founding_session", { p_number: foundingNumber, p_user: user.id, p_session: session.id });
    }
    return NextResponse.json({ url: session.url });
  } catch (e) {
    await giveBack().catch(() => undefined);
    console.warn("[lifetime] checkout failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "We could not open the checkout. Please try again." }, { status: 502 });
  }
}
