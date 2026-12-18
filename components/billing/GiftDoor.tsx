"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Gift } from "@/components/ui/icons/Gift";
import { cn } from "@/lib/cn";
import { christmasSeason, giftPrice } from "@/lib/gifts/season";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { useIsNative } from "@/lib/platform/native";

/**
 * The door to the gift of Plus, under Plus's own title on the website, in the gift's Christmas season (2.1,
 * suggestions round 1, item 1; his yes of 2026-12-18). The gift page was selling, and the one way to it in the whole
 * site was a line of the FAQ. One quiet row: the gift and its price in the ink, the season in a quiet line under it,
 * the house's gift box beside them (components/ui/icons/Gift, the inbox's own mark for a gift of Plus). The website
 * alone: the stores bill a digital good themselves, and a door from inside the apps to a card payment for one breaks
 * their rules (TierScreen draws it for `place="web"`).
 */
export function GiftDoor({ now, className, style }: { now?: Date; className?: string; style?: CSSProperties }) {
  const { t, locale } = useTranslate();
  // A second guard behind TierScreen's own: never in the apps, whoever draws it.
  const native = useIsNative();
  if (native || !christmasSeason(now ?? new Date())) return null;
  return (
    <Link
      href="/give"
      data-gift-door=""
      style={style}
      className={cn("flex min-h-[44px] items-center gap-3 rounded-2xl py-1.5 text-start", className)}
    >
      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper/[0.07] text-paper/80">
        <Gift size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-sans text-ui font-semibold text-paper">{t("giveGift.give", { price: giftPrice(dateLocale(locale)) })}</span>
        <span className="mt-0.5 block font-sans text-caption text-paper/65">{t("giveGift.eyebrowChristmas")}</span>
      </span>
      <ChevronRight size={16} aria-hidden className="shrink-0 text-paper/50" />
    </Link>
  );
}
