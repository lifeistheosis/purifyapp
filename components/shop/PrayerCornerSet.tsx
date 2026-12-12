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
 *   band     the shop home, under the collection.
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
  variant = "band",
  className,
}: {
  products: readonly ShopProductFull[];
  thresholdCents: number | null | undefined;
  /** The shop's standing offers, from the public config. Absent is none. */
  promotions?: PromoConfig | null;
  anchor?: ShopProductFull;
  variant?: "band" | "compact";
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
  const compact = variant === "compact";

  function addSet() {
    for (const p of missing) {
      const image = p.media[0];
      addToCart({
        slug: p.slug,
        title: p.title,
        priceCents: p.price_cents,
        currency: p.currency,
        imageUrl: image?.media_url,
        imageAlt: image?.alt_text,
      });
    }
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
    openCartDrawer();
  }

  return (
    <section
      aria-labelledby={compact ? "set-compact" : "set-band"}
      className={cn(
        "rounded-2xl border border-paper/10 bg-night-soft/50",
        // The band beside its words on a computer since 2.1: across the whole
        // page its three pictures stood at 337px, larger than every card on
        // the page (docs/plans/v2.1/store-revamp/).
        compact ? "p-4 md:p-5" : "p-4 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-10 md:p-8",
        className,
      )}
    >
      <div className={cn(!compact && "md:col-start-1 md:row-start-1 md:self-end")}>
        <h2
          id={compact ? "set-compact" : "set-band"}
          className={cn("text-paper", compact ? "text-lede" : "text-title-sm leading-tight tracking-[-0.01em] md:text-title")}
        >
          {compact ? t("shop.setComplete") : t("shop.setTitle")}
        </h2>
        <p
          className={cn(
            "mt-1.5",
            compact
              ? "font-serif text-body leading-[1.55] text-paper/65"
              : "font-sans text-ui leading-[1.55] text-paper/70 md:text-[15px]",
          )}
        >
          {t("shop.setBody")}
        </p>
      </div>

      {/* --g is the gap, so the plus between two pieces sits in the middle of it.
          On a phone the band's pieces are rows, each name whole beside its
          picture: three across, a name ran to four lines under a picture of 93px. */}
      <ul
        className={cn(
          compact
            ? "mt-5 grid grid-cols-3 items-start gap-(--g) [--g:0.625rem]"
            : "mt-5 flex flex-col gap-3 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:grid md:grid-cols-3 md:items-start md:gap-(--g) md:self-center md:[--g:1.5rem]",
        )}
      >
        {set.pieces.map((p, i) => {
          const image = p.media[0];
          return (
            <li key={p.id} className="relative">
              {i > 0 ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute start-[calc(var(--g)/-2)] top-[38%] z-10 h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-night text-paper ring-1 ring-paper/15 md:h-6 md:w-6 rtl:translate-x-1/2",
                    compact ? "flex" : "hidden md:flex",
                  )}
                >
                  <Plus size={12} />
                </span>
              ) : null}
              <Link href={productHref(p.slug, native)} className={cn("group", compact ? "block" : "flex items-center gap-3 md:block")}>
                <div
                  className={cn(
                    "shop-vitrine relative overflow-hidden rounded-xl ring-1 ring-inset ring-paper/[0.07] transition-[box-shadow] group-hover:ring-paper/30",
                    compact ? "aspect-[4/5]" : "h-20 w-16 shrink-0 md:aspect-[4/5] md:h-auto md:w-full",
                  )}
                >
                  {image ? (
                    // The picture travels into its page (pieceCarry, lib/ui/routeMotion.ts).
                    <div data-carry={pieceCarry(p.slug)} className="absolute inset-0">
                      <Image
                        src={image.media_url}
                        alt={image.alt_text}
                        fill
                        sizes={compact ? "(min-width: 768px) 20vw, 30vw" : "(min-width: 768px) 200px, 64px"}
                        className={cn("object-contain md:p-4", compact ? "p-2.5" : "p-1.5")}
                      />
                    </div>
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "font-sans leading-snug",
                      compact
                        ? "mt-2 text-caption text-paper/75 group-hover:text-paper md:text-detail"
                        : "text-ui text-paper group-hover:text-paper/80 md:mt-3",
                    )}
                  >
                    {p.title}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 font-sans font-semibold tabular-nums text-paper",
                      compact ? "text-caption md:text-detail" : "text-ui",
                    )}
                  >
                    {formatPrice(p.price_cents, p.currency)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <div
        className={cn(
          "mt-5 flex flex-col gap-3 border-t border-paper/10 pt-4",
          compact
            ? "sm:flex-row sm:items-center sm:justify-between"
            : "md:col-start-1 md:row-start-2 md:mt-6 md:self-start md:border-t-0 md:pt-0",
        )}
      >
        <div>
          <p className={cn("font-sans text-paper/75", compact ? "text-ui" : "text-[15px] md:text-body")}>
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
            !compact && "md:self-start",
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
