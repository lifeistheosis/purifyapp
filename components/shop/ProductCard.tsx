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

/**
 * A wide plate and the picture in it, which keeps the size of a place: half of two places less half the space between
 * them (12, and 24 from `md`); a quarter of a computer's row less a quarter of its three (12, 24 and 12; 24, 40 and 24).
 */
const WIDE = {
  two: { plate: "", picture: "relative mx-auto aspect-square w-[calc(50%-0.375rem)] md:w-[calc(50%-0.75rem)]" },
  half: { plate: "aspect-square tab:aspect-auto", picture: "absolute inset-0 tab:relative tab:mx-auto tab:aspect-square tab:w-[calc(50%-0.375rem)] md:w-[calc(50%-0.75rem)]" },
  row: { plate: "", picture: "relative mx-auto aspect-square w-[calc(50%-0.375rem)] tab:w-[calc(25%-0.75rem)] md:w-[calc(25%-1.375rem)]" },
} as const;

/** The dot beside the availability line: green for in hand, gold for made
 *  to order, blue for coming, grey for gone. */
export const DOT: Record<ShopInventoryStatus, string> = {
  ready_to_ship: "bg-emerald-400 [html[data-reading-mode=parchment]_&]:bg-emerald-300",
  special_order: "bg-paper",
  coming_soon: "bg-sky-400 [html[data-reading-mode=parchment]_&]:bg-sky-300",
  out_of_stock: "bg-paper/35",
};

