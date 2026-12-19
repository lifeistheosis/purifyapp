"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { GiftDoor } from "@/components/billing/GiftDoor";
import { useIsNative } from "@/lib/platform/native";
import { feastCard } from "@/lib/shop/feasts";
import { formatPrice } from "@/lib/shop/format";
import { pieceCarry, productHref } from "@/lib/shop/productHref";
import type { ShopProductFull } from "@/lib/shop/types";
import { dateLocale } from "@/lib/i18n/deviceDates";

/**
 * The feast the shop is getting ready for (lib/shop/feasts.ts): in the three
 * weeks before a great feast, when the shop has a piece that matches it, the
 * shop home carries the feast's name, its day and those pieces. Most of the
 * year there is no such feast and this renders nothing.
 *
 * The name is the calendar's, in the calendar's own words, and like the
 * calendar's commemorations it is not translated here; the day and the words
 * around it are the reader's language. Nothing is said about the feast
 * beyond its name and its day.
 *
 * Rendered only after the catalogue has loaded, on the client, so the date
 * it reads is the reader's and never a stale server's.
 */
export function FeastBand({
  products,
  shown = [],
  className,
}: {
  products: readonly ShopProductFull[];
  /** The pieces the home already shows above the card (the featured icon, New in): each is left out here. */
  shown?: readonly string[];
  className?: string;
}) {
  const { t, tn, locale } = useTranslate();
  const native = useIsNative();
  const [now] = useState(() => new Date());
  // Each piece once, and the Nativity's gift of Plus on the website (lib/shop/feasts.ts, feastCard).
  const card = feastCard(now, products, shown, !native);
  if (!card) return null;
  const { banner, pieces, gift } = card;

  const date = new Intl.DateTimeFormat(dateLocale(locale), {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(banner.date);
  const when =
    banner.days === 0
      ? t("shop.feastToday", { date })
      : tn("shop.feastInDays", banner.days, { date });

  return (
    <section aria-labelledby="shop-feast" className={className}>
      {/* The shop's own surfaces (app/globals.css, .shop-feature and
          .shop-vitrine): tokens only, so the band is the reader's palette or
          look like every card around it. It was EIKON's obsidian, in fixed
          colours, a black card on every palette and look (build 95 note 20,
          his word: "this doesn't match the them the users uses");
          lib/ui/__tests__/lookSurfaces.test.ts holds it. */}
      <div className="shop-feature relative overflow-hidden rounded-2xl p-5 text-paper ring-1 ring-inset ring-paper/15 md:flex md:items-center md:justify-between md:gap-10 md:p-8">
        <div className="relative max-w-[40ch]">
          <h2
            id="shop-feast"
            className="text-balance text-[19px] leading-snug text-paper md:text-title"
          >
            {banner.feast.name}
          </h2>
          <p className="mt-2 font-sans text-detail font-semibold text-paper/75">
            {when}
          </p>
          {pieces.length > 0 ? (
            <p className="mt-3 font-sans text-ui leading-[1.55] text-paper/70 md:text-[15px]">
              {t("shop.feastPieces")}
            </p>
          ) : null}
          {/* The gift's own door (components/billing/GiftDoor.tsx), the same as under Plus's title: one design for it. */}
          {gift ? <GiftDoor now={now} className="mt-4" /> : null}
        </div>
        {pieces.length > 0 ? (
          <ul className="relative mt-5 grid grid-cols-2 gap-3 md:mt-0 md:w-[26rem] md:shrink-0">
            {pieces.map((p) => {
              const image = p.media[0];
              return (
                <li
                  key={p.id}
                  className={pieces.length === 1 ? "col-span-2" : undefined}
                >
                  {/* Large since 2026-12-18 (his word: "make that bigger"): the feast's icon is what the card is for. */}
                  <Link
                    href={productHref(p.slug, native)}
                    className="shop-vitrine group block overflow-hidden rounded-xl ring-1 ring-inset ring-paper/10 transition-[box-shadow] hover:ring-paper/30"
                  >
                    {/* The picture travels into its page (pieceCarry, lib/ui/routeMotion.ts). */}
                    <div
                      data-carry={pieceCarry(p.slug)}
                      className={`relative w-full ${
                        pieces.length === 1 ? "aspect-[4/3]" : "aspect-square"
                      }`}
                    >
                      {image ? (
                        <Image
                          src={image.media_url}
                          alt={image.alt_text}
                          fill
                          sizes="(min-width: 768px) 13rem, 45vw"
                          className="object-contain p-3"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 px-3 pb-3 pt-1">
                      <p className="line-clamp-2 font-sans text-detail leading-snug text-paper/85 group-hover:text-paper">
                        {p.title}
                      </p>
                      <p className="mt-1 font-sans text-detail font-semibold tabular-nums text-paper">
                        {formatPrice(p.price_cents, p.currency)}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
