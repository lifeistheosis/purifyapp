"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { addToCart, clearCart, openCartDrawer } from "@/lib/shop/cart";
import { getCartToken } from "@/lib/shop/cartSync";
import { closeNativeCheckout, openStripe } from "@/lib/shop/openStripe";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SecureCheckoutNote } from "./SecureCheckoutNote";
import { LegalLink } from "@/components/legal/LegalLink";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";

/**
 * Sticky mobile purchase bar (static sidebar block on md+). Three
 * server-decided modes, passed down as props so the client never
 * reasons about entitlement to buy:
 *
 *  - checkout on + purchasable  → real buy button (POST /api/shop/checkout)
 *  - checkout off + purchasable → honest "Checkout opens soon" + Notify me
 *  - not purchasable            → request-interest path only
 *
 * On a phone (redrawn 2026-09-30) the bar holds only what the decision
 * needs: the price and whether it is in hand, the two buttons side by side,
 * and the agreement. It used to stack seven lines and cover a third of the
 * screen. The shipping and dispatch lines and the Stripe note moved up into
 * the page (ProductDetailClient), where there is room for them; the sidebar
 * on md+ still carries all of it.
 *
 * Buy now is never greyed out. A greyed button reads as broken; this one
 * answers a tap without the agreement by lighting the checkbox and saying
 * why. The agreement itself is unchanged: the checkout API refuses an order
 * without it, and records it against the order.
 */
