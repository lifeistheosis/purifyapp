"use client";

// A slide-in cart panel, mounted once in the shop layout so it's reachable on
// every shop screen. Opens on "Add to cart" (openCartDrawer) or from a cart
// trigger. Shows the line items, live subtotal, and quantity controls; the
// actual multi-item checkout lives on /shop/cart (with the clickwrap), so the
// drawer's primary action routes there.
//
// It is also the first place a shopper sees the offers, the moment after
// adding something: each line at the price checkout will charge, the ladder
// (how far from free shipping, from the multi-buy), and the pieces that would
// finish a prayer corner set (lib/shop/cartOffers.ts).

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";

import { CartDealTag, CartLadder, OfferTag } from "@/components/shop/CartSignals";
import { SetFinish } from "@/components/shop/SetFinish";
import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { cn } from "@/lib/cn";
import { useIsNative } from "@/lib/platform/native";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import {
  cartCount,
  lineKey,
  removeFromCart,
  setCartQuantity,
  subscribeCartOpen,
  useCart,
} from "@/lib/shop/cart";
import { cartOffers } from "@/lib/shop/cartOffers";
import { fetchShopConfig, fetchShopProducts } from "@/lib/shop/catalogClient";
import { formatPrice } from "@/lib/shop/format";
import { NO_PROMOTIONS, segmentsOf } from "@/lib/shop/promotions";
import type { ShopProductFull } from "@/lib/shop/types";
import { useAsyncData } from "@/lib/shop/useAsyncData";
import { useCartInsights, useServerClock } from "@/lib/shop/useCartInsights";
import { productHref } from "@/lib/shop/productHref";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { streamedUrl } from "@/lib/media/streamed";

