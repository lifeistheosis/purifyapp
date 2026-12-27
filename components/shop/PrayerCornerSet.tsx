"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Plus } from "@/components/ui/icons/Plus";
import { Tag } from "@/components/ui/icons/Tag";
import { Truck } from "@/components/ui/icons/Truck";
import { cn } from "@/lib/cn";
import { useIsNative } from "@/lib/platform/native";
import { addToCart, openCartDrawer, useCart } from "@/lib/shop/cart";
import { cartLineOf } from "@/lib/shop/variants";
import { isEikonProduct } from "@/lib/shop/eikon";
import { formatPrice } from "@/lib/shop/format";
import { pieceCarry, productHref } from "@/lib/shop/productHref";
import { NO_PROMOTIONS, priceCart, type PromoConfig } from "@/lib/shop/promotions";
import { prayerCornerSet, roleOf, setShipsFree } from "@/lib/shop/sets";
import type { ShopProductFull } from "@/lib/shop/types";

/**
 * The prayer corner set (lib/shop/sets.ts): an icon, a prayer rope and a
 * cross, added to the cart in one tap.
 *
 *   offer    the shop's front page: the three small, the one price and the one
 *            button (docs/plans/shop/front-page.md).
 *   compact  a product page, built around the piece on it ("Complete the
 *            prayer corner"). Renders nothing for a piece that has no place
 *            in a set, such as a flag.
 *
 * Only the pieces not already in the cart are added, so a reader who has the
 * icon already is not sold a second one. The total is the three priced
 * together by checkout's own function (lib/shop/promotions.ts): with the
 * owner's set discount on, the list total is struck through and the set price
 * stands beside it. "Ships free" appears only when that price clears the
 * shop's own threshold (read live, never typed).
 */
