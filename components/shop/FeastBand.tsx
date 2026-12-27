"use client";

import Image from "next/image";
import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { GiftDoor } from "@/components/billing/GiftDoor";
import { useIsNative } from "@/lib/platform/native";
import type { FeastCard } from "@/lib/shop/feasts";
import { formatPrice } from "@/lib/shop/format";
import { pieceCarry, productHref } from "@/lib/shop/productHref";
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
 * The home picks the card (ShopHomeClient), so a piece on it is not shown again
 * under its kind. Its spaces are the page's one scale (docs/plans/shop/
 * front-page.md).
 */
export function FeastBand({
  card,
  now,
  className,
}: {
  /** Each piece once, and the Nativity's gift of Plus on the website (lib/shop/feasts.ts, feastCard). */
  card: FeastCard;
  now: Date;
  className?: string;
}) {
  const { t, tn, locale } = useTranslate();
  const native = useIsNative();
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
      <div className="shop-feature relative overflow-hidden rounded-2xl grid gap-6 p-4 text-paper ring-1 ring-inset ring-paper/10 tab:grid-cols-2 tab:items-center md:gap-x-10 md:p-6">
        <div className="relative flex flex-col gap-3">
          <h2 id="shop-feast" className="shop-ink text-balance text-title-sm leading-tight tracking-[-0.01em] text-paper tab:text-title tab:leading-[1.15]">
            {banner.feast.name}
          </h2>
          <p className="shop-ink text-balance font-sans text-detail font-semibold leading-[1.4] text-paper/75">{when}</p>
          {pieces.length > 0 ? (
            <p className="shop-ink text-balance font-sans text-detail leading-[1.4] text-paper/70">{t("shop.feastPieces")}</p>
          ) : null}
          {/* The gift's own door (components/billing/GiftDoor.tsx), the same as under Plus's title: one design for it. */}
          {gift ? <GiftDoor now={now} className="-my-1.5" /> : null}
        </div>
        {pieces.length > 0 ? (
          <ul className="relative grid grid-cols-2 gap-3 md:gap-6">
            {pieces.map((p) => {
              const image = p.media[0];
              return (
                <li
                  key={p.id}
                  className={pieces.length === 1 ? "col-span-2" : undefined}
                >
                  {/* Large since 2026-12-18 (his word: "make that bigger"): the feast's icon is what the card is for. */}
                  <Link
                    href={productHref(p, native)}
                    className="shop-vitrine group block overflow-hidden rounded-xl ring-1 ring-inset ring-paper/10 transition-[box-shadow] hover:ring-paper/30 h-full"
                  >
                    {/* The picture travels into its page (pieceCarry, lib/ui/routeMotion.ts). */}
                    <div
                      data-carry={pieceCarry(p.slug)}
                      className={`relative w-full ${
                        pieces.length === 1 ? "aspect-[4/3] tab:aspect-[16/10]" : "aspect-square"
                      }`}
                    >
                      {image ? (
                        <Image
                          src={image.media_url}
                          alt={image.alt_text}
                          fill
                          sizes="(min-width: 768px) 25vw, 45vw"
                          className="object-contain p-4"
                        />
                      ) : null}
                    </div>
                    <div className="flex min-w-0 flex-col gap-3 px-3 pb-3">
                      <p className="shop-ink text-pretty font-sans text-[length:clamp(13px,3.6vw,14px)] font-medium leading-[1.3] text-paper transition-colors group-hover:text-paper/80 lg:text-[16px]">
                        <bdi>{p.title}</bdi>
                      </p>
                      <p className="shop-ink font-sans text-[15px] font-semibold leading-[1.3] tabular-nums text-paper lg:text-[16px]">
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