export function CartDrawer() {
  const { t } = useTranslate();
  const items = useCart();
  const native = useIsNative();
  const [open, setOpen] = useState(false);
  // The catalogue is read the first time the drawer opens, not on every shop
  // page it is mounted on, and kept after that.
  const [wanted, setWanted] = useState(false);
  const close = () => setOpen(false);

  // Open on request (add-to-cart / cart trigger).
  useEffect(
    () =>
      subscribeCartOpen(() => {
        setOpen(true);
        setWanted(true);
      }),
    [],
  );

  // Escape closes; lock the body scroll while open. And, while open, the
  // drawer covers the screen as a sheet does: the tab bar and what floats
  // with it stand down (lib/ui/overlay.ts, useOverlayOpen). The bar is
  // z-50 like the drawer and comes later in the page, so on a tablet in the
  // native shell it stood over the drawer's foot (Updates 24's layers check
  // at 1032: the bar met the open cart, 122 by 77px).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [open]);
  // The phone's Back closes the drawer, as it closes a sheet, rather than
  // leaving the page with the cart still open over it.
  useAndroidBack(open, close);

  const currency = items[0]?.currency ?? "usd";
  const count = cartCount(items);
  // Only while open: a closed drawer on every shop page has no reason to poll.
  const { insights, skewMs } = useCartInsights(items.map((i) => i.slug), open && items.length > 0);
  const hasDeals = Boolean(insights && Object.keys(insights.deals).length > 0);
  const now = useServerClock(open && hasDeals, skewMs);
  const { data: config } = useAsyncData(fetchShopConfig, []);
  const { data: catalogue } = useAsyncData(
    () => (wanted ? fetchShopProducts({ limit: 60 }) : Promise.resolve([] as ShopProductFull[])),
    [wanted],
  );
  const promotions = config?.promotions ?? NO_PROMOTIONS;
  // Pro is not read here (the cart page reads it): the drawer has always
  // shown the threshold to everyone, and the cart says the rest.
  const offers = cartOffers({
    items,
    catalogue: catalogue ?? [],
    deals: insights?.deals,
    now,
    promotions,
    shipping: { thresholdCents: config?.freeShippingThresholdCents ?? null },
    tripwire: false,
  });
  const preview = offers.preview;
  const subtotal = preview.subtotalCents;

  return (
    <>
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          // The house scrim (components/ui/Sheet.tsx): the palette's night, not a typed black.
          "fixed inset-0 z-40 bg-night/60 transition-opacity duration-200",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      {/* `inert` when closed, not just aria-hidden. The drawer is always in
          the DOM and merely slid off-screen, so aria-hidden alone left its
          close button and its links in the tab order: a keyboard user
          tabbing through any shop page walked into an invisible drawer.
          axe reports that as aria-hidden-focus, serious, on every shop
          surface. `inert` removes the subtree from focus and from the
          accessibility tree together, which is the whole fix. */}
      <aside
        aria-label={t("shop.cart")}
        inert={!open}
        className={cn(
          // At the end of the line, and out past it when closed: the right in
          // English, the left in Arabic (it stayed right, by left and right).
          "fixed inset-y-0 end-0 z-50 flex w-full max-w-[400px] flex-col bg-night shadow-2xl transition-transform motion-reduce:transition-none duration-300 ease-out",
          open ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full",
        )}
      >
        <header
          // The drawer is `fixed inset-y-0`, so its top edge is the TRUE viewport
          // top: under the notch on iOS and under the status bar in the native
          // shell, both of which run edge to edge. py-4 alone put "Your cart"
          // in the occluded band. Inline rather than a pt-[calc(...)] utility,
          // because app/globals.css records that custom safe-area utilities lose
          // to .py-* on specificity and silently do nothing.
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1rem)" }}
          className="flex items-center justify-between border-b border-paper/8 px-5 pb-4"
        >
          <p className="font-heading text-title-sm font-bold text-paper">
            {t("shop.yourCart")}
            {count > 0 ? <span className="text-paper/50"> · {count}</span> : null}
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("shop.closeCart")}
            className="tap-press flex h-11 w-11 items-center justify-center rounded-full text-paper/60 hover:bg-paper/10 hover:text-paper"
          >
            <CloseIcon />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-serif text-body text-paper/60">
              {t("shop.yourCartIsEmpty")}
            </p>
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="tap-press inline-flex min-h-[44px] items-center rounded-pill bg-paper px-6 font-sans text-ui font-semibold text-night hover:bg-paper/90"
            >
              {t("shop.browseTheShop")}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-3">
                {items.map((item, index) => {
                  const segments = segmentsOf(preview.priced, index);
                  const listTotal = item.priceCents * item.quantity;
                  const lineTotal = segments.reduce((n, s) => n + s.unitCents * s.quantity, 0);
                  return (
                    <li
                      key={lineKey(item)}
                      className="flex gap-3 rounded-xl border border-paper/10 bg-night-soft/60 p-3"
                    >
                      {/* Its picture stays (no data-carry): the drawer starts sliding away on the tap, before
                          the page is pictured, and a picture lifted from it would leave from where the slide
                          had taken it and come back into the closed drawer (lib/shop/__tests__/shopHomeCarry.test.ts). */}
                      <Link
                        href={productHref(item.slug, native)}
                        onClick={close}
                        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-paper/[0.04]"
                      >
                        {item.imageUrl ? (
                          <Image
                            src={streamedUrl(item.imageUrl)}
                            alt={item.imageAlt ?? item.title}
                            fill
                            sizes="64px"
                            className="object-contain p-1"
                          />
                        ) : null}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          {/* The name whole, on as many lines as it needs (checkMock's cut). */}
                          <Link
                            href={productHref(item.slug, native)}
                            onClick={close}
                            data-mock-allow="target"
                            data-mock-why="the piece's picture beside it, 64 by 64, opens the same page (WCAG 2.5.8's equivalent control)"
                            className="min-w-0 break-words font-sans text-detail font-semibold text-paper underline-offset-4 hover:underline"
                          >
                            {item.title}
                          </Link>
                          {lineTotal < listTotal ? (
                            <p className="shrink-0 text-end font-sans text-detail font-semibold text-paper">
                              <span className="block text-eyebrow font-normal text-paper/45 line-through">
                                {formatPrice(listTotal, item.currency)}
                              </span>
                              {formatPrice(lineTotal, item.currency)}
                            </p>
                          ) : (
                            <p className="shrink-0 font-sans text-detail font-semibold text-paper">
                              {formatPrice(listTotal, item.currency)}
                            </p>
                          )}
                        </div>
                        {preview.deals[item.slug] ? (
                          <CartDealTag deal={preview.deals[item.slug]} skewMs={skewMs} />
                        ) : null}
                        <OfferTag segments={segments} quantity={item.quantity} multiBuy={promotions.multiBuy} />
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-pill border border-paper/15">
                            <button
                              type="button"
                              aria-label={t("shop.reduceQuantityOf", { title: item.title })}
                              onClick={() => setCartQuantity(lineKey(item), item.quantity - 1)}
                              className="tap-press hit-44 flex h-8 w-8 items-center justify-center rounded-s-pill text-paper/70 hover:text-paper"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="min-w-[2ch] text-center font-sans text-caption font-semibold text-paper">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={t("shop.increaseQuantityOf", { title: item.title })}
                              onClick={() => setCartQuantity(lineKey(item), item.quantity + 1)}
                              className="tap-press hit-44 flex h-8 w-8 items-center justify-center rounded-e-pill text-paper/70 hover:text-paper"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(lineKey(item))}
                            className="hit-44 font-sans text-eyebrow font-medium text-paper/45 underline underline-offset-4 hover:text-paper"
                          >
                            {t("prayers.diptychs.remove")}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {/* In the scrolling part, under the items, so the footer stays
                  short on a small phone. */}
              {offers.setFinish ? (
                <SetFinish
                  compact
                  onOpenPiece={close}
                  add={offers.setFinish.add}
                  savingsCents={offers.setFinish.savingsCents}
                  percent={promotions.setPercent ?? 0}
                  currency={currency}
                  className="mt-3"
                />
              ) : null}
            </div>

            {/* The drawer's own bar at the screen's foot (data-foot-bar): it
                keeps the frame's room under its buttons, not a look's foot's
                (app/globals.css, "The page ends above its foot"). The drawer
                stands over the foot, so that room was only empty ground:
                measured on the export at 390 on Jordan, 240px under "View
                cart & check out", 86px as on Dark now. */}
            <div data-foot-bar className="border-t border-paper/8 px-5 py-4 safe-pb">
              <div className="flex items-center justify-between">
                <p className="font-sans text-ui text-paper/70">{t("shop.subtotalX")}</p>
                <p className="font-sans text-title-sm font-semibold text-paper">
                  {formatPrice(subtotal, currency)}
                </p>
              </div>
              {preview.savingsCents > 0 ? (
                <p className="mt-0.5 flex items-center justify-between gap-3 font-sans text-caption font-semibold text-emerald-300 [html[data-reading-mode=parchment]_&]:text-emerald-200">
                  <span>{t("shop.offerSaving")}</span>
                  <span>{t("shop.cartDealSavingAmount", { amount: formatPrice(preview.savingsCents, currency) })}</span>
                </p>
              ) : null}
              <p className="mt-1 font-sans text-caption text-paper/45">
                {t("shop.shippingTaxesCalculatedAtCheckout")}
              </p>
              <CartLadder ladder={offers.ladder} currency={currency} />
              <Link
                href="/shop/cart"
                onClick={() => setOpen(false)}
                className="tap-press mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-pill bg-paper px-7 font-sans text-ui font-semibold text-night hover:bg-paper/90"
              >
                {t("shop.viewCartCheckOut")}
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function CloseIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
