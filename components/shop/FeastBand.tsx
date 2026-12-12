"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useIsNative } from "@/lib/platform/native";
import { bannerFeast } from "@/lib/shop/feasts";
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
export function FeastBand({ products, className }: { products: readonly ShopProductFull[]; className?: string }) {
  const { t, tn, locale } = useTranslate();
  const native = useIsNative();
  const [now] = useState(() => new Date());
  const banner = bannerFeast(now, products);
  if (!banner) return null;

  const date = new Intl.DateTimeFormat(dateLocale(locale), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(
    banner.date,
  );
  const when = banner.days === 0 ? t("shop.feastToday", { date }) : tn("shop.feastInDays", banner.days, { date });
  const pieces = banner.pieces.slice(0, 2);

  return (
    <section
      aria-labelledby="shop-feast"
      className={className}
    >
      {/* The shop's own surfaces (app/globals.css, .shop-feature and
          .shop-vitrine): tokens only, so the band is the reader's palette or
          look like every card around it. It was EIKON's obsidian, in fixed
          colours, a black card on every palette and look (build 95 note 20,
          his word: "this doesn't match the them the users uses");
          lib/ui/__tests__/lookSurfaces.test.ts holds it. */}
      <div className="shop-feature relative overflow-hidden rounded-2xl p-5 text-paper ring-1 ring-inset ring-paper/15 md:flex md:items-center md:justify-between md:gap-10 md:p-8">
        <div className="relative max-w-[40ch]">
          <h2 id="shop-feast" className="text-balance text-title-sm leading-snug text-paper md:text-title">
            {banner.feast.name}
          </h2>
          <p className="mt-2 font-sans text-detail font-semibold text-paper/75">{when}</p>
          <p className="mt-3 font-sans text-ui leading-[1.55] text-paper/70 md:text-[15px]">{t("shop.feastPieces")}</p>
        </div>
        <ul className="relative mt-5 grid grid-cols-2 gap-3 md:mt-0 md:w-[26rem] md:shrink-0">
          {pieces.map((p) => {
            const image = p.media[0];
            return (
              <li key={p.id} className={pieces.length === 1 ? "col-span-2" : undefined}>
                <Link href={productHref(p.slug, native)} className="shop-vitrine group flex items-center gap-3 rounded-xl p-2.5 ring-1 ring-inset ring-paper/10 transition-[box-shadow] hover:ring-paper/30">
                  {/* The picture travels into its page (pieceCarry, lib/ui/routeMotion.ts). */}
                  <div data-carry={pieceCarry(p.slug)} className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg">
                    {image ? <Image src={image.media_url} alt={image.alt_text} fill sizes="64px" className="object-contain p-1" /> : null}
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-sans text-caption leading-snug text-paper/85 group-hover:text-paper">{p.title}</p>
                    <p className="mt-1 font-sans text-caption font-semibold tabular-nums text-paper">
                      {formatPrice(p.price_cents, p.currency)}
                    </p>
                    <p className="mt-1 font-sans text-caption font-medium text-paper/75">{t("shop.feastSee")}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