export function BuyBar({
  productSlug,
  title,
  priceCents,
  currency,
  imageUrl,
  imageAlt,
  priceLabel,
  retailLabel = null,
  saveLabel = null,
  shippingLabel,
  dispatchLabel,
  inventoryLabel,
  urgencyLabel,
  purchasable,
  checkoutOn,
  subjectForRequest,
  typeLabel = null,
  onTypeTap,
  variantId = null,
}: {
  productSlug: string;
  /** Cart line data (display only; the server re-prices at checkout). */
  title: string;
  priceCents: number;
  currency: string;
  imageUrl?: string;
  imageAlt?: string;
  priceLabel: string;
  /** A bundle's retail, struck through beside the price, and its saving ("Save 15%"); null for every other type. */
  retailLabel?: string | null;
  saveLabel?: string | null;
  /** Server-decided shipping line ("Free shipping with Purify Pro" or the flat rate). */
  shippingLabel: string;
  dispatchLabel: string;
  inventoryLabel: string;
  /** "Only 2 left" from lib/shop/stock.ts, or null. Never a guess. */
  urgencyLabel?: string | null;
  purchasable: boolean;
  checkoutOn: boolean;
  subjectForRequest: string;
  /**
   * The chosen type's name, for a product with types (docs/plans/v2.1/shop-variants.md): on a phone the bar says
   * which type it buys, under the price, and a tap on it goes to the choice. On md+ the choice stands just above.
   */
  typeLabel?: string | null;
  onTypeTap?: () => void;
  /** The chosen type's id, carried into the cart and to checkout, which prices it itself. */
  variantId?: string | null;
}) {
  const { t } = useTranslate();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The words the line under the buttons shows, kept while it folds away
  // when the error is cleared (the alert reads the error itself).
  const [said, setSaid] = useState("");
  function say(words: string | null) {
    setError(words);
    if (words) setSaid(words);
  }
  const [added, setAdded] = useState(false);
  // Clickwrap: the checkout API refuses the order unless this was ticked,
  // and the acceptance is recorded server-side against the order.
  const [agreed, setAgreed] = useState(false);
  const [nudge, setNudge] = useState(false);
  const agreeRef = useRef<HTMLInputElement | null>(null);

  function handleAddToCart() {
    addToCart({ slug: productSlug, ...(variantId ? { variantId } : {}), title, priceCents, currency, imageUrl, imageAlt });
    setAdded(true);
    openCartDrawer();
    setTimeout(() => setAdded(false), 1800);
  }

  async function startCheckout() {
    if (!agreed) {
      // The line is let down where nothing under the finger moves (below).
      say(t("shop.agreeTermsFirst"));
      setNudge(true);
      agreeRef.current?.focus();
      window.setTimeout(() => setNudge(false), 1400);
      return;
    }
    setBusy(true);
    say(null);
    try {
      const res = await apiFetch("/api/shop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The cart token lets checkout honour a cart deal on this product if
        // it has one; it names a cart, never a price.
        body: JSON.stringify({ productSlug, ...(variantId ? { variantId } : {}), quantity: 1, termsAccepted: true, cartToken: getCartToken() }),
      });
      const data = (await res.json()) as { url?: string; orderId?: string; error?: string };
      if (res.ok && data.url) {
        // Web: redirect. Native: in-app browser; on close, a paid checkout goes
        // to the orders and an abandoned one is cancelled and stays here.
        await openStripe(data.url, () => {
          void closeNativeCheckout(data.orderId).then((outcome) => {
            if (outcome === "left") {
              say(t("shop.checkoutClosedNothingCharged"));
              return;
            }
            if (outcome === "paid") clearCart();
            router.push("/shop/orders");
          });
        });
        return;
      }
      say(data.error ?? t("shop.checkoutUnavailable"));
    } catch {
      say(t("shop.checkoutUnavailable"));
    } finally {
      setBusy(false);
    }
  }

  const notifyHref = `/shop/request?subject=${encodeURIComponent(subjectForRequest)}&notify=1`;

  return (
    <div
      // Steps away while one of the app's fields has the keyboard (app/globals.css).
      data-foot-bar
      className={cn(
        // The bottom pad has to clear the home indicator on mobile web, where
        // safe-pb is inert (no tab bar out here). max() so it never drops
        // below the 12px this bar wants on a phone with no inset at all.
        // on-tab-bar: down to the foot as the apps' tab bar goes, and up with it (app/globals.css).
        "fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-night/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur safe-pb on-tab-bar on-tab-bar-phone",
        "md:static md:rounded-2xl md:border md:border-paper/10 md:bg-night-soft/60 md:p-6 md:backdrop-blur-none",
      )}
    >
      <div className="mx-auto flex max-w-[560px] flex-col md:mx-0">
        {/* The price, and whether it is in hand. One line on a phone. */}
        <div className="flex items-baseline justify-between gap-3 md:block">
          <p className="shrink-0 font-sans text-title-sm font-semibold tabular-nums text-paper md:text-heading">
            {priceLabel}
            {retailLabel ? (
              <span className="ms-2 font-sans text-detail font-normal text-paper/60">
                <s aria-label={`was ${retailLabel}`}>{retailLabel}</s>
                {saveLabel ? <span className="ms-1.5 text-paper">{saveLabel}</span> : null}
              </span>
            ) : null}
          </p>
          <p className="min-w-0 truncate text-end font-sans text-caption text-paper/60 md:mt-1.5 md:whitespace-normal md:text-start md:text-detail">
            {inventoryLabel}
            {urgencyLabel ? <span className="font-semibold text-paper"> · {urgencyLabel}</span> : null}
            <span className="max-md:hidden"> · {dispatchLabel}</span>
          </p>
        </div>
        {typeLabel ? (
          <button
            type="button"
            onClick={onTypeTap}
            className="hit-44 tap-press mt-0.5 inline-flex max-w-full items-center gap-1 self-start font-sans text-caption text-paper/70 hover:text-paper md:hidden"
          >
            <span className="truncate">{typeLabel}</span>
            <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
          </button>
        ) : null}
        <p className="mt-1 font-sans text-detail font-medium text-emerald-300/90 max-md:hidden [html[data-reading-mode=parchment]_&]:text-emerald-200">{shippingLabel}</p>

        {purchasable && checkoutOn ? (
          <>
            {/* Side by side on a phone, Buy now the wider; stacked in the
                sidebar, Buy now first. */}
            <div className="mt-2.5 grid grid-cols-[1fr_1.3fr] gap-2 md:mt-5 md:grid-cols-1 md:gap-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className={cn(
                  "tap-press inline-flex min-h-12 items-center justify-center rounded-pill border px-4 font-sans text-ui font-semibold transition-colors md:order-2",
                  added
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300 [html[data-reading-mode=parchment]_&]:border-emerald-300/50 [html[data-reading-mode=parchment]_&]:text-emerald-200"
                    : "border-paper/25 text-paper hover:border-paper/50",
                )}
              >
                {added ? `${t("shop.addedToCart")} ✓` : t("shop.addToCart")}
              </button>
              <button
                type="button"
                onClick={startCheckout}
                disabled={busy}
                className="tap-press inline-flex min-h-12 items-center justify-center rounded-pill bg-paper px-5 font-sans text-ui font-semibold text-night hover:bg-paper/90 disabled:cursor-wait disabled:opacity-70 md:order-1"
              >
                {busy ? t("shop.openingCheckout") : t("shop.buyNow")}
              </button>
            </div>
            <label
              className={cn(
                "mt-2.5 flex cursor-pointer items-start gap-2.5 rounded-md transition-shadow duration-300",
                nudge && "ring-2 ring-paper/60 ring-offset-4 ring-offset-night",
              )}
            >
              {/* A 44 by 44 reach round the box, inside its label, so a tap anywhere
                  in it ticks the box (as the sign-up form's). It reaches up only to
                  the buttons' foot (the label's mt-2.5), never over them, and the
                  margins keep the box where it was drawn: 0.125rem below the line's
                  top, the words 0.625rem after it, the label no taller. */}
              <span className="-mx-3.5 -mt-2.5 -mb-4 inline-flex h-11 w-11 shrink-0 items-start justify-center pt-3">
                <input
                  ref={agreeRef}
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (e.target.checked && error) say(null);
                  }}
                  data-mock-allow="target"
                  data-mock-why="its reach is the 44 by 44 square round it, inside its label: a tap anywhere there ticks it"
                  className="h-4 w-4 accent-paper"
                />
              </span>
              <span className="font-sans text-caption leading-[1.5] text-paper/60">
                {t("ui.iAgreeToThe")}{" "}
                <LegalLink doc="terms" className="underline underline-offset-2 hover:text-paper/80">
                  {t("shop.terms")}
                </LegalLink>{" "}
                {t("ui.andThe")}{" "}
                <LegalLink doc="shop-policies" className="underline underline-offset-2 hover:text-paper/80">
                  {t("shop.shippingRefundPolicy")}
                </LegalLink>
                .
              </span>
            </label>
            <div className="mt-3 max-md:hidden">
              <SecureCheckoutNote />
            </div>
          </>
        ) : purchasable ? (
          <div className="mt-2.5 flex items-center justify-between gap-3 md:mt-5 md:flex-col md:items-stretch">
            <p className="font-sans text-caption text-paper/60 md:order-2 md:text-center">
              {t("shop.checkoutOpensSoon")}
            </p>
            <Link
              href={notifyHref}
              className="tap-press inline-flex min-h-12 shrink-0 items-center justify-center rounded-pill border border-paper/25 px-6 font-sans text-ui font-semibold text-paper hover:border-paper/50"
            >
              {t("shop.notifyMe")}
            </Link>
          </div>
        ) : (
          <Link
            href={notifyHref}
            className="tap-press mt-2.5 flex min-h-12 w-full items-center justify-center rounded-pill border border-paper/25 px-6 font-sans text-ui font-semibold text-paper hover:border-paper/50 md:mt-5"
          >
            {t("shop.requestThisItem")}
          </Link>
        )}
        {/* The line a tap shows: the agreement first, or why checkout did not
            open. On a phone the bar stands on the screen's foot, so a line
            under the box raised the bar, and Buy now with it, 27px under the
            finger (Gate 2, 2026-11-14). There it stands at the bar's head, let
            down as the bar rises by it, and nothing under the finger moves,
            nor when the box is ticked and it folds away; in the sidebar it
            stays under the box, where nothing above it moves. The alert reads
            the error once, as it comes; the line keeps its words as it folds. */}
        <p role="alert" className="sr-only">
          {error}
        </p>
        <div
          aria-hidden
          className={cn(
            "grid max-md:order-first motion-safe:transition-[grid-template-rows] motion-safe:duration-[var(--duration-base)] motion-safe:ease-[var(--ease-house)]",
            error ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <p className="min-h-0 overflow-hidden font-sans text-caption text-crimson-soft">
            <span className="block pb-2 md:pb-0 md:pt-2">{said}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