export function PrayerCornerSet({
  products,
  thresholdCents,
  promotions,
  anchor,
  variant,
  className,
}: {
  products: readonly ShopProductFull[];
  thresholdCents: number | null | undefined;
  /** The shop's standing offers, from the public config. Absent is none. */
  promotions?: PromoConfig | null;
  anchor?: ShopProductFull;
  variant: "compact" | "offer";
  className?: string;
}) {
  const { t } = useTranslate();
  const native = useIsNative();
  const cart = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const set = prayerCornerSet(products, anchor);
  if (!set) return null;

  const inCart = new Set(cart.map((i) => i.slug));
  const missing = set.pieces.filter((p) => !inCart.has(p.slug));
  const complete = missing.length === 0;
  const priced = priceCart(
    set.pieces.map((p) => ({
      slug: p.slug,
      quantity: 1,
      listCents: p.price_cents,
      role: roleOf(p),
      eligible: isEikonProduct(p),
    })),
    promotions ?? NO_PROMOTIONS,
  );
  // The percentage the three actually take. One offer prices all three in
  // practice (the set's, or the multi-buy's when that is deeper); a mix is
  // stated as the real share, rounded down so it never claims more.
  const first = priced.segments[0];
  const offPercent =
    priced.savingsCents <= 0
      ? 0
      : first && priced.segments.every((s) => s.kind === first.kind && s.percent === first.percent)
        ? (first.percent ?? 0)
        : Math.floor((priced.savingsCents * 100) / priced.listCents);
  const free = setShipsFree(set, thresholdCents, priced.itemsCents);
  const currency = set.pieces[0].currency;

  function addSet() {
    for (const p of missing) {
      addToCart(cartLineOf(p)); // its main type, named, where it has types (lib/shop/variants.ts)
    }
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
    openCartDrawer();
  }

  if (variant === "offer") {
    // The offer is priced from the shop's settings, which can answer after the pieces. Until they do, its two lines
    // are held unseen by a sentence as long, so no price is shown and then changed, and the button stays put.
    const unread = thresholdCents === undefined;
    const saves =
      unread || offPercent > 0
        ? t("shop.setSave", {
            percent: unread ? 10 : offPercent,
            amount: formatPrice(unread ? Math.round(priced.listCents / 1000) * 100 : priced.savingsCents, currency),
          })
        : null;
    return (
      <section
        aria-labelledby="set-offer"
        className={cn("grid gap-6 rounded-2xl border border-paper/10 bg-night-soft/50 p-4 tab:grid-cols-2 tab:items-center md:gap-x-10 md:p-6", className)}
      >
        {/* Three across; on a tablet the icon large and the other two beside it, as tall together as the words are. */}
        <ul className="grid grid-cols-3 gap-2 tab:gap-3">
          {set.pieces.map((p, i) => (
            <li key={p.id} className={i === 0 ? "tab:max-lg:col-span-2 tab:max-lg:row-span-2" : undefined}>
              <Link
                href={productHref(p, native)}
                aria-label={p.title}
                className="shop-vitrine group relative block aspect-square overflow-hidden rounded-xl ring-1 ring-inset ring-paper/[0.07] transition-[box-shadow] hover:ring-paper/30"
              >
                {p.media[0] ? (
                  <span data-carry={pieceCarry(p.slug)} className="absolute inset-0 block">
                    <Image
                      src={p.media[0].media_url}
                      alt=""
                      fill
                      sizes="(min-width: 720px) 220px, 100px"
                      className={cn("object-contain p-2 lg:p-4", i === 0 && "tab:max-lg:p-5")}
                    />
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
        {/* What it is, then what it costs; the button under them, or on a computer across from both. */}
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-col gap-6">
            {/* More under the heading than between its own two lines, or what it is reads as a third. */}
            <div className="flex flex-col gap-4">
              <h2 id="set-offer" className="shop-ink text-title-sm leading-tight tracking-[-0.01em] text-paper tab:text-title tab:leading-[1.15]">
                {t("shop.setTitle")}
              </h2>
              <p className="shop-ink text-balance font-sans text-detail leading-[1.4] text-paper/70">{t("shop.setBody")}</p>
            </div>
            <div className={cn("flex flex-col gap-3", unread && "invisible")} aria-hidden={unread || undefined}>
              {/* A row, not a sentence: in Arabic two prices side by side in one line ran into each other. */}
              <p className="shop-ink flex flex-wrap items-baseline gap-x-2 font-sans text-[15px] leading-[1.3] text-paper lg:text-[16px]">
                {unread || offPercent > 0 ? (
                  <span className="tabular-nums text-paper/60 line-through">{formatPrice(priced.listCents, currency)}</span>
                ) : null}
                <span className="font-semibold tabular-nums">{t("shop.setTotal", { total: formatPrice(priced.itemsCents, currency) })}</span>
              </p>
              {saves || free ? (
                <p className="shop-ink text-balance font-sans text-detail leading-[1.4] text-paper/70">
                  {[saves, unread || free ? t("shop.setShipsFree") : null].filter(Boolean).join(" \u00b7 ")}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={addSet}
            disabled={complete && !justAdded}
            className="tap-press inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-pill border border-paper/25 px-5 font-sans text-ui font-semibold text-paper transition-colors hover:border-paper/50 tab:w-auto tab:self-start lg:min-h-12 lg:px-6 xl:self-auto"
          >
            {complete || justAdded ? <Check size={17} /> : null}
            {complete || justAdded ? t("shop.setInCart") : t("shop.setAdd")}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="set-compact"
      className={cn("rounded-2xl border border-paper/10 bg-night-soft/50 p-4 md:p-5", className)}
    >
      <div>
        <h2 id="set-compact" className="text-lede text-paper">
          {t("shop.setComplete")}
        </h2>
        <p className="mt-1.5 font-serif text-body leading-[1.55] text-paper/65">{t("shop.setBody")}</p>
      </div>

      {/* --g is the gap, so the plus between two pieces sits in the middle of it. */}
      <ul className="mt-5 grid grid-cols-3 items-start gap-(--g) [--g:0.625rem]">
        {set.pieces.map((p, i) => {
          const image = p.media[0];
          return (
            <li key={p.id} className="relative">
              {i > 0 ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute start-[calc(var(--g)/-2)] top-[38%] z-10 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-night text-paper ring-1 ring-paper/15 md:h-6 md:w-6 rtl:translate-x-1/2",
                  )}
                >
                  <Plus size={12} />
                </span>
              ) : null}
              <Link href={productHref(p, native)} className="group block">
                <div className="shop-vitrine relative aspect-[4/5] overflow-hidden rounded-xl ring-1 ring-inset ring-paper/[0.07] transition-[box-shadow] group-hover:ring-paper/30">
                  {image ? (
                    // The picture travels into its page (pieceCarry, lib/ui/routeMotion.ts).
                    <div data-carry={pieceCarry(p.slug)} className="absolute inset-0">
                      <Image
                        src={image.media_url}
                        alt={image.alt_text}
                        fill
                        sizes="(min-width: 768px) 20vw, 30vw"
                        className="object-contain p-2.5 md:p-4"
                      />
                    </div>
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p
                    className={cn("mt-2 font-sans text-caption leading-snug text-paper/75 group-hover:text-paper md:text-detail")}
                  >
                    {p.title}
                  </p>
                  <p className="mt-0.5 font-sans text-caption font-semibold tabular-nums text-paper md:text-detail">
                    {formatPrice(p.price_cents, p.currency)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-col gap-3 border-t border-paper/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-sans text-ui text-paper/75">
            {offPercent > 0 ? (
              <span className="mr-2 tabular-nums text-paper/45 line-through">{formatPrice(priced.listCents, currency)}</span>
            ) : null}
            <span className="font-semibold tabular-nums text-paper">
              {t("shop.setTotal", { total: formatPrice(priced.itemsCents, currency) })}
            </span>
          </p>
          {offPercent > 0 || free ? (
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {offPercent > 0 ? (
                <p className="inline-flex items-center gap-1.5 font-sans text-caption font-semibold text-emerald-300 [html[data-reading-mode=parchment]_&]:text-emerald-200">
                  <Tag size={15} aria-hidden />
                  {t("shop.setSave", { percent: offPercent, amount: formatPrice(priced.savingsCents, currency) })}
                </p>
              ) : null}
              {free ? (
                <p className="inline-flex items-center gap-1.5 font-sans text-caption font-semibold text-emerald-300 [html[data-reading-mode=parchment]_&]:text-emerald-200">
                  <Truck size={15} />
                  {t("shop.setShipsFree")}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={addSet}
          disabled={complete && !justAdded}
          className={cn(
            "tap-press inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-pill px-6 font-sans text-ui font-semibold transition-colors",
            complete || justAdded
              ? "border border-emerald-400/50 bg-emerald-400/10 text-emerald-300 [html[data-reading-mode=parchment]_&]:border-emerald-300/50 [html[data-reading-mode=parchment]_&]:text-emerald-200"
              : "bg-paper text-night hover:bg-paper/90",
          )}
        >
          {complete || justAdded ? <Check size={17} /> : null}
          {complete || justAdded ? t("shop.setInCart") : t("shop.setAdd")}
        </button>
      </div>
    </section>
  );
}
