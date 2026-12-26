"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useArrival } from "@/components/shop/useArrival";
import { arrives } from "@/lib/shop/arrival";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { VitrineImage } from "@/components/shop/VitrineImage";
import { RatingStars } from "@/components/shop/RatingStars";
import { Cart } from "@/components/ui/icons/Cart";
import { Check } from "@/components/ui/icons/Check";
import { Cross } from "@/components/ui/icons/Cross";
import { useIsNative } from "@/lib/platform/native";
import { addToCart } from "@/lib/shop/cart";
import { hasTypes } from "@/lib/shop/variants";
import { formatPrice, productRating, unitsSoldLabel } from "@/lib/shop/format";
import { pieceCarry, productHref } from "@/lib/shop/productHref";
import { stockUrgency } from "@/lib/shop/stock";
import type { ShopInventoryStatus, ShopProductFull } from "@/lib/shop/types";
import { cn } from "@/lib/cn";

/** Catalog key for each availability status, so the line reads in the
 *  visitor's language rather than the table's English. */
const INVENTORY_LABEL_KEYS: Record<ShopInventoryStatus, string> = {
  ready_to_ship: "shop.readyToShipX",
  special_order: "shop.specialOrder",
  coming_soon: "shop.comingSoon",
  out_of_stock: "shop.outOfStock",
};

/** The dot beside the availability line: green for in hand, gold for made
 *  to order, blue for coming, grey for gone. */
const DOT: Record<ShopInventoryStatus, string> = {
  ready_to_ship: "bg-emerald-400 [html[data-reading-mode=parchment]_&]:bg-emerald-300",
  special_order: "bg-paper",
  coming_soon: "bg-sky-400 [html[data-reading-mode=parchment]_&]:bg-sky-300",
  out_of_stock: "bg-paper/35",
};