/**
 * A piece in the shop (redrawn 2026-09-30, "elevate the dark look").
 *
 * The photograph is the card. It stands on a flat plate (`.shop-vitrine` in
 * app/globals.css: one tone, a step up from the page, with no light and no
 * shadow behind the piece) and everything else sits under it on the page, in
 * the order a buyer reads: its name, whole; its price, with what is left
 * beside it; when it comes. One card in every list of the shop since the front
 * page was drawn again (docs/plans/shop/front-page.md): after the dates "Last
 * one" and "Only 2 left" were cut off on a phone. The same space stands between
 * each two lines, so a short name leaves no hole above its price. The cart
 * stands on the plate, across from the heart: level with its neighbours'
 * whatever a name's length. No box around the words, no classification
 * eyebrow, no red badge on the photograph.
 *
 * Scarcity is said when it is true (lib/shop/stock.ts only speaks for a real
 * count of five or fewer on a piece in hand), in the page's own ink rather
 * than an alarm red.
 *
 * Icons are sacred images: never crop a face. The photograph is contained,
 * never covered.
 *
 * The card is a plain container (not an <a>) so the heart and the add button
 * stay truly interactive; a stretched Link sits beneath them and carries the
 * rest of the surface into the product page.
 *
 * Its words are the app's sans since 2.1, at the front page's sizes.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  front = false,
  wide,
  className,
  style,
}: {
  product: ShopProductFull;
  sizes?: string;
  /**
   * On the shop's front page the card ends with when the piece comes. Its reviews and what it sold, which every other
   * list shows under that, stand on the piece's own page.
   */
  front?: boolean;
  /**
   * A plate wider than its picture, which keeps its neighbours' size, so no row is left with a hole: `two` places across;
   * on a computer alone, `half` its row or the whole `row` (lib/shop/front.ts, `fills`).
   */
  wide?: "two" | "half" | "row";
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

  const left = urgency.level === "last" ? t("shop.lastOne") : tn("shop.onlyLeft", urgency.remaining ?? 0);
  // A product with types has no quick add: its type is chosen on its own page (lib/shop/variants.ts).
  const buy =
    !soldOut && !typed ? (
      <button
        type="button"
        onClick={quickAdd}
        aria-label={added ? t("shop.addedToCart") : t("shop.addProductToCart", { title: product.title })}
        className={cn(
          "hit-44 tap-press absolute bottom-2 end-2 z-20 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
          added
            ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300 [html[data-reading-mode=parchment]_&]:border-emerald-300/60 [html[data-reading-mode=parchment]_&]:text-emerald-200"
            : "border-paper/20 bg-night/70 text-paper hover:border-paper hover:bg-paper hover:text-night",
        )}
      >
        {added ? <Check size={16} /> : <Cart size={16} />}
      </button>
    ) : null;

  return (
    <div
      style={style}
      // h-full: the stretched link fills its cell of the row, so a tap under a short name still opens the piece.
      className={cn("group relative isolate flex h-full flex-col", className)}
      data-sans-headings=""
    >
      <div
        className={cn(
          "shop-vitrine relative overflow-hidden rounded-2xl ring-1 ring-inset ring-paper/[0.07] transition-[box-shadow] duration-500 group-hover:ring-paper/30",
          wide ? WIDE[wide].plate : "aspect-square",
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
          <div data-carry={pieceCarry(product.slug)} className={wide ? WIDE[wide].picture : "absolute inset-0"}>
            <VitrineImage
              src={image.media_url}
              alt={image.alt_text}
              fill
              sizes={sizes}
              // Nothing behind it and nothing under it: a shadow only sank a black piece into the plate.
              className="object-contain p-4 transition-transform motion-reduce:transition-none duration-700 ease-house group-hover:scale-[1.04] lg:p-6"
            />
          </div>
        ) : (
          <div aria-hidden className="flex h-full items-center justify-center text-paper/15">
            <Cross size={56} />
          </div>
        )}

        {/* Save heart floats above the stretched link. */}
        <div className="absolute end-2 top-2 z-20 flex pointer-events-auto">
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
            // And no circle: with one, it lay on the frame of any icon that fills its plate.
            className="hit-44 h-8 w-8 border-transparent bg-transparent text-paper/70 hover:border-transparent"
          />
        </div>
        {buy}
      </div>

      {/* Stretched navigation target: covers the whole card, sits below the
          interactive controls. */}
      <Link
        href={productHref(product, native)}
        aria-label={product.title}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper"
      />

      <div className="flex flex-col gap-3 pt-3">
        {/* The name is whole, however long. Set apart, so an English name keeps its order in Arabic ("33-Knot" read "Knot-33"),
            and is not cut by another language's hyphens ("Pantocra-tor" in German). */}
        <h3 className="shop-ink line-clamp-4 hyphens-manual break-words text-pretty text-[length:clamp(13px,3.6vw,14px)] leading-[1.3] text-paper transition-colors [--heading-weight:500] group-hover:text-paper/80 lg:text-[16px]">
          <bdi>{product.title}</bdi>
        </h3>
        <p className="shop-ink flex flex-wrap items-baseline gap-x-2 font-sans text-[15px] font-semibold leading-[1.3] tabular-nums text-paper lg:text-[16px]">
          {priceLabel}
          {/* What is left stands by the price: after the dates it was cut off on a phone. */}
          {urgency.label ? <span className="text-caption font-medium text-paper/70">{left}</span> : null}
        </p>
        <p className="shop-ink flex min-w-0 items-baseline gap-1.5 font-sans text-caption leading-[1.35] text-paper/60">
          <span aria-hidden className={cn("relative -top-px h-1.5 w-1.5 shrink-0 rounded-full", DOT[product.inventory_status])} />
          <span className="min-w-0 text-balance">{arrives(product.inventory_status) ? arrival.short : t(INVENTORY_LABEL_KEYS[product.inventory_status])}</span>
        </p>
        {front ? null : rating.count > 0 ? (
          <RatingStars avg={rating.avg} count={rating.count} className="-my-1" />
        ) : sold ? (
          <p className="shop-ink font-sans text-caption leading-[1.35] text-paper/60">{tn("shop.soldCount", product.units_sold ?? 0)}</p>
        ) : null}
      </div>
    </div>
  );
}