/**
 * A piece in the shop (redrawn 2026-09-30, "elevate the dark look").
 *
 * The photograph is the card. It stands in a lit vitrine (`.shop-vitrine` in
 * app/globals.css: a soft gold light behind the piece, on the palette's own
 * raised surface) and everything else sits under it on the page, in the
 * order a buyer reads: what it is, whether it is in hand, the price and one
 * tap to the cart. No box around the words, no classification eyebrow, no
 * red badge on the photograph.
 *
 * Scarcity is still said when it is true (lib/shop/stock.ts only speaks for
 * a real count of five or fewer on a piece in hand), in the gold of the
 * availability line rather than an alarm red.
 *
 * Icons are sacred images: never crop a face. The photograph is contained,
 * never covered.
 *
 * The card is a plain container (not an <a>) so the heart and the add button
 * stay truly interactive; a stretched Link sits beneath them and carries the
 * rest of the surface into the product page.
 *
 * Its words are the app's sans since 2.1 (docs/plans/v2.1/store-revamp/): the
 * name at 15px on a phone and 16px on a computer, in a medium weight, the
 * price beside the cart at the same size, and the line under the name at 13px
 * on a computer, where 12px read small under a picture of 264px.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  className,
  style,
}: {
  product: ShopProductFull;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const { t, tn } = useTranslate();
  const native = useIsNative();
  const image = product.media[0];
  const rating = productRating(product);
  const sold = unitsSoldLabel(product.units_sold);
  const soldOut = product.inventory_status === "out_of_stock";
  const urgency = stockUrgency(product);
  const priceLabel = formatPrice(product.price_cents, product.currency);
  const typed = hasTypes(product);
  const [added, setAdded] = useState(false);
  // When it arrives, in dates, in place of "Special Order" (round 7, item 1); out of stock says so instead.
  const arrival = useArrival(product.dispatch_min_days, product.dispatch_max_days);

  function quickAdd() {
    addToCart({
      slug: product.slug,
      title: product.title,
      priceCents: product.price_cents,
      currency: product.currency,
      imageUrl: image?.media_url,
      imageAlt: image?.alt_text,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div
      style={style}
      // h-full: fill the (equal-height) grid or rail cell so the mt-auto
      // price row lands on one baseline across a row of cards.
      className={cn("group relative isolate flex h-full flex-col", className)}
      data-sans-headings=""
    >
      <div
        className={cn(
          "shop-vitrine relative aspect-square overflow-hidden rounded-2xl ring-1 ring-inset ring-paper/[0.07] transition-[box-shadow] duration-500 group-hover:ring-paper/30",
          // Sold out, the vitrine is dimmed, and its opacity makes it a
          // stacking context of its own, which put the Save heart's z-20 under
          // the stretched link's z-10 (a tap on Save opened the piece; Gate 2,
          // 2026-11-14). So a dimmed vitrine stands over the link and lets a
          // tap through to it, all but the heart's.
          soldOut && "pointer-events-none z-20 opacity-70",
        )}
      >
        {image ? (
          // The picture travels into the piece's page (pieceCarry; the
          // stretched link below carries its card's picture, lib/ui/routeMotion.ts).
          <div data-carry={pieceCarry(product.slug)} className="absolute inset-0">
            <VitrineImage
              src={image.media_url}
              alt={image.alt_text}
              fill
              sizes={sizes}
              className="object-contain p-3.5 drop-shadow-[0_18px_22px_rgba(0,0,0,0.45)] transition-transform motion-reduce:transition-none duration-700 ease-house group-hover:scale-[1.04] md:p-5"
            />
          </div>
        ) : (
          <div aria-hidden className="flex h-full items-center justify-center text-paper/15">
            <Cross size={56} />
          </div>
        )}

        {/* Save heart floats above the stretched link. */}
        <FavoriteButton
          productSlug={product.slug}
          title={product.title}
          storeName={product.store.public_name}
          priceLabel={priceLabel}
          imageUrl={image?.media_url}
          imageAlt={image?.alt_text}
          // A flat tint, not frosted glass. `backdrop-blur-sm` here was
          // half of what the shop cost to scroll on a phone: a blur over
          // whatever is behind it is drawn again on every frame the page
          // moves, there is one on every piece, and each piece was then
          // moving too (the grid's rise, removed on 2026-10-14; see the note
          // in app/globals.css). Traced on the live shop on 2026-10-05, the
          // same six swipes down and back at a phone's size with the
          // processor slowed four times: 1,270 ms of drawing with the blur,
          // 633 ms without. Over the vitrine's own dark ground the two look
          // the same.
          className="absolute end-2 top-2 z-20 h-9 w-9 bg-night/70 pointer-events-auto hit-44"
        />
      </div>

      {/* Stretched navigation target: covers the whole card, sits below the
          interactive controls. */}
      <Link
        href={productHref(product, native)}
        aria-label={product.title}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
      />

      <div className="flex flex-1 flex-col px-0.5 pt-2.5">
        {/* Two lines held open even for a short title, so a row of cards
            keeps one baseline. */}
        <h3 className="line-clamp-2 min-h-[2.6em] text-[14px] leading-[1.3] text-paper transition-colors [--heading-weight:500] group-hover:text-paper/80 md:text-[16px]">
          {product.title}
        </h3>

        {/* On a phone it takes a second line where one is too narrow: at 360 wide the last day of the
            delivery was cut (2.1's website, 2026-12-26). The dot stands by the first. */}
        <p className="mt-1 flex min-w-0 items-start gap-1.5 font-sans text-caption text-paper/60 md:text-detail">
          <span aria-hidden className={cn("mt-[0.545em] h-1.5 w-1.5 shrink-0 rounded-full", DOT[product.inventory_status])} />
          <span className="line-clamp-2 md:block md:truncate">
            {arrives(product.inventory_status) ? arrival.short : t(INVENTORY_LABEL_KEYS[product.inventory_status])}
            {urgency.label ? (
              <span className="font-semibold text-paper">
                {"\u00a0· "}
                <span className="whitespace-nowrap">
                  {urgency.level === "last" ? t("shop.lastOne") : tn("shop.onlyLeft", urgency.remaining ?? 0)}
                </span>
              </span>
            ) : null}
          </span>
        </p>

        {rating.count > 0 ? (
          <div className="mt-1.5">
            <RatingStars avg={rating.avg} count={rating.count} />
          </div>
        ) : sold ? (
          <p className="mt-1.5 font-sans text-caption text-paper/50 md:text-detail">
            {tn("shop.soldCount", product.units_sold ?? 0)}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="font-sans text-[15px] font-semibold tabular-nums text-paper md:text-[16px]">{priceLabel}</p>
          {/* A product with types has no quick add: its type is chosen on its own page (lib/shop/variants.ts). */}
          {!soldOut && !typed ? (
            <button
              type="button"
              onClick={quickAdd}
              aria-label={
                added
                  ? t("shop.addedToCart")
                  : t("shop.addProductToCart", { title: product.title })
              }
              className={cn(
                "hit-44 tap-press relative z-20 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                added
                  ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300 [html[data-reading-mode=parchment]_&]:border-emerald-300/60 [html[data-reading-mode=parchment]_&]:text-emerald-200"
                  : "border-paper/15 bg-paper/[0.06] text-paper hover:border-paper hover:bg-paper hover:text-night",
              )}
            >
              {added ? <Check size={16} /> : <Cart size={16} />}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
